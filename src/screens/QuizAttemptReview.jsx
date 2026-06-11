import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Image,
  useWindowDimensions,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useRoute, useNavigation } from "@react-navigation/native";
import Video from "react-native-video";
import { getQuizAttemptResult } from "../service/quiz.service";
import { explainQuestion } from "../service/question.service";

// ─── Constants ────────────────────────────────────────────────────────────────
const BLUE = "#1e40af";
const BLUE_LT = "#eff6ff";
const GREEN = "#6aaa64";
const RED = "#e53935";
const PURPLE = "#7c3aed";
const PURPLE_LT = "#faf5ff";
const GRAY = "#f0f0f0";
const TEXT = "#111827";
const MUTED = "#64748b";
const BORDER = "#f0f0f0";

// ─── QuestionMedia (same as QuizStart) ───────────────────────────────────────
const QuestionMedia = ({ mediaUrl, mediaType }) => {
  const { width } = useWindowDimensions();
  // scrollContent padding: 16*2=32, questionRow padding: 18*2=36 → total 68
  const mediaWidth = width - 68;

  if (!mediaUrl || !mediaType) return null;
  const type = mediaType.toUpperCase();

  if (type === "IMAGE") {
    return (
      <Image
        source={{ uri: mediaUrl }}
        style={[styles.mediaImage, { width: mediaWidth, height: mediaWidth * 0.6 }]}
        resizeMode="contain"
      />
    );
  }
  if (type === "VIDEO") {
    return (
      <Video
        source={{ uri: mediaUrl }}
        style={[styles.mediaVideo, { width: mediaWidth, height: mediaWidth * 0.56 }]}
        controls
        resizeMode="contain"
        paused
      />
    );
  }
  if (type === "AUDIO") {
    return <AudioCard uri={mediaUrl} />;
  }
  return null;
};

// ─── AudioCard (same as QuizStart) ───────────────────────────────────────────
const AudioCard = ({ uri }) => {
  const [paused, setPaused] = useState(true);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);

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
    <View style={styles.audioCard}>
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
      <TouchableOpacity
        style={styles.audioPlayBtn}
        onPress={() => setPaused((p) => !p)}
        activeOpacity={0.75}
      >
        <Ionicons name={paused ? "play" : "pause"} size={20} color="#fff" />
      </TouchableOpacity>
      <View style={styles.audioInfo}>
        <View style={styles.audioTrack}>
          <View style={[styles.audioFill, { flex: progress }]} />
          <View style={[styles.audioEmpty, { flex: Math.max(0, 1 - progress) }]} />
        </View>
        <View style={styles.audioTimeRow}>
          <Text style={styles.audioTime}>{formatSec(position)}</Text>
          <Text style={styles.audioTime}>{duration > 0 ? formatSec(duration) : "--:--"}</Text>
        </View>
      </View>
    </View>
  );
};

// ─── BoldText — renders **bold** markers inline ───────────────────────────────
const BoldText = ({ text, style }) => {
  if (!text) return null;
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return (
    <Text style={style}>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <Text key={i} style={{ fontWeight: "700" }}>
              {part.slice(2, -2)}
            </Text>
          );
        }
        return <Text key={i}>{part}</Text>;
      })}
    </Text>
  );
};

// ─── ExplanationPanel ─────────────────────────────────────────────────────────
const ExplanationPanel = ({ questionId }) => {
  const [state, setState] = useState("idle"); // idle | loading | success | error
  const [explanation, setExplanation] = useState(null);
  const [open, setOpen] = useState(false);

  const handleExplain = async () => {
    if (open) {
      setOpen(false);
      return;
    }
    if (explanation !== null) {
      setOpen(true);
      return;
    }
    setState("loading");
    setOpen(true);
    try {
      const res = await explainQuestion(questionId);
      setExplanation(res.data ?? null);
      setState("success");
    } catch {
      setState("error");
    }
  };

  return (
    <View style={styles.explanationWrap}>
      <TouchableOpacity
        style={[styles.explainBtn, open && styles.explainBtnActive]}
        onPress={handleExplain}
        disabled={state === "loading"}
        activeOpacity={0.75}
      >
        <Ionicons
          name="bulb-outline"
          size={14}
          color={open ? "#fff" : PURPLE}
          style={{ marginRight: 4 }}
        />
        <Text style={[styles.explainBtnText, open && styles.explainBtnTextActive]}>
          {state === "loading" ? "Vui lòng chờ..." : open ? "Ẩn giải thích" : "Giải thích câu này"}
        </Text>
        {state === "loading" && (
          <ActivityIndicator
            size="small"
            color={open ? "#fff" : PURPLE}
            style={{ marginLeft: 6 }}
          />
        )}
      </TouchableOpacity>

      {open && (state === "success" || state === "error") && (
        <View style={styles.explanationBox}>
          {state === "error" && (
            <View style={styles.explanationError}>
              <Ionicons name="alert-circle-outline" size={16} color={RED} />
              <Text style={styles.explanationErrorText}>
                Không thể tải giải thích. Vui lòng thử lại.
              </Text>
            </View>
          )}
          {state === "success" && explanation && (
            <>
              <View style={styles.explanationHeader}>
                <Ionicons name="bulb" size={14} color={PURPLE} />
                <Text style={styles.explanationHeaderText}>GIẢI THÍCH</Text>
              </View>
              <BoldText text={explanation} style={styles.explanationText} />
            </>
          )}
          {state === "success" && !explanation && (
            <Text style={styles.explanationEmpty}>Không có giải thích cho câu này.</Text>
          )}
        </View>
      )}
    </View>
  );
};

