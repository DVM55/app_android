import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Modal,
  Pressable,
  Linking,
  Alert,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { getDocumentsByClass } from "../service/document.service";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getFileIcon = (contentType) => {
  if (!contentType) return { name: "document-outline", color: "#6b7280" };
  if (contentType.startsWith("image")) return { name: "image-outline", color: "#16a34a" };
  if (contentType.startsWith("video")) return { name: "videocam-outline", color: "#ef4444" };
  if (contentType.startsWith("audio")) return { name: "musical-notes-outline", color: "#f59e0b" };
  if (contentType.includes("pdf")) return { name: "document-text-outline", color: "#ef4444" };
  if (contentType.includes("sheet") || contentType.includes("excel"))
    return { name: "grid-outline", color: "#16a34a" };
  if (contentType.includes("word") || contentType.includes("document"))
    return { name: "document-outline", color: "#1a73e8" };
  if (contentType.startsWith("text")) return { name: "code-outline", color: "#6b7280" };
  return { name: "document-outline", color: "#6b7280" };
};

const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("vi-VN");
};

// ─── Document Viewer Modal ────────────────────────────────────────────────────
const DocumentViewer = ({ file, onClose }) => {
  const { fileUrl, fileName, contentType } = file;
  const icon = getFileIcon(contentType);

  const handleOpenExternal = () => {
    Linking.openURL(fileUrl).catch(() => Alert.alert("Lỗi", "Không thể mở file này"));
  };

  const canPreview =
    contentType?.startsWith("image") ||
    contentType?.startsWith("video") ||
    contentType?.startsWith("audio") ||
    contentType?.includes("pdf");

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={vs.root}>
        {/* Header */}
        <View style={vs.header}>
          <View style={vs.headerLeft}>
            <Ionicons name={icon.name} size={20} color={icon.color} />
            <Text style={vs.title} numberOfLines={1}>
              {fileName}
            </Text>
          </View>
          <View style={vs.headerRight}>
            <TouchableOpacity onPress={onClose} style={vs.closeBtn}>
              <Ionicons name="close" size={22} color="#6b7280" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Body */}
        <View style={vs.body}>
          <View style={vs.unsupportedBox}>
            <Ionicons name={icon.name} size={64} color={icon.color} />
            <Text style={vs.unsupportedName} numberOfLines={2}>
              {fileName}
            </Text>
            <Text style={vs.unsupportedSub}>
              {canPreview
                ? 'Nhấn "Mở" để xem file trong trình duyệt'
                : "Không thể xem trước loại file này"}
            </Text>
            <TouchableOpacity style={vs.openBtn} onPress={handleOpenExternal}>
              <Ionicons name="open-outline" size={18} color="#fff" />
              <Text style={vs.openBtnText}>Mở file</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const vs = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f3f4f6" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    gap: 8,
  },
  headerLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minWidth: 0,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 0,
  },
  headerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "#d1d5db",
    backgroundColor: "#fff",
  },
  headerBtnText: { fontSize: 14, color: "#374151", fontWeight: "500" },
  closeBtn: { padding: 4 },
  body: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  unsupportedBox: {
    alignItems: "center",
    gap: 12,
    padding: 24,
  },
  unsupportedName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    textAlign: "center",
    marginTop: 4,
  },
  unsupportedSub: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
  },
  openBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 9,
    backgroundColor: "#1a73e8",
    marginTop: 4,
  },
  openBtnText: { fontSize: 15, fontWeight: "600", color: "#fff" },
});

// ─── Main Component ───────────────────────────────────────────────────────────
const Document = ({ classId }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [viewerFile, setViewerFile] = useState(null);
  const PAGE_SIZE = 10;

  const fetchFiles = async (page = 0) => {
    if (!classId) return;
    try {
      setLoading(true);
      const res = await getDocumentsByClass(classId, { page, size: PAGE_SIZE });
      setFiles(res.data || []);
      setTotalPages(res.meta?.totalPages || 0);
      setCurrentPage(page);
    } catch {
      setFiles([]);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles(0);
  }, [classId]);

  // ── Render item ──
  const renderItem = ({ item }) => {
    const icon = getFileIcon(item.contentType);
    return (
      <TouchableOpacity style={styles.row} onPress={() => setViewerFile(item)} activeOpacity={0.7}>
        <View style={styles.rowLeft}>
          <Ionicons name={icon.name} size={22} color={icon.color} style={styles.fileIcon} />
          <Text style={styles.fileName} numberOfLines={2}>
            {item.fileName}
          </Text>
        </View>
        <Text style={styles.fileDate}>{formatDate(item.updatedAt)}</Text>
      </TouchableOpacity>
    );
  };

  const ItemSeparator = () => <View style={styles.separator} />;

  // ── Pagination ──
  const renderPagination = () => {
    if (totalPages <= 1 || loading) return null;
    return (
      <View style={styles.pagination}>
        <TouchableOpacity
          style={[styles.pageBtn, currentPage === 0 && styles.pageBtnDisabled]}
          onPress={() => fetchFiles(currentPage - 1)}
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
            onPress={() => fetchFiles(i)}
          >
            <Text style={[styles.pageBtnText, currentPage === i && styles.pageBtnTextActive]}>
              {i + 1}
            </Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[styles.pageBtn, currentPage === totalPages - 1 && styles.pageBtnDisabled]}
          onPress={() => fetchFiles(currentPage + 1)}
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
        <Text style={styles.emptyIcon}>📂</Text>
        <Text style={styles.emptyTitle}>Chưa có tài liệu nào</Text>
      </View>
    );
  };

  // ── Header of list (column labels) ──
  const ListHeader = () =>
    files.length > 0 ? (
      <View style={styles.tableHead}>
        <Text style={styles.tableHeadText}>Tên tệp</Text>
        <Text style={[styles.tableHeadText, styles.tableHeadDate]}>Ngày sửa</Text>
      </View>
    ) : null;

  if (loading) {
    return (
      <View style={styles.loadingBox}>
        <ActivityIndicator size="large" color="#1a73e8" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={files}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ItemSeparatorComponent={ItemSeparator}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderPagination}
        contentContainerStyle={files.length === 0 ? styles.flatEmpty : styles.flatList}
        showsVerticalScrollIndicator={false}
      />

      {viewerFile && <DocumentViewer file={viewerFile} onClose={() => setViewerFile(null)} />}
    </View>
  );
};

export default Document;

const BLUE = "#1a73e8";
const BORDER = "#e5e7eb";
const TEXT = "#1a1a2e";
const MUTED = "#6b7280";

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },
  loadingBox: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 40 },

  /* Table */
  flatList: {
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: 12,
    overflow: "hidden",
  },
  flatEmpty: { flexGrow: 1 },

  tableHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#f9fafb",
    borderBottomWidth: 1.5,
    borderBottomColor: BORDER,
  },
  tableHeadText: { fontSize: 13, fontWeight: "600", color: MUTED },
  tableHeadDate: { width: 80, textAlign: "right" },

  /* Row */
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: "#fff",
  },
  rowLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minWidth: 0,
    marginRight: 10,
  },
  fileIcon: { flexShrink: 0 },
  fileName: { flex: 1, fontSize: 14, color: "#111827" },
  fileDate: { fontSize: 13, color: "#9ca3af", width: 80, textAlign: "right" },
  separator: { height: 1, backgroundColor: "#f3f4f6", marginHorizontal: 14 },

  /* Empty */
  emptyBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    gap: 8,
  },
  emptyIcon: { fontSize: 40 },
  emptyTitle: { fontSize: 15, fontWeight: "500", color: MUTED },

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
