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
import { register } from "../service/auth.service";

const RegisterScreen = () => {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submit, setSubmit] = useState(false);

  // Error states
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [usernameError, setUsernameError] = useState("");

  // Validate email format
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Check if form is valid (no errors and fields are filled)
  const isFormValid = useMemo(() => {
    return (
      email.trim() !== "" &&
      password.trim() !== "" &&
      emailError === "" &&
      passwordError === "" &&
      usernameError === "" &&
      username.trim() !== ""
    );
  }, [email, password, emailError, passwordError, usernameError, username]);

  // Handle username change
  const handleUsernameChange = (text) => {
    setUsername(text);

    if (!text.trim()) {
      setUsernameError("Họ và tên không được để trống");
    } else {
      setUsernameError("");
    }
  };

  // Handle email change
  const handleEmailChange = (text) => {
    setEmail(text);

    if (!text.trim()) {
      setEmailError("Email không được để trống");
    } else if (!validateEmail(text.trim())) {
      setEmailError("Vui lòng nhập địa chỉ email hợp lệ");
    } else {
      setEmailError("");
    }
  };

  // Handle password change
  const handlePasswordChange = (text) => {
    setPassword(text);

    if (!text.trim()) {
      setPasswordError("Mật khẩu không được để trống");
    } else if (text.length < 8) {
      setPasswordError("Mật khẩu phải có ít nhất 8 ký tự");
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d])/.test(text)) {
      setPasswordError(
        "Mật khẩu phải chứa ít nhất 1 chữ hoa, 1 chữ thường, 1 số và 1 ký tự đặc biệt",
      );
    } else {
      setPasswordError("");
    }
  };

  const handleSignUp = async () => {
    if (!isFormValid) return;

    try {
      setSubmit(true);

      await register({
        username,
        email,
        password,
        role: "USER",
      });

      Alert.alert("Thành công", "Tạo tài khoản thành công. Vui lòng đăng nhập.", [
        {
          text: "OK",
          onPress: () => navigate("LoginScreen"),
        },
      ]);
    } catch (error) {
      const errorMessage = error?.response?.data?.message || "Có lỗi xảy ra. Vui lòng thử lại sau.";

      Alert.alert("Lỗi", errorMessage);
    } finally {
      setSubmit(false);
    }
  };

  const handleForgotPassword = () => {
    navigate("ForgotPassword");
  };

  const handleLogin = () => {
    navigate("LoginScreen");
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a1a" />

      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Đăng ký</Text>
          <Text style={styles.subtitle}>
            Đăng ký để truy cập trải nghiệm học tập cá nhân hóa của bạn
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Email Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Họ và tên</Text>
            <View style={[styles.inputWrapper, usernameError ? styles.inputWrapperError : null]}>
              <MaterialIcons
                name="account-circle"
                size={20}
                color={usernameError ? "#FF6B6B" : "#666"}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, usernameError ? styles.inputError : null]}
                placeholder="Nhập họ và tên..."
                placeholderTextColor="#999"
                value={username}
                onChangeText={handleUsernameChange}
                autoCapitalize="words"
                autoCorrect={false}
              />
            </View>
            {usernameError ? <Text style={styles.errorText}>{usernameError}</Text> : null}
          </View>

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

          <TouchableOpacity
            style={[styles.signInButton, (!isFormValid || submit) && styles.signInButtonDisabled]}
            onPress={handleSignUp}
            disabled={!isFormValid || submit}
          >
            <Text
              style={[
                styles.signInButtonText,
                (!isFormValid || submit) && styles.signInButtonTextDisabled,
              ]}
            >
              Đăng ký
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
          <Text style={styles.footerText}>Đã có tài khoản? </Text>
          <TouchableOpacity onPress={handleLogin}>
            <Text style={styles.signUpText}>Đăng nhập</Text>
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

export default RegisterScreen;
