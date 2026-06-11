import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { navigate } from "../utils/NavigationUtils";
import { getQuizByClassId } from "../service/quiz.service";

const PAGE_SIZE = 10;

const Quiz = ({ classId }) => {
  const [quizzes, setQuizzes] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchQuizzes = async (page = 0) => {
    try {
      setLoading(true);
      const res = await getQuizByClassId(classId, page, PAGE_SIZE);
      setQuizzes(res.data || []);
      setTotalPages(res.meta?.totalPages || 0);
      setTotalElements(res.meta?.totalItems || 0);
      setCurrentPage(page);
    } catch (err) {
      console.error(err);
      setQuizzes([]);
      setTotalPages(0);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuizzes(0);
  }, [classId]);

  // ── Render item ──
  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => navigate("QuizDetail", { id: item.id })}
      activeOpacity={0.75}
    >
      {/* Icon */}
      <View style={styles.itemIcon}>
        <Ionicons name="journal-outline" size={20} color="#1a73e8" />
      </View>

      {/* Info */}
      <View style={styles.itemInfo}>
        {/* Badge */}
        {item.submitted ? (
          <View style={styles.badgeRow}>
            <Ionicons name="checkmark-circle" size={14} color="#b013ee" />
            <Text style={styles.badgeSubmitted}>Đã nộp</Text>
          </View>
        ) : (
          <View style={styles.badgeRow}>
            <Ionicons name="time-outline" size={14} color="#92400e" />
            <Text style={styles.badgePending}>Chưa nộp</Text>
          </View>
        )}

        <Text style={styles.itemTitle} numberOfLines={1}>
          {item.quizTitle}
        </Text>
        <Text style={styles.itemDesc} numberOfLines={1}>
          {item.quizDescription || "Không có mô tả"}
        </Text>
      </View>

      {/* Arrow */}
      <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
    </TouchableOpacity>
  );

  // ── Pagination ──
  const renderPagination = () => {
    if (totalPages <= 1 || loading) return null;
    return (
      <View style={styles.pagination}>
        <TouchableOpacity
          style={[styles.pageBtn, currentPage === 0 && styles.pageBtnDisabled]}
          onPress={() => fetchQuizzes(currentPage - 1)}
          disabled={currentPage === 0}
        >
          <Ionicons
            name="chevron-back"
            size={16}
            color={currentPage === 0 ? "#d1d5db" : "#1a1a2e"}
          />
        </TouchableOpacity>

        {[...Array(totalPages)].map((_, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.pageBtn, currentPage === i && styles.pageBtnActive]}
            onPress={() => fetchQuizzes(i)}
          >
            <Text style={[styles.pageBtnText, currentPage === i && styles.pageBtnTextActive]}>
              {i + 1}
            </Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[styles.pageBtn, currentPage === totalPages - 1 && styles.pageBtnDisabled]}
          onPress={() => fetchQuizzes(currentPage + 1)}
          disabled={currentPage === totalPages - 1}
        >
          <Ionicons
            name="chevron-forward"
            size={16}
            color={currentPage === totalPages - 1 ? "#d1d5db" : "#1a1a2e"}
          />
        </TouchableOpacity>
      </View>
    );
  };

  // ── Empty ──
  const renderEmpty = () => {
    if (loading) return null;
    return (
      <View style={styles.emptyBox}>
        <Ionicons name="journal-outline" size={36} color="#d1d5db" />
        <Text style={styles.emptyText}>Không có bài kiểm tra nào</Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingBox}>
        <ActivityIndicator size="large" color="#1a73e8" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Result count */}
      {totalElements > 0 && <Text style={styles.resultCount}>{totalElements} bài kiểm tra</Text>}

      <FlatList
        data={quizzes}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderPagination}
        contentContainerStyle={quizzes.length === 0 ? styles.flatEmpty : styles.flatList}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

export default Quiz;

const BLUE = "#1a73e8";
const BLUE_LT = "#e8f0fe";
const BORDER = "#e5e7eb";
const TEXT = "#1a1a2e";
const MUTED = "#6b7280";

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },
  loadingBox: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 40 },

  resultCount: { fontSize: 14, color: MUTED, marginBottom: 10 },

  flatList: { gap: 10 },
  flatEmpty: { flexGrow: 1 },

  /* Item */
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: 12,
  },

  itemIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: BLUE_LT,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  itemInfo: { flex: 1, minWidth: 0 },

  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 2,
  },
  badgeSubmitted: { fontSize: 13, fontWeight: "600", color: "#b013ee" },
  badgePending: { fontSize: 13, fontWeight: "600", color: "#92400e" },

  itemTitle: { fontSize: 15, fontWeight: "600", color: TEXT, marginBottom: 2 },
  itemDesc: { fontSize: 13, color: MUTED },

  /* Empty */
  emptyBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    gap: 8,
  },
  emptyText: { fontSize: 15, fontWeight: "500", color: MUTED },

  /* Pagination */
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 4,
    paddingVertical: 14,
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
