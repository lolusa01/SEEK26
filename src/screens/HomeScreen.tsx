import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ImageBackground,
  Linking,
  Modal,
  Dimensions,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useAppStore } from "../state/appStore";
import { WebView } from "react-native-webview";
import * as Haptics from "expo-haptics";
import Autolink from "react-native-autolink";

// Components
import CountdownTimer from "../components/CountdownTimer";
import LoginCalendar from "../components/LoginCalendar";
import DevotionalModal from "../components/DevotionalModal";
import ProfileDrawer from "../components/ProfileDrawer";
import PreFastCountdown from "../components/PreFastCountdown";
import FastCompletionVideo from "../components/FastCompletionVideo";
import { supabase } from "../api/supabase";
import { fetchAllResources, Resource as APIResource } from "../api/resources-service";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

/**
 * Parse date string in local timezone (prevents UTC offset issues)
 */
const parseLocalDate = (dateString: string): Date => {
  // Split the date string (format: YYYY-MM-DD)
  const [year, month, day] = dateString.split('-').map(Number);
  // Create date in local timezone at midnight (month is 0-indexed)
  return new Date(year, month - 1, day, 0, 0, 0, 0);
};

/**
 * Check if fast has started (comparing dates at midnight only, not time of day)
 */
const hasFastStarted = (fastStartDate: string): boolean => {
  const startDate = parseLocalDate(fastStartDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Reset to midnight for date-only comparison
  return startDate <= today; // Fast has started if start date is today or in the past
};

/**
 * Check if fast has completed (end date has passed)
 */
const hasFastCompleted = (fastStartDate: string, duration: number): boolean => {
  const start = parseLocalDate(fastStartDate);
  const end = new Date(start.getTime() + duration * 24 * 60 * 60 * 1000);
  const now = new Date();
  return now >= end; // Fast is complete if current time is past end date
};

interface Resource {
  id: string;
  title: string;
  category: "Guide" | "Article" | "Media" | "Recipe" | "Downloads";
  description: string;
  imageUrl: string;
  content: string;
  mediaEmbedUrl?: string;
  duration?: string;
  createdAt: string;
}

export default function HomeScreen({ navigation }: any) {
  const {
    user,
    currentStreak,
    longestStreak,
    loginDates,
    fastStartDate,
    fastDuration,
    currentDayDevotional,
    saveResource,
    unsaveResource,
    isResourceSaved,
    setUser,
    fastConfig,
    hasSeenCompletionVideo,
    markCompletionVideoAsSeen,
  } = useAppStore();

  const [showDevotionalModal, setShowDevotionalModal] = useState(false);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [showSavedMessage, setShowSavedMessage] = useState(false);
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [resources, setResources] = useState<Resource[]>([]);
  const [showCompletionVideo, setShowCompletionVideo] = useState(false);

  useEffect(() => {
    // Get user email
    const getUserEmail = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email) {
        setUserEmail(user.email);
      }
    };
    getUserEmail();

    // Fetch resources from Supabase
    const loadResources = async () => {
      try {
        if (__DEV__) {
        console.log("📚 Fetching resources from Supabase...");
        }
        const allResources = await fetchAllResources();

        // Transform API resources to component format and take only 6 most recent
        const transformedResources = allResources.slice(0, 6).map((resource: APIResource) => ({
          id: resource.id,
          title: resource.title,
          category: resource.category,
          description: resource.description,
          imageUrl: resource.image_url,
          content: resource.content,
          mediaEmbedUrl: resource.media_embed_url,
          duration: resource.duration,
          createdAt: resource.created_at,
        }));

        setResources(transformedResources);
        if (__DEV__) {
        console.log("✅ Loaded", transformedResources.length, "resources");
        }
      } catch (error) {
        if (__DEV__) {
        console.error("❌ Error loading resources:", error);
        }
      }
    };
    loadResources();

    // Clean up invalid profile images (local file paths)
    if (user.profileImage && !user.profileImage.startsWith('http')) {
      if (__DEV__) {
      console.log("Cleaning up invalid profile image:", user.profileImage);
      }
      setUser({ profileImage: undefined });
    }

    // Debug: Log profile image
    if (__DEV__) {
    console.log("HomeScreen - user.profileImage:", user.profileImage);
    }
  }, [user.profileImage, setUser]);

  const handleDevotionalPress = () => {
    setShowDevotionalModal(true);
  };

  const handleJournalNavigation = (devotionalDay: number, journalPrompt: string) => {
    setShowDevotionalModal(false);
    navigation.navigate("Journal", {
      devotionalDay,
      journalPrompt,
    });
  };

  const handleZoomCall = () => {
    Linking.openURL("https://us02web.zoom.us/j/85159127697");
  };

  const handlePhoneCall = () => {
    Linking.openURL("tel:+13017158592,,85159127697#");
  };

  const handleArchive = () => {
    navigation.navigate("Prayer");
  };

  const handleMerchPress = () => {
    Linking.openURL("https://seek25.myspreadshop.com/");
  };

  const handleFastCompletion = () => {
    // Only show video if user hasn't seen it yet
    if (!hasSeenCompletionVideo) {
      setShowCompletionVideo(true);
    }
  };

  const handleCloseCompletionVideo = () => {
    setShowCompletionVideo(false);
    markCompletionVideoAsSeen();
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Article":
        return "#E15F24";
      case "Media":
        return "#871A5B";
      case "Guide":
        return "#EDC236";
      case "Recipe":
        return "#3D83A2";
      default:
        return "#D1FF43";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Article":
        return "document-text";
      case "Media":
        return "play-circle";
      case "Guide":
        return "compass";
      case "Recipe":
        return "restaurant";
      default:
        return "folder";
    }
  };

  const handleResourcePress = (resource: Resource) => {
    setSelectedResource(resource);
  };

  const handleLogout = async () => {
    try {
      // Sign out from Supabase - AppNavigator will detect this and clear data
      await supabase.auth.signOut();
      if (__DEV__) {
      console.log("User logged out successfully");
      }
      
      // Navigation will be handled by AppNavigator auth state listener
    } catch (error) {
      if (__DEV__) {
      console.error("Logout error:", error);
      }
    }
  };

  const handleProfileImageChange = (imageUri: string) => {
    setUser({ profileImage: imageUri });
  };

  const handleSaveToggle = async () => {
    if (!selectedResource) return;

    if (isResourceSaved(selectedResource.id)) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      unsaveResource(selectedResource.id);
    } else {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      saveResource({
        id: selectedResource.id,
        title: selectedResource.title,
        category: selectedResource.category,
        description: selectedResource.description,
        imageUrl: selectedResource.imageUrl,
        savedAt: new Date().toISOString(),
      });

      // Show saved message
      setShowSavedMessage(true);
      setTimeout(() => {
        setShowSavedMessage(false);
      }, 2000);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Header Section */}
        <View className="px-6 py-4">
          {/* Top Row - Profile and Streaks */}
          <View className="flex-row justify-between items-center mb-4">
            {/* Left side - Profile */}
            <Pressable 
              onPress={() => setShowProfileDrawer(true)}
              className="flex-row items-center justify-center mt-2"
            >
              <View className="w-12 h-12 rounded-full bg-gray-700 items-center justify-center mr-3 overflow-hidden">
                {user.profileImage && user.profileImage.startsWith('http') ? (
                  <Image 
                    source={{ uri: user.profileImage }} 
                    style={{ width: 48, height: 48 }}
                    onError={(error) => {
                      if (__DEV__) {
                      console.error("Failed to load profile image:", error.nativeEvent.error);
                      }
                      if (__DEV__) {
                      console.log("Image URI was:", user.profileImage);
                      }
                      // Clear invalid image from store
                      setUser({ profileImage: undefined });
                    }}
                    onLoad={() => {
                      if (__DEV__) {
                      console.log("Profile image loaded successfully");
                      }
                    }}
                  />
                ) : (
                  <Ionicons name="person" size={24} color="#D1FF43" />
                )}
              </View>
              <Text className="text-white text-lg font-medium">
                Welcome {user.firstName || "Friend"}
              </Text>
            </Pressable>

            {/* Right side - Streaks */}
            <View className="items-center">
              <Text className="text-gray-400 text-sm mb-1">Your Streaks</Text>
              <View className="flex-row items-center space-x-4">
                <View className="items-center">
                  <View className="flex-row items-center">
                    <Ionicons name="flame" size={20} color="#E15F24" />
                    <Text className="text-white text-lg font-bold ml-1">
                      {currentStreak}
                    </Text>
                  </View>
                  <Text className="text-gray-400 text-xs mt-1">current</Text>
                </View>
                <View className="w-px h-6 bg-gray-600" />
                <View className="items-center">
                  <View className="flex-row items-center">
                    <Ionicons name="flame" size={20} color="#EDC236" />
                    <Text className="text-white text-lg font-bold ml-1">
                      {longestStreak}
                    </Text>
                  </View>
                  <Text className="text-gray-400 text-xs mt-1">longest</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Calendar */}
          <LoginCalendar loginDates={loginDates} />

          {/* Countdown Timer */}
          <View className="mt-3">
            {!hasFastStarted(fastStartDate) ? (
              <>
                <Text className="text-white text-center text-base font-medium mb-2 uppercase tracking-wide">
                  YOUR SEEK JOURNEY BEGINS IN:
                </Text>
                <PreFastCountdown startDate={fastStartDate} />
              </>
            ) : !hasFastCompleted(fastStartDate, fastDuration) ? (
              <>
                <Text className="text-white text-center text-base font-medium mb-2 uppercase tracking-wide">
                  YOUR SEEK JOURNEY ENDS IN:
                </Text>
                <CountdownTimer
                  startDate={fastStartDate}
                  duration={fastDuration}
                  onComplete={handleFastCompletion}
                />
              </>
            ) : null}
          </View>
        </View>

        {/* Daily Devotional Section */}
        <View className="px-6 mb-8">
          <Text className="text-white text-lg font-bold mb-4 uppercase tracking-wide">
            TODAY&apos;S DEVOTIONAL
          </Text>
          <Pressable
            onPress={handleDevotionalPress}
            className="rounded-2xl overflow-hidden h-48"
          >
            <ImageBackground
              source={{
                uri: currentDayDevotional?.backgroundImage || "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop",
              }}
              className="flex-1 justify-end"
              imageStyle={{ opacity: 0.7 }}
            >
              <View className="absolute inset-0 bg-black/25" />
              <View className="p-6">
                {currentDayDevotional?.day && (
                  <Text className="text-[#D1FF43] text-sm font-semibold mb-2 uppercase tracking-wide">
                    Day {currentDayDevotional.day}
                  </Text>
                )}
                <Text className="text-white text-2xl font-bold mb-2">
                  {currentDayDevotional?.theme}
                </Text>
                <Text className="text-white/70 text-sm">
                  {currentDayDevotional?.scripture?.split(" - ")[0] || currentDayDevotional?.scripture}
                </Text>
              </View>
            </ImageBackground>
          </Pressable>
        </View>

        {/* Prayer Call Section */}
        <View className="px-6 mb-8">
          <Text className="text-white text-lg font-bold mb-4 uppercase tracking-wide">PRAYER CALL</Text>
          <View className="flex-row space-x-3">
            <Pressable 
              onPress={handleZoomCall}
              className="flex-1 rounded-xl p-6 items-center" 
              style={{ backgroundColor: "#3D83A2" }}
            >
              <Ionicons name="videocam" size={32} color="white" />
              <Text className="text-white text-sm font-semibold mt-3 text-center leading-5">
                Join via{'\n'}Zoom
              </Text>
            </Pressable>

            <Pressable 
              onPress={handlePhoneCall}
              className="flex-1 rounded-xl p-6 items-center" 
              style={{ backgroundColor: "#871A5B" }}
            >
              <Ionicons name="call" size={32} color="white" />
              <Text className="text-white text-sm font-semibold mt-3 text-center leading-5">
                Join via{'\n'}Phone
              </Text>
            </Pressable>

            <Pressable 
              onPress={handleArchive}
              className="flex-1 rounded-xl p-6 items-center" 
              style={{ backgroundColor: "#EDC236" }}
            >
              <Ionicons name="archive" size={32} color="white" />
              <Text className="text-white text-sm font-semibold mt-3 text-center leading-5">
                View the{'\n'}Archive
              </Text>
            </Pressable>
          </View>
        </View>

        {/* SEEK Merch Card */}
        <View className="px-6 mb-8">
          <Pressable
            onPress={handleMerchPress}
            className="rounded-2xl overflow-hidden"
            style={{
              backgroundColor: "#D1FF43",
            }}
          >
            <View className="flex-row items-center justify-between p-6">
              <View className="flex-1">
                <Text className="text-black text-2xl font-bold mb-1">
                  Get Your SEEK Merch! 🛍️
                </Text>
                <Text className="text-black/70 text-sm font-medium">
                  Shop exclusive SEEK apparel and gear
                </Text>
              </View>
              <Ionicons name="arrow-forward-circle" size={48} color="#000000" />
            </View>
            
            {/* Decorative gradient accent */}
            <View 
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                width: 150,
                height: 150,
                backgroundColor: "#871A5B",
                opacity: 0.15,
                borderRadius: 1000,
                transform: [{ translateX: 50 }, { translateY: -50 }],
              }}
            />
            <View 
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                width: 100,
                height: 100,
                backgroundColor: "#E15F24",
                opacity: 0.15,
                borderRadius: 1000,
                transform: [{ translateX: -30 }, { translateY: 30 }],
              }}
            />
          </Pressable>
        </View>

        {/* Latest Resources Section */}
        <View className="px-6">
          <Text className="text-white text-lg font-bold mb-4 uppercase tracking-wide">
            LATEST RESOURCES
          </Text>
          <View className="flex-row flex-wrap justify-between">
            {resources.map((resource: Resource) => (
              <Pressable
                key={resource.id}
                onPress={() => handleResourcePress(resource)}
                className="w-[48%] rounded-xl mb-3 overflow-hidden"
              >
                <ImageBackground
                  source={{ uri: resource.imageUrl }}
                  className="w-full h-40"
                >
                  <LinearGradient
                    colors={["rgba(0,0,0,0.3)", "rgba(0,0,0,0.9)"]}
                    className="absolute inset-0"
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                  />
                  <View className="flex-1 p-4 justify-between">
                    <View
                      className="self-start px-2 py-1 rounded-full"
                      style={{ backgroundColor: getCategoryColor(resource.category) }}
                    >
                      <Text className="text-white text-xs font-semibold uppercase">
                        {resource.category}
                      </Text>
                    </View>
                    <View>
                      <Text className="text-white text-sm font-bold" numberOfLines={2}>
                        {resource.title}
                      </Text>
                    </View>
                  </View>
                </ImageBackground>
              </Pressable>
            ))}
          </View>
          <Pressable 
            onPress={() => navigation.navigate("Resources")}
            className="bg-gray-800 rounded-xl p-4 items-center mt-4 mb-4"
          >
            <Text className="text-[#D1FF43] text-lg font-medium">
              View All Resources
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Devotional Modal */}
      <DevotionalModal
        visible={showDevotionalModal}
        devotional={currentDayDevotional}
        onClose={() => setShowDevotionalModal(false)}
        onJournalPress={handleJournalNavigation}
      />

      {/* Resource Modal */}
      <Modal
        visible={selectedResource !== null}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        {selectedResource && (
          <View className="flex-1 bg-black">
            {/* Saved Toast Notification */}
            {showSavedMessage && (
              <View 
                className="absolute top-0 left-0 right-0 z-50"
                style={{ paddingTop: 60 }}
              >
                <View className="mx-6 bg-[#D1FF43] rounded-2xl p-4 flex-row items-center shadow-lg">
                  <View className="bg-black/10 rounded-full p-2 mr-3">
                    <Ionicons name="checkmark-circle" size={24} color="#000000" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-black text-base font-bold">Saved to My Journey!</Text>
                    <Text className="text-black/70 text-sm">Find it in the My Journey section</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Header Image */}
            <ImageBackground
              source={{ uri: selectedResource.imageUrl }}
              style={{ height: SCREEN_HEIGHT * 0.4 }}
            >
              <LinearGradient
                colors={["rgba(0,0,0,0.4)", "rgba(0,0,0,0.8)"]}
                className="absolute inset-0"
              />
              <SafeAreaView className="flex-1">
                {/* Close Button - Positioned Absolutely */}
                <View className="absolute top-0 right-0 z-50" style={{ paddingTop: 50, paddingRight: 24 }}>
                  <Pressable
                    onPress={() => setSelectedResource(null)}
                    className="bg-black/50 rounded-full p-3"
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons name="close" size={28} color="white" />
                  </Pressable>
                </View>

                {/* Title and Category - Positioned at Bottom */}
                <View className="absolute bottom-0 left-0 right-0 p-6">
                  <View className="flex-row items-center mb-3">
                    <View
                      className="flex-row items-center px-3 py-1 rounded-full"
                      style={{ backgroundColor: getCategoryColor(selectedResource.category) }}
                    >
                      <Ionicons
                        name={getCategoryIcon(selectedResource.category) as any}
                        size={14}
                        color="white"
                      />
                      <Text className="text-white text-xs font-semibold ml-1 uppercase">
                        {selectedResource.category}
                      </Text>
                    </View>
                    {selectedResource.duration && (
                      <View className="bg-black/50 px-3 py-1 rounded-full ml-2">
                        <Text className="text-white text-xs font-medium">
                          {selectedResource.duration}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text className="text-white text-3xl font-bold">
                    {selectedResource.title}
                  </Text>
                </View>
              </SafeAreaView>
            </ImageBackground>

            {/* Content */}
            <ScrollView
              className="flex-1"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 40 }}
            >
              <View className="px-6 py-6">
                {/* Media Embed */}
                {selectedResource.mediaEmbedUrl && (
                  <View className="mb-6 rounded-2xl overflow-hidden" style={{ height: 200 }}>
                    <WebView
                      source={{ uri: selectedResource.mediaEmbedUrl }}
                      allowsFullscreenVideo
                      mediaPlaybackRequiresUserAction
                    />
                  </View>
                )}

                {/* Description */}
                <Text className="text-gray-400 text-base leading-6 mb-6">
                  {selectedResource.description}
                </Text>

                {/* Full Content with Hyperlink Support */}
                <Autolink
                  text={selectedResource.content}
                  linkStyle={{ color: "#D1FF43", textDecorationLine: "underline" }}
                  style={{ color: "#FFFFFF", fontSize: 16, lineHeight: 28 }}
                />
              </View>
            </ScrollView>

            {/* Save Button */}
            <SafeAreaView edges={["bottom"]} className="bg-black border-t border-gray-800">
              <View className="px-6 py-4">
                <Pressable 
                  onPress={handleSaveToggle}
                  className="rounded-full py-4 items-center"
                  style={{
                    backgroundColor: isResourceSaved(selectedResource.id) ? "#1f2937" : "#D1FF43",
                  }}
                >
                  <View className="flex-row items-center">
                    <Ionicons 
                      name={isResourceSaved(selectedResource.id) ? "checkmark-circle" : "bookmark-outline"} 
                      size={20} 
                      color={isResourceSaved(selectedResource.id) ? "#D1FF43" : "#000000"}
                      style={{ marginRight: 8 }}
                    />
                    <Text 
                      className="text-lg font-bold"
                      style={{ color: isResourceSaved(selectedResource.id) ? "#D1FF43" : "#000000" }}
                    >
                      {isResourceSaved(selectedResource.id) ? "Saved to My Resources" : "Save to My Resources"}
                    </Text>
                  </View>
                </Pressable>
              </View>
            </SafeAreaView>
          </View>
        )}
      </Modal>

      {/* Profile Drawer */}
      <ProfileDrawer
        visible={showProfileDrawer}
        onClose={() => {
          setShowProfileDrawer(false);
        }}
        userName={user.firstName || "Friend"}
        userEmail={userEmail}
        profileImage={user.profileImage}
        onMyFastPress={() => {
          setShowProfileDrawer(false);
          // Check if user has completed fast setup
          if (fastConfig?.hasCompletedSetup) {
            // Navigate to FastEditSummary to see current fast details
            navigation.navigate("FastEditSummary");
          } else {
            // New user - send through setup flow starting with welcome screen
            navigation.navigate("FastWelcome");
          }
        }}
        onNotificationsPress={() => {
          setShowProfileDrawer(false);
          navigation.navigate("NotificationSettings");
        }}
        onEditProfilePress={() => {
          setShowProfileDrawer(false);
          // Navigate up two levels: HomeStack -> TabNavigator -> RootStack
          navigation.getParent()?.getParent()?.navigate("ProfileEdit");
        }}
        onSettingsPress={() => {
          setShowProfileDrawer(false);
          // Navigate up two levels: HomeStack -> TabNavigator -> RootStack
          navigation.getParent()?.getParent()?.navigate("Settings");
        }}
        onLogoutPress={handleLogout}
        onProfileImageChange={handleProfileImageChange}
      />

      {/* Fast Completion Video */}
      <FastCompletionVideo
        visible={showCompletionVideo}
        onClose={handleCloseCompletionVideo}
      />
    </SafeAreaView>
  );
}