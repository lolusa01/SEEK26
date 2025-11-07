import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Modal,
  ImageBackground,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Audio } from "expo-av";

interface PrayerCallRecording {
  id: string;
  day?: number; // Optional for dedicated prayers
  date: string;
  title: string;
  duration: string;
  audioUrl: string;
  isDedicated?: boolean; // Flag for dedicated prayers
}

// Mock prayer call recordings - matching devotional days
const mockPrayerCalls: PrayerCallRecording[] = [
  {
    id: "6",
    day: 6,
    date: new Date(new Date().getTime() - 0 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    title: "Strength in Community",
    duration: "15:32",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  },
  {
    id: "5",
    day: 5,
    date: new Date(new Date().getTime() - 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    title: "Living in Purpose",
    duration: "18:45",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  },
  {
    id: "4",
    day: 4,
    date: new Date(new Date().getTime() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    title: "Surrendering Control",
    duration: "16:20",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  },
  {
    id: "3",
    day: 3,
    date: new Date(new Date().getTime() - 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    title: "Embracing Gratitude",
    duration: "20:15",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
  },
  {
    id: "2",
    day: 2,
    date: new Date(new Date().getTime() - 4 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    title: "The Power of Stillness",
    duration: "14:50",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
  },
  {
    id: "1",
    day: 1,
    date: new Date(new Date().getTime() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    title: "Begin with Faith",
    duration: "17:30",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
  },
];

// Dedicated prayers
const dedicatedPrayers: PrayerCallRecording[] = [
  {
    id: "healing",
    title: "Prayer for Healing",
    duration: "8:45",
    date: new Date().toISOString().split("T")[0],
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
    isDedicated: true,
  },
  {
    id: "peace",
    title: "Prayer for Peace",
    duration: "10:20",
    date: new Date().toISOString().split("T")[0],
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    isDedicated: true,
  },
  {
    id: "reconciliation",
    title: "Prayer for Reconciliation",
    duration: "12:15",
    date: new Date().toISOString().split("T")[0],
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
    isDedicated: true,
  },
];

export default function PrayerCallScreen() {
  const [selectedRecording, setSelectedRecording] = useState<PrayerCallRecording | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [currentPage, setCurrentPage] = useState(0);
  const callsPerPage = 9;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === "newest" ? "oldest" : "newest");
  };

  const sortedCalls = [...mockPrayerCalls].sort((a, b) => {
    if (sortOrder === "newest") {
      return (b.day || 0) - (a.day || 0);
    } else {
      return (a.day || 0) - (b.day || 0);
    }
  });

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
        contentContainerStyle={{ paddingBottom: 100, paddingTop: 20 }}
      >
        {/* Header with Background Image */}
        <View className="mb-8">
          <ImageBackground
            source={{
              uri: "https://shnnvfvxltmameujbnam.supabase.co/storage/v1/object/public/Media%20Resources/AdobeStock_479495905.jpeg",
            }}
            className="h-48 justify-end"
            imageStyle={{ opacity: 0.5 }}
          >
            <View className="absolute inset-0 bg-black/50" />
            <View className="px-6 pb-6">
              <Text className="text-white text-2xl font-bold mb-3">
                Prayers
              </Text>
              <Text className="text-white/90 text-base leading-6">
                Prayer calls are held every morning at 7am. Can&apos;t make the call? Turn on
                your notifications to find out when it is available to listen to.
              </Text>
            </View>
          </ImageBackground>
        </View>

        {/* Sort Control */}
        <View className="px-6 mb-4">
          <View className="flex-row justify-between items-center">
            <Text className="text-white text-lg font-bold uppercase tracking-wide">
              PRAYER CALL ARCHIVE
            </Text>
            <Pressable onPress={toggleSortOrder} className="p-2">
              <Ionicons
                name={sortOrder === "newest" ? "arrow-down" : "arrow-up"}
                size={24}
                color="#D1FF43"
              />
            </Pressable>
          </View>
        </View>

        {/* Three Column Grid */}
        <View className="px-6">
          <View className="flex-row flex-wrap">
            {sortedCalls
              .slice(currentPage * callsPerPage, (currentPage + 1) * callsPerPage)
              .map((call, index) => (
                <Pressable
                  key={call.id}
                  onPress={() => handleCardPress(call)}
                  className="w-[31%] mb-4"
                  style={{ marginRight: (index + 1) % 3 === 0 ? 0 : '3.5%' }}
                >
                  <View className="bg-gray-900 rounded-xl p-4 items-center">
                    <View
                      className="w-16 h-16 rounded-full items-center justify-center mb-3"
                      style={{ backgroundColor: "#871A5B" }}
                    >
                      <Ionicons name="play" size={28} color="white" />
                    </View>
                    
                    <Text className="text-white text-lg font-bold mb-1">
                      Day {call.day}
                    </Text>
                    
                    <Text className="text-gray-400 text-xs mb-1">
                      {formatDate(call.date)}
                    </Text>
                    
                    <Text className="text-gray-400 text-xs">
                      {call.duration}
                    </Text>
                  </View>
                </Pressable>
              ))}
          </View>

          {/* Pagination Controls */}
          {sortedCalls.length > callsPerPage && (
            <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: 16 }}>
              <Pressable
                onPress={() => setCurrentPage(Math.max(0, currentPage - 1))}
                disabled={currentPage === 0}
                style={{
                  padding: 8,
                  opacity: currentPage === 0 ? 0.3 : 1,
                }}
              >
                <Ionicons name="chevron-back" size={24} color="#D1FF43" />
              </Pressable>
              
              <Text style={{ color: "#D1FF43", fontSize: 14, fontWeight: "600", marginHorizontal: 16 }}>
                {currentPage + 1} / {Math.ceil(sortedCalls.length / callsPerPage)}
              </Text>
              
              <Pressable
                onPress={() => setCurrentPage(Math.min(Math.ceil(sortedCalls.length / callsPerPage) - 1, currentPage + 1))}
                disabled={currentPage >= Math.ceil(sortedCalls.length / callsPerPage) - 1}
                style={{
                  padding: 8,
                  opacity: currentPage >= Math.ceil(sortedCalls.length / callsPerPage) - 1 ? 0.3 : 1,
                }}
              >
                <Ionicons name="chevron-forward" size={24} color="#D1FF43" />
              </Pressable>
            </View>
          )}
        </View>

        {/* Dedicated Prayers Section */}
        <View className="px-6 mt-8 mb-8">
          <Text className="text-white text-lg font-bold mb-4 uppercase tracking-wide">
            DEDICATED PRAYERS
          </Text>
          
          <View className="space-y-3">
            {dedicatedPrayers.map((prayer) => {
              const iconName = 
                prayer.id === 'healing' ? 'medical' :
                prayer.id === 'peace' ? 'leaf' : 'people';
              
              return (
                <Pressable 
                  key={prayer.id}
                  onPress={() => handleCardPress(prayer)}
                  className="bg-gray-900 rounded-xl p-4 flex-row items-center mb-3"
                >
                  <View
                    className="w-12 h-12 rounded-full items-center justify-center mr-4"
                    style={{ backgroundColor: "#3D83A2" }}
                  >
                    <Ionicons name={iconName as any} size={24} color="white" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-white text-sm font-bold">
                      {prayer.title}
                    </Text>
                    <Text className="text-gray-400 text-xs mt-1">
                      {prayer.duration}
                    </Text>
                  </View>
                  <Ionicons name="play-circle" size={32} color="#3D83A2" />
                </Pressable>
              );
            })}
          </View>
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

                {/* Day and Title */}
                {selectedRecording?.day ? (
                  <Text className="text-[#D1FF43] text-3xl font-bold text-center mb-2">
                    Day {selectedRecording.day}
                  </Text>
                ) : null}
                <Text className="text-white text-xl font-semibold text-center mb-2">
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