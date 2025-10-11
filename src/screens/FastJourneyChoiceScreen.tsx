import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface FastJourneyChoiceScreenProps {
  navigation: any;
}

type JourneyType = 'walker' | 'trekker' | 'hiker' | null;

export default function FastJourneyChoiceScreen({ navigation }: FastJourneyChoiceScreenProps) {
  const [selectedJourney, setSelectedJourney] = useState<JourneyType>(null);

  const handleContinue = () => {
    if (!selectedJourney) return;
    
    // Navigate to protocol selection with journey type
    navigation.navigate('FastProtocolChoice', { journeyType: selectedJourney });
  };

  const journeyOptions = [
    {
      id: 'walker' as const,
      title: 'The Walker',
      subtitle: 'Light/Medium Intensity',
      description: 'Committed to the journey; pacing and looking to build',
      icon: 'walk' as const,
      color: '#3D83A2',
    },
    {
      id: 'trekker' as const,
      title: 'The Trekker',
      subtitle: 'Medium Intensity',
      description: 'Accelerated commitment to the journey; looking to increase spiritual strength',
      icon: 'trending-up' as const,
      color: '#EDC236',
    },
    {
      id: 'hiker' as const,
      title: 'The Hiker/Journeyman',
      subtitle: 'High Intensity',
      description: 'Focused commitment to the journey; traditional SEEK progressive fast',
      icon: 'flame' as const,
      color: '#E15F24',
    },
  ];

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
            Choose Your Journey
          </Text>
          
          <Text className="text-gray-400 text-base leading-7 mb-2">
            We recognize everyone{"'"}s experience with fasting will differ, but believe as long as your heart is set on feeding your spirit and gaining a closer walk with God, all roads lead to Him!
          </Text>
        </View>

        {/* Journey Cards */}
        {journeyOptions.map((option) => (
          <View key={option.id} className="px-6 mb-4">
            <Pressable
              onPress={() => setSelectedJourney(option.id)}
              className="rounded-2xl overflow-hidden border-2"
              style={{
                borderColor: selectedJourney === option.id ? option.color : '#374151',
                backgroundColor: selectedJourney === option.id ? `${option.color}15` : '#1f2937',
              }}
            >
              <View className="p-6">
                <View className="flex-row items-start justify-between mb-4">
                  <View className="flex-row items-start flex-1">
                    <View 
                      className="w-6 h-6 rounded-full border-2 items-center justify-center mr-3 mt-1"
                      style={{ borderColor: selectedJourney === option.id ? option.color : '#6B7280' }}
                    >
                      {selectedJourney === option.id && (
                        <View className="w-3 h-3 rounded-full" style={{ backgroundColor: option.color }} />
                      )}
                    </View>
                    <View className="flex-1">
                      <Text className="text-white text-xl font-bold mb-1">{option.title}</Text>
                      <Text className="text-gray-400 text-sm">{option.subtitle}</Text>
                    </View>
                  </View>
                  
                  <View 
                    className="w-12 h-12 rounded-full items-center justify-center ml-2"
                    style={{ backgroundColor: `${option.color}20` }}
                  >
                    <Ionicons name={option.icon} size={24} color={option.color} />
                  </View>
                </View>

                <Text className="text-gray-300 text-sm leading-6">
                  {option.description}
                </Text>
              </View>
            </Pressable>
          </View>
        ))}

        {/* Info Note */}
        <View className="px-6 mb-6 mt-4">
          <View className="bg-gray-900 rounded-xl p-4 border border-gray-700">
            <View className="flex-row items-start">
              <Ionicons name="information-circle" size={20} color="#D1FF43" />
              <Text className="text-gray-400 text-sm leading-6 ml-3 flex-1">
                You also have the option to create your own custom journey in the next step.
              </Text>
            </View>
          </View>
        </View>

        {/* Continue Button */}
        <View className="px-6">
          <Pressable
            onPress={handleContinue}
            disabled={!selectedJourney}
            className="rounded-xl py-4 items-center"
            style={{
              backgroundColor: selectedJourney ? '#D1FF43' : '#374151',
              opacity: selectedJourney ? 1 : 0.5,
            }}
          >
            <Text 
              className="text-lg font-bold"
              style={{ color: selectedJourney ? '#000000' : '#6B7280' }}
            >
              Continue
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
