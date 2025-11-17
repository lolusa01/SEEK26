import React from "react";
import { View, Text, Pressable, ScrollView, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../state/appStore";

interface FastWelcomeScreenProps {
  navigation: any;
}

export default function FastWelcomeScreen({ navigation }: FastWelcomeScreenProps) {
  const markWelcomeAsSeen = useAppStore((state) => state.markWelcomeAsSeen);
  
  const handleBeginSetup = () => {
    markWelcomeAsSeen();
    navigation.navigate("UserInfoCollection");
  };
  
  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header with logo and solid background */}
        <View className="px-6 pt-16 pb-6 items-center bg-black">
          <Image
            source={{ uri: "https://images.composerapi.com/a2aa582e-3581-4848-8a56-6dbbe54e9751.jpg" }}
            style={{ width: 320, height: 100, resizeMode: "contain" }}
          />
          <Text className="text-white text-4xl font-bold text-center mt-4">
            Welcome!
          </Text>
        </View>

        {/* Content */}
        <View className="px-6 pt-4 pb-8">
          <Text className="text-white text-base leading-7 mb-6">
            We are so glad you decided to join us for Alfred Street Baptist Church's community fast.  For the past 5 years, we've  provided an opportunity for people to come together as a community and SEEK the face of God through prayer, devotion and fasting.
          </Text>

          <View className="bg-gray-900 rounded-2xl p-6 mb-6 border border-gray-700">
            <View className="flex-row items-start mb-2">
              <Ionicons name="heart" size={20} color="#D1FF43" />
              <Text className="text-white text-base font-semibold ml-3 flex-1">
                Remember
              </Text>
            </View>
            <Text className="text-gray-400 text-base leading-7 ml-8">
              The objective of fasting is not only to eliminate things from our daily routine, but to also replace them with prayer.
            </Text>
          </View>

          <View className="bg-gradient-to-br from-[#871A5B]/20 to-[#E15F24]/20 rounded-2xl p-6 border border-[#871A5B]/30">
            <Text className="text-white text-base leading-7">
              Over the next few screens, you will customize your SEEK journey to match your commitment level and spiritual goals.
            </Text>
          </View>
        </View>

        {/* Continue Button */}
        <View className="px-6">
          <Pressable
            onPress={handleBeginSetup}
            className="bg-[#D1FF43] rounded-xl py-4 items-center"
          >
            <Text className="text-black text-lg font-bold">
              Begin Setup
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
