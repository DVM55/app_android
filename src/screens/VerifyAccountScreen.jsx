import React, { useState, useMemo, useRef, useEffect } from "react";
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
import { styles } from "../styles/loginStyle";
import { navigate } from "../utils/NavigationUtils";

import { useRoute } from "@react-navigation/native";
import { verifyAccount, sendOTP } from "../service/auth.service";
import { useAuth } from "../context/AuthProvider";

const VerifyAccountScreen = () => {
  const { login, user } = useAuth();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [submit, setSubmit] = useState(false);
  const { email } = useRoute().params;
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  // Refs for input focus management
  const otpInputRefs = useRef([]);

  // Timer countdown effect
  useEffect(() => {
    if (timer > 0) {
      const countdown = setTimeout(() => setTimer(timer - 1), 1000);
      return () => clearTimeout(countdown);
    } else {
      setCanResend(true);
    }
  }, [timer]);

  // Check if OTP is complete and valid
  const isOtpComplete = useMemo(() => {
    return otp.every((digit) => digit !== "");
  }, [otp]);

  const isFormValid = useMemo(() => {
    return isOtpComplete;
  }, [isOtpComplete]);

  // Handle OTP input change
  const handleOtpChange = (text, index) => {
    // Only allow numeric input
    const numericText = text.replace(/[^0-9]/g, "");

    if (numericText.length <= 1) {
      const newOtp = [...otp];
      newOtp[index] = numericText;
      setOtp(newOtp);

      // Auto focus next input
      if (numericText && index < 5) {
        otpInputRefs.current[index + 1]?.focus();
      }
    }
  };

  // Handle backspace
  const handleKeyPress = (key, index) => {
    if (key === "Backspace" && !otp[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyAccount = async () => {
    if (!isFormValid) return;

    const otpString = otp.join("").trim();

    try {
      setSubmit(true);

      const res = await verifyAccount({ email, otp: otpString });
      const { accessToken, refreshToken } = res.data;
      await login(accessToken, refreshToken);

      navigate("HomeScreen");
    } catch (error) {
      const errorMessage = error?.response?.data?.message || "Có lỗi xảy ra. Vui lòng thử lại sau.";
      Alert.alert("Error", errorMessage);
      console.error("Verify account error:", error);
    } finally {
      setSubmit(false);
    }
  };

  const handleResendOTP = async () => {
    if (canResend) {
      try {
        await sendOTP({ email, type: 1 });

        Alert.alert(
          "Thành công",
          "Đã gửi lại mã OTP thành công! Vui lòng kiểm tra email của bạn.",
          [
            {
              text: "OK",
            },
          ],
        );
        setTimer(60);
        setCanResend(false);
        setOtp(["", "", "", "", "", ""]);
        otpInputRefs.current[0]?.focus();
      } catch (error) {
        const errorMessage =
          error?.response?.data?.message || "Có lỗi xảy ra. Vui lòng thử lại sau.";
        Alert.alert("Error", errorMessage);
      }
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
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
          <Text style={styles.title}>Xác thực tài khoản</Text>
          <Text style={[styles.subtitle, { textAlign: "center" }]}>
            Chúng tôi đã gửi mã xác thực đến{"\n"}
            <Text style={styles.emailText}>{email}</Text>
          </Text>
        </View>

        {/* OTP Input */}
        <View style={styles.form}>
          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => (otpInputRefs.current[index] = ref)}
                style={[styles.otpInput, digit !== "" && styles.otpInputFilled]}
                value={digit}
                onChangeText={(text) => handleOtpChange(text, index)}
                onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
                keyboardType="numeric"
                maxLength={1}
                textAlign="center"
                autoFocus={index === 0}
              />
            ))}
          </View>

          {/* Timer and Resend */}
          <View style={styles.resendContainer}>
            {!canResend ? (
              <Text style={styles.timerText}>Gửi lại mã sau {formatTime(timer)}</Text>
            ) : (
              <TouchableOpacity onPress={handleResendOTP}>
                <Text style={styles.resendText}>Gửi lại mã</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Verify Button */}
          <TouchableOpacity
            style={[styles.signInButton, (!isFormValid || submit) && styles.signInButtonDisabled]}
            onPress={handleVerifyAccount}
            disabled={!isFormValid || submit}
          >
            <Text
              style={[
                styles.signInButtonText,
                (!isFormValid || submit) && styles.signInButtonTextDisabled,
              ]}
            >
              Xác thực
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

export default VerifyAccountScreen;
