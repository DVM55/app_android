import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { getClassMembers } from "../service/class.service";

const DEFAULT_AVATAR = {
  uri: "https://ui-avatars.com/api/?background=e8f0fe&color=1a73e8&size=80",
};
const PAGE_SIZE = 10;

const FILTER_OPTIONS = [
  { value: "username", label: "Theo tên" },
  { value: "email", label: "Theo email" },
];

const ClassMember = ({ classId }) => {
  const [students, setStudents] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [searchBy, setSearchBy] = useState("username");
  const [showFilter, setShowFilter] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);

  const debounceRef = useRef(null);
  const isFirstLoad = useRef(true);

  // ── Fetch ──
  const fetchMembers = useCallback(
    async (page = 0, keyword = "", by = searchBy) => {
      try {
        setLoading(true);
        const res = await getClassMembers(classId, {
          page,
          size: PAGE_SIZE,
          username: by === "username" ? keyword : "",
          email: by === "email" ? keyword : "",
        });
        setStudents(res.data || []);
        setTotalPages(res.meta?.totalPages || 0);
        setTotalElements(res.meta?.totalItems || 0);
        setCurrentPage(page);
      } catch (err) {
        console.error(err);
        setStudents([]);
        setTotalPages(0);
        setTotalElements(0);
      } finally {
        setLoading(false);
      }
    },
    [classId, searchBy],
  );

  // First load
  useEffect(() => {
    fetchMembers(0, "");
  }, [classId]);

  // Debounce search
  useEffect(() => {
    if (isFirstLoad.current) {
      isFirstLoad.current = false;
      return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchMembers(0, searchInput, searchBy);
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [searchInput, searchBy]);

  // ── Render item ──
  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <Image
        source={item.avatarUrl ? { uri: item.avatarUrl } : DEFAULT_AVATAR}
        style={styles.avatar}
        defaultSource={DEFAULT_AVATAR}
      />
      <View style={styles.itemInfo}>
        <Text style={styles.itemName} numberOfLines={1}>
          {item.username}
        </Text>
        <Text style={styles.itemEmail} numberOfLines={1}>
          {item.email}
        </Text>
      </View>
    </View>
  );

  // ── Separator ──
  const ItemSeparator = () => <View style={styles.separator} />;

  // ── Pagination ──
  const renderPagination = () => {
    if (totalPages <= 1 || loading) return null;
    return (
      <View style={styles.pagination}>
        <TouchableOpacity
          style={[styles.pageBtn, currentPage === 0 && styles.pageBtnDisabled]}
          onPress={() => fetchMembers(currentPage - 1, searchInput)}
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
            onPress={() => fetchMembers(i, searchInput)}
          >
            <Text style={[styles.pageBtnText, currentPage === i && styles.pageBtnTextActive]}>
              {i + 1}
            </Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[styles.pageBtn, currentPage === totalPages - 1 && styles.pageBtnDisabled]}
          onPress={() => fetchMembers(currentPage + 1, searchInput)}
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
        <Ionicons name="people-outline" size={36} color="#d1d5db" />
        <Text style={styles.emptyTitle}>
          {searchInput ? "Không tìm thấy kết quả" : "Không có thành viên nào"}
        </Text>
        {!!searchInput && <Text style={styles.emptySub}>Thử tìm với từ khóa khác nhé</Text>}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* ── Search Bar ── */}
      <View style={styles.searchBar}>
        <View style={styles.inputWrap}>
          <Ionicons name="search-outline" size={16} color="#9ca3af" style={styles.searchIcon} />
          <TextInput
            style={styles.input}
            placeholder={searchBy === "username" ? "Tìm theo tên..." : "Tìm theo email..."}
            placeholderTextColor="#9ca3af"
            value={searchInput}
            onChangeText={setSearchInput}
          />
          {!!searchInput && (
            <TouchableOpacity onPress={() => setSearchInput("")} style={styles.clearBtn}>
              <Ionicons name="close-circle" size={17} color="#9ca3af" />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter button */}
        <TouchableOpacity
          style={[styles.filterBtn, showFilter && styles.filterBtnActive]}
          onPress={() => setShowFilter(true)}
        >
          <Ionicons
            name="options-outline"
            size={18}
            color={showFilter || searchBy !== "username" ? "#1a73e8" : "#6b7280"}
          />
          <Text
            style={[
              styles.filterBtnText,
              (showFilter || searchBy !== "username") && styles.filterBtnTextActive,
            ]}
          >
            Lọc
          </Text>
          {searchBy !== "username" && <View style={styles.filterDot} />}
        </TouchableOpacity>
      </View>

      {/* ── Result count ── */}
      {!loading && totalElements > 0 && (
        <Text style={styles.resultCount}>{totalElements} kết quả tìm thấy</Text>
      )}

      {/* ── List ── */}
      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#1a73e8" />
        </View>
      ) : (
        <FlatList
          data={students}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          ItemSeparatorComponent={ItemSeparator}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderPagination}
          contentContainerStyle={students.length === 0 ? styles.flatEmpty : styles.flatList}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* ── Filter Modal ── */}
      <Modal
        visible={showFilter}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFilter(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setShowFilter(false)} />
        <View style={styles.filterModalWrap}>
          <View style={styles.filterModal}>
            <Text style={styles.filterTitle}>Tìm kiếm theo</Text>
            {FILTER_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={[styles.filterOption, searchBy === opt.value && styles.filterOptionActive]}
                onPress={() => {
                  setSearchBy(opt.value);
                  setSearchInput("");
                  setShowFilter(false);
                }}
              >
                {searchBy === opt.value && (
                  <Ionicons name="checkmark" size={16} color="#1a73e8" style={{ marginRight: 6 }} />
                )}
                <Text
                  style={[
                    styles.filterOptionText,
                    searchBy === opt.value && styles.filterOptionTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ClassMember;

const BLUE = "#1a73e8";
const BLUE_LT = "#e8f0fe";
const MUTED = "#6b7280";
const BORDER = "#e5e7eb";
const TEXT = "#1a1a2e";

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },

  /* Search */
  searchBar: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
    alignItems: "center",
  },
  inputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  searchIcon: { marginRight: 6 },
  input: {
    flex: 1,
    fontSize: 15,
    color: TEXT,
    paddingVertical: 9,
  },
  clearBtn: { padding: 2 },

  /* Filter button */
  filterBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: 8,
    backgroundColor: "#fff",
    position: "relative",
  },
  filterBtnActive: { borderColor: BLUE, backgroundColor: BLUE_LT },
  filterBtnText: { fontSize: 15, color: MUTED, fontWeight: "500" },
  filterBtnTextActive: { color: BLUE },
  filterDot: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 7,
    height: 7,
    backgroundColor: BLUE,
    borderRadius: 4,
  },

  /* Result count */
  resultCount: { fontSize: 14, color: MUTED, marginBottom: 8 },

  /* Loading */
  loadingBox: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 40 },

  /* List */
  flatList: {
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: 12,
    overflow: "hidden",
  },
  flatEmpty: { flexGrow: 1 },

  /* Item */
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 12,
    backgroundColor: "#fff",
  },
  separator: { height: 1, backgroundColor: "#f3f4f6", marginHorizontal: 14 },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: BLUE_LT,
  },
  itemInfo: { flex: 1, minWidth: 0 },
  itemName: { fontSize: 15, fontWeight: "600", color: TEXT, marginBottom: 2 },
  itemEmail: { fontSize: 13, color: MUTED },

  /* Empty */
  emptyBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    gap: 8,
  },
  emptyTitle: { fontSize: 15, fontWeight: "500", color: MUTED, marginTop: 4 },
  emptySub: { fontSize: 13, color: "#9ca3af" },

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

  /* Backdrop */
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
  },

  /* Filter Modal */
  filterModalWrap: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 16,
  },
  filterModal: {
    backgroundColor: "#fff",
    borderRadius: 14,
    overflow: "hidden",
    paddingBottom: 8,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
  },
  filterTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#9ca3af",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },
  filterOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  filterOptionActive: { backgroundColor: BLUE_LT },
  filterOptionText: { fontSize: 15, color: TEXT },
  filterOptionTextActive: { color: BLUE, fontWeight: "600" },
});
