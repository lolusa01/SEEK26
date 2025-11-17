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
  Image,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../state/appStore";
import { updateUserProfile, deleteUserAccount } from "../api/supabase-service";
import { updateUserInfo } from "../api/user-service";
import { supabase } from "../api/supabase";
import * as ImagePicker from "expo-image-picker";

interface ProfileEditScreenProps {
  navigation: any;
}

export default function ProfileEditScreen({ navigation }: ProfileEditScreenProps) {
  const { user, setUser, clearUserData } = useAppStore();
  const [firstName, setFirstName] = useState(user.firstName || "");
  const [lastName, setLastName] = useState(user.lastName || "");
  const [mobileNumber, setMobileNumber] = useState(user.mobileNumber || "");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    // Get user email from Supabase
    const getUserData = async () => {
      setLoading(true);
      try {
        const { data: { user: authUser }, error } = await supabase.auth.getUser();
        if (error) {
          if (__DEV__) {
          console.error("Error fetching user:", error);
          }
        }
        if (authUser?.email) {
          setEmail(authUser.email);
        }
      } catch (error) {
        if (__DEV__) {
        console.error("Exception fetching user:", error);
        }
      } finally {
        setLoading(false);
      }
    };
    getUserData();
  }, []);

  useEffect(() => {
    // Track if there are unsaved changes
    setHasChanges(
      firstName !== user.firstName ||
      lastName !== user.lastName ||
      mobileNumber !== (user.mobileNumber || "")
    );
  }, [firstName, lastName, mobileNumber, user.firstName, user.lastName, user.mobileNumber]);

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

    // Update profile (first name, last name)
    const { error: profileError } = await updateUserProfile(authUser.id, {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
    });

    // Update mobile number if changed
    let mobileError = null;
    if (mobileNumber !== (user.mobileNumber || "")) {
      const success = await updateUserInfo({
        mobileNumber: mobileNumber.trim() || null,
      });
      if (!success) {
        mobileError = true;
      }
    }

    setSaving(false);

    if (profileError || mobileError) {
      Alert.alert("Error", "Failed to update profile. Please try again.");
    } else {
      // Update local state
      setUser({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        mobileNumber: mobileNumber.trim() || undefined,
      });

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
    setShowPasswordModal(true);
  };

  const handlePasswordSubmit = async () => {
    if (!newPassword || !confirmPassword) {
      Alert.alert("Error", "Please fill in both password fields");
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters long");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    setPasswordLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        Alert.alert("Error", error.message);
      } else {
        setShowPasswordModal(false);
        setNewPassword("");
        setConfirmPassword("");
        Alert.alert("Success", "Your password has been updated successfully!");
      }
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to update password");
    } finally {
      setPasswordLoading(false);
    }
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
      setSaving(true);
      const imageUri = result.assets[0].uri;
      
      try {
        // Update profile image using Zustand store (which syncs with Supabase)
        await setUser({ profileImage: imageUri });
        
        Alert.alert("Success", "Profile photo updated successfully!");
      } catch (error) {
        Alert.alert("Error", "Failed to update profile photo. Please try again.");
      } finally {
        setSaving(false);
      }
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

  const handleDeleteAccount = () => {
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (deleteConfirmText.toLowerCase() !== "delete") {
      Alert.alert("Error", 'Please type "DELETE" to confirm account deletion');
      return;
    }

    setDeleteLoading(true);

    try {
      const result = await deleteUserAccount();

      if (result.success) {
        // Clear local data
        clearUserData();

        // Close modal
        setShowDeleteModal(false);
        setDeleteLoading(false);

        // Show success message
        Alert.alert(
          "Account Deleted",
          "Your account and all associated data have been permanently deleted.",
          [
            {
              text: "OK",
              onPress: () => {
                // Navigate to auth screen
                navigation.reset({
                  index: 0,
                  routes: [{ name: "Auth" }],
                });
              },
            },
          ]
        );
      } else {
        setDeleteLoading(false);
        Alert.alert(
          "Error",
          result.error || "Failed to delete account. Please try again."
        );
      }
    } catch (error: any) {
      setDeleteLoading(false);
      Alert.alert("Error", "An unexpected error occurred. Please try again.");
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
              <View className="w-24 h-24 rounded-full bg-gray-700 items-center justify-center overflow-hidden">
                {user.profileImage ? (
                  <Image 
                    source={{ uri: user.profileImage }} 
                    style={{ width: 96, height: 96, borderRadius: 48 }}
                  />
                ) : (
                  <Ionicons name="person" size={48} color="#D1FF43" />
                )}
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

            {/* Mobile Number */}
            <View className="mb-6">
              <Text className="text-gray-400 text-sm mb-2 font-medium">
                Mobile Number
              </Text>
              <View className="bg-gray-900 rounded-xl border border-gray-800">
                <TextInput
                  className="text-white px-4 py-4 text-base"
                  placeholder="(123) 456-7890"
                  placeholderTextColor="#6b7280"
                  value={mobileNumber}
                  onChangeText={setMobileNumber}
                  keyboardType="phone-pad"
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
            <View className="bg-gray-900 rounded-xl p-4 mb-6">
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

            {/* Delete Account Section */}
            <View className="bg-red-950/30 border border-red-900 rounded-xl p-4 mb-6">
              <View className="flex-row items-center mb-2">
                <Ionicons name="warning-outline" size={20} color="#ef4444" />
                <Text className="text-red-400 text-sm font-semibold ml-2">
                  Danger Zone
                </Text>
              </View>
              <Text className="text-gray-400 text-sm leading-5 mb-4">
                Once you delete your account, there is no going back. All your data including journal entries, streaks, and saved resources will be permanently deleted.
              </Text>
              <Pressable
                onPress={handleDeleteAccount}
                className="bg-red-600 rounded-xl py-3"
                disabled={saving || deleteLoading}
              >
                <View className="flex-row items-center justify-center">
                  <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
                  <Text className="text-white text-base font-semibold ml-2">
                    Delete Account
                  </Text>
                </View>
              </Pressable>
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

      {/* Password Change Modal */}
      <Modal
        visible={showPasswordModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPasswordModal(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            justifyContent: "center",
            alignItems: "center",
            padding: 20,
          }}
        >
          <View
            style={{
              backgroundColor: "#1a1a1a",
              borderRadius: 20,
              padding: 24,
              width: "100%",
              maxWidth: 400,
            }}
          >
            <Text
              style={{
                color: "#ffffff",
                fontSize: 24,
                fontWeight: "bold",
                marginBottom: 20,
                textAlign: "center",
              }}
            >
              Change Password
            </Text>

            <Text
              style={{
                color: "#9ca3af",
                fontSize: 14,
                marginBottom: 20,
                textAlign: "center",
              }}
            >
              Enter your new password below. Password must be at least 6 characters long.
            </Text>

            <View style={{ marginBottom: 16 }}>
              <Text
                style={{
                  color: "#9ca3af",
                  fontSize: 14,
                  marginBottom: 8,
                  fontWeight: "500",
                }}
              >
                New Password
              </Text>
              <View
                style={{
                  backgroundColor: "#2a2a2a",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "#3a3a3a",
                }}
              >
                <TextInput
                  style={{
                    color: "#ffffff",
                    paddingHorizontal: 16,
                    paddingVertical: 16,
                    fontSize: 16,
                  }}
                  placeholder="Enter new password"
                  placeholderTextColor="#6b7280"
                  secureTextEntry
                  value={newPassword}
                  onChangeText={setNewPassword}
                  editable={!passwordLoading}
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={{ marginBottom: 24 }}>
              <Text
                style={{
                  color: "#9ca3af",
                  fontSize: 14,
                  marginBottom: 8,
                  fontWeight: "500",
                }}
              >
                Confirm Password
              </Text>
              <View
                style={{
                  backgroundColor: "#2a2a2a",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "#3a3a3a",
                }}
              >
                <TextInput
                  style={{
                    color: "#ffffff",
                    paddingHorizontal: 16,
                    paddingVertical: 16,
                    fontSize: 16,
                  }}
                  placeholder="Confirm new password"
                  placeholderTextColor="#6b7280"
                  secureTextEntry
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  editable={!passwordLoading}
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={{ flexDirection: "row", gap: 12 }}>
              <Pressable
                onPress={() => {
                  setShowPasswordModal(false);
                  setNewPassword("");
                  setConfirmPassword("");
                }}
                disabled={passwordLoading}
                style={{
                  flex: 1,
                  backgroundColor: "#2a2a2a",
                  borderRadius: 12,
                  paddingVertical: 16,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#ffffff", fontSize: 16, fontWeight: "600" }}>
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                onPress={handlePasswordSubmit}
                disabled={passwordLoading}
                style={{
                  flex: 1,
                  backgroundColor: "#D1FF43",
                  borderRadius: 12,
                  paddingVertical: 16,
                  alignItems: "center",
                  opacity: passwordLoading ? 0.6 : 1,
                }}
              >
                {passwordLoading ? (
                  <ActivityIndicator color="#000000" />
                ) : (
                  <Text style={{ color: "#000000", fontSize: 16, fontWeight: "bold" }}>
                    Update
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Account Confirmation Modal */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0, 0, 0, 0.9)",
            justifyContent: "center",
            alignItems: "center",
            padding: 20,
          }}
        >
          <View
            style={{
              backgroundColor: "#1a1a1a",
              borderRadius: 20,
              padding: 24,
              width: "100%",
              maxWidth: 400,
              borderWidth: 2,
              borderColor: "#ef4444",
            }}
          >
            <View style={{ alignItems: "center", marginBottom: 16 }}>
              <View
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  backgroundColor: "#7f1d1d",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 12,
                }}
              >
                <Ionicons name="warning" size={32} color="#ef4444" />
              </View>
              <Text
                style={{
                  color: "#ef4444",
                  fontSize: 24,
                  fontWeight: "bold",
                  marginBottom: 8,
                }}
              >
                Delete Account
              </Text>
              <Text
                style={{
                  color: "#9ca3af",
                  fontSize: 14,
                  textAlign: "center",
                  lineHeight: 20,
                }}
              >
                This action cannot be undone. All your data will be permanently deleted.
              </Text>
            </View>

            <View style={{ marginBottom: 16 }}>
              <Text
                style={{
                  color: "#ef4444",
                  fontSize: 14,
                  marginBottom: 8,
                  fontWeight: "500",
                }}
              >
                The following data will be permanently deleted:
              </Text>
              <View style={{ marginLeft: 12 }}>
                <Text style={{ color: "#9ca3af", fontSize: 13, marginBottom: 4 }}>
                  • Your profile and account
                </Text>
                <Text style={{ color: "#9ca3af", fontSize: 13, marginBottom: 4 }}>
                  • All journal entries
                </Text>
                <Text style={{ color: "#9ca3af", fontSize: 13, marginBottom: 4 }}>
                  • Login streaks and history
                </Text>
                <Text style={{ color: "#9ca3af", fontSize: 13, marginBottom: 4 }}>
                  • Saved resources
                </Text>
                <Text style={{ color: "#9ca3af", fontSize: 13, marginBottom: 4 }}>
                  • Fast tracking data
                </Text>
              </View>
            </View>

            <View style={{ marginBottom: 20 }}>
              <Text
                style={{
                  color: "#ffffff",
                  fontSize: 14,
                  marginBottom: 8,
                  fontWeight: "500",
                }}
              >
                Type "DELETE" to confirm
              </Text>
              <View
                style={{
                  backgroundColor: "#2a2a2a",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "#ef4444",
                }}
              >
                <TextInput
                  style={{
                    color: "#ffffff",
                    paddingHorizontal: 16,
                    paddingVertical: 16,
                    fontSize: 16,
                  }}
                  placeholder="Type DELETE"
                  placeholderTextColor="#6b7280"
                  value={deleteConfirmText}
                  onChangeText={setDeleteConfirmText}
                  editable={!deleteLoading}
                  autoCapitalize="characters"
                />
              </View>
            </View>

            <View style={{ flexDirection: "row", gap: 12 }}>
              <Pressable
                onPress={() => {
                  setShowDeleteModal(false);
                  setDeleteConfirmText("");
                }}
                disabled={deleteLoading}
                style={{
                  flex: 1,
                  backgroundColor: "#2a2a2a",
                  borderRadius: 12,
                  paddingVertical: 16,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#ffffff", fontSize: 16, fontWeight: "600" }}>
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                onPress={handleConfirmDelete}
                disabled={deleteLoading || deleteConfirmText.toLowerCase() !== "delete"}
                style={{
                  flex: 1,
                  backgroundColor: "#ef4444",
                  borderRadius: 12,
                  paddingVertical: 16,
                  alignItems: "center",
                  opacity: deleteLoading || deleteConfirmText.toLowerCase() !== "delete" ? 0.5 : 1,
                }}
              >
                {deleteLoading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={{ color: "#ffffff", fontSize: 16, fontWeight: "bold" }}>
                    Delete Forever
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
