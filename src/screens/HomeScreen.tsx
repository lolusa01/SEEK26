import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ImageBackground,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useAppStore } from "../state/appStore";

// Components
import CountdownTimer from "../components/CountdownTimer";
import LoginCalendar from "../components/LoginCalendar";
import DevotionalModal from "../components/DevotionalModal";

// Mock resources - matching ResourcesScreen
const mockResources = [
  {
    id: "1",
    title: "The Spiritual Discipline of Fasting",
    category: "Article",
    description: "Understanding the biblical foundations and practical applications of fasting in modern life.",
    imageUrl: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=400&h=300&fit=crop",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "2",
    title: "Prayer and Meditation Guide",
    category: "Guide",
    description: "A comprehensive guide to deepening your prayer life and developing a meditation practice.",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "3",
    title: "Breaking Free from Distractions",
    category: "Media",
    description: "Learn practical strategies to minimize distractions and create space for spiritual growth.",
    imageUrl: "https://images.unsplash.com/photo-1544273677-4c35a72e0d2a?w=400&h=300&fit=crop",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "4",
    title: "Healthy Fasting Smoothie Bowl",
    category: "Recipe",
    description: "A nutrient-dense breakfast to break your fast gently and nourish your body.",
    imageUrl: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=400&h=300&fit=crop",
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "5",
    title: "Gratitude: Transforming Your Perspective",
    category: "Media",
    description: "A conversation about cultivating gratitude and how it changes the way we see the world.",
    imageUrl: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=400&h=300&fit=crop",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "6",
    title: "Simple Quinoa and Vegetable Bowl",
    category: "Recipe",
    description: "A light, nourishing meal perfect for your fasting season.",
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export default function HomeScreen({ navigation }: any) {
  const {
    user,
    currentStreak,
    longestStreak,
    loginDates,
    fastStartDate,
    fastDuration,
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

  const handleZoomCall = () => {
    Linking.openURL("https://us02web.zoom.us/j/85159127697");
  };

  const handlePhoneCall = () => {
    Linking.openURL("tel:+13017158592,,85159127697#");
  };

  const handleArchive = () => {
    navigation.navigate("Prayer Call");
  };

  const handleMerchPress = () => {
    Linking.openURL("https://seek25.myspreadshop.com/");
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
            <View className="flex-row items-center justify-center mt-2">
              <View className="w-12 h-12 rounded-full bg-gray-700 items-center justify-center mr-3">
                <Ionicons name="person" size={24} color="#D1FF43" />
              </View>
              <Text className="text-white text-lg font-medium">
                Welcome {user.firstName}
              </Text>
            </View>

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
            <Text className="text-white text-center text-base font-medium mb-2 uppercase tracking-wide">
              YOUR SEEK JOURNEY ENDS IN:
            </Text>
            <CountdownTimer
              startDate={fastStartDate}
              duration={fastDuration}
            />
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
                uri: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop",
              }}
              className="flex-1 justify-end"
              imageStyle={{ opacity: 0.7 }}
            >
              <View className="absolute inset-0 bg-black/25" />
              <View className="p-6">
                <Text className="text-white text-2xl font-bold mb-2 text-center">
                  {currentDayDevotional?.theme}
                </Text>
                <Text className="text-white/90 text-sm leading-5 mb-1 text-center">
                  {currentDayDevotional?.scripture?.split(" - ")[1] || currentDayDevotional?.scripture}
                </Text>
                <Text className="text-white/70 text-xs text-center">
                  {currentDayDevotional?.scripture?.split(" - ")[0] || ""}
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
            {mockResources.map((resource) => (
              <Pressable
                key={resource.id}
                onPress={() => navigation.navigate("Resources")}
                className="w-[48%] rounded-xl mb-3 overflow-hidden"
              >
                <ImageBackground
                  source={{ uri: resource.imageUrl }}
                  className="w-full h-40"
                >
                  <LinearGradient
                    colors={["transparent", "rgba(0,0,0,0.85)"]}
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
    </SafeAreaView>
  );
}