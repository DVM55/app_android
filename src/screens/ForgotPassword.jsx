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

import { forgotPassword } from "../service/auth.service";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");

  // Error states
  const [emailError, setEmailError] = useState("");

  const [submit, setSubmit] = useState(false);

  // Validate email format
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Check if form is valid (no errors and fields are filled)
  const isFormValid = useMemo(() => {
    return email.trim() !== "" && emailError === "";
  }, [email, emailError]);

  // Handle email change
  const handleEmailChange = (text) => {
    setEmail(text);

    if (!text.trim()) {
      setEmailError("Email address is required");
    } else if (!validateEmail(text.trim())) {
      setEmailError("Vui lòng nhập địa chỉ email hợp lệ");
    } else {
      setEmailError(""); // Hợp lệ
    }
  };

  const handleForgotPassword = async () => {
    if (!isFormValid) {
      return;
    }

    try {
      setSubmit(true);

      await forgotPassword({ email });

      Alert.alert(
        "Thành công",
        "Mã OTP đã được gửi đến email của bạn. Vui lòng kiểm tra hộp thư đến để tiếp tục đặt lại mật khẩu.",
        [
          {
            text: "OK",
            onPress: () => navigate("VerifyOTP", { email }),
          },
        ],
      );
    } catch (error) {
      const errorMessage = error?.response?.data?.message || "Có lỗi xảy ra. Vui lòng thử lại sau.";
      Alert.alert("Lỗi", errorMessage);
    } finally {
      setSubmit(false);
    }
  };

  const handleSocialLogin = (platform) => {
    console.log(`${platform} login pressed`);
  };

  const handleSignUp = () => {
    navigate("RegisterScreen");
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a1a" />

      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Quên mật khẩu</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <View style={[styles.inputWrapper, emailError ? styles.inputWrapperError : null]}>
              <MaterialIcons
                name="email"
                size={20}
                color={emailError ? "#FF6B6B" : "#666"}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, emailError ? styles.inputError : null]}
                placeholder="Nhập email..."
                placeholderTextColor="#999"
                value={email}
                onChangeText={handleEmailChange}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
            {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
          </View>

          {/* Sign In Button */}
          <TouchableOpacity
            style={[styles.signInButton, (!isFormValid || submit) && styles.signInButtonDisabled]}
            onPress={handleForgotPassword}
            disabled={!isFormValid || submit}
          >
            <Text
              style={[
                styles.signInButtonText,
                (!isFormValid || submit) && styles.signInButtonTextDisabled,
              ]}
            >
              Xác nhận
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

export default ForgotPassword;
