import {
  View,
  Text,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Platform,
  ActivityIndicator,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useState, useMemo } from "react";
import Ionicons from "react-native-vector-icons/Ionicons";
import { goBack } from "../utils/NavigationUtils";
import { styles } from "../styles/editProfileStyle";
import { useAuth } from "../context/AuthProvider";
import { updateAccount } from "../service/account.service";

const EditProfileScreen = () => {
  const { user, setUser } = useAuth();

  const [loading, setLoading] = useState(false);

  const [profile, setProfile] = useState({
    username: user?.username || "",
    phone: user?.phone || "",
    email: user?.email || "",
    date_of_birth: user?.dateOfBirth || "",
    gender: user?.gender || "",
    address: user?.address || "",
  });

  const [userNameError, setUserNameError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [addressError, setAddressError] = useState("");

  // Modal states
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const handleUserNameChange = (text) => {
    setProfile((prev) => ({
      ...prev,
      username: text,
    }));

    const trimmedText = text.trim();

    if (!trimmedText) {
      setUserNameError("Họ và tên không được để trống");
    } else if (trimmedText.length < 3) {
      setUserNameError("Họ và tên phải có ít nhất 3 ký tự");
    } else {
      setUserNameError("");
    }
  };

  const handleAddressChange = (text) => {
    const trimmedText = text.trim();
    setProfile((prev) => ({
      ...prev,
      address: trimmedText,
    }));
  };

  const handlePhoneChange = (text) => {
    setProfile((prev) => ({
      ...prev,
      phone: text,
    }));

    const trimmedText = text.trim();
    const phoneRegex = /^0\d{9}$/;

    if (!trimmedText) {
      setPhoneError(""); // 👈 cho phép trống, không lỗi
    } else if (!phoneRegex.test(trimmedText)) {
      setPhoneError("Số điện thoại phải có 10 chữ số và bắt đầu bằng 0");
    } else {
      setPhoneError("");
    }
  };

  const formatDateToISO = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const handleDateOfBirthChange = (event, date) => {
    setShowDatePicker(Platform.OS === "ios");
    if (date) {
      setSelectedDate(date);
      const formattedDate = formatDateToISO(date);
      setProfile((prev) => ({
        ...prev,
        date_of_birth: formattedDate,
      }));
    }
  };

  const handleGenderChange = (gender) => {
    setProfile((prev) => ({
      ...prev,
      gender: gender,
    }));
    setShowGenderDropdown(false);
  };

  const isFormValid = useMemo(() => {
    return (
      profile?.username?.length > 0 &&
      userNameError === "" &&
      profile?.address?.length > 0 &&
      profile?.phone?.length > 0 &&
      phoneError === ""
    );
  }, [profile, phoneError, userNameError]);

  const handleSubmit = async () => {
    // Only proceed if form is valid
    if (!isFormValid) {
      Alert.alert("Error", "Please fix all errors before submitting");
      return;
    }

    try {
      setLoading(true);

      await updateAccount(profile);
      setUser((prev) => ({
        ...prev,
        username: profile.username,
        email: profile.email,
        phone: profile.phone,
        dateOfBirth: profile.date_of_birth,
        gender: profile.gender,
        address: profile.address,
      }));
      Alert.alert("Thành công", "Hồ sơ đã được cập nhật thành công!", [
        {
          text: "OK",
        },
      ]);
    } catch (error) {
      const errorMessage = error?.response?.data?.message || "Có lỗi xảy ra. Vui lòng thử lại sau.";
      Alert.alert("Lỗi", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const renderInputField = (
    label,
    value,
    onChangeText,
    error,
    placeholder,
    keyboardType = "default",
  ) => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, error ? styles.inputError : null]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        keyboardType={keyboardType}
        placeholderTextColor="#999"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );

  const renderGenderSelector = () => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>Gender</Text>
      <TouchableOpacity
        style={[styles.dropdownButton, showGenderDropdown && styles.dropdownButtonActive]}
        onPress={() => setShowGenderDropdown(!showGenderDropdown)}
      >
        <Text style={styles.dropdownText}>
          {profile.gender === "MALE"
            ? "Nam"
            : profile.gender === "FEMALE"
            ? "Nữ"
            : profile.gender === "OTHER"
            ? "Khác"
            : "Chọn giới tính"}
        </Text>
        <Ionicons
          name={showGenderDropdown ? "chevron-up" : "chevron-down"}
          size={20}
          color="#666"
        />
      </TouchableOpacity>

      {/* Inline dropdown options */}
      {showGenderDropdown && (
        <View style={styles.inlineDropdown}>
          <TouchableOpacity
            style={[styles.dropdownOption, profile.gender === null && styles.dropdownOptionActive]}
            onPress={() => handleGenderChange(null)}
          >
            <Text
              style={[
                styles.dropdownOptionText,
                profile.gender === null && styles.dropdownOptionTextActive,
              ]}
            >
              Chọn giới tính
            </Text>

            {profile.gender === null && <Ionicons name="checkmark" size={18} color="#007AFF" />}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.dropdownOption,
              profile.gender === "MALE" && styles.dropdownOptionActive,
            ]}
            onPress={() => handleGenderChange("MALE")}
          >
            <Text
              style={[
                styles.dropdownOptionText,
                profile.gender === "MALE" && styles.dropdownOptionTextActive,
              ]}
            >
              Nam
            </Text>
            {profile.gender === "MALE" && <Ionicons name="checkmark" size={18} color="#007AFF" />}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.dropdownOption,
              profile.gender === "FEMALE" && styles.dropdownOptionActive,
            ]}
            onPress={() => handleGenderChange("FEMALE")}
          >
            <Text
              style={[
                styles.dropdownOptionText,
                profile.gender === "FEMALE" && styles.dropdownOptionTextActive,
              ]}
            >
              Nữ
            </Text>
            {profile.gender === "FEMALE" && <Ionicons name="checkmark" size={18} color="#007AFF" />}
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.dropdownOption,
              profile.gender === "OTHER" && styles.dropdownOptionActive,
            ]}
            onPress={() => handleGenderChange("OTHER")}
          >
            <Text
              style={[
                styles.dropdownOptionText,
                profile.gender === "OTHER" && styles.dropdownOptionTextActive,
              ]}
            >
              Khác
            </Text>
            {profile.gender === "OTHER" && <Ionicons name="checkmark" size={18} color="#007AFF" />}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  const renderDatePicker = () => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>Date of Birth</Text>
      <TouchableOpacity style={styles.dropdownButton} onPress={() => setShowDatePicker(true)}>
        <Text style={styles.dropdownText}>{profile.date_of_birth || "Select Date"}</Text>
        <Ionicons name="calendar-outline" size={20} color="#666" />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => goBack()}>
          <Ionicons name="chevron-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={{ width: 24 }} />
      </View>
      {!loading ? (
        <>
          <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
            <View style={styles.formContainer}>
              {renderInputField(
                "Full Name",
                profile.username,
                handleUserNameChange,
                userNameError,
                "Enter your full name",
              )}

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Email</Text>
                <View style={[styles.input, styles.inputReadOnly]}>
                  <Text style={styles.readOnlyText}>{profile.email}</Text>
                </View>
              </View>

              {renderInputField(
                "Phone Number",
                profile.phone,
                handlePhoneChange,
                phoneError,
                "Enter your phone number",
                "phone-pad",
              )}

              {renderDatePicker()}

              {renderGenderSelector()}

              {renderInputField(
                "Address",
                profile.address,
                handleAddressChange,
                addressError,
                "Enter your address",
              )}
            </View>
          </ScrollView>

          {/* Submit Button */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.submitButton, !isFormValid && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={!isFormValid}
            >
              <Text
                style={[styles.submitButtonText, !isFormValid && styles.submitButtonTextDisabled]}
              >
                Save Changes
              </Text>
            </TouchableOpacity>
          </View>

          {/* Date Picker */}
          {showDatePicker && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display="spinner"
              onChange={handleDateOfBirthChange}
              maximumDate={new Date()}
            />
          )}
        </>
      ) : (
        // Loading overlay
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      )}
    </SafeAreaView>
  );
};

export default EditProfileScreen;
