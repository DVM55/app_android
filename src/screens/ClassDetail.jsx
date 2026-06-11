import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { Clipboard } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useRoute } from "@react-navigation/native";
import { goBack } from "../utils/NavigationUtils";
import { getClassById } from "../service/class.service";

import ClassMember from "./ClassMember";
import Document from "./Document";
import Quiz from "./Quiz";

const TABS = [
  { key: "students", label: "Thành viên", icon: "people-outline" },
  { key: "quizzes", label: "Bài kiểm tra", icon: "journal-outline" },
  { key: "documents", label: "Tài liệu", icon: "folder-open-outline" },
];

const ClassDetail = () => {
  const route = useRoute();
  const { id: classId } = route.params ?? {};

  const [classInfo, setClassInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("students");
  const [showShareModal, setShowShareModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const fetchClass = async () => {
      try {
        const res = await getClassById(classId);
        setClassInfo(res.data);
      } catch (err) {
        console.error("Fetch class detail error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchClass();
  }, [classId]);

  const joinLink = classInfo ? `elearninghub.io.vn/user/join/class/${classInfo.classCode}` : "";

  const handleCopyCode = () => {
    Clipboard.setString(classInfo.classCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  };

  const handleCopyLink = () => {
    Clipboard.setString(joinLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1500);
  };

  /* ── Loading ── */
  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#1a73e8" />
      </SafeAreaView>
    );
  }

  /* ── Not found ── */
  if (!classInfo) {
    return (
      <SafeAreaView style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={40} color="#6b7280" />
        <Text style={styles.notFoundText}>Không tìm thấy lớp</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* ── Top Navigation Bar ── */}
      <View style={styles.navbar}>
        <TouchableOpacity onPress={goBack} style={styles.navBack}>
          <Ionicons name="chevron-back" size={24} color="#1a1a2e" />
        </TouchableOpacity>
        <Text style={styles.navTitle} numberOfLines={1}>
          {classInfo.title}
        </Text>
        <TouchableOpacity style={styles.shareBtn} onPress={() => setShowShareModal(true)}>
          <Ionicons name="share-social-outline" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* ── Description ── */}
      <View style={styles.descBox}>
        <Text style={styles.descText}>{classInfo.description || "Không có mô tả"}</Text>
      </View>

      {/* ── Tabs ── */}
      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabBtn, active && styles.tabBtnActive]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Ionicons name={tab.icon} size={16} color={active ? "#1a73e8" : "#6b7280"} />
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── Tab Content ── */}
      <View style={styles.content}>
        {activeTab === "students" && <ClassMember classId={classInfo.id} />}
        {activeTab === "quizzes" && <Quiz classId={classInfo.id} />}
        {activeTab === "documents" && <Document classId={classInfo.id} />}
      </View>

      {/* ── Share Modal ── */}
      <Modal
        visible={showShareModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowShareModal(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setShowShareModal(false)} />
        <View style={styles.modalWrap}>
          <View style={styles.modal}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chia sẻ lớp</Text>
              <TouchableOpacity
                onPress={() => setShowShareModal(false)}
                style={styles.modalCloseIcon}
              >
                <Ionicons name="close" size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {/* Mã lớp */}
            <View style={styles.modalSection}>
              <Text style={styles.modalLabel}>Mã lớp</Text>
              <View style={styles.modalRow}>
                <View style={styles.codeBox}>
                  <Text style={styles.codeText}>{classInfo.classCode}</Text>
                </View>
                <TouchableOpacity
                  style={[styles.copyBtn, copiedCode && styles.copyBtnDone]}
                  onPress={handleCopyCode}
                >
                  <Ionicons
                    name={copiedCode ? "checkmark" : "copy-outline"}
                    size={18}
                    color={copiedCode ? "#fff" : "#1a73e8"}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Đường dẫn */}
            <View style={styles.modalSection}>
              <Text style={styles.modalLabel}>Đường dẫn tham gia</Text>
              <View style={styles.modalRow}>
                <View style={[styles.codeBox, styles.codeBoxLink]}>
                  <Text style={styles.linkText} numberOfLines={1} ellipsizeMode="tail">
                    {joinLink}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.copyBtn, copiedLink && styles.copyBtnDone]}
                  onPress={handleCopyLink}
                >
                  <Ionicons
                    name={copiedLink ? "checkmark" : "copy-outline"}
                    size={18}
                    color={copiedLink ? "#fff" : "#1a73e8"}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Footer */}
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setShowShareModal(false)}
              >
                <Text style={styles.modalCloseBtnText}>Đóng</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default ClassDetail;

const BLUE = "#1a73e8";
const BLUE_LT = "#e8f0fe";
const MUTED = "#6b7280";
const BORDER = "#e5e7eb";
const TEXT = "#1a1a2e";

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8faff" },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    backgroundColor: "#f8faff",
  },
  notFoundText: { fontSize: 16, color: MUTED, fontWeight: "500" },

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
  shareBtn: {
    backgroundColor: BLUE,
    borderRadius: 8,
    padding: 7,
  },

  /* Description */
  descBox: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  descText: { fontSize: 15, color: MUTED, lineHeight: 20 },

  /* Tabs */
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 2,
    borderBottomColor: BORDER,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 11,
    borderBottomWidth: 2.5,
    borderBottomColor: "transparent",
    marginBottom: -2,
  },
  tabBtnActive: { borderBottomColor: BLUE },
  tabLabel: { fontSize: 15, color: MUTED },
  tabLabelActive: { color: BLUE },

  /* Content */
  content: { flex: 1 },

  /* Backdrop */
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
  },

  /* Modal */
  modalWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  modal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    width: "100%",
    maxWidth: 460,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },
  modalTitle: { fontSize: 16, fontWeight: "700", color: TEXT },
  modalCloseIcon: { padding: 4 },

  modalSection: { paddingHorizontal: 16, marginBottom: 14 },
  modalLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: MUTED,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  modalRow: { flexDirection: "row", gap: 8, alignItems: "stretch" },

  codeBox: {
    flex: 1,
    backgroundColor: BLUE_LT,
    borderWidth: 2,
    borderColor: "#667eea",
    borderStyle: "dashed",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  codeText: {
    fontSize: 18,
    fontWeight: "700",
    color: BLUE,
    letterSpacing: 4,
  },
  codeBoxLink: { alignItems: "flex-start" },
  linkText: {
    fontSize: 13,
    color: TEXT,
    fontWeight: "400",
  },

  copyBtn: {
    width: 42,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: BLUE,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  copyBtnDone: {
    backgroundColor: "#16a34a",
    borderColor: "#16a34a",
  },

  modalFooter: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 4,
    alignItems: "flex-end",
  },
  modalCloseBtn: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: BORDER,
    backgroundColor: "#fff",
  },
  modalCloseBtnText: { fontSize: 15, fontWeight: "600", color: MUTED },
});
