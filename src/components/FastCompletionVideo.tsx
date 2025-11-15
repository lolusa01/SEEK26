import React, { useState, useEffect, useRef } from "react";
import { Modal, View, Pressable, Text } from "react-native";
import { Video, ResizeMode, AVPlaybackStatus } from "expo-av";
import { Ionicons } from "@expo/vector-icons";

interface FastCompletionVideoProps {
  visible: boolean;
  onClose: () => void;
}

export default function FastCompletionVideo({ visible, onClose }: FastCompletionVideoProps) {
  const videoRef = useRef<Video>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (visible && videoRef.current) {
      // Auto-play when modal opens
      videoRef.current.playAsync();
      setIsPlaying(true);
    }
  }, [visible]);

  const handlePlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      setIsPlaying(status.isPlaying);

      // Auto-close when video finishes
      if (status.didJustFinish) {
        onClose();
      }
    }
  };

  const togglePlayPause = async () => {
    if (!videoRef.current) return;

    if (isPlaying) {
      await videoRef.current.pauseAsync();
    } else {
      await videoRef.current.playAsync();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black">
        {/* Close Button */}
        <Pressable
          onPress={onClose}
          className="absolute top-12 right-6 z-50 bg-black/60 rounded-full p-3"
          style={{ elevation: 10 }}
        >
          <Ionicons name="close" size={28} color="#FFFFFF" />
        </Pressable>

        {/* Video Player */}
        <Pressable onPress={togglePlayPause} className="flex-1">
          <Video
            ref={videoRef}
            source={{
              uri: "https://shnnvfvxltmameujbnam.supabase.co/storage/v1/object/public/Media%20Resources/SEEK_App_Welcome.mp4",
            }}
            style={{ flex: 1 }}
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay={false}
            isLooping={false}
            onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
            useNativeControls={false}
          />
        </Pressable>

        {/* Congratulations Text Overlay */}
        <View className="absolute bottom-20 left-0 right-0 items-center px-6">
          <View className="bg-black/70 rounded-2xl p-6 items-center">
            <Text className="text-[#D1FF43] text-3xl font-bold mb-2">
              Congratulations!
            </Text>
            <Text className="text-white text-lg text-center">
              You've completed your SEEK journey!
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}
