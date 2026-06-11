import { PermissionsAndroid, Platform } from "react-native";

// Xin quyền truy cập thư viện ảnh
export const requestStoragePermission = async () => {
  if (Platform.OS === "android") {
    try {
      let granted;

      if (Platform.Version >= 33) {
        // Android 13+
        granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
        );
      } else {
        // Android 12 trở xuống
        granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        );
      }

      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn("Storage permission error:", err);
      return false;
    }
  }
  return true; // iOS
};

// Xin quyền truy cập camera
export const requestCameraPermission = async () => {
  if (Platform.OS === "android") {
    try {
      const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (error) {
      console.error("Camera permission error:", error);
      return false;
    }
  }
  return true; // iOS
};
