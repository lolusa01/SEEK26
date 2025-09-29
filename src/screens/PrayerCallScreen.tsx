import React from "react";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PrayerCallScreen() {
  return (
    <SafeAreaView className="flex-1 bg-black">
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-white text-2xl font-bold mb-4">Prayer Call</Text>
        <Text className="text-gray-400 text-center text-lg">
          Join community prayer calls and access past recordings.
        </Text>
      </View>
    </SafeAreaView>
  );
}