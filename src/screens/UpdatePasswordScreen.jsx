import {
  View,
  Text,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from "react-native";
import React, { useState, useMemo } from "react";
import { goBack } from "../utils/NavigationUtils";
import Ionicons from "react-native-vector-icons/Ionicons";
import { styles } from "../styles/updatePasswordStyle";
import { changePassword } from "../service/account.service";

const UpdatePasswordScreen = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmedPassword, setConfirmedPassword] = useState("");

  const [currentPasswordError, setCurrentPasswordError] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
  const [confirmedPasswordError, setConfirmedPasswordError] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmedPassword, setShowConfirmedPassword] = useState(false);

  const [submit, setSubmit] = useState(false);

  const handleCurrentPasswordChange = (text) => {
    setCurrentPassword(text);

    if (!text.trim()) {
      setCurrentPasswordError("Mật khẩu hiện tại không được để trống");
    } else {
      setCurrentPasswordError("");
    }
  };

  const handleNewPasswordChange = (text) => {
    setNewPassword(text);

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!text.trim()) {
      setNewPasswordError("Mật khẩu mới không được để trống");
    } else if (!passwordRegex.test(text)) {
      setNewPasswordError(
        "Mật khẩu phải có ít nhất 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt",
      );
    } else if (text === currentPassword) {
      setNewPasswordError("Mật khẩu mới phải khác với mật khẩu hiện tại");
    } else {
      setNewPasswordError("");
    }
  };

  const handleConfirmedPasswordChange = (text) => {
    setConfirmedPassword(text);

    if (!text.trim()) {
      setConfirmedPasswordError("Xác nhận mật khẩu không được để trống");
    } else if (newPassword && text !== newPassword) {
      setConfirmedPasswordError("Mật khẩu xác nhận không khớp");
    } else {
      setConfirmedPasswordError("");
    }
  };

  const isFormValid = useMemo(() => {
    return (
      newPassword.trim() !== "" &&
      currentPassword.trim() !== "" &&
      confirmedPassword.trim() !== "" &&
      newPasswordError === "" &&
      currentPasswordError === "" &&
      confirmedPasswordError === "" &&
      newPassword === confirmedPassword
    );
  }, [
    newPassword,
    currentPassword,
    confirmedPassword,
    newPasswordError,
    currentPasswordError,
    confirmedPasswordError,
  ]);

  const handleChangePassword = async () => {
    // Only proceed if form is valid
    if (!isFormValid) return;

    try {
      setSubmit(true);

      await changePassword({
        oldPassword: currentPassword,
        newPassword,
      });

      Alert.alert("Thành công", "Mật khẩu của bạn đã được thay đổi thành công!", [
        {
          text: "OK",
          onPress: () => goBack(),
        },
      ]);
    } catch (error) {
      const errorMessage = error?.response?.data?.message || "Có lỗi xảy ra. Vui lòng thử lại sau.";
      Alert.alert("Lỗi", errorMessage);
    } finally {
      setSubmit(false);
    }
  };

  const renderPasswordField = (
    label,
    value,
    onChangeText,
    placeholder,
    isSecure,
    toggleSecure,
    error,
  ) => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.passwordContainer}>
        <TextInput
          style={[styles.input, error ? styles.inputError : null]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          secureTextEntry={isSecure}
          autoCapitalize="none"
          placeholderTextColor="#999"
        />
        <TouchableOpacity style={styles.eyeIcon} onPress={toggleSecure}>
          <Ionicons name={isSecure ? "eye-off" : "eye"} size={20} color="#666" />
        </TouchableOpacity>
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => goBack()}>
            <Ionicons name="chevron-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Đổi mật khẩu</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Form Content */}
        <View style={styles.content}>
          {/* Current Password */}
          {renderPasswordField(
            "Mât khẩu hiện tại",
            currentPassword,
            handleCurrentPasswordChange,
            "Nhập mật khẩu hiện tại",
            !showCurrentPassword,
            () => setShowCurrentPassword(!showCurrentPassword),
            currentPasswordError,
          )}

          {/* New Password */}
          {renderPasswordField(
            "Mật khẩu mới",
            newPassword,
            handleNewPasswordChange,
            "Nhập mật khẩu mới",
            !showNewPassword,
            () => setShowNewPassword(!showNewPassword),
            newPasswordError,
          )}

          {/* Confirm Password */}
          {renderPasswordField(
            "Xác nhận mật khẩu mới",
            confirmedPassword,
            handleConfirmedPasswordChange,
            "Xác nhận mật khẩu mới",
            !showConfirmedPassword,
            () => setShowConfirmedPassword(!showConfirmedPassword),
            confirmedPasswordError,
          )}

          <TouchableOpacity
            style={[
              styles.changeButton,
              // CHỈ active khi form valid VÀ không đang submit
              isFormValid && !submit ? styles.changeButtonActive : styles.changeButtonInactive,
            ]}
            onPress={handleChangePassword}
            disabled={!isFormValid || submit}
          >
            <Text
              style={[
                styles.changeButtonText,
                isFormValid && !submit
                  ? styles.changeButtonTextActive
                  : styles.changeButtonTextInactive,
              ]}
            >
              Đổi mật khẩu
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default UpdatePasswordScreen;
