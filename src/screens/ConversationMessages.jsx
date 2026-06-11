import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRoute } from "@react-navigation/native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { goBack } from "../utils/NavigationUtils";
import {
  deleteConversation,
  getConversationMessages,
  getConversations,
  sendMessage,
} from "../service/chatbot";

const BLUE = "#2563eb";
const BLUE_LT = "#eff6ff";
const TEXT = "#0f172a";
const MUTED = "#64748b";
const SOFT = "#f8fafc";
const BORDER = "#e2e8f0";
const DANGER = "#dc2626";

const getConversationId = (conversation) => conversation?.conversationId ?? conversation?.id;

const toStr = (value) => {
  if (typeof value === "string") return value;
  if (value == null) return "";
  return JSON.stringify(value);
};

const formatTime = (value) => {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return "";
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(
    2,
    "0",
  )}`;
};

const normalizeMessage = (message, index = 0) => ({
  ...message,
  id: String(
    message?.messageId ??
      `${message?.role || "ASSISTANT"}-${message?.createdAt || Date.now()}-${index}`,
  ),
  role: String(message?.role || "ASSISTANT").toUpperCase(),
  content: toStr(message?.content),
  time: formatTime(message?.createdAt),
});

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const BotAvatar = memo(({ hide }) => (
  <View style={[styles.botAvatar, hide && styles.hiddenAvatar]}>
    <Ionicons name="sparkles" size={13} color="#fff" />
  </View>
));

const TypingDots = () => (
  <View style={styles.typingRow}>
    <BotAvatar />
    <View style={styles.typingBubble}>
      <Text style={styles.typingText}>...</Text>
    </View>
  </View>
);

const MessageText = memo(({ content, isUser }) => {
  const textStyle = isUser ? styles.bubbleTextUser : styles.bubbleTextBot;

  return (
    <Text style={textStyle}>
      {content.split("\n").map((line, lineIndex, lines) => {
        const parts = line.split(/\*\*(.*?)\*\*/g);
        return (
          <React.Fragment key={`${line}-${lineIndex}`}>
            {parts.map((part, partIndex) =>
              partIndex % 2 === 1 ? (
                <Text
                  key={`${part}-${partIndex}`}
                  style={[styles.bubbleTextBold, isUser && styles.bubbleTextBoldUser]}
                >
                  {part}
                </Text>
              ) : (
                part
              ),
            )}
            {lineIndex < lines.length - 1 ? "\n" : null}
          </React.Fragment>
        );
      })}
    </Text>
  );
});

const Bubble = memo(({ message, consecutive }) => {
  const isUser = message.role === "USER";

  return (
    <View
      style={[
        styles.messageRow,
        isUser && styles.messageRowUser,
        consecutive && styles.messageRowTight,
      ]}
    >
      {!isUser && <BotAvatar hide={consecutive} />}
      <View style={styles.bubbleColumn}>
        <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleBot]}>
          <MessageText content={message.content} isUser={isUser} />
        </View>
        {!!message.time && (
          <Text style={[styles.timeText, isUser && styles.timeTextUser]}>{message.time}</Text>
        )}
      </View>
    </View>
  );
});

const ConversationMessages = () => {
  const route = useRoute();
  const routeConversation = route.params?.conversation || null;
  const routeConversationId =
    route.params?.conversationId ?? getConversationId(routeConversation);
  const routeClassTitle = route.params?.classTitle || "";

  const flatListRef = useRef(null);

  const [conversation, setConversation] = useState(routeConversation);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [messageLoading, setMessageLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const conversationId = getConversationId(conversation) || routeConversationId;

  const title = conversation?.title || "Cuộc trò chuyện";
  const classTitle = useMemo(() => {
    if (routeClassTitle) return routeClassTitle;
    if (conversation?.classTitle) return conversation.classTitle;
    if (conversation?.classId) return `Lớp ${conversation.classId}`;
    return "Tin nhắn";
  }, [conversation, routeClassTitle]);

  const canSend = !!conversationId && !!input.trim() && !sending && !messageLoading;

  const refreshConversationMeta = useCallback(async () => {
    if (!conversationId) return;

    try {
      const res = await getConversations();
      const list = Array.isArray(res.data) ? res.data : [];
      const current = list.find((item) => getConversationId(item) === conversationId);
      if (current) setConversation(current);
    } catch (error) {
      console.error("Refresh conversation meta error:", error);
    }
  }, [conversationId]);

  const loadMessages = useCallback(async () => {
    if (!conversationId) {
      setMessageLoading(false);
      return;
    }

    setMessageLoading(true);

    try {
      const res = await getConversationMessages(conversationId);
      const data = Array.isArray(res.data) ? res.data : [];
      setMessages(data.map(normalizeMessage));
    } catch (error) {
      console.error("Fetch conversation messages error:", error);
      Alert.alert("Lỗi", getErrorMessage(error, "Không thể tải tin nhắn"));
      setMessages([]);
    } finally {
      setMessageLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    if (!conversation && routeConversationId) {
      refreshConversationMeta();
    }
  }, [conversation, refreshConversationMeta, routeConversationId]);

  useEffect(() => {
    if (messages.length > 0 || sending) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages, sending]);

  const handleDeleteConversation = useCallback(() => {
    if (!conversationId) return;

    Alert.alert("Xóa cuộc trò chuyện", "Cuộc trò chuyện này sẽ bị xóa khỏi danh sách", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          setDeleting(true);
          try {
            await deleteConversation(conversationId);
            goBack();
          } catch (error) {
            console.error("Delete conversation error:", error);
            Alert.alert("Lỗi", getErrorMessage(error, "Không thể xóa cuộc trò chuyện"));
          } finally {
            setDeleting(false);
          }
        },
      },
    ]);
  }, [conversationId]);

  const handleSend = useCallback(
    async (text) => {
      const content = (text || input).trim();
      if (!content || sending) return;

      if (!conversationId) {
        Alert.alert("Lỗi", "Không tìm thấy cuộc trò chuyện");
        return;
      }

      const userMessage = normalizeMessage({
        messageId: `tmp-${Date.now()}`,
        conversationId,
        role: "USER",
        content,
        createdAt: new Date().toISOString(),
      });

      setInput("");
      setSending(true);
      setMessages((current) => [...current, userMessage]);

      try {
        const res = await sendMessage({ conversationId, message: content });
        const assistantMessage = normalizeMessage(res.data);
        setMessages((current) => [...current, assistantMessage]);
        refreshConversationMeta();
      } catch (error) {
        console.error("Send message error:", error);
        setMessages((current) => [
          ...current,
          normalizeMessage({
            messageId: `error-${Date.now()}`,
            conversationId,
            role: "ASSISTANT",
            content: getErrorMessage(
              error,
              "Mình chưa gửi được tin nhắn này. Bạn thử lại nhé.",
            ),
            createdAt: new Date().toISOString(),
          }),
        ]);
      } finally {
        setSending(false);
      }
    },
    [conversationId, input, refreshConversationMeta, sending],
  );

  const renderMessage = useCallback(
    ({ item, index }) => {
      const previous = messages[index - 1];
      return <Bubble message={item} consecutive={previous ? previous.role === item.role : false} />;
    },
    [messages],
  );

  const renderEmpty = () => (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIcon}>
        <Ionicons name="chatbubble-ellipses-outline" size={24} color={BLUE} />
      </View>
      <Text style={styles.emptyTitle}>Sẵn sàng hỗ trợ bài học</Text>
      <Text style={styles.emptySub}>{classTitle}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.navbar}>
        <TouchableOpacity onPress={goBack} style={styles.iconButton}>
          <Ionicons name="chevron-back" size={24} color={TEXT} />
        </TouchableOpacity>
        <View style={styles.navCenter}>
          <Text style={styles.navTitle} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.navSub} numberOfLines={1}>
            {classTitle}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.iconButton, !conversationId && styles.iconButtonDisabled]}
          onPress={handleDeleteConversation}
          disabled={!conversationId || deleting}
        >
          {deleting ? (
            <ActivityIndicator size="small" color={DANGER} />
          ) : (
            <Ionicons name="trash-outline" size={20} color={conversationId ? DANGER : MUTED} />
          )}
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.chatArea}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={84}
      >
        {messageLoading ? (
          <View style={styles.centerLoading}>
            <ActivityIndicator size="small" color={BLUE} />
            <Text style={styles.centerLoadingText}>Đang tải...</Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            contentContainerStyle={[
              styles.messageList,
              messages.length === 0 && styles.messageListEmpty,
            ]}
            ListEmptyComponent={renderEmpty}
            ListFooterComponent={sending ? <TypingDots /> : null}
            keyboardShouldPersistTaps="handled"
          />
        )}

        <View style={styles.inputBar}>
          <View style={[styles.inputWrap, !conversationId && styles.inputWrapDisabled]}>
            <TextInput
              style={styles.textInput}
              placeholder={conversationId ? "Nhập câu hỏi..." : "Không tìm thấy cuộc trò chuyện"}
              placeholderTextColor={MUTED}
              value={input}
              onChangeText={setInput}
              multiline
              editable={!!conversationId && !sending && !messageLoading}
              onSubmitEditing={() => handleSend()}
              blurOnSubmit={false}
            />
          </View>
          <TouchableOpacity
            style={[styles.sendButton, !canSend && styles.sendButtonDisabled]}
            onPress={() => handleSend()}
            disabled={!canSend}
            activeOpacity={0.8}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="send" size={17} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ConversationMessages;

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
  iconButtonDisabled: {
    opacity: 0.45,
  },
  navCenter: {
    flex: 1,
    alignItems: "center",
    minWidth: 0,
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
  chatArea: {
    flex: 1,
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
  messageList: {
    padding: 12,
    paddingBottom: 6,
  },
  messageListEmpty: {
    flex: 1,
  },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 8,
  },
  emptyIcon: {
    width: 52,
    height: 52,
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
  messageRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 7,
    marginTop: 8,
  },
  messageRowUser: {
    flexDirection: "row-reverse",
  },
  messageRowTight: {
    marginTop: 3,
  },
  botAvatar: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BLUE,
  },
  hiddenAvatar: {
    opacity: 0,
  },
  bubbleColumn: {
    maxWidth: "85%",
  },
  bubble: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  bubbleBot: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: BORDER,
    borderTopLeftRadius: 3,
  },
  bubbleUser: {
    backgroundColor: BLUE,
    borderTopRightRadius: 3,
  },
  bubbleTextBot: {
    fontSize: 14,
    lineHeight: 20,
    color: TEXT,
  },
  bubbleTextUser: {
    fontSize: 14,
    lineHeight: 20,
    color: "#fff",
  },
  bubbleTextBold: {
    fontWeight: "700",
    color: TEXT,
  },
  bubbleTextBoldUser: {
    color: "#fff",
  },
  timeText: {
    marginTop: 3,
    paddingHorizontal: 2,
    fontSize: 10,
    color: MUTED,
  },
  timeTextUser: {
    textAlign: "right",
  },
  typingRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 7,
    marginTop: 8,
  },
  typingBubble: {
    borderRadius: 8,
    borderTopLeftRadius: 3,
    paddingHorizontal: 13,
    paddingVertical: 9,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: BORDER,
  },
  typingText: {
    fontSize: 17,
    color: "#60a5fa",
    fontWeight: "700",
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },
  inputWrap: {
    flex: 1,
    maxHeight: 108,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: SOFT,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 10 : 7,
  },
  inputWrapDisabled: {
    opacity: 0.62,
  },
  textInput: {
    padding: 0,
    fontSize: 15,
    lineHeight: 20,
    color: TEXT,
  },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BLUE,
  },
  sendButtonDisabled: {
    opacity: 0.42,
  },
});
