import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Image,
  FlatList,
  ActivityIndicator,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { navigate } from "../utils/NavigationUtils";
import { styles } from "../styles/homeStyle";
import { useAuth } from "../context/AuthProvider";
import Layout from "../components/Layout";
import { getClasses, getClassByCode, joinClass } from "../service/class.service";

/* ── Màu banner lớp ── */
const COLORS = [
  "#1a73e8",
  "#0f9d58",
  "#f4511e",
  "#7986cb",
  "#e67c73",
  "#33b679",
  "#8e24aa",
  "#039be5",
  "#f6bf26",
  "#616161",
];
const getColor = (id) => COLORS[id % COLORS.length];

/* ─────────────── ClassCard ─────────────── */
const ClassCard = ({ item, onJoin, joiningId }) => {
  const canView = !item.joinStatus || item.joinStatus === "JOINED";

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => canView && navigate("ClassDetail", { id: item.id })}
      activeOpacity={canView ? 0.75 : 1}
    >
      {/* Banner */}
      <View style={[styles.cardBanner, { backgroundColor: getColor(item.id) }]}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {item.title}
        </Text>
      </View>

      {/* Body */}
      <View style={styles.cardBody}>
        <Text style={styles.cardDesc} numberOfLines={1}>
          {item.description || "Không có mô tả"}
        </Text>

        <View style={styles.cardMeta}>
          <View style={styles.cardMetaLeft}>
            <Icon name="people-outline" size={16} color="#6b7280" />
            <Text style={styles.cardMembers}>{item.memberCount} thành viên</Text>
          </View>
          <View style={styles.cardCodeBadge}>
            <Text style={styles.cardCode}>{item.classCode}</Text>
          </View>
        </View>

        {/* Join button */}
        {item.joinStatus === "NOT_JOINED" && (
          <TouchableOpacity
            style={[styles.joinBtn, joiningId === item.id && styles.joinBtnDisabled]}
            onPress={() => onJoin(item)}
            disabled={joiningId === item.id}
          >
            {joiningId === item.id ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Icon name="log-in-outline" size={15} color="#fff" />
                <Text style={styles.joinBtnText}>Tham gia lớp</Text>
              </>
            )}
          </TouchableOpacity>
        )}

        {item.joinStatus === "PENDING_APPROVAL" && (
          <View style={styles.pendingBtn}>
            <Icon name="time-outline" size={14} color="#b45309" />
            <Text style={styles.pendingBtnText}>Đang chờ phê duyệt</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

/* ─────────────── HomeScreen ─────────────── */
const HomeScreen = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searchCode, setSearchCode] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [searching, setSearching] = useState(false);
  const [joiningId, setJoiningId] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const isLoading = loading || searching;

  const fetchClasses = useCallback(async (p = 0) => {
    try {
      setLoading(true);
      const res = await getClasses({ page: p, size: 12 });
      console.log("Classes fetched:", res);
      setClasses(res.data || []);
      setTotalPages(res.meta?.totalPages || 0);
      setPage(p);
    } catch {
      Alert.alert("Lỗi", "Không thể tải danh sách lớp");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClasses(0);
  }, [fetchClasses]);

  const handleSearch = async () => {
    console.log("Searching for class code:", searchCode);
    const code = searchCode.trim();
    if (!code) {
      setSearchResult(null);
      setNotFound(false);
      fetchClasses(0);
      return;
    }
    try {
      setSearching(true);
      setNotFound(false);
      const res = await getClassByCode(code);
      console.log("Search result:", res);
      setSearchResult(res.data);
    } catch (error) {
      console.log("SEARCH ERROR:", error);
      setSearchResult(null);
      setNotFound(true);
    } finally {
      setSearching(false);
    }
  };

  const handleClearSearch = () => {
    setSearchCode("");
    setSearchResult(null);
    setNotFound(false);
    fetchClasses(0);
  };

  const handleJoin = async (item) => {
    try {
      setJoiningId(item.id);
      await joinClass(item.classCode);
      Alert.alert("Thành công", "Đã gửi yêu cầu tham gia lớp");
      setSearchResult((prev) => (prev ? { ...prev, joinStatus: "PENDING_APPROVAL" } : prev));
    } catch (error) {
      console.log("JOIN ERROR:", error);
      Alert.alert("Lỗi", error?.response?.data?.message || "Tham gia thất bại");
    } finally {
      setJoiningId(null);
    }
  };

  let displayList = classes;

  if (searchResult) {
    displayList = [searchResult];
  }

  if (notFound) {
    displayList = [];
  }

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Icon name="search-outline" size={24} color="#1a73e8" />
      </View>
      <Text style={styles.emptyTitle}>
        {notFound ? "Không tìm thấy lớp" : "Chưa có lớp học nào"}
      </Text>
      <Text style={styles.emptySub}>
        {notFound ? "Kiểm tra lại mã lớp và thử lại" : "Thử tìm kiếm bằng mã lớp để tham gia"}
      </Text>
    </View>
  );

  const renderFooter = () => {
    if (!searchResult && totalPages > 1) {
      return (
        <View style={styles.pagination}>
          <TouchableOpacity
            style={[styles.pageBtn, page === 0 && styles.pageBtnDisabled]}
            onPress={() => fetchClasses(page - 1)}
            disabled={page === 0}
          >
            <Icon name="chevron-back" size={16} color={page === 0 ? "#ccc" : "#1a73e8"} />
          </TouchableOpacity>

          {Array.from({ length: totalPages }, (_, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.pageBtn, page === i && styles.pageBtnActive]}
              onPress={() => fetchClasses(i)}
            >
              <Text style={[styles.pageBtnText, page === i && styles.pageBtnTextActive]}>
                {i + 1}
              </Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity
            style={[styles.pageBtn, page + 1 >= totalPages && styles.pageBtnDisabled]}
            onPress={() => fetchClasses(page + 1)}
            disabled={page + 1 >= totalPages}
          >
            <Icon
              name="chevron-forward"
              size={16}
              color={page + 1 >= totalPages ? "#ccc" : "#1a73e8"}
            />
          </TouchableOpacity>
        </View>
      );
    }
    return null;
  };

  return (
    <Layout currentRoute="HomeScreen">
      {isLoading ? (
        <View style={styles.spinnerArea}>
          <ActivityIndicator size="large" color="#1a73e8" />
          <Text style={styles.spinnerText}>Đang tải...</Text>
        </View>
      ) : (
        <FlatList
          data={displayList}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <ClassCard item={item} onJoin={handleJoin} joiningId={joiningId} />
          )}
          ListHeaderComponent={
            <>
              {/* ── Header: avatar + tên + notification — giữ nguyên style ── */}
              <View style={styles.header}>
                <View style={styles.headerContainer}>
                  <View style={styles.userInfo}>
                    <TouchableOpacity
                      style={styles.avatarWrapper}
                      onPress={() => navigate("ProfileScreen")}
                      activeOpacity={0.8}
                    >
                      <Image
                        source={{
                          uri:
                            user?.avatarUrl ||
                            "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBxAHBhMRBw8QFRUOEg8TFRIWFRAVEBUVFRUWFhcVFxUYHSggGBolHhMYITEjJSk3Li4vFx8zODM4NygtLisBCgoKBQUFDgUFDisZExkrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrK//AABEIAOEA4QMBIgACEQEDEQH/xAAbAAEAAgMBAQAAAAAAAAAAAAAABAUCAwYBB//EADQQAQABAgIGCAQGAwAAAAAAAAABAgMEEQUhMUFRcRIiYZGhscHwEzLR4TNCYnKBohUjkv/EABQBAQAAAAAAAAAAAAAAAAAAAAD/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwD6WAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAyt25uVZW4meSZg9HzdjpXc4jhvn6LW3bptU5W4iIBU29GV1fPMR4ykU6Kj81U90LEBXToqndVV4NNzRddPyVRPhK3Ac5dtVWpyuUzDB0ldEV05VRExKsxmjujrw/wDz9AVwAAAAAAAAAAAAAAAAAAACw0bg/ide7GrdHHtRMLZ+Pfinv5Ogpp6NOUbgegAAAAAAArdJYPOJrtRrjbHHtVbplFpCx8C/1dlWuPWARgAAAAAAAAAAAAAAAAAWmh7eVE1Tv1R/HvwWSNo6no4OntiZ75SQAAAAAAAAELStrp4bOPyzn/G/32JrXiKenYqjjTPkDnQAAAAAAAAAAAAAAAAAX+CnPCUfthvQ9F19LCR+mZj19UwAAAAAAAABjXOVE8pZNGNr6GFqnsmO/V6goAAAAAAAAAAAAAAAAAAT9EXujdmmfza45x78Fu5qmqaKomnbE5r/AAt+MRZiaf5jhINwAAAAAAACt0xeypiiN+ufT32J925Fq3M17Ic/euzeuzVVvBgAAAAAAAAAAAAAAAAAA3YXEzhrmdOydscWkB0Vi9F+jO3P1bHOWb1VmvO3OXlPNaYfSdNeq9qnjuBPGNFcVxnRMTyZAA8qqimOsD1jcri3TnXOUQiX9I0W4/19aezZ3qvEYirEVZ3J5RugGzG4ucTXq1Uxsj1lGAAAAAAAAAAAAAAAAAAAAAAG21hq7v4dM89kd8g101TTOdMzHLU204u5Tsrq8/NIo0XXPzTTHfLZGieNf9fuCJOMuTtrnwhprrmuevMzznNZf4n9f9fu11aKqj5aonvgEAbruEuWvmpnnGuPBpAAAAAAAAAAAAAAAAAAAAAb8LhKsTPV1RxnZ92/AYH4vWu7N0cfst6aYpjq7gRsPgaLO7OeM+kbkoAAAAAEe/g6L/zRr4xqlIAUeKwNWH17Y48OcIrplXj8BlE1WI50+sArQAAAAAAAAAAAAAAAEvR+F+Pczr+WnxngjW6JuVxFO2ZydBZtxZtRTTu95gziMoegAAAAAAAAAACp0nhOhPTtxqnbHCeKvdLVTFdOVWyXPYmz8C9NM7tnLcDWAAAAAAAAAAAAACw0RazuTVO7VHOffitkXRtHQwkduvvSgAAAAAAAAAAAAFdpi1nRFUbtU8p+/msWrFUfEw9UcYn7A54HsRnsB7TRNUdWJYtlM1UxlT2+X0YdGcvfveDwAAAAAAAAHk7AdJYp6NmmOER5M2NGuiOUMgAAAAAAAAAAAAAAc1XHRrmOEzHi8Z3td6r91XmwB7nxz73mYAAAAAAAAAAA6Oz+DTyjyZgAAAAAAAAAAAAAADmrn4k85eAAAAAAAD//2Q==",
                        }}
                        style={styles.avatar}
                      />
                      <View style={styles.onlineDot} />
                    </TouchableOpacity>
                    <Text style={styles.greeting}>{user?.username}</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.notificationButton}
                    onPress={() => console.log("Thông báo")}
                    activeOpacity={0.8}
                  >
                    <Icon name="notifications-outline" size={24} color="#333" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* ── Search bar: tách riêng khỏi header ── */}
              <View style={styles.searchSection}>
                <View style={styles.searchRow}>
                  <View style={styles.searchWrap}>
                    <Icon
                      name="search-outline"
                      size={16}
                      color="#b0b7c3"
                      style={styles.searchIcon}
                    />
                    <TextInput
                      style={styles.searchInput}
                      placeholder="Nhập mã lớp..."
                      placeholderTextColor="#b0b7c3"
                      value={searchCode}
                      onChangeText={(t) => {
                        setSearchCode(t);
                        if (!t.trim()) {
                          setNotFound(false);
                          setSearchResult(null);
                        }
                      }}
                      onSubmitEditing={handleSearch}
                      returnKeyType="search"
                    />
                    {searchCode.length > 0 && (
                      <TouchableOpacity onPress={handleClearSearch}>
                        <Icon name="close-circle" size={18} color="#b0b7c3" />
                      </TouchableOpacity>
                    )}
                  </View>

                  <TouchableOpacity
                    style={[styles.searchBtn, isLoading && styles.searchBtnDisabled]}
                    onPress={handleSearch}
                    disabled={isLoading}
                  >
                    <Icon name="search" size={16} color="#fff" />
                    <Text style={styles.searchBtnText}>Tìm</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </>
          }
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderFooter}
          showsVerticalScrollIndicator={false}
        />
      )}
    </Layout>
  );
};

export default HomeScreen;
