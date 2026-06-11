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
import { login } from "../service/auth.service";

const LoginScreen = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submit, setSubmit] = useState(false);
  // Error states
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Validate email format
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Check if form is valid (no errors and fields are filled)
  const isFormValid = useMemo(() => {
    return (
      email.trim() !== "" && password.trim() !== "" && emailError === "" && passwordError === ""
    );
  }, [email, password, emailError, passwordError]);

  // Handle email change
  const handleEmailChange = (text) => {
    setEmail(text);

    if (!text.trim()) {
      setEmailError("Email không được để trống");
    } else if (!validateEmail(text.trim())) {
      setEmailError("Vui lòng nhập địa chỉ email hợp lệ");
    } else {
      setEmailError(""); // Hợp lệ
    }
  };

  // Handle password change
  const handlePasswordChange = (text) => {
    setPassword(text);

    if (!text.trim()) {
      setPasswordError("Mật khẩu không được để trống");
    } else {
      setPasswordError(""); // Hợp lệ
    }
  };

  const handleSignIn = async () => {
    if (!isFormValid) return;

    try {
      setSubmit(true);

      await login({
        email,
        password,
      });

      navigate("VerifyAccountScreen", { email });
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

  const handleForgotPassword = () => {
    navigate("ForgotPassword");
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
          <Text style={styles.title}>Đăng nhập</Text>
          <Text style={styles.subtitle}>
            Đăng nhập để truy cập trải nghiệm học tập cá nhân hóa của bạn
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Email Input */}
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

          {/* Password Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Mật khẩu</Text>
            <View style={[styles.inputWrapper, passwordError ? styles.inputWrapperError : null]}>
              <MaterialIcons
                name="lock"
                size={20}
                color={passwordError ? "#FF6B6B" : "#666"}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, passwordError ? styles.inputError : null]}
                placeholder="Nhập mật khẩu..."
                placeholderTextColor="#999"
                value={password}
                onChangeText={handlePasswordChange}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
              >
                <MaterialIcons
                  name={showPassword ? "visibility" : "visibility-off"}
                  size={20}
                  color={passwordError ? "#FF6B6B" : "#666"}
                />
              </TouchableOpacity>
            </View>
            {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}
          </View>

          {/* Sign In Button */}
          <TouchableOpacity
            style={[styles.signInButton, (!isFormValid || submit) && styles.signInButtonDisabled]}
            onPress={handleSignIn}
            disabled={!isFormValid || submit}
          >
            <Text
              style={[
                styles.signInButtonText,
                (!isFormValid || submit) && styles.signInButtonTextDisabled,
              ]}
            >
              Đăng nhập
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

        {/* Forgot Password */}
        <TouchableOpacity onPress={handleForgotPassword}>
          <Text style={styles.forgotPasswordText}>Quên mật khẩu?</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default LoginScreen;
