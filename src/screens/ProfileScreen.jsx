import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Modal,
  TouchableWithoutFeedback,
  Alert,
  ActivityIndicator,
  Linking,
} from "react-native";
import { useAuth } from "../context/AuthProvider";
import { launchCamera, launchImageLibrary } from "react-native-image-picker";
import { navigate, goBack } from "../utils/NavigationUtils";
import Ionicons from "react-native-vector-icons/Ionicons";
import { styles } from "../styles/profileStyle";
import { requestCameraPermission, requestStoragePermission } from "../utils/RequestPermission";
import { updateAvatar } from "../service/account.service";

const ProfileScreen = () => {
  const { user, setUser, logout } = useAuth();
  const [fullScreenImageVisible, setFullScreenImageVisible] = useState(false);
  const [currentAvatar, setCurrentAvatar] = useState(
    user?.avatarUrl ||
      "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBxAHBhMRBw8QFRUOEg8TFRIWFRAVEBUVFRUWFhcVFxUYHSggGBolHhMYITEjJSk3Li4vFx8zODM4NygtLisBCgoKBQUFDgUFDisZExkrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrK//AABEIAOEA4QMBIgACEQEDEQH/xAAbAAEAAgMBAQAAAAAAAAAAAAAABAUCAwYBB//EADQQAQABAgIGCAQGAwAAAAAAAAABAgMEEQUhMUFRcRIiYZGhscHwEzLR4TNCYnKBohUjkv/EABQBAQAAAAAAAAAAAAAAAAAAAAD/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwD6WAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAyt25uVZW4meSZg9HzdjpXc4jhvn6LW3bptU5W4iIBU29GV1fPMR4ykU6Kj81U90LEBXToqndVV4NNzRddPyVRPhK3Ac5dtVWpyuUzDB0ldEV05VRExKsxmjujrw/wDz9AVwAAAAAAAAAAAAAAAAAAACw0bg/ide7GrdHHtRMLZ+Pfinv5Ogpp6NOUbgegAAAAAAArdJYPOJrtRrjbHHtVbplFpCx8C/1dlWuPWARgAAAAAAAAAAAAAAAAAWmh7eVE1Tv1R/HvwWSNo6no4OntiZ75SQAAAAAAAAELStrp4bOPyzn/G/32JrXiKenYqjjTPkDnQAAAAAAAAAAAAAAAAAX+CnPCUfthvQ9F19LCR+mZj19UwAAAAAAAABjXOVE8pZNGNr6GFqnsmO/V6goAAAAAAAAAAAAAAAAAAT9EXujdmmfza45x78Fu5qmqaKomnbE5r/AAt+MRZiaf5jhINwAAAAAAACt0xeypiiN+ufT32J925Fq3M17Ic/euzeuzVVvBgAAAAAAAAAAAAAAAAAA3YXEzhrmdOydscWkB0Vi9F+jO3P1bHOWb1VmvO3OXlPNaYfSdNeq9qnjuBPGNFcVxnRMTyZAA8qqimOsD1jcri3TnXOUQiX9I0W4/19aezZ3qvEYirEVZ3J5RugGzG4ucTXq1Uxsj1lGAAAAAAAAAAAAAAAAAAAAAAG21hq7v4dM89kd8g101TTOdMzHLU204u5Tsrq8/NIo0XXPzTTHfLZGieNf9fuCJOMuTtrnwhprrmuevMzznNZf4n9f9fu11aKqj5aonvgEAbruEuWvmpnnGuPBpAAAAAAAAAAAAAAAAAAAAAb8LhKsTPV1RxnZ92/AYH4vWu7N0cfst6aYpjq7gRsPgaLO7OeM+kbkoAAAAAEe/g6L/zRr4xqlIAUeKwNWH17Y48OcIrplXj8BlE1WI50+sArQAAAAAAAAAAAAAAAEvR+F+Pczr+WnxngjW6JuVxFO2ZydBZtxZtRTTu95gziMoegAAAAAAAAAACp0nhOhPTtxqnbHCeKvdLVTFdOVWyXPYmz8C9NM7tnLcDWAAAAAAAAAAAAACw0RazuTVO7VHOffitkXRtHQwkduvvSgAAAAAAAAAAAAFdpi1nRFUbtU8p+/msWrFUfEw9UcYn7A54HsRnsB7TRNUdWJYtlM1UxlT2+X0YdGcvfveDwAAAAAAAAHk7AdJYp6NmmOER5M2NGuiOUMgAAAAAAAAAAAAAAc1XHRrmOEzHi8Z3td6r91XmwB7nxz73mYAAAAAAAAAAA6Oz+DTyjyZgAAAAAAAAAAAAAADmrn4k85eAAAAAAAD//2Q==",
  );
  const [bottomSheetVisible, setBottomSheetVisible] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const profileItems = [
    {
      id: 1,
      title: "Edit Profile",
      icon: "person-outline",
      onPress: () => navigate("EditProfileScreen"),
    },
    {
      id: 2,
      title: "Change Password",
      icon: "lock-closed-outline",
      onPress: () => navigate("UpdatePasswordScreen"),
    },
    {
      id: 3,
      title: "Chatbot",
      icon: "chatbubbles-outline",
      onPress: () => navigate("Chatbot"),
    },
  ];

  const imagePickerOptions = {
    mediaType: "photo",
    includeBase64: false,
    maxHeight: 2000,
    maxWidth: 2000,
    quality: 0.8,
  };

  const uploadAvatarAPI = async (file) => {
    try {
      setIsUploading(true);
      setBottomSheetVisible(false);

      const res = await updateAvatar(file);
      setUser((prev) => ({ ...prev, avatarUrl: res.data.avatarUrl }));
      setCurrentAvatar(res.data.avatarUrl);
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message || "An unexpected error occurred. Please try again later.";
      Alert.alert("Error", errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  const handlePhotoLibrary = async () => {
    const hasPermission = await requestStoragePermission();
    if (!hasPermission) {
      Alert.alert("Quyền truy cập", "Bạn cần cho phép truy cập thư viện ảnh để chọn ảnh.", [
        { text: "Hủy", style: "cancel" },
        { text: "Cài đặt", onPress: () => Linking.openSettings() },
      ]);
      return;
    }

    launchImageLibrary({ mediaType: "photo" }, (response) => {
      if (response.didCancel) {
        console.log("User cancelled image picker");
      } else if (response.errorMessage) {
        console.log("ImagePicker Error: ", response.errorMessage);
      } else {
        const asset = response.assets?.[0];
        if (asset) {
          const imageUri = asset.uri;
          const fileName = asset.fileName;
          const fileType = asset.type;

          const file = {
            uri: imageUri,
            name: fileName,
            type: fileType,
          };

          uploadAvatarAPI(file);
        }
      }
    });
  };

  const handleCameraOption = async () => {
    setBottomSheetVisible(false);
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert("Quyền truy cập", "Ứng dụng cần quyền truy cập camera để chụp ảnh.", [
        { text: "Hủy", style: "cancel" },
        { text: "Cài đặt", onPress: () => Linking.openSettings() },
      ]);
      return;
    }

    launchCamera(imagePickerOptions, (response) => {
      if (response.didCancel) return;
      if (response.errorMessage) {
        Alert.alert("Lỗi", "Không thể mở camera.");
        return;
      }

      const asset = response.assets?.[0];
      if (asset) {
        const file = {
          uri: asset.uri,
          name: asset.fileName,
          type: asset.type,
        };
        uploadAvatarAPI(file);
      }
    });
  };

  const handleAvatarPress = () => {
    setBottomSheetVisible(true);
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("❌ Lỗi khi logout:", error.response?.data || error.message);
    }
  };

  const confirmLogout = () => {
    Alert.alert(
      "Đăng xuất",
      "Bạn có chắc chắn muốn đăng xuất?",
      [
        { text: "Hủy", style: "cancel" },
        { text: "Đăng xuất", onPress: handleLogout },
      ],
      { cancelable: true },
    );
  };

  const ProfileItem = ({ item }) => (
    <TouchableOpacity key={item.id} style={styles.profileItem} onPress={item.onPress}>
      <View style={styles.profileItemLeft}>
        <Ionicons name={item.icon} size={24} color="#666" />
        <Text style={styles.profileItemText}>{item.title}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#666" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={goBack}>
            <Ionicons name="chevron-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.profileInfo}>
          <View style={styles.avatarContainer}>
            <TouchableOpacity onPress={handleAvatarPress} activeOpacity={0.8}>
              <Image source={{ uri: currentAvatar }} style={styles.avatar} />
              <View style={styles.cameraIcon}>
                <Ionicons name="camera" size={16} color="#fff" />
              </View>
              {isUploading && (
                <View style={styles.uploadingOverlay}>
                  <ActivityIndicator size="small" color="#fff" />
                </View>
              )}
            </TouchableOpacity>
          </View>
          <Text style={styles.userName}>{user?.username}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
        </View>

        <View style={styles.menuContainer}>
          {profileItems.map((item) => (
            <ProfileItem key={item.id} item={item} />
          ))}
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        animationType="slide"
        transparent
        visible={bottomSheetVisible}
        onRequestClose={() => setBottomSheetVisible(false)}
      >
        <TouchableOpacity
          style={styles.bottomSheetOverlay}
          activeOpacity={1}
          onPressOut={() => setBottomSheetVisible(false)}
        >
          <View style={styles.bottomSheet}>
            <TouchableOpacity
              style={styles.sheetItem}
              onPress={handleCameraOption}
              disabled={isUploading}
            >
              <Text style={styles.sheetText}>Chụp ảnh</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.sheetItem}
              onPress={handlePhotoLibrary}
              disabled={isUploading}
            >
              <Text style={styles.sheetText}>Tải ảnh lên</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.sheetItem}
              onPress={() => {
                setBottomSheetVisible(false);
                setFullScreenImageVisible(true);
              }}
            >
              <Text style={styles.sheetText}>Xem ảnh</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sheetItem} onPress={() => setBottomSheetVisible(false)}>
              <Text style={styles.sheetText}>Hủy</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal
        animationType="fade"
        transparent
        visible={fullScreenImageVisible}
        onRequestClose={() => setFullScreenImageVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setFullScreenImageVisible(false)}>
          <View style={styles.fullScreenContainer}>
            <StatusBar barStyle="light-content" backgroundColor="rgba(0,0,0,0.9)" />
            <Image
              source={{ uri: currentAvatar }}
              style={styles.fullScreenImage}
              resizeMode="contain"
            />
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
};

export default ProfileScreen;
