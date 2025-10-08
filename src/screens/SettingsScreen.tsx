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
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAppStore } from "../state/appStore";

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
            
            // Clear user data from Zustand store FIRST
            useAppStore.getState().clearUserData();
            
            // Sign out from Supabase
            const { error } = await signOut();
            
            // Clear all local storage to prevent data leaking between users
            try {
              await AsyncStorage.clear();
              console.log("Local storage cleared successfully");
            } catch (storageError) {
              console.error("Error clearing storage:", storageError);
            }
            
            setLoading(false);

            if (error) {
              Alert.alert("Error", error.message);
            }
            // AppNavigator will automatically handle redirect to login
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
          <Text className="text-white text-4xl font-bold">Settings</Text>
        </View>

        {/* Settings Sections */}
        <View className="px-6 mb-8">
          <Text className="text-gray-400 text-sm font-semibold mb-3 uppercase tracking-wide">
            Account
          </Text>
          
          {/* Account Settings */}
          <View className="bg-gray-900 rounded-2xl overflow-hidden">
            <Pressable
              onPress={() => Alert.alert("Coming Soon", "Notification settings will be available in a future update.")}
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
              className="flex-row items-center justify-between px-4 py-4 border-b border-gray-800"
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
              className="flex-row items-center justify-between px-4 py-4 border-b border-gray-800"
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
              className="flex-row items-center justify-between px-4 py-4 border-b border-gray-800"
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
              className="flex-row items-center justify-between px-4 py-4 border-b border-gray-800"
            >
              <View className="flex-row items-center">
                <View className="w-10 h-10 rounded-full bg-gray-800 items-center justify-center">
                  <Ionicons name="document-text-outline" size={20} color="#D1FF43" />
                </View>
                <Text className="text-white text-base ml-3">Terms of Service</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6b7280" />
            </Pressable>

            {/* Developer/Debug Option */}
            <Pressable
              onPress={() => navigation.navigate("DataViewer")}
              className="flex-row items-center justify-between px-4 py-4"
            >
              <View className="flex-row items-center">
                <View className="w-10 h-10 rounded-full bg-gray-800 items-center justify-center">
                  <Ionicons name="code-outline" size={20} color="#D1FF43" />
                </View>
                <Text className="text-white text-base ml-3">View App Data</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6b7280" />
            </Pressable>
          </View>
        </View>

        {/* Logout Button */}
        <View className="px-6">
          <Pressable
            onPress={handleLogout}
            className="bg-red-500/20 border border-red-500 rounded-2xl py-4"
          >
            <View className="flex-row items-center justify-center">
              <Ionicons name="log-out-outline" size={20} color="#ef4444" />
              <Text className="text-red-500 text-base font-bold ml-2">
                Logout
              </Text>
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
