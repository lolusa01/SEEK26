import React from "react";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MyJourneyScreen() {
  return (
    <SafeAreaView className="flex-1 bg-black">
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-white text-2xl font-bold mb-4">My Journey</Text>
        <Text className="text-gray-400 text-center text-lg">
          Track your spiritual journey, progress, and personal insights.
        </Text>
      </View>
    </SafeAreaView>
  );
}