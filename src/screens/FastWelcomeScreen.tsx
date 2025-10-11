import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface FastWelcomeScreenProps {
  navigation: any;
}

export default function FastWelcomeScreen({ navigation }: FastWelcomeScreenProps) {
  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Decorative Header */}
        <LinearGradient
          colors={['#871A5B', '#E15F24']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="px-6 pt-16 pb-12 items-center"
        >
          <View className="w-20 h-20 rounded-full bg-white/20 items-center justify-center mb-6">
            <Ionicons name="flame" size={40} color="#FFFFFF" />
          </View>
          <Text className="text-white text-4xl font-bold text-center mb-2">
            Welcome to SEEK 2026
          </Text>
          <Text className="text-white/80 text-base text-center">
            January 12 - February 9, 2026
          </Text>
        </LinearGradient>

        {/* Content */}
        <View className="px-6 py-8">
          <Text className="text-white text-lg leading-7 mb-6">
            Welcome! We are so glad you decided to join us for SEEK 2026!
          </Text>
          
          <Text className="text-gray-300 text-base leading-7 mb-6">
            This is a time for us to come together as a community and SEEK the face of God through prayer, devotion and fasting.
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
            onPress={() => navigation.navigate('FastJourneyChoice')}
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
