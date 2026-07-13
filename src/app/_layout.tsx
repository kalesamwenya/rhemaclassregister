import { Stack } from "expo-router";
import * as ExpoSplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import SplashScreen from "../components/SplashScreen";
import { AppProvider, useAppContext } from "../context/AppContext";

// Keep the splash screen visible while we fetch resources
ExpoSplashScreen.preventAutoHideAsync();

function RootLayoutContent() {
  // Defensive: useAppContext may be unavailable during some web dev rendering
  // paths; fall back to the default Colors object so we don't crash.
  let isLoading = true;
  let colors: any = undefined;
  let resolvedTheme: "light" | "dark" = "light";
  try {
    const ctx = useAppContext();
    isLoading = ctx?.isLoading ?? true;
    colors = ctx?.colors;
    resolvedTheme = ctx?.resolvedTheme ?? "light";
  } catch (e) {
    // fallback to default Colors export
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const theme = require("../constants/Theme");
    colors = theme.Colors;
    resolvedTheme = "light";
  }

  useEffect(() => {
    if (!isLoading) {
      ExpoSplashScreen.hideAsync();
    }
  }, [isLoading]);

  return (
    <View style={{ flex: 1, backgroundColor: colors?.background ?? "#fff" }}>
      <StatusBar style={resolvedTheme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="kiosk" />
        <Stack.Screen name="admin-auth" />
        <Stack.Screen name="admin" />
      </Stack>

      {isLoading && (
        <View
          style={[
            StyleSheet.absoluteFill,
            { zIndex: 9999, backgroundColor: colors?.background ?? "#fff" },
          ]}
        >
          <SplashScreen />
        </View>
      )}
    </View>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppProvider>
          <RootLayoutContent />
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
