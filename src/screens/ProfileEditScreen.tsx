import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Keyboard,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../state/appStore";
import { updateUserProfile } from "../api/supabase-service";
import { supabase } from "../api/supabase";
import * as ImagePicker from "expo-image-picker";

interface ProfileEditScreenProps {
  navigation: any;
}

export default function ProfileEditScreen({ navigation }: ProfileEditScreenProps) {
  const { user, setUser } = useAppStore();
  const [firstName, setFirstName] = useState(user.firstName || "");
  const [lastName, setLastName] = useState(user.lastName || "");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    // Get user email from Supabase
    const getUserData = async () => {
      setLoading(true);
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser?.email) {
        setEmail(authUser.email);
      }
      setLoading(false);
    };
    getUserData();
  }, []);

  useEffect(() => {
    // Track if there are unsaved changes
    setHasChanges(firstName !== user.firstName || lastName !== user.lastName);
  }, [firstName, lastName, user.firstName, user.lastName]);

  const handleSave = async () => {
    if (!firstName.trim()) {
      Alert.alert("Error", "Please enter your first name");
      return;
    }

    if (!lastName.trim()) {
      Alert.alert("Error", "Please enter your last name");
      return;
    }

    Keyboard.dismiss();
    setSaving(true);

    const { data: { user: authUser } } = await supabase.auth.getUser();
    
    if (!authUser) {
      Alert.alert("Error", "User not authenticated");
      setSaving(false);
      return;
    }

    const { error } = await updateUserProfile(authUser.id, {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
    });

    setSaving(false);

    if (error) {
      Alert.alert("Error", "Failed to update profile. Please try again.");
    } else {
      // Update local state
      setUser({ firstName: firstName.trim(), lastName: lastName.trim() });
      setHasChanges(false);
      Alert.alert("Success", "Profile updated successfully", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    }
  };

  const handleChangePassword = () => {
    Alert.alert(
      "Change Password",
      `We will send a password reset email to ${email}. Continue?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Send Email",
          onPress: async () => {
            const { error } = await supabase.auth.resetPasswordForEmail(email);
            if (error) {
              Alert.alert("Error", error.message);
            } else {
              Alert.alert(
                "Email Sent",
                "Check your email for password reset instructions."
              );
            }
          },
        },
      ]
    );
  };

  const handleChangeProfilePhoto = async () => {
    // Request permission
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please allow access to your photo library to change your profile photo."
      );
      return;
    }

    // Pick image
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      // TODO: Implement image upload to Supabase Storage
      // For now, just show a coming soon message
      Alert.alert(
        "Coming Soon",
        "Profile photo upload will be available in a future update. For now, your profile will use the default avatar."
      );
    }
  };

  const handleCancel = () => {
    if (hasChanges) {
      Alert.alert(
        "Discard Changes?",
        "You have unsaved changes. Are you sure you want to go back?",
        [
          {
            text: "Keep Editing",
            style: "cancel",
          },
          {
            text: "Discard",
            style: "destructive",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-black">
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#D1FF43" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-black">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        {/* Header */}
        <View className="px-6 py-4 flex-row items-center justify-between border-b border-gray-900">
          <Pressable
            onPress={handleCancel}
            className="flex-row items-center"
            disabled={saving}
          >
            <Ionicons name="arrow-back" size={24} color="#D1FF43" />
            <Text className="text-[#D1FF43] text-base font-medium ml-2">
              Cancel
            </Text>
          </Pressable>

          <Text className="text-white text-lg font-bold">Edit Profile</Text>

          <Pressable
            onPress={handleSave}
            disabled={saving || !hasChanges}
            style={{ opacity: !hasChanges || saving ? 0.5 : 1 }}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#D1FF43" />
            ) : (
              <Text className="text-[#D1FF43] text-base font-bold">Save</Text>
            )}
          </Pressable>
        </View>

        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          {/* Profile Photo Section */}
          <View className="items-center py-8">
            <View className="relative">
              <View className="w-24 h-24 rounded-full bg-gray-700 items-center justify-center">
                <Ionicons name="person" size={48} color="#D1FF43" />
              </View>
              <Pressable
                onPress={handleChangeProfilePhoto}
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#D1FF43] items-center justify-center"
                style={{
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.25,
                  shadowRadius: 4,
                  elevation: 5,
                }}
              >
                <Ionicons name="camera" size={16} color="#000000" />
              </Pressable>
            </View>
            <Text className="text-gray-400 text-sm mt-3">
              Tap to change photo
            </Text>
          </View>

          {/* Form Fields */}
          <View className="px-6">
            {/* First Name */}
            <View className="mb-6">
              <Text className="text-gray-400 text-sm mb-2 font-medium">
                First Name
              </Text>
              <View className="bg-gray-900 rounded-xl border border-gray-800">
                <TextInput
                  className="text-white px-4 py-4 text-base"
                  placeholder="Enter your first name"
                  placeholderTextColor="#6b7280"
                  value={firstName}
                  onChangeText={setFirstName}
                  autoCapitalize="words"
                  editable={!saving}
                />
              </View>
            </View>

            {/* Last Name */}
            <View className="mb-6">
              <Text className="text-gray-400 text-sm mb-2 font-medium">
                Last Name
              </Text>
              <View className="bg-gray-900 rounded-xl border border-gray-800">
                <TextInput
                  className="text-white px-4 py-4 text-base"
                  placeholder="Enter your last name"
                  placeholderTextColor="#6b7280"
                  value={lastName}
                  onChangeText={setLastName}
                  autoCapitalize="words"
                  editable={!saving}
                />
              </View>
            </View>

            {/* Email (Read-only) */}
            <View className="mb-6">
              <Text className="text-gray-400 text-sm mb-2 font-medium">
                Email
              </Text>
              <View className="bg-gray-800 rounded-xl border border-gray-700">
                <TextInput
                  className="text-gray-400 px-4 py-4 text-base"
                  value={email}
                  editable={false}
                  style={{ color: '#9ca3af' }}
                />
              </View>
              <Text className="text-gray-600 text-xs mt-2">
                Email cannot be changed
              </Text>
            </View>

            {/* Change Password Button */}
            <Pressable
              onPress={handleChangePassword}
              className="bg-gray-900 border border-gray-800 rounded-xl py-4 mb-6"
              disabled={saving}
            >
              <View className="flex-row items-center justify-center">
                <Ionicons name="key-outline" size={20} color="#D1FF43" />
                <Text className="text-[#D1FF43] text-base font-semibold ml-2">
                  Change Password
                </Text>
              </View>
            </Pressable>

            {/* Account Info */}
            <View className="bg-gray-900 rounded-xl p-4">
              <View className="flex-row items-center mb-2">
                <Ionicons name="information-circle-outline" size={20} color="#6b7280" />
                <Text className="text-gray-400 text-sm font-semibold ml-2">
                  Account Information
                </Text>
              </View>
              <Text className="text-gray-500 text-sm leading-5">
                Your profile information is stored securely and only visible to you. 
                To change your email address, please contact support.
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Save Button (Fixed at bottom on mobile) */}
        {hasChanges && (
          <View className="px-6 py-4 bg-black border-t border-gray-900">
            <Pressable
              onPress={handleSave}
              disabled={saving}
              className="bg-[#D1FF43] rounded-full py-4"
              style={{ opacity: saving ? 0.6 : 1 }}
            >
              {saving ? (
                <ActivityIndicator color="#000000" />
              ) : (
                <Text className="text-black text-center text-base font-bold">
                  Save Changes
                </Text>
              )}
            </Pressable>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
