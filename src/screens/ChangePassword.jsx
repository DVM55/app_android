import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";

import { styles } from "../styles/loginStyle";
import { navigate } from "../utils/NavigationUtils";
import { useRoute } from "@react-navigation/native";
import { resetPassword } from "../service/auth.service";

const ChangePassword = () => {
  const { otp, email } = useRoute().params;
  const [submit, setSubmit] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [newPasswordError, setNewPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");

  const isFormValid = useMemo(() => {
    return (
      newPassword.trim() !== "" &&
      confirmPassword.trim() !== "" &&
      newPasswordError === "" &&
      confirmPasswordError === ""
    );
  }, [newPassword, confirmPassword, newPasswordError, confirmPasswordError]);

  const handleNewPasswordChange = (text) => {
    setNewPassword(text);
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!text.trim()) {
      setNewPasswordError("Mật khẩu mới không được để trống");
    } else if (!passwordRegex.test(text)) {
      setNewPasswordError(
        "Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt",
      );
    } else {
      setNewPasswordError("");
    }

    if (confirmPassword && text !== confirmPassword) {
      setConfirmPasswordError("Mật khẩu xác nhận không khớp");
    } else {
      setConfirmPasswordError("");
    }
  };

  const handleConfirmPasswordChange = (text) => {
    setConfirmPassword(text);
    if (!text.trim()) {
      setConfirmPasswordError("Vui lòng xác nhận mật khẩu của bạn");
    } else if (text !== newPassword) {
      setConfirmPasswordError("Mật khẩu xác nhận không khớp");
    } else {
      setConfirmPasswordError("");
    }
  };

  const handleChangePassword = async () => {
    if (!isFormValid) return;

    try {
      setSubmit(true);

      await resetPassword({
        email,
        otp,
        newPassword,
      });

      Alert.alert(
        "Thành công",
        "Mật khẩu của bạn đã được đặt lại thành công. Bạn có thể đăng nhập với mật khẩu mới.",
        [
          {
            text: "OK",
            onPress: () => navigate("LoginScreen"),
          },
        ],
      );
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message || "Đã xảy ra lỗi không mong muốn. Vui lòng thử lại sau.";
      Alert.alert("Lỗi", errorMessage);
    } finally {
      setSubmit(false);
    }
  };

  const handleSignUp = () => {
    navigate("RegisterScreen");
  };

  const handleSocialLogin = (platform) => {
    console.log(`${platform} login pressed`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a1a" />

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Đặt lại mật khẩu</Text>
          <Text style={[styles.subtitle, { textAlign: "center" }]}>
            For email: <Text style={styles.emailText}>{email}</Text>
          </Text>
        </View>

        <View style={styles.form}>
          {/* New Password */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Mật khẩu mới</Text>
            <View style={[styles.inputWrapper, newPasswordError ? styles.inputWrapperError : null]}>
              <MaterialIcons
                name="lock"
                size={20}
                color={newPasswordError ? "#FF6B6B" : "#666"}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, newPasswordError ? styles.inputError : null]}
                placeholder="Nhập mật khẩu mới..."
                placeholderTextColor="#999"
                value={newPassword}
                onChangeText={handleNewPasswordChange}
                secureTextEntry={!showNewPassword}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowNewPassword(!showNewPassword)}
              >
                <MaterialIcons
                  name={showNewPassword ? "visibility" : "visibility-off"}
                  size={20}
                  color={newPasswordError ? "#FF6B6B" : "#666"}
                />
              </TouchableOpacity>
            </View>
            {newPasswordError ? <Text style={styles.errorText}>{newPasswordError}</Text> : null}
          </View>

          {/* Confirm Password */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Xác nhận mật khẩu</Text>
            <View
              style={[styles.inputWrapper, confirmPasswordError ? styles.inputWrapperError : null]}
            >
              <MaterialIcons
                name="lock"
                size={20}
                color={confirmPasswordError ? "#FF6B6B" : "#666"}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, confirmPasswordError ? styles.inputError : null]}
                placeholder="Xác nhận mật khẩu..."
                placeholderTextColor="#999"
                value={confirmPassword}
                onChangeText={handleConfirmPasswordChange}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <MaterialIcons
                  name={showConfirmPassword ? "visibility" : "visibility-off"}
                  size={20}
                  color={confirmPasswordError ? "#FF6B6B" : "#666"}
                />
              </TouchableOpacity>
            </View>
            {confirmPasswordError ? (
              <Text style={styles.errorText}>{confirmPasswordError}</Text>
            ) : null}
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.signInButton, (!isFormValid || submit) && styles.signInButtonDisabled]}
            onPress={handleChangePassword}
            disabled={!isFormValid || submit}
          >
            <Text
              style={[
                styles.signInButtonText,
                (!isFormValid || submit) && styles.signInButtonTextDisabled,
              ]}
            >
              Gửi
            </Text>
            <Ionicons
              name="arrow-forward"
              size={20}
              color={!isFormValid || submit ? "#999" : "#fff"}
            />
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Chưa có tài khoản? </Text>
          <TouchableOpacity onPress={handleSignUp}>
            <Text style={styles.signUpText}>Đăng ký</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default ChangePassword;
