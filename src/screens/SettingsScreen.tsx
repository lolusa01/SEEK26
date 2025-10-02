import React, { useState, useEffect } from "react";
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
import { supabase } from "../api/supabase";

interface SettingsScreenProps {
  navigation: any;
}

export default function SettingsScreen({ navigation }: SettingsScreenProps) {
  const { user, currentStreak, longestStreak } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    // Get user email from Supabase
    const getUserEmail = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email) {
        setUserEmail(user.email);
      }
    };
    getUserEmail();
  }, []);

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
            const { error } = await signOut();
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

  const handleEditProfile = () => {
    navigation.navigate("ProfileEdit");
  };

  const handleMyJourney = () => {
    // Navigate to My Journey screen
    navigation.navigate("MyJourney");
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

        {/* Profile Section */}
        <View className="px-6 mb-8">
          <View className="bg-gray-900 rounded-2xl p-6">
            <View className="flex-row items-center mb-4">
              <View className="w-16 h-16 rounded-full bg-gray-700 items-center justify-center">
                <Ionicons name="person" size={32} color="#D1FF43" />
              </View>
              <View className="ml-4 flex-1">
                <Text className="text-white text-xl font-bold">
                  {user.firstName}
                </Text>
                <Text className="text-gray-400 text-sm mt-1">
                  {userEmail}
                </Text>
              </View>
            </View>

            {/* Stats */}
            <View className="flex-row border-t border-gray-800 pt-4">
              <View className="flex-1 items-center">
                <View className="flex-row items-center mb-1">
                  <Ionicons name="flame" size={18} color="#E15F24" />
                  <Text className="text-white text-2xl font-bold ml-2">
                    {currentStreak}
                  </Text>
                </View>
                <Text className="text-gray-400 text-xs">Current Streak</Text>
              </View>
              <View className="w-px bg-gray-800" />
              <View className="flex-1 items-center">
                <View className="flex-row items-center mb-1">
                  <Ionicons name="flame" size={18} color="#EDC236" />
                  <Text className="text-white text-2xl font-bold ml-2">
                    {longestStreak}
                  </Text>
                </View>
                <Text className="text-gray-400 text-xs">Longest Streak</Text>
              </View>
            </View>

            {/* Edit Profile Button */}
            <Pressable
              onPress={handleEditProfile}
              className="bg-[#D1FF43] rounded-full py-3 mt-4"
            >
              <Text className="text-black text-center text-base font-bold">
                Edit Profile
              </Text>
            </Pressable>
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
              onPress={handleEditProfile}
              className="flex-row items-center justify-between px-4 py-4 border-b border-gray-800"
            >
              <View className="flex-row items-center">
                <View className="w-10 h-10 rounded-full bg-gray-800 items-center justify-center">
                  <Ionicons name="person-outline" size={20} color="#D1FF43" />
                </View>
                <Text className="text-white text-base ml-3">Edit Profile</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6b7280" />
            </Pressable>

            <Pressable
              onPress={handleMyJourney}
              className="flex-row items-center justify-between px-4 py-4 border-b border-gray-800"
            >
              <View className="flex-row items-center">
                <View className="w-10 h-10 rounded-full bg-gray-800 items-center justify-center">
                  <Ionicons name="walk-outline" size={20} color="#D1FF43" />
                </View>
                <Text className="text-white text-base ml-3">My Journey</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6b7280" />
            </Pressable>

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
