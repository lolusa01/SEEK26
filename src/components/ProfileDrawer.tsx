import React from "react";
import { View, Text, Pressable, Modal, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring,
  withTiming,
  runOnJS
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const DRAWER_WIDTH = SCREEN_WIDTH * 0.5; // Half screen width

interface ProfileDrawerProps {
  visible: boolean;
  onClose: () => void;
  userName: string;
  userEmail: string;
  onMyFastPress: () => void;
  onNotificationsPress: () => void;
  onEditProfilePress: () => void;
  onSettingsPress: () => void;
}

export default function ProfileDrawer({
  visible,
  onClose,
  userName,
  userEmail,
  onMyFastPress,
  onNotificationsPress,
  onEditProfilePress,
  onSettingsPress,
}: ProfileDrawerProps) {
  const translateX = useSharedValue(-DRAWER_WIDTH);
  const overlayOpacity = useSharedValue(0);

  React.useEffect(() => {
    console.log("ProfileDrawer visible state changed:", visible);
    if (visible) {
      translateX.value = withSpring(0, { damping: 20, stiffness: 90 });
      overlayOpacity.value = withTiming(1, { duration: 200 });
    } else {
      translateX.value = withTiming(-DRAWER_WIDTH, { duration: 200 });
      overlayOpacity.value = withTiming(0, { duration: 200 });
    }
  }, [visible]);

  const drawerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationX < 0) {
        translateX.value = event.translationX;
      }
    })
    .onEnd((event) => {
      if (event.translationX < -DRAWER_WIDTH * 0.3 || event.velocityX < -500) {
        translateX.value = withTiming(-DRAWER_WIDTH, { duration: 200 });
        overlayOpacity.value = withTiming(0, { duration: 200 });
        runOnJS(onClose)();
      } else {
        translateX.value = withSpring(0, { damping: 20, stiffness: 90 });
      }
    });

  // Simple test - render without animation first
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: "transparent" }}>
        {/* Overlay - Behind drawer */}
        <Animated.View
          style={[
            {
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0, 0, 0, 0.5)",
            },
            overlayStyle,
          ]}
        >
          <Pressable onPress={onClose} style={{ flex: 1 }} />
        </Animated.View>

        {/* Drawer - On top */}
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
                shadowOffset: { width: 2, height: 0 },
                shadowOpacity: 0.25,
                shadowRadius: 8,
                elevation: 5,
                zIndex: 10,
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
                <Text style={{ color: "#ffffff", fontSize: 18, fontWeight: "bold" }}>
                  Profile
                </Text>
                <Pressable
                  onPress={onClose}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: "#2a2a2a",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="close" size={20} color="#D1FF43" />
                </Pressable>
              </View>

              {/* User Info */}
              <View
                style={{
                  paddingHorizontal: 20,
                  paddingVertical: 20,
                  borderBottomWidth: 1,
                  borderBottomColor: "#2a2a2a",
                }}
              >
                <View
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 30,
                    backgroundColor: "#2a2a2a",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 12,
                  }}
                >
                  <Ionicons name="person" size={32} color="#D1FF43" />
                </View>
                <Text
                  style={{
                    color: "#ffffff",
                    fontSize: 18,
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
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: "#2a2a2a",
                      alignItems: "center",
                      justifyContent: "center",
                      marginRight: 12,
                    }}
                  >
                    <Ionicons name="calendar-outline" size={20} color="#D1FF43" />
                  </View>
                  <Text style={{ color: "#ffffff", fontSize: 16 }}>My Fast</Text>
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
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: "#2a2a2a",
                      alignItems: "center",
                      justifyContent: "center",
                      marginRight: 12,
                    }}
                  >
                    <Ionicons name="notifications-outline" size={20} color="#D1FF43" />
                  </View>
                  <Text style={{ color: "#ffffff", fontSize: 16 }}>Notifications</Text>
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
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: "#2a2a2a",
                      alignItems: "center",
                      justifyContent: "center",
                      marginRight: 12,
                    }}
                  >
                    <Ionicons name="person-outline" size={20} color="#D1FF43" />
                  </View>
                  <Text style={{ color: "#ffffff", fontSize: 16 }}>Edit Profile</Text>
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
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: "#2a2a2a",
                      alignItems: "center",
                      justifyContent: "center",
                      marginRight: 12,
                    }}
                  >
                    <Ionicons name="settings-outline" size={20} color="#D1FF43" />
                  </View>
                  <Text style={{ color: "#ffffff", fontSize: 16 }}>Settings</Text>
                </Pressable>
              </View>
            </SafeAreaView>
          </Animated.View>
        </GestureDetector>
      </View>
    </Modal>
  );
}
