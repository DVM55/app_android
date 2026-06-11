import React, { memo, useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect, useRoute } from "@react-navigation/native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { goBack, navigate } from "../utils/NavigationUtils";
import { getClasses } from "../service/class.service";
import {
  createConversation,
  deleteConversation,
  getConversations,
} from "../service/chatbot";

const BLUE = "#2563eb";
const BLUE_D = "#1d4ed8";
const BLUE_LT = "#eff6ff";
const TEXT = "#0f172a";
const MUTED = "#64748b";
const SOFT = "#f8fafc";
const BORDER = "#e2e8f0";
const DANGER = "#dc2626";

const getConversationId = (conversation) => conversation?.conversationId ?? conversation?.id;

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const formatDateTime = (value) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const time = `${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes(),
  ).padStart(2, "0")}`;
  const day = `${String(date.getDate()).padStart(2, "0")}/${String(
    date.getMonth() + 1,
  ).padStart(2, "0")}`;

  return `${time} ${day}`;
};

const sortConversations = (items) =>
  [...items].sort(
    (a, b) =>
      new Date(b.updatedAt || b.createdAt || 0) -
      new Date(a.updatedAt || a.createdAt || 0),
  );

const ConversationItem = memo(({ item, classTitle, deleting, onPress, onDelete }) => (
  <TouchableOpacity style={styles.conversationItem} onPress={onPress} activeOpacity={0.78}>
    <View style={styles.conversationIcon}>
      <Ionicons name="chatbubble-ellipses-outline" size={21} color={BLUE} />
    </View>

    <View style={styles.conversationBody}>
      <Text style={styles.conversationTitle} numberOfLines={1}>
        {item.title || "Cuộc trò chuyện"}
      </Text>
      <View style={styles.conversationMeta}>
        <Ionicons name="school-outline" size={13} color={MUTED} />
        <Text style={styles.conversationClass} numberOfLines={1}>
          {classTitle || (item.classId ? `Lớp ${item.classId}` : "Lớp học")}
        </Text>
      </View>
      <Text style={styles.conversationDate} numberOfLines={1}>
        {formatDateTime(item.updatedAt || item.createdAt) || "Chưa có cập nhật"}
      </Text>
    </View>

    <TouchableOpacity
      style={styles.deleteButton}
      onPress={onDelete}
      disabled={deleting}
      activeOpacity={0.75}
    >
      {deleting ? (
        <ActivityIndicator size="small" color={DANGER} />
      ) : (
        <Ionicons name="trash-outline" size={19} color={DANGER} />
      )}
    </TouchableOpacity>
  </TouchableOpacity>
));

