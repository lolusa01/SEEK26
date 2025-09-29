import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Audio } from "expo-av";

interface PrayerCallRecording {
  id: string;
  date: string;
  title: string;
  duration: string;
  audioUrl: string;
}

// Mock prayer call recordings
const mockPrayerCalls: PrayerCallRecording[] = [
  {
    id: "1",
    date: new Date(new Date().getTime() - 0 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    title: "Morning Prayer & Reflection",
    duration: "15:32",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", // Sample audio
  },
  {
    id: "2",
    date: new Date(new Date().getTime() - 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    title: "Seeking God's Guidance",
    duration: "18:45",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  },
  {
    id: "3",
    date: new Date(new Date().getTime() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    title: "Prayers for Strength",
    duration: "16:20",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  },
  {
    id: "4",
    date: new Date(new Date().getTime() - 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    title: "Community Intercession",
    duration: "20:15",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
  },
  {
    id: "5",
    date: new Date(new Date().getTime() - 4 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    title: "Gratitude & Thanksgiving",
    duration: "14:50",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
  },
];

export default function PrayerCallScreen() {
  const [selectedRecording, setSelectedRecording] = useState<PrayerCallRecording | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  };

  const handlePlayPause = async () => {
    if (!sound) return;

    if (isPlaying) {
      await sound.pauseAsync();
      setIsPlaying(false);
    } else {
      await sound.playAsync();
      setIsPlaying(true);
    }
  };

  const handleCardPress = async (recording: PrayerCallRecording) => {
    setSelectedRecording(recording);
    
    // Stop and unload previous sound if exists
    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
    }

    try {
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: recording.audioUrl },
        { shouldPlay: false },
        onPlaybackStatusUpdate
      );
      
      setSound(newSound);
      setIsPlaying(false);
    } catch (error) {
      console.error("Error loading audio:", error);
    }
  };

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setPosition(status.positionMillis);
      setDuration(status.durationMillis);
      setIsPlaying(status.isPlaying);

      if (status.didJustFinish) {
        setIsPlaying(false);
        setPosition(0);
      }
    }
  };

  const handleClose = async () => {
    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
      setSound(null);
    }
    setSelectedRecording(null);
    setIsPlaying(false);
    setPosition(0);
    setDuration(0);
  };

  const formatTime = (millis: number) => {
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const handleSeek = async (value: number) => {
    if (sound) {
      await sound.setPositionAsync(value);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Header */}
        <View className="px-6 py-4">
          <Text className="text-white text-3xl font-bold mb-4">
            Daily Prayer Call Archive
          </Text>
          <Text className="text-gray-400 text-base leading-6">
            Prayer calls are held every morning at 7am. Can&apos;t make the call? Turn on
            your notifications to find out when it is available to listen to.
          </Text>
        </View>

        {/* Prayer Call Cards */}
        <View className="px-6">
          {mockPrayerCalls.map((call) => (
            <Pressable
              key={call.id}
              onPress={() => handleCardPress(call)}
              className="bg-gray-900 rounded-xl p-5 mb-4 flex-row items-center"
            >
              <View className="w-12 h-12 rounded-full items-center justify-center mr-4" style={{ backgroundColor: "#3D83A2" }}>
                <Ionicons name="play" size={24} color="white" />
              </View>
              
              <View className="flex-1">
                <Text className="text-white text-lg font-semibold mb-1">
                  {call.title}
                </Text>
                <Text className="text-gray-400 text-sm">
                  {formatDate(call.date)}
                </Text>
              </View>
              
              <Text className="text-gray-400 text-sm">
                {call.duration}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* Audio Player Modal */}
      <Modal
        visible={selectedRecording !== null}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View className="flex-1 bg-black">
          <SafeAreaView className="flex-1">
            <View className="px-6 pt-4">
              <Pressable onPress={handleClose} className="self-end p-2">
                <Ionicons name="close" size={28} color="white" />
              </Pressable>
            </View>

            <View className="flex-1 justify-center px-8">
              {/* Audio Icon */}
              <View className="items-center mb-12">
                <View 
                  className="w-40 h-40 rounded-full items-center justify-center mb-8"
                  style={{ backgroundColor: "#3D83A2" }}
                >
                  <Ionicons name="headset" size={80} color="white" />
                </View>

                {/* Title and Date */}
                <Text className="text-white text-2xl font-bold text-center mb-2">
                  {selectedRecording?.title}
                </Text>
                <Text className="text-gray-400 text-base text-center">
                  {selectedRecording && formatDate(selectedRecording.date)}
                </Text>
              </View>

              {/* Progress Bar */}
              <View className="mb-8">
                <View className="bg-gray-800 h-2 rounded-full">
                  <View
                    className="bg-[#D1FF43] h-2 rounded-full"
                    style={{
                      width: duration > 0 ? `${(position / duration) * 100}%` : "0%",
                    }}
                  />
                </View>
                <View className="flex-row justify-between mt-2">
                  <Text className="text-gray-400 text-sm">
                    {formatTime(position)}
                  </Text>
                  <Text className="text-gray-400 text-sm">
                    {formatTime(duration)}
                  </Text>
                </View>
              </View>

              {/* Playback Controls */}
              <View className="flex-row items-center justify-center space-x-8">
                <Pressable
                  onPress={() => handleSeek(Math.max(0, position - 15000))}
                  className="w-14 h-14 rounded-full bg-gray-800 items-center justify-center"
                >
                  <Ionicons name="play-back" size={28} color="white" />
                </Pressable>

                <Pressable
                  onPress={handlePlayPause}
                  className="w-20 h-20 rounded-full items-center justify-center"
                  style={{ backgroundColor: "#D1FF43" }}
                >
                  <Ionicons
                    name={isPlaying ? "pause" : "play"}
                    size={40}
                    color="black"
                  />
                </Pressable>

                <Pressable
                  onPress={() => handleSeek(Math.min(duration, position + 15000))}
                  className="w-14 h-14 rounded-full bg-gray-800 items-center justify-center"
                >
                  <Ionicons name="play-forward" size={28} color="white" />
                </Pressable>
              </View>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}