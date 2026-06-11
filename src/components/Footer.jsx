import { View, StyleSheet, TouchableOpacity } from "react-native";
import React, { useState } from "react";
import Icon from "react-native-vector-icons/Ionicons";
import { navigate } from "../utils/NavigationUtils";

const Footer = ({ currentRoute = "HomeScreen" }) => {
  const [activeTab, setActiveTab] = useState(currentRoute);

  const tabs = [
    {
      id: "HomeScreen",
      icon: "home-outline",
      activeIcon: "home",
      screen: "HomeScreen",
    },
    {
      id: "Chatbot",
      icon: "chatbubble-outline",
      activeIcon: "chatbubble",
      screen: "Chatbot",
    },
    {
      id: "History",
      icon: "time-outline",
      activeIcon: "time",
      screen: "History",
    },
    {
      id: "ProfileScreen",
      icon: "person-outline",
      activeIcon: "person",
      screen: "ProfileScreen",
    },
  ];

  const handleTabPress = (tab) => {
    setActiveTab("HomeScreen");
    navigate(tab.screen);
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabBar}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabButton}
              onPress={() => handleTabPress(tab)}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, isActive && styles.activeIconContainer]}>
                <Icon
                  name={isActive ? tab.activeIcon : tab.icon}
                  size={22}
                  color={isActive ? "#FFFFFF" : "#8E8E93"}
                />
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    paddingBottom: 6,
    borderTopWidth: 1,
    borderTopColor: "#D0D0D0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
  },
  tabBar: {
    flexDirection: "row",
    paddingTop: 8,
    paddingHorizontal: 20,
    backgroundColor: "white",
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
  },
  iconContainer: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
    backgroundColor: "transparent",
  },
  activeIconContainer: {
    backgroundColor: "#007AFF",
  },
});

export default Footer;
