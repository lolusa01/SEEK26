import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ImageBackground,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../state/appStore";

// Components
import CountdownTimer from "../components/CountdownTimer";
import FastingIconsSection from "../components/FastingIconsSection";
import LoginCalendar from "../components/LoginCalendar";
import DevotionalModal from "../components/DevotionalModal";

export default function HomeScreen({ navigation }: any) {
  const {
    user,
    currentStreak,
    longestStreak,
    loginDates,
    fastStartDate,
    fastDuration,
    currentWeek,
    fastingItems,
    currentDayDevotional,
    updateLoginStreak,
  } = useAppStore();

  const [showDevotionalModal, setShowDevotionalModal] = useState(false);

  useEffect(() => {
    // Update streak when component mounts
    updateLoginStreak();
  }, [updateLoginStreak]);

  const handleDevotionalPress = () => {
    setShowDevotionalModal(true);
  };

  const handleJournalNavigation = () => {
    setShowDevotionalModal(false);
    navigation.navigate("Journal");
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
          <View className="flex-row justify-between items-start mb-4">
            {/* Left side - Profile */}
            <View className="flex-row items-center">
              <View className="w-12 h-12 rounded-full bg-gray-700 items-center justify-center mr-3">
                <Ionicons name="person" size={24} color="#D1FF43" />
              </View>
              <Text className="text-white text-lg font-medium">
                Welcome {user.firstName}
              </Text>
            </View>

            {/* Right side - Streaks */}
            <View className="items-end">
              <Text className="text-gray-400 text-sm mb-1">Your Streaks</Text>
              <View className="flex-row items-center space-x-4">
                <View className="flex-row items-center">
                  <Ionicons name="flame" size={20} color="#E15F24" />
                  <Text className="text-white text-lg font-bold ml-1">
                    {currentStreak}
                  </Text>
                </View>
                <View className="w-px h-6 bg-gray-600" />
                <View className="flex-row items-center">
                  <Ionicons name="flame" size={20} color="#EDC236" />
                  <Text className="text-white text-lg font-bold ml-1">
                    {longestStreak}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Calendar */}
          <LoginCalendar loginDates={loginDates} />

          {/* Countdown Timer */}
          <View className="mt-6">
            <Text className="text-white text-center text-lg font-medium mb-4">
              Your SEEK Journey Ends In:
            </Text>
            <CountdownTimer
              startDate={fastStartDate}
              duration={fastDuration}
            />
          </View>
        </View>

        {/* Fasting Icons Section */}
        <View className="px-6 mb-8">
          <FastingIconsSection
            currentWeek={currentWeek}
            fastingItems={fastingItems}
          />
        </View>

        {/* Daily Devotional Section */}
        <View className="px-6 mb-8">
          <Text className="text-white text-xl font-bold mb-4">
            Today&apos;s Devotional
          </Text>
          <Pressable
            onPress={handleDevotionalPress}
            className="rounded-2xl overflow-hidden h-48"
          >
            <ImageBackground
              source={{
                uri: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop",
              }}
              className="flex-1 justify-end"
              imageStyle={{ opacity: 0.7 }}
            >
              <View className="absolute inset-0 bg-black/40" />
              <View className="p-6">
                <Text className="text-white text-2xl font-bold mb-2">
                  {currentDayDevotional?.theme}
                </Text>
                <Text className="text-white/90 text-sm leading-5">
                  {currentDayDevotional?.scripture}
                </Text>
              </View>
            </ImageBackground>
          </Pressable>
        </View>

        {/* Prayer Call Section */}
        <View className="px-6 mb-8">
          <Text className="text-white text-xl font-bold mb-4">Prayer Call</Text>
          <View className="space-y-3">
            <Pressable className="bg-gray-900 rounded-xl p-4 flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name="videocam" size={24} color="#3D83A2" />
                <Text className="text-white text-lg font-medium ml-3">
                  Join via Zoom
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#666666" />
            </Pressable>

            <Pressable className="bg-gray-900 rounded-xl p-4 flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name="call" size={24} color="#871A5B" />
                <Text className="text-white text-lg font-medium ml-3">
                  Join via Phone
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#666666" />
            </Pressable>

            <Pressable className="bg-gray-900 rounded-xl p-4 flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name="archive" size={24} color="#EDC236" />
                <Text className="text-white text-lg font-medium ml-3">
                  View the Archive
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#666666" />
            </Pressable>
          </View>
        </View>

        {/* Latest Resources Section */}
        <View className="px-6 mb-8">
          <Text className="text-white text-xl font-bold mb-4">
            Latest Resources
          </Text>
          <View className="flex-row flex-wrap justify-between">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <Pressable
                key={item}
                className="w-[48%] bg-gray-900 rounded-xl p-4 mb-3"
              >
                <View className="w-full h-24 bg-gray-800 rounded-lg mb-3 items-center justify-center">
                  <Ionicons name="document-text" size={32} color="#D1FF43" />
                </View>
                <Text className="text-white text-sm font-medium">
                  Resource Title {item}
                </Text>
                <Text className="text-gray-400 text-xs mt-1">
                  Brief description of the resource content...
                </Text>
              </Pressable>
            ))}
          </View>
          <Pressable className="bg-gray-800 rounded-xl p-4 items-center mt-4">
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
    </SafeAreaView>
  );
}