const Chatbot = () => {
  const route = useRoute();
  const requestedClassId = Number(route.params?.classId);
  const initialClassId = Number.isFinite(requestedClassId) ? requestedClassId : null;

  const loadedRef = useRef(false);

  const [classes, setClasses] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [createVisible, setCreateVisible] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState(initialClassId);
  const [conversationTitle, setConversationTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const classTitleById = useMemo(
    () =>
      classes.reduce((map, item) => {
        map[item.id] = item.title;
        return map;
      }, {}),
    [classes],
  );

  const fetchData = useCallback(
    async ({ showLoader = false, showRefresh = false } = {}) => {
      if (showLoader) setLoading(true);
      if (showRefresh) setRefreshing(true);

      try {
        const [conversationRes, classRes] = await Promise.all([
          getConversations(),
          getClasses({ page: 0, size: 100 }),
        ]);
        const conversationList = sortConversations(
          Array.isArray(conversationRes.data) ? conversationRes.data : [],
        );
        const classList = Array.isArray(classRes.data) ? classRes.data : [];

        setConversations(conversationList);
        setClasses(classList);
        setSelectedClassId((current) => current || initialClassId || classList[0]?.id || null);
      } catch (error) {
        console.error("Fetch conversations error:", error);
        Alert.alert("Lỗi", getErrorMessage(error, "Không thể tải danh sách cuộc trò chuyện"));
      } finally {
        if (showLoader) setLoading(false);
        if (showRefresh) setRefreshing(false);
      }
    },
    [initialClassId],
  );

  useFocusEffect(
    useCallback(() => {
      fetchData({ showLoader: !loadedRef.current });
      loadedRef.current = true;
    }, [fetchData]),
  );

  const openCreateModal = useCallback(() => {
    const fallbackClassId = initialClassId || classes[0]?.id || null;
    setSelectedClassId((current) => current || fallbackClassId);
    setConversationTitle("");
    setCreateVisible(true);
  }, [classes, initialClassId]);

  const openConversation = useCallback(
    (conversation) => {
      const conversationId = getConversationId(conversation);
      const classTitle = conversation.classId
        ? classTitleById[conversation.classId] || `Lớp ${conversation.classId}`
        : "Lớp học";

      navigate("ConversationMessages", {
        conversation,
        conversationId,
        classTitle,
      });
    },
    [classTitleById],
  );

  const handleCreateConversation = useCallback(async () => {
    if (!selectedClassId) {
      Alert.alert("Thiếu lớp học", "Bạn cần có lớp học trước khi tạo cuộc trò chuyện");
      return;
    }

    setCreating(true);

    try {
      const title = conversationTitle.trim();
      const res = await createConversation({
        classId: Number(selectedClassId),
        title,
      });
      const newConversation = { classId: Number(selectedClassId), ...res.data };
      const newConversationId = getConversationId(newConversation);

      setConversations((current) =>
        sortConversations([
          newConversation,
          ...current.filter((item) => getConversationId(item) !== newConversationId),
        ]),
      );
      setCreateVisible(false);
      setConversationTitle("");
      openConversation(newConversation);
    } catch (error) {
      console.error("Create conversation error:", error);
      Alert.alert("Lỗi", getErrorMessage(error, "Không thể tạo cuộc trò chuyện"));
    } finally {
      setCreating(false);
    }
  }, [conversationTitle, openConversation, selectedClassId]);

  const handleDeleteConversation = useCallback((conversation) => {
    const conversationId = getConversationId(conversation);
    if (!conversationId) return;

    Alert.alert("Xóa cuộc trò chuyện", "Cuộc trò chuyện này sẽ bị xóa khỏi danh sách", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          setDeletingId(conversationId);
          try {
            await deleteConversation(conversationId);
            setConversations((current) =>
              current.filter((item) => getConversationId(item) !== conversationId),
            );
          } catch (error) {
            console.error("Delete conversation error:", error);
            Alert.alert("Lỗi", getErrorMessage(error, "Không thể xóa cuộc trò chuyện"));
          } finally {
            setDeletingId(null);
          }
        },
      },
    ]);
  }, []);

  const renderConversation = useCallback(
    ({ item }) => {
      const conversationId = getConversationId(item);
      return (
        <ConversationItem
          item={item}
          classTitle={classTitleById[item.classId]}
          deleting={deletingId === conversationId}
          onPress={() => openConversation(item)}
          onDelete={() => handleDeleteConversation(item)}
        />
      );
    },
    [classTitleById, deletingId, handleDeleteConversation, openConversation],
  );

  const renderEmpty = () => {
    if (loading) return null;

    return (
      <View style={styles.emptyWrap}>
        <View style={styles.emptyIcon}>
          <Ionicons name="albums-outline" size={26} color={BLUE} />
        </View>
        <Text style={styles.emptyTitle}>Chưa có cuộc trò chuyện</Text>
        <Text style={styles.emptySub}>
          Tạo cuộc trò chuyện theo lớp học để bắt đầu hỏi đáp với trợ lý học tập.
        </Text>
        <TouchableOpacity style={styles.emptyAction} onPress={openCreateModal} activeOpacity={0.8}>
          <Ionicons name="add" size={18} color="#fff" />
          <Text style={styles.emptyActionText}>Tạo cuộc trò chuyện</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.navbar}>
        <TouchableOpacity onPress={goBack} style={styles.iconButton}>
          <Ionicons name="chevron-back" size={24} color={TEXT} />
        </TouchableOpacity>
        <View style={styles.navCenter}>
          <Text style={styles.navTitle}>Cuộc trò chuyện</Text>
          <Text style={styles.navSub} numberOfLines={1}>
            Chọn một cuộc trò chuyện để xem tin nhắn
          </Text>
        </View>
        <TouchableOpacity style={styles.iconButtonBlue} onPress={openCreateModal}>
          <Ionicons name="add" size={21} color="#fff" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centerLoading}>
          <ActivityIndicator size="small" color={BLUE} />
          <Text style={styles.centerLoadingText}>Đang tải...</Text>
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => String(getConversationId(item))}
          renderItem={renderConversation}
          contentContainerStyle={[
            styles.listContent,
            conversations.length === 0 && styles.listContentEmpty,
          ]}
          ListEmptyComponent={renderEmpty}
          refreshing={refreshing}
          onRefresh={() => fetchData({ showRefresh: true })}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal
        visible={createVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateVisible(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setCreateVisible(false)} />
        <View style={styles.modalWrap}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Cuộc trò chuyện mới</Text>
              <TouchableOpacity onPress={() => setCreateVisible(false)} style={styles.modalClose}>
                <Ionicons name="close" size={20} color={MUTED} />
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldLabel}>Lớp học</Text>
            {classes.length > 0 ? (
              <ScrollView style={styles.classList} showsVerticalScrollIndicator={false}>
                {classes.map((item) => {
                  const active = item.id === selectedClassId;
                  return (
                    <TouchableOpacity
                      key={String(item.id)}
                      style={[styles.classOption, active && styles.classOptionActive]}
                      onPress={() => setSelectedClassId(item.id)}
                      activeOpacity={0.75}
                    >
                      <View style={[styles.classIcon, active && styles.classIconActive]}>
                        <Ionicons name="school-outline" size={17} color={active ? "#fff" : BLUE} />
                      </View>
                      <View style={styles.classTextWrap}>
                        <Text
                          style={[styles.className, active && styles.classNameActive]}
                          numberOfLines={1}
                        >
                          {item.title}
                        </Text>
                        <Text style={styles.classCode} numberOfLines={1}>
                          {item.classCode || `${item.memberCount || 0} thành viên`}
                        </Text>
                      </View>
                      {active && <Ionicons name="checkmark-circle" size={20} color={BLUE} />}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            ) : (
              <View style={styles.noClassBox}>
                <Ionicons name="school-outline" size={20} color={MUTED} />
                <Text style={styles.noClassText}>Bạn chưa có lớp học nào</Text>
              </View>
            )}

            <Text style={styles.fieldLabel}>Tiêu đề</Text>
            <TextInput
              style={styles.titleInput}
              placeholder="Tiêu đề (không bắt buộc)"
              placeholderTextColor={MUTED}
              value={conversationTitle}
              onChangeText={setConversationTitle}
              maxLength={255}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => setCreateVisible(false)}
                disabled={creating}
              >
                <Text style={styles.secondaryButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.primaryButton,
                  (!selectedClassId || creating) && styles.primaryButtonDisabled,
                ]}
                onPress={handleCreateConversation}
                disabled={!selectedClassId || creating}
              >
                {creating ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Ionicons name="add" size={17} color="#fff" />
                    <Text style={styles.primaryButtonText}>Tạo</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default Chatbot;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SOFT,
  },
  navbar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: BORDER,
  },
  iconButtonBlue: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BLUE,
  },
  navCenter: {
    flex: 1,
    alignItems: "center",
  },
  navTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: TEXT,
  },
  navSub: {
    marginTop: 1,
    fontSize: 11,
    color: MUTED,
  },
  centerLoading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  centerLoadingText: {
    fontSize: 13,
    color: MUTED,
  },
  listContent: {
    padding: 12,
    gap: 10,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  conversationItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: "#fff",
    padding: 12,
  },
  conversationIcon: {
    width: 42,
    height: 42,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BLUE_LT,
  },
  conversationBody: {
    flex: 1,
    minWidth: 0,
  },
  conversationTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: TEXT,
  },
  conversationMeta: {
    marginTop: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  conversationClass: {
    flex: 1,
    fontSize: 12,
    color: MUTED,
  },
  conversationDate: {
    marginTop: 4,
    fontSize: 11,
    color: MUTED,
  },
  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fef2f2",
  },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 8,
  },
  emptyIcon: {
    width: 54,
    height: 54,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BLUE_LT,
    borderWidth: 1,
    borderColor: "#bfdbfe",
  },
  emptyTitle: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: "700",
    color: TEXT,
    textAlign: "center",
  },
  emptySub: {
    fontSize: 12,
    color: MUTED,
    textAlign: "center",
    lineHeight: 18,
  },
  emptyAction: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: BLUE,
  },
  emptyActionText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#fff",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
  },
  modalWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  modal: {
    width: "100%",
    maxWidth: 460,
    borderRadius: 8,
    backgroundColor: "#fff",
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: TEXT,
  },
  modalClose: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: SOFT,
  },
  fieldLabel: {
    marginBottom: 7,
    fontSize: 13,
    fontWeight: "700",
    color: TEXT,
  },
  classList: {
    maxHeight: 220,
    marginBottom: 14,
  },
  classOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: "#fff",
    padding: 10,
    marginBottom: 8,
  },
  classOptionActive: {
    borderColor: BLUE,
    backgroundColor: BLUE_LT,
  },
  classIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BLUE_LT,
  },
  classIconActive: {
    backgroundColor: BLUE,
  },
  classTextWrap: {
    flex: 1,
  },
  className: {
    fontSize: 14,
    fontWeight: "700",
    color: TEXT,
  },
  classNameActive: {
    color: BLUE_D,
  },
  classCode: {
    marginTop: 2,
    fontSize: 12,
    color: MUTED,
  },
  noClassBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: SOFT,
    padding: 12,
    marginBottom: 14,
  },
  noClassText: {
    fontSize: 13,
    color: MUTED,
  },
  titleInput: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: SOFT,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 11 : 8,
    fontSize: 14,
    color: TEXT,
  },
  modalActions: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  secondaryButton: {
    minWidth: 80,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: MUTED,
  },
  primaryButton: {
    minWidth: 88,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: BLUE,
  },
  primaryButtonDisabled: {
    opacity: 0.45,
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
  },
});
