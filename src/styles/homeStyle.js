import { StyleSheet, Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

export const styles = StyleSheet.create({
  /* ─── Header (giữ nguyên, không đổi) ─── */
  header: {
    backgroundColor: "#FFFFFF",
    paddingBottom: 10,
    paddingHorizontal: 20,
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 6,
    backgroundColor: "#fff",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarWrapper: {
    position: "relative",
    marginRight: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#ccc",
  },
  onlineDot: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#4CAF50",
    borderWidth: 2,
    borderColor: "#fff",
  },
  greeting: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  notificationButton: {
    padding: 8,
    backgroundColor: "#f0f0f0",
    borderRadius: 10,
  },

  /* ─── Search Section (tách riêng khỏi header) ─── */
  searchSection: {
    backgroundColor: "#f5f6fa",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#ececec",
    marginBottom: 8,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    paddingHorizontal: 10,
    height: 42,
  },
  searchIcon: {
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#333",
    paddingVertical: 0,
  },
  searchBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a73e8",
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 42,
    gap: 6,
  },
  searchBtnDisabled: {
    opacity: 0.6,
  },
  searchBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },

  /* ─── List ─── */
  listContent: {
    paddingBottom: 20,
  },

  /* ─── Card ─── */
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    marginHorizontal: 16,
    marginBottom: 14,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  cardBanner: {
    height: 90,
    justifyContent: "flex-end",
    padding: 14,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#fff",
    lineHeight: 22,
  },
  cardBody: {
    padding: 14,
    gap: 8,
  },
  cardDesc: {
    fontSize: 15,
    color: "#6b7280",
  },
  cardMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardMetaLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  cardMembers: {
    fontSize: 15,
    color: "#6b7280",
  },
  cardCodeBadge: {
    backgroundColor: "#f0f4ff",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  cardCode: {
    fontSize: 14,
    color: "#1a73e8",
    fontWeight: "600",
  },

  /* ─── Join / Pending buttons ─── */
  joinBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1a73e8",
    borderRadius: 8,
    paddingVertical: 8,
    gap: 6,
    marginTop: 4,
  },
  joinBtnDisabled: {
    opacity: 0.6,
  },
  joinBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  pendingBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fef3c7",
    borderRadius: 8,
    paddingVertical: 8,
    gap: 6,
    marginTop: 4,
  },
  pendingBtnText: {
    color: "#b45309",
    fontSize: 13,
    fontWeight: "500",
  },

  /* ─── Empty State ─── */
  emptyState: {
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 32,
    gap: 12,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#e8f0fe",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    textAlign: "center",
  },
  emptySub: {
    fontSize: 13,
    color: "#9ca3af",
    textAlign: "center",
    lineHeight: 20,
  },

  /* ─── Spinner ─── */
  spinnerArea: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  spinnerText: {
    fontSize: 14,
    color: "#6b7280",
  },

  /* ─── Pagination ─── */
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    gap: 6,
  },
  pageBtn: {
    minWidth: 36,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f5f6fa",
    paddingHorizontal: 8,
  },
  pageBtnDisabled: {
    opacity: 0.4,
  },
  pageBtnActive: {
    backgroundColor: "#1a73e8",
  },
  pageBtnText: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
  pageBtnTextActive: {
    color: "#fff",
    fontWeight: "700",
  },
});
