import React, { useState } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../state/appStore";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface DataViewerScreenProps {
  navigation: any;
}

export default function DataViewerScreen({ navigation }: DataViewerScreenProps) {
  const appState = useAppStore();
  const [selectedTab, setSelectedTab] = useState<"user" | "streaks" | "fast" | "devotionals" | "journal" | "resources">("user");
  const [rawStorage, setRawStorage] = useState<string>("");

  const loadRawStorage = async () => {
    try {
      const data = await AsyncStorage.getItem("app-storage");
      setRawStorage(data || "No data found");
    } catch (error) {
      setRawStorage("Error loading storage: " + error);
    }
  };

  const clearAllData = async () => {
    try {
      await AsyncStorage.clear();
      alert("All data cleared! Please restart the app.");
    } catch (error) {
      alert("Error clearing data: " + error);
    }
  };

  const renderContent = () => {
    switch (selectedTab) {
      case "user":
        return (
          <View>
            <Text className="text-white text-lg font-bold mb-2">User Profile</Text>
            <Text className="text-gray-300">First Name: {appState.user.firstName || "Not set"}</Text>
            <Text className="text-gray-300">Last Name: {appState.user.lastName || "Not set"}</Text>
            <Text className="text-gray-300">Profile Image: {appState.user.profileImage || "Not set"}</Text>
          </View>
        );

      case "streaks":
        return (
          <View>
            <Text className="text-white text-lg font-bold mb-2">Streaks & Login Data</Text>
            <Text className="text-gray-300">Current Streak: {appState.currentStreak} days</Text>
            <Text className="text-gray-300">Longest Streak: {appState.longestStreak} days</Text>
            <Text className="text-gray-300">Last Login: {appState.lastLoginDate}</Text>
            <Text className="text-white text-base font-bold mt-4 mb-2">Login Dates:</Text>
            {appState.loginDates.map((date, i) => (
              <Text key={i} className="text-gray-300">• {date}</Text>
            ))}
          </View>
        );

      case "fast":
        return (
          <View>
            <Text className="text-white text-lg font-bold mb-2">Fast/Journey Data</Text>
            <Text className="text-gray-300">Start Date: {appState.fastStartDate}</Text>
            <Text className="text-gray-300">Duration: {appState.fastDuration} days</Text>
            <Text className="text-gray-300">Current Week: {appState.currentWeek}</Text>
            <Text className="text-white text-base font-bold mt-4 mb-2">Fasting Items ({appState.fastingItems.length}):</Text>
            {appState.fastingItems.map((item) => (
              <Text key={item.id} className="text-gray-300">
                • {item.name} ({item.category}) - Week {item.week}
              </Text>
            ))}
          </View>
        );

      case "devotionals":
        return (
          <View>
            <Text className="text-white text-lg font-bold mb-2">Devotionals ({appState.devotionals.length})</Text>
            {appState.devotionals.map((dev) => (
              <View key={dev.day} className="mb-3 pb-3 border-b border-gray-700">
                <Text className="text-[#D1FF43] font-bold">Day {dev.day}: {dev.theme}</Text>
                <Text className="text-gray-400 text-sm">{dev.scripture.split(" - ")[0]}</Text>
              </View>
            ))}
            <Text className="text-white text-base font-bold mt-4 mb-2">Current Day Devotional:</Text>
            <Text className="text-[#D1FF43]">
              {appState.currentDayDevotional?.theme || "None set"}
            </Text>
          </View>
        );

      case "journal":
        return (
          <View>
            <Text className="text-white text-lg font-bold mb-2">Journal Entries ({appState.journalEntries.length})</Text>
            {appState.journalEntries.map((entry) => (
              <View key={entry.id} className="mb-3 pb-3 border-b border-gray-700">
                <Text className="text-[#D1FF43] font-bold">
                  {entry.isGeneral ? entry.title : `Day ${entry.devotionalDay} Entry`}
                </Text>
                <Text className="text-gray-300 text-sm" numberOfLines={2}>
                  {entry.content}
                </Text>
                <Text className="text-gray-500 text-xs mt-1">
                  {new Date(entry.createdAt).toLocaleDateString()}
                </Text>
              </View>
            ))}
          </View>
        );

      case "resources":
        return (
          <View>
            <Text className="text-white text-lg font-bold mb-2">
              Saved Resources ({appState.savedResources.length})
            </Text>
            {appState.savedResources.length === 0 ? (
              <Text className="text-gray-400">No resources saved yet. Save resources from the Resources screen!</Text>
            ) : (
              appState.savedResources.map((resource) => (
                <View key={resource.id} className="mb-3 pb-3 border-b border-gray-700">
                  <Text className="text-[#D1FF43] font-bold">{resource.title}</Text>
                  <Text className="text-gray-400 text-sm">{resource.category}</Text>
                  <Text className="text-gray-500 text-xs mt-1">
                    Saved: {new Date(resource.savedAt).toLocaleDateString()}
                  </Text>
                </View>
              ))
            )}
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4 border-b border-gray-800">
        <Pressable onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#D1FF43" />
        </Pressable>
        <Text className="text-white text-xl font-bold">Data Viewer</Text>
        <Pressable onPress={clearAllData}>
          <Ionicons name="trash-outline" size={24} color="#E15F24" />
        </Pressable>
      </View>

      {/* Tabs */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        className="border-b border-gray-800"
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12 }}
      >
        {[
          { key: "user", label: "User", icon: "person" },
          { key: "streaks", label: "Streaks", icon: "flame" },
          { key: "fast", label: "Fast", icon: "calendar" },
          { key: "devotionals", label: "Devotionals", icon: "book" },
          { key: "journal", label: "Journal", icon: "create" },
          { key: "resources", label: "Saved", icon: "bookmark" },
        ].map((tab) => (
          <Pressable
            key={tab.key}
            onPress={() => setSelectedTab(tab.key as any)}
            className={`mr-3 px-4 py-2 rounded-full flex-row items-center ${
              selectedTab === tab.key ? "bg-[#D1FF43]" : "bg-gray-800"
            }`}
          >
            <Ionicons 
              name={tab.icon as any} 
              size={16} 
              color={selectedTab === tab.key ? "#000000" : "#D1FF43"} 
            />
            <Text 
              className={`ml-2 font-semibold ${
                selectedTab === tab.key ? "text-black" : "text-white"
              }`}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Content */}
      <ScrollView className="flex-1 px-6 py-4">
        {renderContent()}

        {/* Raw Storage Button */}
        <Pressable 
          onPress={loadRawStorage}
          className="mt-8 bg-gray-800 rounded-lg p-4"
        >
          <Text className="text-[#D1FF43] text-center font-bold">
            View Raw AsyncStorage Data
          </Text>
        </Pressable>

        {rawStorage ? (
          <View className="mt-4 bg-gray-900 rounded-lg p-4">
            <Text className="text-white text-xs font-mono">
              {rawStorage}
            </Text>
          </View>
        ) : null}

        <View className="h-20" />
      </ScrollView>
    </SafeAreaView>
  );
}