// ─── OptionItem ───────────────────────────────────────────────────────────────
const OptionItem = ({ opt, isSelected, isCorrect }) => {
  let bg = GRAY;
  let textColor = "#374151";
  let circleBg = "transparent";
  let circleBorder = "#aaa";

  if (isCorrect) {
    bg = GREEN;
    textColor = "#fff";
    circleBg = "#fff";
    circleBorder = "#fff";
  }
  if (isSelected && !isCorrect) {
    bg = RED;
    textColor = "#fff";
    circleBg = "#111";
    circleBorder = "#111";
  }
  if (isSelected && isCorrect) {
    circleBg = "#111";
    circleBorder = "#111";
  }

  return (
    <View style={[styles.optionItem, { backgroundColor: bg }]}>
      <View
        style={[styles.optionCircle, { backgroundColor: circleBg, borderColor: circleBorder }]}
      />
      <Text style={[styles.optionText, { color: textColor }]}>{opt.optionText}</Text>
    </View>
  );
};

// ─── QuestionRow ──────────────────────────────────────────────────────────────
const QuestionRow = ({ question, index, isLast }) => {
  const isMultiple = question.questionType === "MULTIPLE_CHOICE";
  const isShort = question.questionType === "SHORT_ANSWER";
  const selectedSet = new Set(question.selectedOptionIds ?? []);
  const correct = question.isCorrect;
  const correctOptionIds = new Set(
    question.options?.filter((o) => o.isCorrect).map((o) => o.id) ?? [],
  );

  const getMultipleChoiceLabel = () => {
    if (selectedSet.size === 0) return "Chưa chọn đáp án";
    const hasWrong = [...selectedSet].some((id) => !correctOptionIds.has(id));
    if (hasWrong) return "Trả lời sai";
    if (selectedSet.size < correctOptionIds.size) return "Chọn thiếu đáp án";
    return "Trả lời sai";
  };

  return (
    <View style={[styles.questionRow, isLast && { borderBottomWidth: 0 }]}>
      {/* Header */}
      <View style={styles.questionHeaderRow}>
        <Text style={styles.questionNum}>Câu {index + 1}: </Text>
        {isMultiple && <Text style={styles.questionTag}>(Chọn nhiều đáp án) </Text>}
        {isShort && <Text style={styles.questionTag}>(Trả lời ngắn) </Text>}
        {question.score != null && (
          <Text style={styles.questionTag}>(Đúng đạt {question.score} điểm) </Text>
        )}
        {question.content ? <Text style={styles.questionContent}>{question.content}</Text> : null}
      </View>

      {/* Media */}
      <QuestionMedia mediaUrl={question.mediaUrl} mediaType={question.mediaType} />

      {/* Options (non-short) */}
      {!isShort && question.options?.length > 0 && (
        <View style={styles.optionsList}>
          {!correct && (
            <Text style={styles.wrongLabel}>
              {isMultiple
                ? getMultipleChoiceLabel()
                : selectedSet.size > 0
                ? "Trả lời sai"
                : "Chưa chọn đáp án"}
            </Text>
          )}
          {question.options.map((opt) => (
            <OptionItem
              key={opt.id}
              opt={opt}
              isSelected={selectedSet.has(opt.id)}
              isCorrect={opt.isCorrect}
            />
          ))}
        </View>
      )}

      {/* Short answer */}
      {isShort && (
        <View style={styles.shortWrap}>
          {!correct && (
            <Text style={styles.wrongLabel}>
              {question.answeredText ? "Trả lời sai" : "Chưa trả lời"}
            </Text>
          )}
          {question.answeredText && (
            <>
              <Text style={styles.answerLabel}>Đáp án của bạn:</Text>
              <View style={[styles.shortAnswerBox, { backgroundColor: correct ? GREEN : RED }]}>
                <Text style={styles.shortAnswerText}>{question.answeredText}</Text>
              </View>
            </>
          )}
          {!correct && question.correctAnswers?.length > 0 && (
            <>
              <Text style={styles.answerLabel}>Đáp án chấp nhận:</Text>
              {question.correctAnswers.map((ans) => (
                <View key={ans.id} style={[styles.shortAnswerBox, { backgroundColor: GREEN }]}>
                  <Text style={styles.shortAnswerText}>{ans.answer}</Text>
                </View>
              ))}
            </>
          )}
        </View>
      )}

      {/* Explanation */}
      <ExplanationPanel questionId={question.id} />
    </View>
  );
};

