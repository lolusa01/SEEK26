import React, { useState } from "react";
import { View, Text, Pressable, Modal, Dimensions, Image, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import * as ImagePicker from "expo-image-picker";
import { uploadProfileImage } from "../api/user-service";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const DRAWER_WIDTH = SCREEN_WIDTH * 0.75; // 75% of screen width

interface ProfileDrawerProps {
  visible: boolean;
  onClose: () => void;
  userName: string;
  userEmail: string;
  profileImage?: string;
  onMyFastPress: () => void;
  onNotificationsPress: () => void;
  onEditProfilePress: () => void;
  onSettingsPress: () => void;
  onLogoutPress: () => void;
  onProfileImageChange: (imageUri: string) => void;
}

export default function ProfileDrawer({
  visible,
  onClose,
  userName,
  userEmail,
  profileImage,
  onMyFastPress,
  onNotificationsPress,
  onEditProfilePress,
  onSettingsPress,
  onLogoutPress,
  onProfileImageChange,
}: ProfileDrawerProps) {
  const translateX = useSharedValue(-DRAWER_WIDTH);
  const [isUploading, setIsUploading] = useState(false);

  // Debug: Log profile image prop
  React.useEffect(() => {
    if (__DEV__) {
    console.log("ProfileDrawer - profileImage prop:", profileImage);
    }
  }, [profileImage]);

  React.useEffect(() => {
    if (visible) {
      translateX.value = withSpring(0, { damping: 25, stiffness: 120 });
    } else {
      translateX.value = withTiming(-DRAWER_WIDTH, { duration: 250 });
    }
  }, [visible]);

  const drawerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  // Swipe to close gesture
  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      // Only allow left swipe (negative translation)
      if (event.translationX < 0) {
        translateX.value = Math.max(-DRAWER_WIDTH, event.translationX);
      }
    })
    .onEnd((event) => {
      // Close if swiped more than 30% or fast velocity
      if (event.translationX < -DRAWER_WIDTH * 0.3 || event.velocityX < -500) {
        translateX.value = withTiming(-DRAWER_WIDTH, { duration: 200 });
        runOnJS(onClose)();
      } else {
        // Snap back to open position
        translateX.value = withSpring(0, { damping: 25, stiffness: 120 });
      }
    });

  const handleProfileImagePress = async () => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Please grant photo library access to upload a profile picture.",
          [{ text: "OK" }]
        );
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setIsUploading(true);
        const localImageUri = result.assets[0].uri;
        
        // Upload to Supabase Storage
        const publicUrl = await uploadProfileImage(localImageUri);
        
        if (publicUrl) {
          // Save the public URL to database
          onProfileImageChange(publicUrl);
          Alert.alert("Success", "Profile picture updated successfully!");
        } else {
          Alert.alert("Error", "Failed to upload image. Please try again.");
        }
        
        setIsUploading(false);
      }
    } catch (error) {
      setIsUploading(false);
      if (__DEV__) {
      console.error("Profile image upload error:", error);
      }
      Alert.alert("Error", "Failed to upload image. Please try again.");
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Logout", 
          style: "destructive",
          onPress: () => {
            onClose();
            onLogoutPress();
          }
        },
      ]
    );
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={{ flex: 1 }}>
        {/* Overlay */}
        <Pressable 
          onPress={onClose} 
          style={{ 
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.6)",
          }} 
        />

        {/* Drawer */}
        <GestureDetector gesture={panGesture}>
          <Animated.View
            style={[
              {
                position: "absolute",
                top: 0,
                left: 0,
                bottom: 0,
                width: DRAWER_WIDTH,
                backgroundColor: "#1a1a1a",
                shadowColor: "#000",
                shadowOffset: { width: 4, height: 0 },
                shadowOpacity: 0.3,
                shadowRadius: 10,
                elevation: 10,
              },
              drawerStyle,
            ]}
          >
          <SafeAreaView style={{ flex: 1 }}>
            {/* Header with Close Button */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: 20,
                paddingVertical: 16,
                borderBottomWidth: 1,
                borderBottomColor: "#2a2a2a",
              }}
            >
              <Text style={{ color: "#ffffff", fontSize: 20, fontWeight: "bold" }}>
                Profile
              </Text>
              <Pressable
                onPress={onClose}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: "#2a2a2a",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={22} color="#D1FF43" />
              </Pressable>
            </View>

            {/* User Info */}
            <View
              style={{
                paddingHorizontal: 20,
                paddingVertical: 24,
                borderBottomWidth: 1,
                borderBottomColor: "#2a2a2a",
              }}
            >
              {/* Profile Image with Upload Button */}
              <Pressable onPress={handleProfileImagePress} disabled={isUploading}>
                <View
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 40,
                    backgroundColor: "#2a2a2a",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 12,
                    position: "relative",
                  }}
                >
                  {profileImage && profileImage.startsWith('http') ? (
                    <Image 
                      source={{ uri: profileImage }} 
                      style={{ 
                        width: 80, 
                        height: 80, 
                        borderRadius: 40 
                      }}
                      onError={(error) => {
                        if (__DEV__) {
                        console.error("ProfileDrawer: Failed to load profile image:", error.nativeEvent.error);
                        }
                        if (__DEV__) {
                        console.log("ProfileDrawer: Image URI was:", profileImage);
                        }
                        // Clear invalid image
                        onProfileImageChange('');
                      }}
                      onLoad={() => {
                        if (__DEV__) {
                        console.log("ProfileDrawer: Profile image loaded successfully");
                        }
                      }}
                    />
                  ) : (
                    <Ionicons name="person" size={40} color="#D1FF43" />
                  )}
                  
                  {/* Camera Badge */}
                  <View
                    style={{
                      position: "absolute",
                      bottom: 0,
                      right: 0,
                      width: 28,
                      height: 28,
                      borderRadius: 14,
                      backgroundColor: "#D1FF43",
                      alignItems: "center",
                      justifyContent: "center",
                      borderWidth: 2,
                      borderColor: "#1a1a1a",
                    }}
                  >
                    <Ionicons 
                      name={isUploading ? "hourglass" : "camera"} 
                      size={14} 
                      color="#000000" 
                    />
                  </View>
                </View>
              </Pressable>
              
              <Text
                style={{
                  color: "#ffffff",
                  fontSize: 20,
                  fontWeight: "bold",
                  marginBottom: 4,
                }}
              >
                {userName}
              </Text>
              <Text style={{ color: "#9ca3af", fontSize: 14 }}>{userEmail}</Text>
            </View>

            {/* Menu Options */}
            <View style={{ flex: 1, paddingTop: 8 }}>
              {/* My Fast */}
              <Pressable
                onPress={() => {
                  onMyFastPress();
                  onClose();
                }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 20,
                  paddingVertical: 16,
                }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: "#2a2a2a",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 14,
                  }}
                >
                  <Ionicons name="calendar-outline" size={22} color="#D1FF43" />
                </View>
                <Text style={{ color: "#ffffff", fontSize: 17 }}>My Fast</Text>
              </Pressable>

              {/* Notifications */}
              <Pressable
                onPress={() => {
                  onNotificationsPress();
                  onClose();
                }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 20,
                  paddingVertical: 16,
                }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: "#2a2a2a",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 14,
                  }}
                >
                  <Ionicons name="notifications-outline" size={22} color="#D1FF43" />
                </View>
                <Text style={{ color: "#ffffff", fontSize: 17 }}>Notifications</Text>
              </Pressable>

              {/* Edit Profile */}
              <Pressable
                onPress={() => {
                  onEditProfilePress();
                  onClose();
                }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 20,
                  paddingVertical: 16,
                }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: "#2a2a2a",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 14,
                  }}
                >
                  <Ionicons name="person-outline" size={22} color="#D1FF43" />
                </View>
                <Text style={{ color: "#ffffff", fontSize: 17 }}>Edit Profile</Text>
              </Pressable>

              {/* Settings */}
              <Pressable
                onPress={() => {
                  onSettingsPress();
                  onClose();
                }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 20,
                  paddingVertical: 16,
                }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: "#2a2a2a",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 14,
                  }}
                >
                  <Ionicons name="settings-outline" size={22} color="#D1FF43" />
                </View>
                <Text style={{ color: "#ffffff", fontSize: 17 }}>Settings</Text>
              </Pressable>

              {/* Logout Button - At Bottom */}
              <View style={{ marginTop: "auto", paddingBottom: 20 }}>
                <Pressable
                  onPress={handleLogout}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    paddingHorizontal: 20,
                    paddingVertical: 16,
                    marginHorizontal: 20,
                    backgroundColor: "#2a2a2a",
                    borderRadius: 12,
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      backgroundColor: "#E15F24",
                      alignItems: "center",
                      justifyContent: "center",
                      marginRight: 14,
                    }}
                  >
                    <Ionicons name="log-out-outline" size={22} color="#ffffff" />
                  </View>
                  <Text style={{ color: "#ffffff", fontSize: 17, fontWeight: "600" }}>
                    Logout
                  </Text>
                </Pressable>
              </View>
            </View>
          </SafeAreaView>
        </Animated.View>
        </GestureDetector>
      </View>
    </Modal>
  );
}
