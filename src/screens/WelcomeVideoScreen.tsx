import React, { useState, useEffect } from "react";
import { View, Text, Pressable, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../state/appStore";
import { fetchWelcomeVideoUrl } from "../api/app-settings-service";

export default function WelcomeVideoScreen({ navigation }: any) {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasVideoEnded, setHasVideoEnded] = useState(false);
  const markWelcomeVideoAsSeen = useAppStore((s) => s.markWelcomeVideoAsSeen);

  useEffect(() => {
    loadVideoUrl();
  }, []);

  const loadVideoUrl = async () => {
    try {
      const url = await fetchWelcomeVideoUrl();
      if (url) {
        setVideoUrl(url);
      } else {
        // If no video URL found, skip to next screen
        console.log("No welcome video URL configured, skipping to Welcome screen");
        handleContinue();
      }
    } catch (error) {
      // Silently handle error - likely app_settings table doesn't exist yet
      console.log("Welcome video feature not set up yet, skipping to Welcome screen");
      handleContinue();
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinue = async () => {
    // Mark video as seen in the app store
    await markWelcomeVideoAsSeen();

    // Navigate to FastWelcome screen
    navigation.replace("FastWelcome");
  };

  const handleSkip = () => {
    Alert.alert(
      "Skip Welcome Video?",
      "Are you sure you want to skip the welcome video?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Skip",
          onPress: handleContinue,
          style: "destructive",
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-black items-center justify-center">
        <ActivityIndicator size="large" color="#D1FF43" />
        <Text className="text-white text-base mt-4">Loading welcome video...</Text>
      </SafeAreaView>
    );
  }

  if (!videoUrl) {
    return (
      <SafeAreaView className="flex-1 bg-black items-center justify-center">
        <Ionicons name="videocam-off-outline" size={64} color="#666666" />
        <Text className="text-white text-base mt-4">No video available</Text>
        <Pressable
          onPress={handleContinue}
          className="mt-6 bg-[#D1FF43] px-8 py-4 rounded-full"
        >
          <Text className="text-black text-base font-bold">Continue</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1 bg-black">
      {/* Skip Button - Top Right */}
      <SafeAreaView edges={["top"]} className="absolute top-0 right-0 z-10">
        <Pressable
          onPress={handleSkip}
          className="m-4 bg-black/50 px-4 py-2 rounded-full flex-row items-center"
        >
          <Text className="text-white text-sm font-semibold mr-1">Skip</Text>
          <Ionicons name="chevron-forward" size={16} color="white" />
        </Pressable>
      </SafeAreaView>

      {/* Video Player */}
      <WebView
        source={{ uri: videoUrl }}
        className="flex-1"
        allowsFullscreenVideo
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        javaScriptEnabled
        domStorageEnabled
        onLoadEnd={() => {
          console.log("Video loaded successfully");
        }}
        onError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.error("WebView error:", nativeEvent);
          Alert.alert(
            "Video Error",
            "Unable to load the video. Would you like to continue?",
            [
              { text: "Try Again", onPress: () => loadVideoUrl() },
              { text: "Continue", onPress: handleContinue },
            ]
          );
        }}
      />

      {/* Continue Button - Bottom */}
      <SafeAreaView edges={["bottom"]} className="bg-black border-t border-gray-800">
        <View className="px-6 py-4">
          <Pressable
            onPress={handleContinue}
            className="bg-[#D1FF43] rounded-full py-4 items-center"
          >
            <Text className="text-black text-lg font-bold">Continue to Setup</Text>
          </Pressable>
          <Text className="text-gray-400 text-xs text-center mt-3">
            You can watch this video anytime in Settings
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}
