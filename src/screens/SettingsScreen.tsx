import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { signOut } from "../api/auth-service";
import { useAppStore } from "../state/appStore";
import * as Sentry from "@sentry/react-native";

interface SettingsScreenProps {
  navigation: any;
}

export default function SettingsScreen({ navigation }: SettingsScreenProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            
            // Sign out from Supabase - AppNavigator will handle clearing data via onAuthStateChange
            const { error } = await signOut();
            
            if (error) {
              setLoading(false);
              Alert.alert("Error", error.message);
              return;
            }
            
            console.log("User logged out successfully from Supabase");
            setLoading(false);
            
            // AppNavigator will automatically:
            // 1. Detect SIGNED_OUT event via onAuthStateChange
            // 2. Call clearUserData()
            // 3. Redirect to login screen
          },
        },
      ]
    );
  };

  const handleAbout = () => {
    Alert.alert(
      "About SEEK",
      "SEEK is a spiritual fasting and devotional app designed to help you grow closer to God through intentional practices and daily reflections.\n\nVersion 1.0.0",
      [{ text: "OK" }]
    );
  };

  const handleSupport = () => {
    Alert.alert(
      "Support",
      "Need help? Contact us at support@seekapp.com or visit our website for FAQs and resources.",
      [{ text: "OK" }]
    );
  };

  const handlePrivacy = () => {
    Alert.alert(
      "Privacy Policy",
      "Your privacy is important to us. We collect and use your data only to provide and improve the SEEK experience. Your journal entries and personal data are stored securely and never shared with third parties.\n\nFor full details, visit seekapp.com/privacy",
      [{ text: "OK" }]
    );
  };

  const handleTerms = () => {
    Alert.alert(
      "Terms of Service",
      "By using SEEK, you agree to our terms of service. For full terms, visit seekapp.com/terms",
      [{ text: "OK" }]
    );
  };

  const handleTestSentry = () => {
    try {
      // Send a test error to Sentry
      Sentry.captureException(new Error("Test error from Settings screen"));

      // Also send a test message
      Sentry.captureMessage("Test message: Sentry integration is working!", "info");

      Alert.alert(
        "Test Sent",
        "A test error and message have been sent to Sentry. Check your Sentry dashboard to verify the integration is working.",
        [{ text: "OK" }]
      );
    } catch (error) {
      Alert.alert(
        "Error",
        "Failed to send test to Sentry. Please check your configuration.",
        [{ text: "OK" }]
      );
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-black">
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#D1FF43" />
          <Text className="text-white text-base mt-4">Logging out...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Header */}
        <View className="px-6 py-6">
          <View className="flex-row items-center mb-4">
            <Pressable
              onPress={() => navigation.goBack()}
              className="mr-4"
            >
              <Ionicons name="arrow-back" size={28} color="#FFFFFF" />
            </Pressable>
            <Text className="text-white text-4xl font-bold">Settings</Text>
          </View>
        </View>

        {/* Settings Sections */}
        <View className="px-6 mb-8">
          <Text className="text-gray-400 text-sm font-semibold mb-3 uppercase tracking-wide">
            Account
          </Text>
          
          {/* Account Settings */}
          <View className="bg-gray-900 rounded-2xl overflow-hidden">
            <Pressable
              onPress={() => navigation.navigate("NotificationSettings")}
              className="flex-row items-center justify-between px-4 py-4"
            >
              <View className="flex-row items-center">
                <View className="w-10 h-10 rounded-full bg-gray-800 items-center justify-center">
                  <Ionicons name="notifications-outline" size={20} color="#D1FF43" />
                </View>
                <Text className="text-white text-base ml-3">Notifications</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6b7280" />
            </Pressable>
          </View>
        </View>

        {/* App Info */}
        <View className="px-6 mb-8">
          <Text className="text-gray-400 text-sm font-semibold mb-3 uppercase tracking-wide">
            About
          </Text>
          
          <View className="bg-gray-900 rounded-2xl overflow-hidden">
            <Pressable
              onPress={handleAbout}
              className="flex-row items-center justify-between px-4 py-4"
            >
              <View className="flex-row items-center">
                <View className="w-10 h-10 rounded-full bg-gray-800 items-center justify-center">
                  <Ionicons name="information-circle-outline" size={20} color="#D1FF43" />
                </View>
                <Text className="text-white text-base ml-3">About SEEK</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6b7280" />
            </Pressable>

            <Pressable
              onPress={handleSupport}
              className="flex-row items-center justify-between px-4 py-4"
            >
              <View className="flex-row items-center">
                <View className="w-10 h-10 rounded-full bg-gray-800 items-center justify-center">
                  <Ionicons name="help-circle-outline" size={20} color="#D1FF43" />
                </View>
                <Text className="text-white text-base ml-3">Help & Support</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6b7280" />
            </Pressable>

            <Pressable
              onPress={handlePrivacy}
              className="flex-row items-center justify-between px-4 py-4"
            >
              <View className="flex-row items-center">
                <View className="w-10 h-10 rounded-full bg-gray-800 items-center justify-center">
                  <Ionicons name="shield-checkmark-outline" size={20} color="#D1FF43" />
                </View>
                <Text className="text-white text-base ml-3">Privacy Policy</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6b7280" />
            </Pressable>

            <Pressable
              onPress={handleTerms}
              className="flex-row items-center justify-between px-4 py-4"
            >
              <View className="flex-row items-center">
                <View className="w-10 h-10 rounded-full bg-gray-800 items-center justify-center">
                  <Ionicons name="document-text-outline" size={20} color="#D1FF43" />
                </View>
                <Text className="text-white text-base ml-3">Terms of Service</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6b7280" />
            </Pressable>
          </View>
        </View>

        {/* Developer Section */}
        <View className="px-6 mb-8">
          <Text className="text-gray-400 text-sm font-semibold mb-3 uppercase tracking-wide">
            Developer
          </Text>

          <View className="bg-gray-900 rounded-2xl overflow-hidden">
            <Pressable
              onPress={handleTestSentry}
              className="flex-row items-center justify-between px-4 py-4"
            >
              <View className="flex-row items-center">
                <View className="w-10 h-10 rounded-full bg-gray-800 items-center justify-center">
                  <Ionicons name="bug-outline" size={20} color="#D1FF43" />
                </View>
                <Text className="text-white text-base ml-3">Test Sentry</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6b7280" />
            </Pressable>
          </View>
        </View>

        {/* Logout Section */}
        <View className="px-6 mb-8">
          <Pressable
            onPress={handleLogout}
            className="bg-red-500/20 rounded-2xl border border-red-500/30 overflow-hidden"
          >
            <View className="flex-row items-center justify-center px-4 py-4">
              <Ionicons name="log-out-outline" size={20} color="#ef4444" />
              <Text className="text-red-500 text-base font-semibold ml-3">Log Out</Text>
            </View>
          </Pressable>
        </View>

        {/* Version */}
        <View className="px-6 mt-8">
          <Text className="text-gray-600 text-center text-sm">
            SEEK v1.0.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