// ─── Main Screen ──────────────────────────────────────────────────────────────
const QuizAttemptReview = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { id: attemptId } = route.params ?? {};

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getQuizAttemptResult(attemptId);
        setData(res.data ?? []);
      } catch {
        setError("Không thể tải kết quả bài làm.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [attemptId]);

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={BLUE} />
        <Text style={styles.loadingText}>Đang tải kết quả...</Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.centered}>
        <Ionicons name="warning-outline" size={40} color={RED} />
        <Text style={[styles.loadingText, { color: RED, textAlign: "center", marginTop: 8 }]}>
          {error}
        </Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Quay lại</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      {/* Topbar */}
      <View style={styles.topbar}>
        <View style={{ width: 36 }} />
        <Text style={styles.topbarTitle}>Xem lại</Text>
        <TouchableOpacity style={styles.topbarClose} onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={20} color={MUTED} />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {data.length > 0 ? (
          <View style={styles.card}>
            {data.map((q, idx) => (
              <QuestionRow key={q.id} question={q} index={idx} isLast={idx === data.length - 1} />
            ))}
          </View>
        ) : (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyText}>Không có dữ liệu.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default QuizAttemptReview;

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f5f5f7" },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { fontSize: 15, color: MUTED },

  /* Topbar */
  topbar: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  topbarTitle: { fontSize: 16, fontWeight: "700", color: TEXT },
  topbarClose: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },

  /* Scroll */
  scrollContent: { padding: 16, paddingBottom: 40 },

  /* Card wrapper */
  card: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e9ecef",
    borderRadius: 4,
    overflow: "hidden",
  },

  /* Question row */
  questionRow: {
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  questionHeaderRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    marginBottom: 10,
    gap: 2,
  },
  questionNum: { fontSize: 16, fontWeight: "500", color: TEXT },
  questionTag: { fontSize: 14, color: PURPLE },
  questionContent: { fontSize: 16, color: TEXT, lineHeight: 24, flex: 1 },

  /* Media (shared with QuizStart) */
  mediaImage: {
    borderRadius: 10,
    marginBottom: 12,
    backgroundColor: "#f8fafc",
    alignSelf: "center",
  },
  mediaVideo: {
    borderRadius: 10,
    marginBottom: 12,
    backgroundColor: "#000",
    alignSelf: "center",
    overflow: "hidden",
  },

  /* Audio (shared with QuizStart) */
  audioCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#eff6ff",
    borderWidth: 1.5,
    borderColor: "#bfdbfe",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    maxWidth: "100%",
    alignSelf: "stretch",
  },
  audioPlayBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  audioInfo: { flex: 1, gap: 4 },
  audioTrack: { flexDirection: "row", height: 4, borderRadius: 2, overflow: "hidden" },
  audioFill: { backgroundColor: BLUE, borderRadius: 2 },
  audioEmpty: { backgroundColor: "#bfdbfe", borderRadius: 2 },
  audioTimeRow: { flexDirection: "row", justifyContent: "space-between" },
  audioTime: { fontSize: 11, color: MUTED },

  /* Options */
  optionsList: { gap: 8 },
  wrongLabel: { fontSize: 14, color: RED, fontWeight: "500", marginBottom: 4 },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: 8,
  },
  optionCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    flexShrink: 0,
  },
  optionText: { fontSize: 16, fontWeight: "500", flex: 1 },

  /* Short answer */
  shortWrap: { gap: 8 },
  answerLabel: { fontSize: 16, fontWeight: "600", color: PURPLE, marginTop: 4 },
  shortAnswerBox: { borderRadius: 8, padding: 10 },
  shortAnswerText: { fontSize: 16, color: "#fff", fontWeight: "500" },

  /* Explanation */
  explanationWrap: { marginTop: 14 },
  explainBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: PURPLE,
    backgroundColor: "#fff",
  },
  explainBtnActive: { backgroundColor: PURPLE },
  explainBtnText: { fontSize: 13, fontWeight: "600", color: PURPLE },
  explainBtnTextActive: { color: "#fff" },
  explanationBox: {
    marginTop: 10,
    padding: 14,
    borderRadius: 10,
    backgroundColor: PURPLE_LT,
    borderWidth: 1.5,
    borderColor: "#e9d8fd",
  },
  explanationError: { flexDirection: "row", alignItems: "center", gap: 8 },
  explanationErrorText: { fontSize: 14, color: RED, flex: 1 },
  explanationHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  explanationHeaderText: {
    fontSize: 13,
    fontWeight: "700",
    color: PURPLE,
    letterSpacing: 0.5,
  },
  explanationText: { fontSize: 15, color: "#374151", lineHeight: 24 },
  explanationEmpty: { fontSize: 14, color: MUTED },

  /* Back button (error state) */
  backBtn: {
    marginTop: 8,
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "#e9ecef",
    backgroundColor: "#fff",
  },
  backBtnText: { fontSize: 15, color: "#374151" },

  /* Empty */
  emptyWrap: { alignItems: "center", paddingVertical: 48 },
  emptyText: { fontSize: 16, color: "#9ca3af" },
});
