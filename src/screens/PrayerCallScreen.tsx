import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Modal,
  ImageBackground,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Audio, Video, ResizeMode } from "expo-av";
import { fetchArchivedPrayerCalls, fetchFeaturedPrayers, PrayerCall } from "../api/prayer-service";

interface PrayerCallRecording {
  id: string;
  day?: number;
  date: string;
  title: string;
  duration: string;
  audioUrl?: string;
  videoUrl?: string;
  isDedicated?: boolean;
}

export default function PrayerCallScreen() {
  const [selectedRecording, setSelectedRecording] = useState<PrayerCallRecording | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const videoRef = useRef<Video>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [currentPage, setCurrentPage] = useState(0);
  const [archivedCalls, setArchivedCalls] = useState<PrayerCallRecording[]>([]);
  const [dedicatedPrayers, setDedicatedPrayers] = useState<PrayerCallRecording[]>([]);
  const [loading, setLoading] = useState(true);
  const [isVideo, setIsVideo] = useState(false);
  const callsPerPage = 6;

  // Configure audio mode to play through speakers
  useEffect(() => {
    const configureAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
          shouldDuckAndroid: true,
        });
      } catch (error) {
        if (__DEV__) {
        console.error("Error configuring audio mode:", error);
        }
      }
    };
    configureAudio();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  // Fetch data from Supabase
  useEffect(() => {
    const loadPrayerCalls = async () => {
      try {
        setLoading(true);
        if (__DEV__) {
        console.log("📞 Fetching prayer calls from Supabase...");
        }

        const [archived, dedicated] = await Promise.all([
          fetchArchivedPrayerCalls(),
          fetchFeaturedPrayers(),
        ]);

        if (__DEV__) {
        console.log("📊 Archived calls fetched:", archived.length);
        }
        if (__DEV__) {
        console.log("📊 Dedicated prayers fetched:", dedicated.length);
        }

        if (archived.length > 0) {
          if (__DEV__) {
          console.log("📝 Sample archived call:", archived[0]);
          }
        }
        if (dedicated.length > 0) {
          if (__DEV__) {
          console.log("📝 Sample dedicated prayer:", dedicated[0]);
          }
        }

        // Transform API data to component format and filter out calls with no audio or video
        const validArchivedCalls = archived.filter((call: PrayerCall) =>
          (call.audioUrl && call.audioUrl.trim() !== '') ||
          (call.videoUrl && call.videoUrl.trim() !== '')
        );
        const validDedicatedPrayers = dedicated.filter((call: PrayerCall) =>
          (call.audioUrl && call.audioUrl.trim() !== '') ||
          (call.videoUrl && call.videoUrl.trim() !== '')
        );

        if (validArchivedCalls.length < archived.length) {
          if (__DEV__) {
          console.warn(`⚠️ Filtered out ${archived.length - validArchivedCalls.length} archived calls with no audio or video URLs`);
          }
        }
        if (validDedicatedPrayers.length < dedicated.length) {
          if (__DEV__) {
          console.warn(`⚠️ Filtered out ${dedicated.length - validDedicatedPrayers.length} dedicated prayers with no audio or video URLs`);
          }
        }

        setArchivedCalls(
          validArchivedCalls.map((call: PrayerCall) => ({
            id: call.id,
            day: call.day,
            date: call.callDate,
            title: call.title,
            duration: call.duration,
            audioUrl: call.audioUrl,
            videoUrl: call.videoUrl,
            isDedicated: false,
          }))
        );

        setDedicatedPrayers(
          validDedicatedPrayers.map((call: PrayerCall) => ({
            id: call.id,
            date: call.callDate,
            title: call.title,
            duration: call.duration,
            audioUrl: call.audioUrl,
            videoUrl: call.videoUrl,
            isDedicated: true,
          }))
        );

        if (__DEV__) {
        console.log("✅ Prayer calls loaded successfully");
        }
      } catch (error) {
        if (__DEV__) {
        console.error("❌ Error loading prayer calls:", error);
        }
      } finally {
        setLoading(false);
      }
    };

    loadPrayerCalls();
  }, []);

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === "newest" ? "oldest" : "newest");
  };

  const sortedCalls = [...archivedCalls].sort((a, b) => {
    if (sortOrder === "newest") {
      return (b.day || 0) - (a.day || 0);
    } else {
      return (a.day || 0) - (b.day || 0);
    }
  });

  const handlePlayPause = async () => {
    if (isVideo && videoRef.current) {
      const status = await videoRef.current.getStatusAsync();
      if (status.isLoaded) {
        if (isPlaying) {
          await videoRef.current.pauseAsync();
        } else {
          await videoRef.current.playAsync();
        }
      }
    } else if (sound) {
      if (isPlaying) {
        await sound.pauseAsync();
        setIsPlaying(false);
      } else {
        await sound.playAsync();
        setIsPlaying(true);
      }
    }
  };

  const handleCardPress = async (recording: PrayerCallRecording) => {
    setSelectedRecording(recording);

    // Stop and unload previous sound if exists
    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
      setSound(null);
    }

    // Stop video if playing
    if (videoRef.current) {
      await videoRef.current.stopAsync();
      await videoRef.current.unloadAsync();
    }

    // Reset state
    setIsPlaying(false);
    setPosition(0);
    setDuration(0);

    try {
      // Determine which media to use: prefer audio, fallback to video
      const mediaUrl = recording.audioUrl || recording.videoUrl;
      const mediaType = recording.audioUrl ? 'audio' : 'video';

      if (__DEV__) {
      console.log(`Loading ${mediaType} from URL:`, mediaUrl);
      }

      // Validate media URL
      if (!mediaUrl || mediaUrl.trim() === '') {
        if (__DEV__) {
        console.error("Invalid media URL: URL is empty");
        }
        return;
      }

      // Check if it's a Zoom URL (which won't work)
      if (mediaUrl.includes('zoom.us')) {
        if (__DEV__) {
        console.warn("⚠️ Zoom URLs cannot be played directly. Please upload the media file to Supabase Storage or use a direct media file URL.");
        }
        return;
      }

      // Set whether we're using video or audio
      setIsVideo(mediaType === 'video');

      if (mediaType === 'audio') {
        // Load audio with autoplay
        const { sound: newSound } = await Audio.Sound.createAsync(
          { uri: mediaUrl },
          { shouldPlay: true },
          onPlaybackStatusUpdate
        );
        setSound(newSound);
        setIsPlaying(true);
      }
      // Video will be loaded by the Video component itself with autoplay

      if (__DEV__) {
      console.log(`✅ ${mediaType} loaded successfully`);
      }
    } catch (error) {
      if (__DEV__) {
      console.error("❌ Error loading media:", error);
      }
      if (__DEV__) {
      console.error("Failed media URL:", recording.audioUrl || recording.videoUrl);
      }
      if (__DEV__) {
      console.error("💡 Media URLs must be direct links to audio/video files (mp3, m4a, mp4, wav, etc.)");
      }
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
    if (videoRef.current) {
      await videoRef.current.stopAsync();
      await videoRef.current.unloadAsync();
    }
    setSelectedRecording(null);
    setIsPlaying(false);
    setPosition(0);
    setDuration(0);
    setIsVideo(false);
  };

  const formatTime = (millis: number) => {
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const handleSeek = async (value: number) => {
    if (isVideo && videoRef.current) {
      await videoRef.current.setPositionAsync(value);
    } else if (sound) {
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

        {/* Loading State */}
        {loading ? (
          <View className="px-6 py-20 items-center">
            <ActivityIndicator size="large" color="#D1FF43" />
            <Text className="text-white mt-4">Loading prayer calls...</Text>
          </View>
        ) : (
          <>
            {/* Three Column Grid */}
            <View className="px-6">
              {sortedCalls.length === 0 ? (
                <View className="py-20 items-center">
                  <Text className="text-gray-400 text-center">
                    No prayer calls available yet.
                  </Text>
                </View>
              ) : (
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
              )}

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

              {dedicatedPrayers.length === 0 ? (
                <View className="py-10 items-center">
                  <Text className="text-gray-400 text-center">
                    No dedicated prayers available yet.
                  </Text>
                </View>
              ) : (
                <View className="space-y-3">
                  {dedicatedPrayers.map((prayer) => {
                    const iconName =
                      prayer.title.toLowerCase().includes('healing') ? 'medical' :
                      prayer.title.toLowerCase().includes('peace') ? 'leaf' : 'people';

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
              )}
            </View>
          </>
        )}
      </ScrollView>

      {/* Media Player Modal */}
      <Modal
        visible={selectedRecording !== null}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        {isVideo ? (
          // Fullscreen Video Player with overlay controls (no SafeAreaView for true fullscreen)
          <View className="flex-1 bg-black">
            <Video
              ref={videoRef}
              source={{ uri: selectedRecording?.videoUrl || '' }}
              style={{ width: Dimensions.get('window').width, height: Dimensions.get('window').height }}
              useNativeControls={false}
              resizeMode={ResizeMode.COVER}
              shouldPlay={true}
              onPlaybackStatusUpdate={onPlaybackStatusUpdate}
            />

            {/* Close Button Overlay */}
            <SafeAreaView className="absolute top-0 right-0 z-50" edges={['top', 'right']}>
              <Pressable onPress={handleClose} className="m-4 p-3 rounded-full" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
                <Ionicons name="close" size={24} color="white" />
              </Pressable>
            </SafeAreaView>

            {/* Overlay Controls for Video */}
            <SafeAreaView className="absolute bottom-0 left-0 right-0" edges={['bottom']}>
              <View className="px-6 pb-4" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
                {/* Day and Title */}
                {selectedRecording?.day ? (
                  <Text className="text-[#D1FF43] text-lg font-bold mb-1">
                    Day {selectedRecording.day}
                  </Text>
                ) : null}
                <Text className="text-white text-base font-semibold mb-1">
                  {selectedRecording?.title}
                </Text>
                <Text className="text-gray-400 text-xs mb-4">
                  {selectedRecording && formatDate(selectedRecording.date)}
                </Text>

                {/* Progress Bar */}
                <View className="mb-4">
                  <View className="bg-gray-800 h-1 rounded-full">
                    <View
                      className="bg-[#D1FF43] h-1 rounded-full"
                      style={{
                        width: duration > 0 ? `${(position / duration) * 100}%` : "0%",
                      }}
                    />
                  </View>
                  <View className="flex-row justify-between mt-1">
                    <Text className="text-gray-400 text-xs">
                      {formatTime(position)}
                    </Text>
                    <Text className="text-gray-400 text-xs">
                      {formatTime(duration)}
                    </Text>
                  </View>
                </View>

                {/* Playback Controls */}
                <View className="flex-row items-center justify-center">
                  <Pressable
                    onPress={() => handleSeek(Math.max(0, position - 15000))}
                    className="w-10 h-10 rounded-full bg-gray-800 items-center justify-center mx-3"
                  >
                    <Ionicons name="play-back" size={20} color="white" />
                  </Pressable>

                  <Pressable
                    onPress={handlePlayPause}
                    className="w-14 h-14 rounded-full items-center justify-center mx-3"
                    style={{ backgroundColor: "#D1FF43" }}
                  >
                    <Ionicons
                      name={isPlaying ? "pause" : "play"}
                      size={28}
                      color="black"
                    />
                  </Pressable>

                  <Pressable
                    onPress={() => handleSeek(Math.min(duration, position + 15000))}
                    className="w-10 h-10 rounded-full bg-gray-800 items-center justify-center mx-3"
                  >
                    <Ionicons name="play-forward" size={20} color="white" />
                  </Pressable>
                </View>
              </View>
            </SafeAreaView>
          </View>
        ) : (
          // Audio Player Layout
          <View className="flex-1 bg-black">
            <SafeAreaView className="flex-1">
              {/* Close Button for Audio */}
              <View className="flex-row justify-end px-4 pt-6 pb-4">
                <Pressable
                  onPress={handleClose}
                  className="p-4"
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="close" size={32} color="white" />
                </Pressable>
              </View>

              <View className="flex-1 justify-center px-8">

                <View className="items-center mb-12">
                  {/* Audio Icon */}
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
        )}
      </Modal>
    </SafeAreaView>
  );
}