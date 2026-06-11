import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { navigationRef } from "../utils/NavigationUtils";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import HomeScreen from "../screens/HomeScreen";
import ForgotPassword from "../screens/ForgotPassword";
import VerifyOTP from "../screens/VerifyOTP";
import ChangePassword from "../screens/ChangePassword";
import ProfileScreen from "../screens/ProfileScreen";
import EditProfileScreen from "../screens/EditProfileScreen";
import UpdatePasswordScreen from "../screens/UpdatePasswordScreen";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import VerifyAccountScreen from "../screens/VerifyAccountScreen";
import { useAuth } from "../context/AuthProvider";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import ClassDetail from "../screens/ClassDetail";
import QuizDetail from "../screens/QuizDetail";
import QuizStart from "../screens/QuizStart";
import History from "../screens/History";
import Chatbot from "../screens/Chatbot";
import ConversationMessages from "../screens/ConversationMessages";
import QuizAttemptReview from "../screens/QuizAttemptReview";

const Stack = createNativeStackNavigator();

const Navigation = () => {
  const { user, loading } = useAuth();

  // Hiển thị loading khi app đang kiểm tra trạng thái đăng nhập
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00B894" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.gestureRoot}>
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {user ? (
            <>
              <Stack.Screen name="HomeScreen" component={HomeScreen} />
              <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
              <Stack.Screen name="EditProfileScreen" component={EditProfileScreen} />
              <Stack.Screen name="UpdatePasswordScreen" component={UpdatePasswordScreen} />
              <Stack.Screen name="ClassDetail" component={ClassDetail} />
              <Stack.Screen name="QuizDetail" component={QuizDetail} />
              <Stack.Screen name="QuizStart" component={QuizStart} />
              <Stack.Screen name="History" component={History} />
              <Stack.Screen name="Chatbot" component={Chatbot} />
              <Stack.Screen name="ConversationMessages" component={ConversationMessages} />
              <Stack.Screen name="QuizAttemptReview" component={QuizAttemptReview} />
            </>
          ) : (
            <>
              <Stack.Screen name="LoginScreen" component={LoginScreen} />
              <Stack.Screen name="RegisterScreen" component={RegisterScreen} />
              <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
              <Stack.Screen name="VerifyOTP" component={VerifyOTP} />
              <Stack.Screen name="ChangePassword" component={ChangePassword} />
              <Stack.Screen name="VerifyAccountScreen" component={VerifyAccountScreen} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  gestureRoot: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F7FA",
  },
});

export default Navigation;
