import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useNavigation } from "@react-navigation/native";
import { goBack, navigate } from "../utils/NavigationUtils";
import { getAllHistory } from "../service/quiz.service";

const PAGE_SIZE = 10;

const History = () => {
  const navigation = useNavigation();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchHistory = async (page = 0) => {
    try {
      setLoading(true);
      const res = await getAllHistory(page, PAGE_SIZE);
      setHistory(res.data || []);
      setTotalPages(res.meta?.totalPages || 0);
      setCurrentPage(page);
    } catch (error) {
      console.error(error);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory(0);
  }, []);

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

  /* ── Empty state ── */
  const renderEmpty = () => (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIcon}>
        <Ionicons name="document-text-outline" size={28} color={BLUE} />
      </View>
      <Text style={styles.emptyTitle}>Chưa có lần làm bài nào</Text>
      <Text style={styles.emptySub}>Các bài kiểm tra bạn đã làm sẽ hiển thị ở đây</Text>
    </View>
  );

  /* ── Each history row ── */
  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      activeOpacity={item.allowReview ? 0.7 : 1}
      onPress={() => item.allowReview && navigation.navigate("QuizAttemptReview", { id: item.id })}
    >
      <View style={styles.itemBody}>
        <Text style={styles.itemTitle} numberOfLines={2}>
          {item.quizTitle}
        </Text>
        <View style={styles.itemRow}>
          <Text style={styles.itemScore}>{item.totalScore?.toFixed(2)} điểm</Text>
          <Text style={styles.itemSep}>·</Text>
          <Text style={styles.itemTime}>Nộp lúc: {formatDateTime(item.submittedAt)}</Text>
        </View>
      </View>

      {item.allowReview && (
        <Ionicons name="chevron-forward" size={18} color={BLUE} style={styles.itemArrow} />
      )}
    </TouchableOpacity>
  );

  /* ── Pagination ── */
  const renderPagination = () => {
    if (totalPages <= 1) return null;
    return (
      <View style={styles.pagination}>
        <TouchableOpacity
          style={[styles.pageBtn, currentPage === 0 && styles.pageBtnDisabled]}
          disabled={currentPage === 0}
          onPress={() => fetchHistory(currentPage - 1)}
        >
          <Ionicons name="chevron-back" size={16} color={currentPage === 0 ? "#c4cad4" : BLUE} />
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
          disabled={currentPage === totalPages - 1}
          onPress={() => fetchHistory(currentPage + 1)}
        >
          <Ionicons
            name="chevron-forward"
            size={16}
            color={currentPage === totalPages - 1 ? "#c4cad4" : BLUE}
          />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* ── Navbar (giống ClassDetail) ── */}
      <View style={styles.navbar}>
        <TouchableOpacity onPress={() => navigate("HomeScreen")} style={styles.navBack}>
          <Ionicons name="chevron-back" size={24} color={TEXT} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Lịch sử làm bài</Text>
        {/* placeholder để title căn giữa */}
        <View style={{ width: 36 }} />
      </View>

      {/* ── Content ── */}
      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={BLUE} />
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderPagination}
          contentContainerStyle={[
            styles.listContent,
            history.length === 0 && styles.listContentEmpty,
          ]}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        />
      )}
    </SafeAreaView>
  );
};

export default History;

/* ── Constants ── */
const BLUE = "#1a73e8";
const BLUE_LT = "#e8f0fe";
const TEXT = "#1a1a2e";
const MUTED = "#6b7280";
const BORDER = "#e5e7eb";

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8faff" },

  /* Navbar */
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
  navBack: { padding: 2 },
  navTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: "700",
    color: TEXT,
    textAlign: "center",
  },

  /* Loading */
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  /* List */
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  listContentEmpty: {
    flex: 1,
  },

  /* Empty */
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 8,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: BLUE_LT,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: TEXT,
  },
  emptySub: {
    fontSize: 14,
    color: MUTED,
    textAlign: "center",
    paddingHorizontal: 32,
  },

  /* Item */
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: 14,
  },
  itemBody: {
    flex: 1,
    gap: 4,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: TEXT,
    lineHeight: 20,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  itemScore: {
    fontSize: 14,
    fontWeight: "700",
    color: "#d4550b",
  },
  itemSep: {
    fontSize: 14,
    color: BORDER,
  },
  itemTime: {
    fontSize: 13,
    color: MUTED,
  },
  itemArrow: {
    opacity: 0.6,
  },

  /* Pagination */
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 16,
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
  pageBtnActive: {
    backgroundColor: BLUE,
    borderColor: BLUE,
  },
  pageBtnDisabled: {
    opacity: 0.4,
  },
  pageBtnText: {
    fontSize: 14,
    color: TEXT,
    fontWeight: "500",
  },
  pageBtnTextActive: {
    color: "#fff",
    fontWeight: "700",
  },
});
