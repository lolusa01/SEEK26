import React, { useState, useEffect, useRef } from "react";
import { View, Text, Pressable, ActivityIndicator, Alert, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Video, ResizeMode, AVPlaybackStatus } from "expo-av";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../state/appStore";
import { fetchWelcomeVideoUrl } from "../api/app-settings-service";
import { GestureHandlerRootView, PanGestureHandler } from "react-native-gesture-handler";

export default function WelcomeVideoScreen({ navigation }: any) {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<Video>(null);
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

  const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      setIsPlaying(status.isPlaying);

      // Auto-advance when video ends
      if (status.didJustFinish) {
        console.log("Video finished, auto-advancing to next screen");
        setTimeout(() => {
          handleContinue();
        }, 500); // Small delay for smooth transition
      }
    }
  };

  const handlePlayPause = async () => {
    if (videoRef.current) {
      const status = await videoRef.current.getStatusAsync();
      if (status.isLoaded) {
        if (isPlaying) {
          await videoRef.current.pauseAsync();
        } else {
          await videoRef.current.playAsync();
        }
      }
    }
  };

  // Handle swipe down gesture
  const onGestureEvent = (event: any) => {
    const { translationY, velocityY } = event.nativeEvent;

    // Swipe down to skip (threshold: 100px movement or fast velocity)
    if (translationY > 100 || velocityY > 1000) {
      handleSkip();
    }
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
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PanGestureHandler onGestureEvent={onGestureEvent}>
        <View className="flex-1 bg-black">
          {/* Fullscreen Video Player */}
          <Video
            ref={videoRef}
            source={{ uri: videoUrl }}
            style={{ width: Dimensions.get('window').width, height: Dimensions.get('window').height }}
            useNativeControls={false}
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay={true}
            onPlaybackStatusUpdate={onPlaybackStatusUpdate}
          />

          {/* Skip Button - Top Right */}
          <SafeAreaView className="absolute top-0 right-0 z-50" edges={['top', 'right']}>
            <Pressable
              onPress={handleSkip}
              className="m-4 p-3 rounded-full flex-row items-center"
              style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
            >
              <Text className="text-white text-sm font-semibold mr-1">Skip</Text>
              <Ionicons name="chevron-forward" size={16} color="white" />
            </Pressable>
          </SafeAreaView>

          {/* Play/Pause Control - Center */}
          <Pressable
            onPress={handlePlayPause}
            className="absolute inset-0 items-center justify-center"
            style={{ backgroundColor: 'transparent' }}
          >
            {!isPlaying && (
              <View className="w-20 h-20 rounded-full items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
                <Ionicons name="play" size={40} color="white" />
              </View>
            )}
          </Pressable>

          {/* Bottom Hint - Swipe Instructions */}
          <SafeAreaView className="absolute bottom-0 left-0 right-0" edges={['bottom']}>
            <View className="px-6 pb-4 items-center">
              <View className="bg-black/60 px-4 py-2 rounded-full flex-row items-center">
                <Ionicons name="chevron-down" size={16} color="#D1FF43" />
                <Text className="text-white text-xs ml-2">Swipe down to skip</Text>
              </View>
            </View>
          </SafeAreaView>
        </View>
      </PanGestureHandler>
    </GestureHandlerRootView>
  );
}
