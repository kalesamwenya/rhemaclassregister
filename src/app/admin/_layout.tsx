import { Tabs } from "expo-router";
import { BarChart, Bell, BookOpen, Calendar, ClipboardCheck, Settings, Users } from "lucide-react-native";
import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming
} from "react-native-reanimated";

import { Colors } from "../../constants/Theme";
import { useAppContext } from "../../context/AppContext";

const TabButton = ({ label, isFocused, onPress, icon: Icon, badgeCount = 0 }: any) => {
  // Use a single transition for smoother visual feedback
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(isFocused ? 1.15 : 1) }],
    opacity: withTiming(isFocused ? 1 : 0.6),
  }));

  const activeBgStyle = useAnimatedStyle(() => ({
    // Increase intensity for the background
    backgroundColor: isFocused ? Colors.primary : 'transparent',
    opacity: isFocused ? 0.2 : 0,
    transform: [{ scale: withSpring(isFocused ? 1 : 0) }],
  }));

  return (
    <Pressable onPress={onPress} style={styles.tabItem}>
      {/* The background pill */}
      <Animated.View style={[styles.pill, activeBgStyle]} />

      {/* The icon and label container */}
      <Animated.View style={[styles.iconWrapper, animatedStyle]}>
        <Icon
          size={22}
          color={isFocused ? Colors.primary : Colors.textLighter}
          strokeWidth={isFocused ? 2.5 : 2}
        />
        {badgeCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badgeCount}</Text>
          </View>
        )}
      </Animated.View>

      <Text style={[styles.tabLabel, {
        color: isFocused ? Colors.primary : Colors.textLighter,
        fontWeight: isFocused ? '800' : '600' // Added weight change
      }]}>
        {label}
      </Text>
    </Pressable>
  );
};

export default function AdminLayout() {
  const { paymentAlerts } = useAppContext();
  const unreadCount = paymentAlerts.filter((a: any) => !a.is_read).length;

  return (
    <Tabs screenOptions={{ headerShown: false, tabBarStyle: styles.tabBar, tabBarShowLabel: false }}>
      <Tabs.Screen name="index" options={{ tabBarButton: (props) => <TabButton {...props} label="Dashboard" icon={BarChart} isFocused={props.accessibilityState?.selected} /> }} />
      <Tabs.Screen name="reports" options={{ tabBarButton: (props) => <TabButton {...props}  label="Reports" icon={BookOpen} isFocused={props.accessibilityState?.selected} /> }} />
      <Tabs.Screen name="students" options={{ tabBarButton: (props) => <TabButton {...props}  label="Roster" icon={Users} isFocused={props.accessibilityState?.selected} /> }} />
      <Tabs.Screen name="timetable" options={{ tabBarButton: (props) => <TabButton {...props} label="Schedule" icon={Calendar} isFocused={props.accessibilityState?.selected} /> }} />
      <Tabs.Screen name="logs" options={{ tabBarButton: (props) => <TabButton {...props} label="Logs" icon={ClipboardCheck} isFocused={props.accessibilityState?.selected} /> }} />
      <Tabs.Screen name="notifications" options={{ tabBarButton: (props) => <TabButton {...props}  label="Alerts" icon={Bell} badgeCount={unreadCount} isFocused={props.accessibilityState?.selected} /> }} />
      <Tabs.Screen name="config" options={{ tabBarButton: (props) => <TabButton {...props}  label="Config" icon={Settings} isFocused={props.accessibilityState?.selected} /> }} />
      <Tabs.Screen name="reports/course/[id]" options={{ href: null }} />
      <Tabs.Screen name="reports/cohort/[id]" options={{ href: null }} />
      <Tabs.Screen name="reports/student/[id]" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 85,
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 8,
  },
  pill: {
   position: "absolute",
     width: 54,
     height: 54,
     borderRadius: 14,
     top: 6,
     zIndex: -1,
  },
  iconWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: "700",
    marginTop: 6,
    textAlign: "center",
  },
  badge: {
    position: "absolute",
    right: -8,
    top: -8,
    backgroundColor: Colors.danger,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  badgeText: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "bold",
  },
});