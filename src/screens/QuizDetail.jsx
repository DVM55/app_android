import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useRoute, useNavigation } from "@react-navigation/native";
import { goBack } from "../utils/NavigationUtils";
import { getQuizDetailById, getQuizHistoryResult } from "../service/quiz.service";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatDateTime = (dt) => {
  if (!dt) return "—";
  return new Date(dt).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDuration = (minutes) => {
  if (!minutes) return "—";
  if (minutes < 60) return `${minutes} phút`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h} giờ ${m} phút` : `${h} giờ`;
};

const PAGE_SIZE = 10;

// ─── Main Component ───────────────────────────────────────────────────────────
const QuizDetail = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { id } = route.params ?? {};

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);

  const [history, setHistory] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await getQuizDetailById(id);
        setQuiz(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [id]);

  const fetchHistory = async (page = 0) => {
    try {
      setHistoryLoading(true);
      const res = await getQuizHistoryResult(id, page, PAGE_SIZE);
      setHistory(res.data || []);
      setTotalPages(res.meta?.totalPages || 0);
      setTotalElements(res.meta?.totalItems || 0);
      setCurrentPage(page);
    } catch (err) {
      console.error(err);
      setHistory([]);
      setTotalPages(0);
      setTotalElements(0);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchHistory(0);
  }, [id]);

  // ── Loading ──
  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={BLUE} />
      </SafeAreaView>
    );
  }

  // ── Not found ──
  if (!quiz) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.navbar}>
          <TouchableOpacity onPress={goBack} style={styles.navBack}>
            <Ionicons name="chevron-back" size={24} color={TEXT} />
          </TouchableOpacity>
          <Text style={styles.navTitle} numberOfLines={1}>
            Chi tiết bài kiểm tra
          </Text>
          <View style={{ width: 32 }} />
        </View>
        <View style={styles.centered}>
          <View style={styles.emptyIconBox}>
            <Ionicons name="search-outline" size={24} color={BLUE} />
          </View>
          <Text style={styles.emptyTitle}>Không tìm thấy bài kiểm tra</Text>
          <Text style={styles.emptySub}>Bài kiểm tra không tồn tại hoặc đã bị xoá</Text>
        </View>
      </SafeAreaView>
    );
  }

  const now = new Date();
  const isExpired = quiz.endTime && new Date(quiz.endTime) < now;
  const canStart = !isExpired && (quiz?.maxAttempts == null || totalElements < quiz.maxAttempts);

  const INFO_ROWS = [
    {
      icon: "time-outline",
      label: "Thời gian làm bài",
      value: formatDuration(quiz.durationMinutes),
    },
    {
      icon: "repeat-outline",
      label: "Số lần làm tối đa",
      value: quiz.maxAttempts != null ? `${quiz.maxAttempts} lần` : "Không giới hạn",
    },
    {
      icon: "calendar-outline",
      label: "Thời gian bắt đầu",
      value: formatDateTime(quiz.startTime),
    },
    {
      icon: "calendar-clear-outline",
      label: "Thời gian kết thúc",
      value: formatDateTime(quiz.endTime),
    },
  ];

  // ── Pagination ──
  const renderPagination = () => {
    if (totalPages <= 1) return null;
    return (
      <View style={styles.pagination}>
        <TouchableOpacity
          style={[styles.pageBtn, currentPage === 0 && styles.pageBtnDisabled]}
          onPress={() => fetchHistory(currentPage - 1)}
          disabled={currentPage === 0}
        >
          <Ionicons name="chevron-back" size={16} color={currentPage === 0 ? "#d1d5db" : TEXT} />
        </TouchableOpacity>

        {[...Array(totalPages)].map((_, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.pageBtn, currentPage === i && styles.pageBtnActive]}
            onPress={() => fetchHistory(i)}
          >
            <Text style={[styles.pageBtnText, currentPage === i && styles.pageBtnTextActive]}>
              {i + 1}
            </Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[styles.pageBtn, currentPage === totalPages - 1 && styles.pageBtnDisabled]}
          onPress={() => fetchHistory(currentPage + 1)}
          disabled={currentPage === totalPages - 1}
        >
          <Ionicons
            name="chevron-forward"
            size={16}
            color={currentPage === totalPages - 1 ? "#d1d5db" : TEXT}
          />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* ── Navbar ── */}
      <View style={styles.navbar}>
        <TouchableOpacity onPress={goBack} style={styles.navBack}>
          <Ionicons name="chevron-back" size={24} color={TEXT} />
        </TouchableOpacity>
        <Text style={styles.navTitle} numberOfLines={1}>
          {quiz.title}
        </Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Banner ── */}
        <View style={styles.bannerCard}>
          {!!quiz.description && <Text style={styles.bannerDesc}>{quiz.description}</Text>}

          {isExpired ? (
            <View style={[styles.startBtn, styles.startBtnDisabled]}>
              <Ionicons name="time-outline" size={16} color="#9ca3af" />
              <Text style={styles.startBtnTextDisabled}>Hết hạn</Text>
            </View>
          ) : canStart ? (
            <TouchableOpacity
              style={styles.startBtn}
              onPress={() => navigation.navigate("QuizStart", { id })}
              activeOpacity={0.85}
            >
              <Ionicons name="play-outline" size={16} color="#fff" />
              <Text style={styles.startBtnText}>{totalElements > 0 ? "Làm lại" : "Làm bài"}</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* ── Info grid ── */}
        <View style={styles.infoGrid}>
          {INFO_ROWS.map((row) => (
            <View key={row.label} style={styles.infoCell}>
              <Ionicons name={row.icon} size={18} color={BLUE} />
              <Text style={styles.infoCellLabel}>{row.label}</Text>
              <Text style={styles.infoCellValue}>{row.value}</Text>
            </View>
          ))}
        </View>

        {/* ── Lịch sử làm bài ── */}
        <View style={styles.section}>
          <View style={styles.sectionTitle}>
            <Ionicons name="time-outline" size={16} color={BLUE} />
            <Text style={styles.sectionTitleText}>Lịch sử làm bài</Text>
          </View>

          {historyLoading ? (
            <ActivityIndicator size="small" color={BLUE} style={{ marginVertical: 20 }} />
          ) : history.length === 0 ? (
            <View style={styles.emptyBox}>
              <View style={styles.emptyIconBox}>
                <Ionicons name="document-outline" size={24} color={BLUE} />
              </View>
              <Text style={styles.emptyTitle}>Chưa có lần làm bài nào</Text>
              <Text style={styles.emptySub}>Nhấn làm bài để bắt đầu lần đầu tiên</Text>
            </View>
          ) : (
            <>
              {history.map((attempt, idx) => (
                <TouchableOpacity
                  key={attempt.id}
                  style={[styles.historyItem, attempt.allowReview && styles.historyItemClickable]}
                  onPress={() =>
                    attempt.allowReview &&
                    navigation.navigate("QuizAttemptReview", { id: attempt.id })
                  }
                  activeOpacity={attempt.allowReview ? 0.75 : 1}
                >
                  {/* Index badge */}
                  <View style={styles.historyIndex}>
                    <Text style={styles.historyIndexText}>
                      #{currentPage * PAGE_SIZE + idx + 1}
                    </Text>
                  </View>

                  {/* Info */}
                  <View style={styles.historyInfo}>
                    <Text style={styles.historyScore}>{attempt.totalScore?.toFixed(2)} điểm</Text>
                    <Text style={styles.historyTime}>
                      Thời gian nộp: {formatDateTime(attempt.submittedAt)}
                    </Text>
                    <Text style={styles.historyDetail}>
                      {attempt.correctCount}/{attempt.totalQuestions} câu đúng
                    </Text>
                  </View>

                  {attempt.allowReview && (
                    <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
                  )}
                </TouchableOpacity>
              ))}

              {renderPagination()}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default QuizDetail;

const BLUE = "#1a73e8";
const BLUE_LT = "#e8f0fe";
const TEXT = "#1a1a2e";
const MUTED = "#6b7280";
const BORDER = "#e5e7eb";

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8faff" },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 24,
  },

  /* Navbar — giống ClassDetail */
  navbar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
    gap: 8,
  },
  navBack: { padding: 2, width: 32 },
  navTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: "700",
    color: TEXT,
    textAlign: "center",
  },

  scroll: { flex: 1 },
  scrollContent: { padding: 14, gap: 16 },

  /* Banner */
  bannerCard: {
    gap: 10,
  },
  bannerDesc: { fontSize: 15, color: MUTED, lineHeight: 20 },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 18,
    paddingVertical: 9,
    backgroundColor: BLUE,
    borderRadius: 9,
    marginTop: 4,
  },
  startBtnDisabled: { backgroundColor: "#f3f4f6" },
  startBtnText: { fontSize: 15, fontWeight: "600", color: "#fff" },
  startBtnTextDisabled: { fontSize: 15, fontWeight: "600", color: "#9ca3af" },

  /* Info grid */
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  infoCell: {
    width: "47.5%",
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: BORDER,
    padding: 14,
    gap: 4,
  },
  infoCellLabel: { fontSize: 15, fontWeight: "500", color: MUTED, marginTop: 2 },
  infoCellValue: { fontSize: 14, fontWeight: "600", color: TEXT },

  /* Section */
  section: { gap: 10 },
  sectionTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sectionTitleText: { fontSize: 15, fontWeight: "700", color: BLUE },

  /* History item */
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: 12,
  },
  historyItemClickable: { borderColor: BORDER },
  historyIndex: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: BLUE_LT,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  historyIndexText: { fontSize: 13, fontWeight: "700", color: BLUE },
  historyInfo: { flex: 1, minWidth: 0, gap: 2 },
  historyScore: { fontSize: 15, fontWeight: "700", color: "#d4550b" },
  historyTime: { fontSize: 13, color: TEXT },
  historyDetail: { fontSize: 13, color: MUTED },

  /* Empty */
  emptyBox: { alignItems: "center", paddingVertical: 32, gap: 8 },
  emptyIconBox: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: BLUE_LT,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 15, fontWeight: "600", color: TEXT },
  emptySub: { fontSize: 14, color: MUTED, textAlign: "center" },

  /* Pagination */
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 4,
    paddingTop: 8,
  },
  pageBtn: {
    minWidth: 34,
    height: 34,
    paddingHorizontal: 8,
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: 7,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  pageBtnActive: { backgroundColor: BLUE, borderColor: BLUE },
  pageBtnDisabled: { opacity: 0.4 },
  pageBtnText: { fontSize: 14, color: TEXT },
  pageBtnTextActive: { color: "#fff", fontWeight: "600" },
});
