import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Modal,
  FlatList,
  Pressable,
  Image,
  useWindowDimensions,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useRoute, useNavigation } from "@react-navigation/native";
import Video from "react-native-video"; // npm install react-native-video && cd ios && pod install
import { startQuizAttempt, submitQuizAttempt } from "../service/quiz.service";
import { SOCKET_URL } from "../service/config";
import { useAuth } from "../context/AuthProvider";

const OPTION_LABELS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
};

const getQuestionStatus = (question, answers) => {
  const ans = answers[question.id];
  if (question.questionType === "SHORT_ANSWER") {
    return ans?.text?.trim() ? "answered" : "unanswered";
  }
  return ans?.options?.length > 0 ? "answered" : "unanswered";
};

const getSidebarAnswerLabel = (q, answers) => {
  const ans = answers[q.id];
  if (q.questionType === "SHORT_ANSWER") {
    const t = ans?.text?.trim();
    return t ? `"${t.slice(0, 22)}${t.length > 22 ? "…" : ""}"` : "Chưa trả lời";
  }
  const ids = ans?.options || [];
  if (!ids.length) return "Chưa trả lời";
  return ids
    .map((id) => {
      const idx = (q.options ?? []).findIndex((o) => o.id === id);
      return idx >= 0 ? OPTION_LABELS[idx] : "";
    })
    .filter(Boolean)
    .join(", ");
};

// ─── QuestionMedia ─────────────────────────────────────────────────────────────
const QuestionMedia = ({ mediaUrl, mediaType }) => {
  const { width } = useWindowDimensions();
  const mediaWidth = width - 32;

  if (!mediaUrl || !mediaType) return null;
  const type = mediaType.toUpperCase();

  // ── IMAGE ──
  if (type === "IMAGE") {
    return (
      <Image
        source={{ uri: mediaUrl }}
        style={[s.mediaImage, { width: mediaWidth, height: mediaWidth * 0.6 }]}
        resizeMode="contain"
      />
    );
  }

  // ── VIDEO ──
  if (type === "VIDEO") {
    return (
      <Video
        source={{ uri: mediaUrl }}
        style={[s.mediaVideo, { width: mediaWidth, height: mediaWidth * 0.56 }]}
        controls
        resizeMode="contain"
        paused
      />
    );
  }

  // ── AUDIO — dùng react-native-video ở chế độ audio-only ──
  if (type === "AUDIO") {
    return <AudioCard uri={mediaUrl} width={mediaWidth} />;
  }

  return null;
};

