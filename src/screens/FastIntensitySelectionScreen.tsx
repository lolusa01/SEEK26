import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface FastIntensitySelectionScreenProps {
  navigation: any;
  route: any;
}

type IntensityType = 'walker' | 'trekker' | 'hiker' | null;

export default function FastIntensitySelectionScreen({ navigation, route }: FastIntensitySelectionScreenProps) {
  const { journeyType: initialJourney, startDate, areas, isPreset, fromEdit } = route.params;
  const [selectedIntensity, setSelectedIntensity] = useState<IntensityType>(initialJourney || null);

  const handleContinue = () => {
    if (!selectedIntensity) return;

    navigation.navigate('FastSummary', {
      journeyType: selectedIntensity,
      startDate,
      areas,
      isPreset,
      fromEdit: fromEdit,
    });
  };

  const intensityOptions = [
    {
      id: 'walker' as const,
      title: 'The Walker',
      subtitle: 'Light/Medium Intensity',
      description: 'Committed to the journey; pacing and looking to build',
      frequency: '3 days/week',
      icon: 'walk' as const,
      color: '#3D83A2',
      devotional: [
        'Join/listen to the SEEK Prayer Call',
        '15 mins Bible reading/Study',
        '15 mins journaling/reflection',
      ],
    },
    {
      id: 'trekker' as const,
      title: 'The Trekker',
      subtitle: 'Medium Intensity',
      description: 'Accelerated commitment to the journey; looking to increase spiritual strength',
      frequency: '5 days/week',
      icon: 'trending-up' as const,
      color: '#EDC236',
      devotional: [
        '20 mins prayer',
        '20 mins Bible reading/Study',
        '20 mins journaling/reflection',
      ],
    },
    {
      id: 'hiker' as const,
      title: 'The Hiker/Journeyman',
      subtitle: 'High Intensity',
      description: 'Focused commitment to the journey; traditional SEEK progressive fast',
      frequency: 'Daily',
      icon: 'flame' as const,
      color: '#E15F24',
      devotional: [
        '30 mins prayer',
        '30 mins Bible reading/Study',
        '30 mins journaling/reflection',
      ],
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
            Choose Your Commitment Level
          </Text>
          
          <Text className="text-gray-400 text-base leading-7 mb-2">
            Select the length of your fast below. Devotional and prayer happens daily:
          </Text>
        </View>

        {/* Intensity Cards */}
        {intensityOptions.map((option) => {
          const isSelected = selectedIntensity === option.id;
          
          return (
            <View key={option.id} className="px-6 mb-4">
              <Pressable
                onPress={() => setSelectedIntensity(option.id)}
                className="rounded-2xl overflow-hidden border-2"
                style={{
                  borderColor: isSelected ? option.color : '#374151',
                  backgroundColor: isSelected ? `${option.color}15` : '#1f2937',
                }}
              >
                <View className="p-6">
                  {/* Header */}
                  <View className="flex-row items-start justify-between mb-4">
                    <View className="flex-row items-start flex-1">
                      <View 
                        className="w-6 h-6 rounded-full border-2 items-center justify-center mr-3 mt-1"
                        style={{ borderColor: isSelected ? option.color : '#6B7280' }}
                      >
                        {isSelected && (
                          <View className="w-3 h-3 rounded-full" style={{ backgroundColor: option.color }} />
                        )}
                      </View>
                      <View className="flex-1">
                        <Text className="text-white text-xl font-bold mb-1">{option.title}</Text>
                        <Text className="text-gray-400 text-sm mb-2">{option.subtitle}</Text>
                        <View 
                          className="self-start px-3 py-1 rounded-full mb-2"
                          style={{ backgroundColor: `${option.color}30` }}
                        >
                          <Text className="text-xs font-bold" style={{ color: option.color }}>
                            {option.frequency}
                          </Text>
                        </View>
                      </View>
                    </View>
                    
                    <View 
                      className="w-12 h-12 rounded-full items-center justify-center ml-2"
                      style={{ backgroundColor: `${option.color}20` }}
                    >
                      <Ionicons name={option.icon} size={24} color={option.color} />
                    </View>
                  </View>

                  {/* Description */}
                  <Text className="text-gray-300 text-sm leading-6 mb-4">
                    {option.description}
                  </Text>

                  {/* Devotional Time */}
                  <View className="bg-black/30 rounded-xl p-4 border border-gray-700">
                    <Text className="text-white text-sm font-semibold mb-3">
                      Dedicated Daily Devotional Time:
                    </Text>
                    {option.devotional.map((item, index) => (
                      <View key={index} className="flex-row items-start mb-2">
                        <View className="w-1.5 h-1.5 rounded-full mt-2 mr-3" style={{ backgroundColor: option.color }} />
                        <Text className="text-gray-400 text-sm flex-1">{item}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </Pressable>
            </View>
          );
        })}

        {/* Continue Button */}
        <View className="px-6 mt-4">
          <Pressable
            onPress={handleContinue}
            disabled={!selectedIntensity}
            className="rounded-xl py-4 items-center"
            style={{
              backgroundColor: selectedIntensity ? '#D1FF43' : '#374151',
              opacity: selectedIntensity ? 1 : 0.5,
            }}
          >
            <Text 
              className="text-lg font-bold"
              style={{ color: selectedIntensity ? '#000000' : '#6B7280' }}
            >
              Review Summary
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
