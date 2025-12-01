import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface CustomJournalingSelectionScreenProps {
  navigation: any;
  route: any;
}

const journalingOptions = [
  { id: '15-mins', name: '15 mins journaling/reflection', minutes: 15 },
  { id: '20-mins', name: '20 mins journaling/reflection', minutes: 20 },
  { id: '30-mins', name: '30 mins journaling/reflection', minutes: 30 },
];

export default function CustomJournalingSelectionScreen({ navigation, route }: CustomJournalingSelectionScreenProps) {
  const { journeyType, startDate, areas, fastType, foodItems, financialItems, focusItems, prayerPractice, bibleStudy, fromEdit } = route.params;
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customMinutes, setCustomMinutes] = useState('');

  const handleContinue = () => {
    if (!selectedOption && !showCustomInput) return;
    if (showCustomInput && !customMinutes) return;

    const journaling = showCustomInput 
      ? { type: 'custom', minutes: parseInt(customMinutes) || 0 }
      : { type: selectedOption, minutes: journalingOptions.find(opt => opt.id === selectedOption)?.minutes || 0 };

    navigation.navigate('CustomFastSummary', {
      journeyType,
      startDate,
      areas,
      fastType,
      foodItems,
      financialItems,
      focusItems,
      prayerPractice,
      bibleStudy,
      journaling,
      fromEdit: fromEdit, // Pass through fromEdit parameter
    });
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
            Journaling Practice
          </Text>
          
          <Text className="text-gray-400 text-base leading-7">
            Select your daily journaling and reflection practice.
          </Text>
        </View>

        {/* Journaling Options */}
        <View className="px-6 mb-6">
          {journalingOptions.map((option) => {
            const isSelected = selectedOption === option.id;
            
            return (
              <Pressable
                key={option.id}
                onPress={() => {
                  setSelectedOption(option.id);
                  setShowCustomInput(false);
                }}
                className="bg-gray-900 rounded-xl p-5 mb-3 border-2"
                style={{
                  borderColor: isSelected ? '#D1FF43' : '#374151',
                  backgroundColor: isSelected ? '#D1FF4310' : '#1f2937',
                }}
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1">
                    <View 
                      className="w-6 h-6 rounded-full border-2 items-center justify-center mr-4"
                      style={{ borderColor: isSelected ? '#D1FF43' : '#6B7280' }}
                    >
                      {isSelected && (
                        <View className="w-3 h-3 rounded-full bg-[#D1FF43]" />
                      )}
                    </View>
                    <View className="flex-1">
                      <Text className="text-white text-base font-medium">{option.name}</Text>
                    </View>
                  </View>
                </View>
              </Pressable>
            );
          })}

          {/* Custom Option */}
          <Pressable
            onPress={() => {
              setShowCustomInput(true);
              setSelectedOption(null);
            }}
            className="bg-gray-900 rounded-xl p-5 border-2"
            style={{
              borderColor: showCustomInput ? '#D1FF43' : '#374151',
              backgroundColor: showCustomInput ? '#D1FF4310' : '#1f2937',
            }}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <View 
                  className="w-6 h-6 rounded-full border-2 items-center justify-center mr-4"
                  style={{ borderColor: showCustomInput ? '#D1FF43' : '#6B7280' }}
                >
                  {showCustomInput && (
                    <View className="w-3 h-3 rounded-full bg-[#D1FF43]" />
                  )}
                </View>
                <Text className="text-white text-base font-medium flex-1">
                  Other (custom time)
                </Text>
              </View>
            </View>

            {showCustomInput && (
              <View className="mt-4">
                <Text className="text-gray-400 text-sm mb-2">Enter minutes per day:</Text>
                <TextInput
                  className="bg-gray-800 rounded-xl px-4 py-3 text-white text-base border border-gray-700"
                  placeholder="e.g., 25"
                  placeholderTextColor="#6B7280"
                  keyboardType="numeric"
                  value={customMinutes}
                  onChangeText={setCustomMinutes}
                />
              </View>
            )}
          </Pressable>
        </View>

        {/* Continue Button */}
        <View className="px-6">
          <Pressable
            onPress={handleContinue}
            disabled={!selectedOption && !showCustomInput || (showCustomInput && !customMinutes)}
            className="rounded-xl py-4 items-center"
            style={{
              backgroundColor: (selectedOption || (showCustomInput && customMinutes)) ? '#D1FF43' : '#374151',
              opacity: (selectedOption || (showCustomInput && customMinutes)) ? 1 : 0.5,
            }}
          >
            <Text 
              className="text-lg font-bold"
              style={{ color: (selectedOption || (showCustomInput && customMinutes)) ? '#000000' : '#6B7280' }}
            >
              Continue to Summary
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