// ─── AudioCard (react-native-video, audio-only mode) ──────────────────────────
const AudioCard = ({ uri, width }) => {
  const [paused, setPaused] = useState(true);
  const [position, setPosition] = useState(0); // giây
  const [duration, setDuration] = useState(0); // giây

  const formatSec = (sec) => {
    const total = Math.floor(sec);
    const m = Math.floor(total / 60)
      .toString()
      .padStart(2, "0");
    const s = (total % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const progress = duration > 0 ? position / duration : 0;

  return (
    <View style={[s.audioCard, { width }]}>
      {/* react-native-video ẩn, chỉ phát âm thanh */}
      <Video
        source={{ uri }}
        paused={paused}
        audioOnly
        playInBackground
        ignoreSilentSwitch="ignore"
        onLoad={({ duration: d }) => setDuration(d)}
        onProgress={({ currentTime }) => setPosition(currentTime)}
        onEnd={() => {
          setPaused(true);
          setPosition(0);
        }}
        style={{ width: 0, height: 0 }}
      />

      {/* Nút play/pause */}
      <TouchableOpacity
        style={s.audioPlayBtn}
        onPress={() => setPaused((p) => !p)}
        activeOpacity={0.75}
      >
        <Ionicons name={paused ? "play" : "pause"} size={20} color="#fff" />
      </TouchableOpacity>

      {/* Progress + time */}
      <View style={s.audioInfo}>
        <View style={s.audioTrack}>
          <View style={[s.audioFill, { flex: progress }]} />
          <View style={[s.audioEmpty, { flex: Math.max(0, 1 - progress) }]} />
        </View>
        <View style={s.audioTimeRow}>
          <Text style={s.audioTime}>{formatSec(position)}</Text>
          <Text style={s.audioTime}>{duration > 0 ? formatSec(duration) : "--:--"}</Text>
        </View>
      </View>
    </View>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const QuizStart = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { id: quizId } = route.params ?? {};
  const { user } = useAuth();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [showSidebar, setShowSidebar] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const answersRef = useRef({});
  const quizRef = useRef(null);
  const expiredAtRef = useRef(null);
  const hasAutoSubmitted = useRef(false);
  const hasFetched = useRef(false);
  const stompClientRef = useRef(null);
  const debounceTimers = useRef({});
  const flatListRef = useRef(null);

  // ── Fetch quiz ──
  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    const fetchQuiz = async () => {
      try {
        setLoading(true);
        const res = await startQuizAttempt(quizId);
        const data = res.data;

        expiredAtRef.current = data.expiredAt;
        quizRef.current = data;

        const secondsLeft = Math.max(0, Math.round((new Date(data.expiredAt) - Date.now()) / 1000));
        setTimeLeft(secondsLeft);
        setQuiz(data);

        const restored = {};
        (data.questions ?? []).forEach((q) => {
          restored[q.id] = {
            options: q.selectedOptionIds ?? [],
            text: q.answeredText ?? "",
          };
        });
        setAnswers(restored);
        answersRef.current = restored;
      } catch (err) {
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Không thể tải bài thi. Vui lòng thử lại.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [quizId]);

  // ── WebSocket ──
  useEffect(() => {
    if (!quiz) return;
    let isUnmounted = false;
    let reconnectTimer = null;

    const connect = () => {
      if (isUnmounted) return;
      try {
        const SockJS = require("sockjs-client");
        const Stomp = require("stompjs");
        const socket = new SockJS(`${SOCKET_URL}`);
        const client = Stomp.over(socket);
        client.debug = null;
        client.connect(
          {},
          () => {
            if (isUnmounted) {
              client.disconnect();
              return;
            }
            stompClientRef.current = client;
          },
          () => {
            stompClientRef.current = null;
            if (!isUnmounted) reconnectTimer = setTimeout(connect, 3000);
          },
        );
      } catch (e) {
        console.warn("WebSocket not available:", e);
      }
    };

    connect();
    return () => {
      isUnmounted = true;
      clearTimeout(reconnectTimer);
      if (stompClientRef.current?.connected) stompClientRef.current.disconnect();
      stompClientRef.current = null;
    };
  }, [quiz]);

  // ── Submit ──
  const doSubmit = useCallback(async (currentAnswers) => {
    if (hasAutoSubmitted.current) return;
    hasAutoSubmitted.current = true;
    try {
      setSubmitting(true);
      const payload = Object.entries(currentAnswers).map(([questionId, ans]) => ({
        questionId: Number(questionId),
        answerText: ans.text?.trim() || null,
        selectedOptionIds: ans.options?.length > 0 ? ans.options : [],
      }));
      const res = await submitQuizAttempt(quizRef.current.attemptId, payload);
      setResult(res.data);
      setShowConfirmModal(false);
    } catch {
      hasAutoSubmitted.current = false;
      alert("Nộp bài thất bại. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  }, []);

  // ── Countdown ──
  useEffect(() => {
    if (!expiredAtRef.current) return;
    const timer = setInterval(async () => {
      const left = Math.max(0, Math.round((new Date(expiredAtRef.current) - Date.now()) / 1000));
      setTimeLeft(left);
      if (left <= 0 && !hasAutoSubmitted.current) {
        clearInterval(timer);
        await doSubmit(answersRef.current);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [quiz, doSubmit]);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const sendAnswerSocket = useCallback(
    (questionId, ans) => {
      clearTimeout(debounceTimers.current[questionId]);
      debounceTimers.current[questionId] = setTimeout(() => {
        if (!stompClientRef.current?.connected) return;
        const payload = {
          attemptId: quizRef.current.attemptId,
          accountId: user.id,
          questionId,
          answerText: ans.text?.trim() || null,
          selectedOptionIds: ans.options?.length > 0 ? ans.options : [],
        };
        try {
          stompClientRef.current.send("/app/quiz/answer", {}, JSON.stringify(payload));
        } catch (e) {
          console.warn("Socket send error:", e);
        }
      }, 500);
    },
    [user],
  );

  const toggleOption = useCallback(
    (questionId, optionId, isMultiple) => {
      setAnswers((prev) => {
        const cur = prev[questionId] || { options: [], text: "" };
        const newOptions = isMultiple
          ? cur.options.includes(optionId)
            ? cur.options.filter((x) => x !== optionId)
            : [...cur.options, optionId]
          : cur.options[0] === optionId
          ? []
          : [optionId];
        const updated = { ...prev, [questionId]: { ...cur, options: newOptions } };
        sendAnswerSocket(questionId, updated[questionId]);
        return updated;
      });
    },
    [sendAnswerSocket],
  );

  const setTextAnswer = useCallback(
    (questionId, text) => {
      setAnswers((prev) => {
        const updated = {
          ...prev,
          [questionId]: { ...(prev[questionId] || { options: [] }), text },
        };
        sendAnswerSocket(questionId, updated[questionId]);
        return updated;
      });
    },
    [sendAnswerSocket],
  );

  const scrollToQuestion = (idx) => {
    flatListRef.current?.scrollToIndex({ index: idx, animated: true, viewPosition: 0 });
    setActiveIdx(idx);
    setShowSidebar(false);
  };

  // ─── Loading ───────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={s.centered}>
        <ActivityIndicator size="large" color="#1e40af" />
        <Text style={s.loadingText}>Đang tải bài thi...</Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={s.centered}>
        <Ionicons name="warning-outline" size={40} color="#dc2626" />
        <Text style={[s.loadingText, { color: "#dc2626", textAlign: "center", marginTop: 8 }]}>
          {error}
        </Text>
      </SafeAreaView>
    );
  }

  const questions = quiz?.questions ?? [];
  const answeredCount = questions.filter(
    (q) => getQuestionStatus(q, answers) === "answered",
  ).length;
  const isExpired = timeLeft <= 0;
  const timerWarning = timeLeft <= 300 && timeLeft > 60;
  const timerDanger = timeLeft <= 60;

  // ─── Render question ───────────────────────────────────────────────────────
  const renderQuestion = ({ item: q, index: idx }) => {
    const isMultiple = q.questionType === "MULTIPLE_CHOICE";
    const isShort = q.questionType === "SHORT_ANSWER";
    const curAns = answers[q.id] || { options: [], text: "" };

    return (
      <View style={s.questionCard}>
        {/* Header */}
        <View style={s.questionHeader}>
          <Text style={s.questionNum}>Câu {idx + 1}. </Text>
          {isMultiple && <Text style={s.questionTypeTag}>(Chọn nhiều đáp án) </Text>}
          <Text style={s.questionContent}>{q.content}</Text>
        </View>

        {/* ── Media (ảnh / video / audio) ── */}
        <QuestionMedia mediaUrl={q.mediaUrl} mediaType={q.mediaType} />

        {/* Short answer */}
        {isShort ? (
          <View>
            <TextInput
              style={s.textAnswer}
              placeholder="Nhập câu trả lời của bạn tại đây..."
              placeholderTextColor="#94a3b8"
              multiline
              value={curAns.text || ""}
              onChangeText={(t) => setTextAnswer(q.id, t)}
              editable={!isExpired && !submitting}
            />
            <Text style={s.charCount}>{(curAns.text || "").length} ký tự</Text>
          </View>
        ) : (
          <View style={s.optionsList}>
            {(q.options ?? []).map((opt, optIdx) => {
              const selected = curAns.options.includes(opt.id);
              const label = OPTION_LABELS[optIdx] || String(optIdx + 1);
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[
                    s.optionItem,
                    selected && (isMultiple ? s.optionMultiSelected : s.optionSelected),
                  ]}
                  onPress={() =>
                    !isExpired && !submitting && toggleOption(q.id, opt.id, isMultiple)
                  }
                  activeOpacity={0.75}
                  disabled={isExpired || submitting}
                >
                  <View
                    style={[
                      isMultiple ? s.optionBox : s.optionCircle,
                      selected && (isMultiple ? s.optionBoxSelected : s.optionCircleSelected),
                    ]}
                  >
                    <Text style={[s.optionLabel, selected && s.optionLabelSelected]}>{label}</Text>
                  </View>
                  <Text style={s.optionText}>{opt.optionText}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={s.root}>
      {/* ── Top Bar ── */}
      <View style={s.topbar}>
        <TouchableOpacity style={s.sidebarToggle} onPress={() => setShowSidebar(true)}>
          <Ionicons name="menu-outline" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={s.topbarTitle} numberOfLines={1}>
          {quiz?.quizTitle}
        </Text>
        <View style={s.topbarRight}>
          {!result && !submitting && (
            <View style={[s.timer, timerWarning && s.timerWarning, timerDanger && s.timerDanger]}>
              <Text
                style={[
                  s.timerText,
                  timerWarning && s.timerTextWarning,
                  timerDanger && s.timerTextDanger,
                ]}
              >
                ⏱ {formatTime(timeLeft)}
              </Text>
            </View>
          )}
          {!result && (
            <TouchableOpacity
              style={s.submitBtn}
              onPress={() => setShowConfirmModal(true)}
              disabled={submitting}
            >
              <Text style={s.submitBtnText}>Nộp bài</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ── Questions ── */}
      <FlatList
        ref={flatListRef}
        data={questions}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderQuestion}
        contentContainerStyle={s.flatContent}
        showsVerticalScrollIndicator={false}
        onScrollToIndexFailed={() => {}}
        onViewableItemsChanged={({ viewableItems }) => {
          if (viewableItems.length > 0) setActiveIdx(viewableItems[0].index);
        }}
        viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
      />

      {/* ── Sidebar Modal ── */}
      <Modal
        visible={showSidebar}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSidebar(false)}
      >
        <View style={s.sidebarRoot}>
          <Pressable style={s.sidebarBackdrop} onPress={() => setShowSidebar(false)} />
          <View style={s.sidebar}>
            <View style={s.sidebarHeader}>
              <Text style={s.sidebarHeaderText}>
                Đã trả lời: {answeredCount}/{questions.length}
              </Text>
              <TouchableOpacity onPress={() => setShowSidebar(false)}>
                <Ionicons name="close" size={22} color="#334155" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={questions}
              keyExtractor={(item) => String(item.id)}
              contentContainerStyle={{ padding: 10, gap: 8 }}
              renderItem={({ item: q, index: idx }) => {
                const isAnswered = getQuestionStatus(q, answers) === "answered";
                const ansLabel = getSidebarAnswerLabel(q, answers);
                return (
                  <TouchableOpacity
                    style={[s.sidebarItem, activeIdx === idx && s.sidebarItemActive]}
                    onPress={() => scrollToQuestion(idx)}
                    activeOpacity={0.75}
                  >
                    <View
                      style={[
                        s.sidebarNum,
                        isAnswered ? s.sidebarNumAnswered : s.sidebarNumUnanswered,
                      ]}
                    >
                      <Text style={s.sidebarNumText}>{isAnswered ? "✓" : idx + 1}</Text>
                    </View>
                    <View style={s.sidebarInfo}>
                      <Text style={s.sidebarItemLabel}>Câu {idx + 1}</Text>
                      <Text
                        style={[s.sidebarItemAnswer, isAnswered && s.sidebarItemAnswerDone]}
                        numberOfLines={1}
                      >
                        {ansLabel}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      </Modal>

      {/* ── Confirm submit Modal ── */}
      <Modal
        visible={showConfirmModal && !result}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConfirmModal(false)}
      >
        <View style={s.modalBackdrop}>
          <View style={s.modalBox}>
            <Text style={s.modalTitle}>Xác nhận nộp bài</Text>
            <Text style={s.modalDesc}>
              Bạn đã trả lời{" "}
              <Text style={{ fontWeight: "700", color: "#0f172a" }}>
                {answeredCount}/{questions.length}
              </Text>{" "}
              câu hỏi.
              {answeredCount < questions.length && (
                <Text>
                  {"\n"}Còn{" "}
                  <Text style={{ fontWeight: "700", color: "#dc2626" }}>
                    {questions.length - answeredCount}
                  </Text>{" "}
                  câu chưa hoàn thành.
                </Text>
              )}
              {"\n"}Bạn có chắc muốn nộp bài không?
            </Text>
            <View style={s.modalActions}>
              <TouchableOpacity
                style={s.btnCancel}
                onPress={() => setShowConfirmModal(false)}
                disabled={submitting}
              >
                <Text style={s.btnCancelText}>Quay lại</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.btnConfirm, submitting && { opacity: 0.7 }]}
                onPress={() => doSubmit(answersRef.current)}
                disabled={submitting}
              >
                <Text style={s.btnConfirmText}>{submitting ? "Đang nộp..." : "Nộp bài"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Submitting overlay ── */}
      <Modal visible={submitting && !showConfirmModal} transparent animationType="fade">
        <View style={s.modalBackdrop}>
          <View style={s.modalBox}>
            <ActivityIndicator size="large" color="#1e40af" style={{ marginBottom: 16 }} />
            <Text style={s.modalTitle}>Đang nộp bài...</Text>
            <Text style={s.modalDesc}>Vui lòng chờ trong giây lát.</Text>
          </View>
        </View>
      </Modal>

      {/* ── Result Modal ── */}
      <Modal visible={!!result} transparent animationType="fade">
        <View style={s.modalBackdrop}>
          <View style={s.modalBox}>
            <Text style={{ fontSize: 48, textAlign: "center", marginBottom: 8 }}>🎉</Text>
            <Text style={s.modalTitle}>Nộp bài thành công!</Text>
            <View style={s.resultBox}>
              <View style={s.resultRow}>
                <Text style={s.resultLabel}>Số câu đúng</Text>
                <Text style={s.resultValue}>
                  {result?.correctCount}/{result?.totalQuestions}
                </Text>
              </View>
              <View style={s.resultDivider} />
              <View style={s.resultRow}>
                <Text style={s.resultLabel}>Điểm số</Text>
                <Text style={[s.resultValue, { fontSize: 20, color: "#1e40af" }]}>
                  {result?.totalScore}
                </Text>
              </View>
              <View style={s.resultDivider} />
              <View style={s.resultRow}>
                <Text style={s.resultLabel}>Thời gian nộp</Text>
                <Text style={s.resultValue}>
                  {result?.submittedAt
                    ? new Date(result.submittedAt).toLocaleTimeString("vi-VN")
                    : "—"}
                </Text>
              </View>
            </View>
            <View style={s.modalActions}>
              <TouchableOpacity style={s.btnConfirm} onPress={() => navigation.replace("History")}>
                <Text style={s.btnConfirmText}>Thoát</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default QuizStart;

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f8fafc" },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { fontSize: 15, color: "#64748b" },

  /* Top bar */
  topbar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1e40af",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  sidebarToggle: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  topbarTitle: { flex: 1, fontSize: 15, fontWeight: "700", color: "#fff" },
  topbarRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  timer: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  timerWarning: { backgroundColor: "#fef3c7", borderColor: "#f59e0b" },
  timerDanger: { backgroundColor: "#fee2e2", borderColor: "#ef4444" },
  timerText: { fontSize: 14, fontWeight: "700", color: "#fff", letterSpacing: 1 },
  timerTextWarning: { color: "#92400e" },
  timerTextDanger: { color: "#991b1b" },
  submitBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: "#22c55e",
    borderRadius: 8,
  },
  submitBtnText: { fontSize: 14, fontWeight: "700", color: "#fff" },

  /* Questions */
  flatContent: { padding: 16, gap: 0 },
  questionCard: {
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  questionHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 14,
  },
  questionNum: { fontSize: 16, fontWeight: "700", color: "#1e40af" },
  questionTypeTag: { fontSize: 14, fontWeight: "600", color: "#6d28d9" },
  questionContent: { fontSize: 16, color: "#0f172a", lineHeight: 24, flex: 1 },

  /* Media */
  mediaImage: {
    borderRadius: 10,
    marginBottom: 14,
    backgroundColor: "#f8fafc",
    alignSelf: "center",
  },
  mediaVideo: {
    borderRadius: 10,
    marginBottom: 14,
    backgroundColor: "#000",
    alignSelf: "center",
    overflow: "hidden",
  },
  mediaPlaceholder: {
    borderRadius: 10,
    marginBottom: 14,
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderStyle: "dashed",
    padding: 20,
    alignItems: "center",
    gap: 8,
  },
  mediaPlaceholderText: { fontSize: 13, color: "#64748b", textAlign: "center" },
  mediaPlaceholderUrl: { fontSize: 11, color: "#94a3b8", textAlign: "center" },

  /* Audio */
  audioCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#eff6ff",
    borderWidth: 1.5,
    borderColor: "#bfdbfe",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  audioPlayBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#1e40af",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  audioInfo: { flex: 1, gap: 4 },
  audioTrack: {
    flexDirection: "row",
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  audioFill: { backgroundColor: "#1e40af", borderRadius: 2 },
  audioEmpty: { backgroundColor: "#bfdbfe", borderRadius: 2 },
  audioTimeRow: { flexDirection: "row", justifyContent: "space-between" },
  audioTime: { fontSize: 11, color: "#64748b" },
  audioNote: { fontSize: 11, color: "#94a3b8", position: "absolute", bottom: 4, right: 8 },

  /* Options */
  optionsList: { gap: 10 },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    backgroundColor: "#fff",
  },
  optionSelected: { borderColor: "#3b82f6", backgroundColor: "#eff6ff" },
  optionMultiSelected: { borderColor: "#6366f1", backgroundColor: "#f5f3ff" },
  optionCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: "#94a3b8",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  optionCircleSelected: { borderColor: "#3b82f6", backgroundColor: "#3b82f6" },
  optionBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#94a3b8",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  optionBoxSelected: { borderColor: "#6366f1", backgroundColor: "#6366f1" },
  optionLabel: { fontSize: 13, fontWeight: "700", color: "#64748b" },
  optionLabelSelected: { color: "#fff" },
  optionText: { fontSize: 15, color: "#1e293b", flex: 1, lineHeight: 22 },

  /* Short answer */
  textAnswer: {
    borderWidth: 2,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: "#1e293b",
    minHeight: 90,
    textAlignVertical: "top",
    backgroundColor: "#fff",
  },
  charCount: { fontSize: 12, color: "#94a3b8", textAlign: "right", marginTop: 4 },

  /* Sidebar */
  sidebarRoot: { flex: 1, flexDirection: "row", justifyContent: "flex-end" },
  sidebarBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  sidebar: { width: 280, backgroundColor: "#f0f4f8", flex: 1 },
  sidebarHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    backgroundColor: "#fff",
  },
  sidebarHeaderText: { fontSize: 14, fontWeight: "700", color: "#334155" },
  sidebarItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    backgroundColor: "#f8fafc",
  },
  sidebarItemActive: { backgroundColor: "#eff6ff", borderColor: "#3b82f6" },
  sidebarNum: {
    width: 28,
    height: 28,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  sidebarNumAnswered: { backgroundColor: "#22c55e" },
  sidebarNumUnanswered: { backgroundColor: "#e2e8f0" },
  sidebarNumText: { fontSize: 12, fontWeight: "700", color: "#fff" },
  sidebarInfo: { flex: 1, minWidth: 0 },
  sidebarItemLabel: { fontSize: 13, fontWeight: "600", color: "#334155", marginBottom: 2 },
  sidebarItemAnswer: { fontSize: 12, color: "#94a3b8" },
  sidebarItemAnswerDone: { color: "#16a34a", fontWeight: "600" },

  /* Modal */
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  modalBox: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: "100%",
    maxWidth: 380,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
    color: "#0f172a",
  },
  modalDesc: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 22,
  },
  modalActions: { flexDirection: "row", gap: 10 },
  btnCancel: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    alignItems: "center",
  },
  btnCancelText: { fontSize: 15, fontWeight: "600", color: "#475569" },
  btnConfirm: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#1e40af",
    alignItems: "center",
  },
  btnConfirmText: { fontSize: 15, fontWeight: "700", color: "#fff" },

  /* Result */
  resultBox: {
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    gap: 10,
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  resultLabel: { fontSize: 14, color: "#64748b" },
  resultValue: { fontSize: 15, fontWeight: "700", color: "#0f172a" },
  resultDivider: { height: 1, backgroundColor: "#e2e8f0" },
});
