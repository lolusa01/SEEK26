import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface FastProgressiveChoiceScreenProps {
  navigation: any;
  route: any;
}

export default function FastProgressiveChoiceScreen({ navigation, route }: FastProgressiveChoiceScreenProps) {
  const { journeyType, startDate, areas } = route.params;
  const [fastType, setFastType] = useState<'progressive' | 'steady' | null>(null);

  const handleContinue = () => {
    if (!fastType) return;

    // Navigate to food selection if food is in areas
    if (areas.includes('food')) {
      navigation.navigate('CustomFoodSelection', {
        journeyType,
        startDate,
        areas,
        fastType,
      });
    } else if (areas.includes('financial')) {
      navigation.navigate('CustomFinancialSelection', {
        journeyType,
        startDate,
        areas,
        fastType,
        foodItems: [],
      });
    } else if (areas.includes('focus')) {
      navigation.navigate('CustomFocusSelection', {
        journeyType,
        startDate,
        areas,
        fastType,
        foodItems: [],
        financialItems: [],
      });
    } else {
      // Shouldn't reach here, but fallback to devotional
      navigation.navigate('CustomDevotionalPrayer', {
        journeyType,
        startDate,
        areas,
        fastType,
        foodItems: [],
        financialItems: [],
        focusItems: [],
      });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="px-6 pt-8 pb-6">
          <Pressable onPress={() => navigation.goBack()} className="mb-4">
            <Ionicons name="arrow-back" size={28} color="#FFFFFF" />
          </Pressable>
          
          <Text className="text-white text-3xl font-bold mb-4">
            Choose Your Approach
          </Text>
          
          <Text className="text-gray-400 text-base leading-7">
            Would you like to design a progressive protocol or designate specific items to abstain from for the duration?
          </Text>
        </View>

        {/* Options */}
        <View className="px-6 mb-6">
          <Pressable
            onPress={() => setFastType('progressive')}
            className="bg-gray-900 rounded-2xl p-6 mb-4 border-2"
            style={{
              borderColor: fastType === 'progressive' ? '#D1FF43' : '#374151',
              backgroundColor: fastType === 'progressive' ? '#D1FF4310' : '#1f2937',
            }}
          >
            <View className="flex-row items-start justify-between mb-3">
              <View className="flex-row items-start flex-1">
                <View 
                  className="w-6 h-6 rounded-full border-2 items-center justify-center mr-4 mt-1"
                  style={{ borderColor: fastType === 'progressive' ? '#D1FF43' : '#6B7280' }}
                >
                  {fastType === 'progressive' && (
                    <View className="w-3 h-3 rounded-full bg-[#D1FF43]" />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="text-white text-xl font-bold mb-2">Progressive</Text>
                  <Text className="text-gray-400 text-sm leading-6">
                    Add new restrictions each week, building intensity as you progress through your fast
                  </Text>
                </View>
              </View>
              <View className="w-12 h-12 rounded-full bg-[#D1FF43]/20 items-center justify-center ml-2">
                <Ionicons name="trending-up" size={24} color="#D1FF43" />
              </View>
            </View>
          </Pressable>

          <Pressable
            onPress={() => setFastType('steady')}
            className="bg-gray-900 rounded-2xl p-6 border-2"
            style={{
              borderColor: fastType === 'steady' ? '#D1FF43' : '#374151',
              backgroundColor: fastType === 'steady' ? '#D1FF4310' : '#1f2937',
            }}
          >
            <View className="flex-row items-start justify-between mb-3">
              <View className="flex-row items-start flex-1">
                <View 
                  className="w-6 h-6 rounded-full border-2 items-center justify-center mr-4 mt-1"
                  style={{ borderColor: fastType === 'steady' ? '#D1FF43' : '#6B7280' }}
                >
                  {fastType === 'steady' && (
                    <View className="w-3 h-3 rounded-full bg-[#D1FF43]" />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="text-white text-xl font-bold mb-2">Steady</Text>
                  <Text className="text-gray-400 text-sm leading-6">
                    Designate specific items to abstain from consistently throughout your entire fast
                  </Text>
                </View>
              </View>
              <View className="w-12 h-12 rounded-full bg-[#D1FF43]/20 items-center justify-center ml-2">
                <Ionicons name="remove" size={24} color="#D1FF43" />
              </View>
            </View>
          </Pressable>
        </View>

        {/* Continue Button */}
        <View className="px-6">
          <Pressable
            onPress={handleContinue}
            disabled={!fastType}
            className="rounded-xl py-4 items-center"
            style={{
              backgroundColor: fastType ? '#D1FF43' : '#374151',
              opacity: fastType ? 1 : 0.5,
            }}
          >
            <Text 
              className="text-lg font-bold"
              style={{ color: fastType ? '#000000' : '#6B7280' }}
            >
              Continue
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
