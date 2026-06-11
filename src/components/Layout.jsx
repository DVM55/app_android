import { View, StyleSheet, SafeAreaView, StatusBar } from "react-native";
import React from "react";
import Footer from "./Footer";

const Layout = ({ children, currentRoute = "HomeScreen" }) => {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Nội dung chính — không dùng ScrollView, để FlatList/ScrollView con tự xử lý */}
      <View style={styles.content}>{children}</View>

      {/* Footer cố định */}
      <Footer currentRoute={currentRoute} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  content: {
    flex: 1,
    marginTop: 25,
  },
});

export default Layout;
