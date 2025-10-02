import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../state/appStore';

/**
 * Fast Setup Screen
 * 
 * Allows users to choose when their fast starts:
 * - Start at Day 1 (their own schedule)
 * - Join at current community day (e.g., Day 14)
 */

interface FastSetupScreenProps {
  navigation: any;
  communityStartDate?: string; // Optional: The original community fast start date
}

export default function FastSetupScreen({ 
  navigation, 
  communityStartDate = '2025-01-01' // Default community start date
}: FastSetupScreenProps) {
  const { initializeFast } = useAppStore();
  const [selectedOption, setSelectedOption] = useState<'day1' | 'current' | null>(null);

  // Calculate current community day
  const getCommunityDay = () => {
    const start = new Date(communityStartDate);
    const today = new Date();
    const diffTime = today.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(1, diffDays); // Minimum day 1
  };

  const communityDay = getCommunityDay();
  const isEarlyInFast = communityDay <= 3;

  const handleStartFast = () => {
    if (!selectedOption) {
      Alert.alert('Please select an option', 'Choose how you want to start your fast.');
      return;
    }

    let startDate: string;

    if (selectedOption === 'day1') {
      // Start at Day 1 today
      startDate = new Date().toISOString().split('T')[0];
    } else {
      // Join at current community day
      // Calculate the date that would make today the community day
      const today = new Date();
      const daysAgo = communityDay - 1;
      const calculatedStart = new Date(today.getTime() - (daysAgo * 24 * 60 * 60 * 1000));
      startDate = calculatedStart.toISOString().split('T')[0];
    }

    // Initialize the fast
    initializeFast(startDate, 30);

    Alert.alert(
      'Fast Started!',
      selectedOption === 'day1' 
        ? "Your 30-day fast begins today. You'll receive Day 1 devotional."
        : `You've joined the community fast at Day ${communityDay}. You'll receive Day ${communityDay} devotional.`,
      [
        {
          text: 'Begin Journey',
          onPress: () => navigation.navigate('Home')
        }
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Header */}
        <View className="px-6 pt-8 pb-6">
          <Text className="text-white text-3xl font-bold mb-2">
            Start Your Fast
          </Text>
          <Text className="text-gray-400 text-base leading-6">
            Choose how you want to begin your 30-day spiritual journey
          </Text>
        </View>

        {/* Option 1: Start at Day 1 */}
        <View className="px-6 mb-4">
          <Pressable
            onPress={() => setSelectedOption('day1')}
            className="rounded-2xl overflow-hidden border-2"
            style={{
              borderColor: selectedOption === 'day1' ? '#D1FF43' : '#374151',
              backgroundColor: selectedOption === 'day1' ? 'rgba(209, 255, 67, 0.1)' : '#1f2937',
            }}
          >
            <View className="p-6">
              {/* Radio Button */}
              <View className="flex-row items-center justify-between mb-4">
                <View className="flex-row items-center">
                  <View 
                    className="w-6 h-6 rounded-full border-2 items-center justify-center mr-3"
                    style={{ borderColor: selectedOption === 'day1' ? '#D1FF43' : '#6B7280' }}
                  >
                    {selectedOption === 'day1' && (
                      <View className="w-3 h-3 rounded-full" style={{ backgroundColor: '#D1FF43' }} />
                    )}
                  </View>
                  <Text className="text-white text-xl font-bold">Start at Day 1</Text>
                </View>
                <View className="bg-[#D1FF43] px-3 py-1 rounded-full">
                  <Text className="text-black text-xs font-bold uppercase">Recommended</Text>
                </View>
              </View>

              {/* Icon */}
              <View className="bg-[#D1FF43]/10 w-16 h-16 rounded-full items-center justify-center mb-4">
                <Ionicons name="play-circle" size={32} color="#D1FF43" />
              </View>

              {/* Description */}
              <Text className="text-white text-base font-semibold mb-2">
                Begin Your Own Journey
              </Text>
              <Text className="text-gray-400 text-sm leading-5 mb-4">
                Start your fast today at Day 1. You'll receive all 30 devotionals in order, beginning with "Begin with Faith."
              </Text>

              {/* Benefits */}
              <View className="space-y-2">
                <View className="flex-row items-center">
                  <Ionicons name="checkmark-circle" size={20} color="#D1FF43" />
                  <Text className="text-gray-300 text-sm ml-2">Experience the full journey from start to finish</Text>
                </View>
                <View className="flex-row items-center">
                  <Ionicons name="checkmark-circle" size={20} color="#D1FF43" />
                  <Text className="text-gray-300 text-sm ml-2">Follow devotionals in sequential order</Text>
                </View>
                <View className="flex-row items-center">
                  <Ionicons name="checkmark-circle" size={20} color="#D1FF43" />
                  <Text className="text-gray-300 text-sm ml-2">Complete your own 30-day timeline</Text>
                </View>
              </View>
            </View>
          </Pressable>
        </View>

        {/* Option 2: Join at Current Day */}
        {!isEarlyInFast && (
          <View className="px-6 mb-4">
            <Pressable
              onPress={() => setSelectedOption('current')}
              className="rounded-2xl overflow-hidden border-2"
              style={{
                borderColor: selectedOption === 'current' ? '#D1FF43' : '#374151',
                backgroundColor: selectedOption === 'current' ? 'rgba(209, 255, 67, 0.1)' : '#1f2937',
              }}
            >
              <View className="p-6">
                {/* Radio Button */}
                <View className="flex-row items-center mb-4">
                  <View 
                    className="w-6 h-6 rounded-full border-2 items-center justify-center mr-3"
                    style={{ borderColor: selectedOption === 'current' ? '#D1FF43' : '#6B7280' }}
                  >
                    {selectedOption === 'current' && (
                      <View className="w-3 h-3 rounded-full" style={{ backgroundColor: '#D1FF43' }} />
                    )}
                  </View>
                  <Text className="text-white text-xl font-bold">Join at Day {communityDay}</Text>
                </View>

                {/* Icon */}
                <View className="bg-[#871A5B]/10 w-16 h-16 rounded-full items-center justify-center mb-4">
                  <Ionicons name="people" size={32} color="#871A5B" />
                </View>

                {/* Description */}
                <Text className="text-white text-base font-semibold mb-2">
                  Sync with Community
                </Text>
                <Text className="text-gray-400 text-sm leading-5 mb-4">
                  Join the community fast at the current day. You'll receive Day {communityDay} devotional today and continue with the group.
                </Text>

                {/* Benefits */}
                <View className="space-y-2">
                  <View className="flex-row items-center">
                    <Ionicons name="checkmark-circle" size={20} color="#871A5B" />
                    <Text className="text-gray-300 text-sm ml-2">Stay synchronized with the community</Text>
                  </View>
                  <View className="flex-row items-center">
                    <Ionicons name="checkmark-circle" size={20} color="#871A5B" />
                    <Text className="text-gray-300 text-sm ml-2">Experience devotionals together</Text>
                  </View>
                  <View className="flex-row items-center">
                    <Ionicons name="checkmark-circle" size={20} color="#871A5B" />
                    <Text className="text-gray-300 text-sm ml-2">Join group discussions and prayer calls</Text>
                  </View>
                </View>

                {/* Note */}
                <View className="bg-[#871A5B]/10 rounded-xl p-3 mt-4">
                  <Text className="text-gray-300 text-xs leading-5">
                    <Text className="font-bold">Note:</Text> You can revisit Days 1-{communityDay - 1} anytime in the Devotional section.
                  </Text>
                </View>
              </View>
            </Pressable>
          </View>
        )}

        {/* Info Box */}
        <View className="px-6 mb-6">
          <View className="bg-gray-900 rounded-xl p-4 border border-gray-700">
            <View className="flex-row items-start">
              <Ionicons name="information-circle" size={24} color="#3D83A2" />
              <View className="flex-1 ml-3">
                <Text className="text-white text-sm font-semibold mb-1">
                  You can change this later
                </Text>
                <Text className="text-gray-400 text-xs leading-5">
                  Your fast start date can be adjusted in settings if needed. All devotionals remain available in the Devotional section.
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Start Button */}
        <View className="px-6">
          <Pressable
            onPress={handleStartFast}
            disabled={!selectedOption}
            className="rounded-xl py-4 items-center"
            style={{
              backgroundColor: selectedOption ? '#D1FF43' : '#374151',
              opacity: selectedOption ? 1 : 0.5,
            }}
          >
            <Text 
              className="text-lg font-bold"
              style={{ color: selectedOption ? '#000000' : '#6B7280' }}
            >
              {selectedOption === 'day1' 
                ? 'Start My Fast' 
                : selectedOption === 'current' 
                  ? `Join at Day ${communityDay}` 
                  : 'Select an Option'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
