import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface FastAreaSelectionScreenProps {
  navigation: any;
  route: any;
}

export default function FastAreaSelectionScreen({ navigation, route }: FastAreaSelectionScreenProps) {
  const { journeyType, startDate, isPreset, fastType, fromEdit } = route.params;
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);

  const toggleArea = (area: string) => {
    if (area === 'all') {
      if (selectedAreas.length === 3) {
        setSelectedAreas([]);
      } else {
        setSelectedAreas(['food', 'financial', 'focus']);
      }
    } else {
      if (selectedAreas.includes(area)) {
        setSelectedAreas(selectedAreas.filter(a => a !== area));
      } else {
        setSelectedAreas([...selectedAreas, area]);
      }
    }
  };

  const handleContinue = () => {
    if (selectedAreas.length === 0) return;

    if (isPreset) {
      // Show preset protocol details
      navigation.navigate('FastPresetProtocol', {
        journeyType,
        startDate,
        areas: selectedAreas,
        fromEdit: fromEdit,
      });
    } else {
      // Navigate to first selected area in custom flow
      if (selectedAreas.includes('food')) {
        navigation.navigate('CustomFoodSelection', {
          journeyType,
          startDate,
          areas: selectedAreas,
          fastType: fastType,
          fromEdit: fromEdit,
        });
      } else if (selectedAreas.includes('financial')) {
        navigation.navigate('CustomFinancialSelection', {
          journeyType,
          startDate,
          areas: selectedAreas,
          fastType: fastType,
          foodItems: [],
          fromEdit: fromEdit,
        });
      } else if (selectedAreas.includes('focus')) {
        navigation.navigate('CustomFocusSelection', {
          journeyType,
          startDate,
          areas: selectedAreas,
          fastType: fastType,
          foodItems: [],
          financialItems: [],
          fromEdit: fromEdit,
        });
      }
    }
  };

  const areas = [
    {
      id: 'food',
      title: 'Food',
      description: 'Practice physical discipline by limiting what you eat. Also includes limitations on when you eat.',
      icon: 'nutrition' as const,
      color: '#3D83A2',
    },
    {
      id: 'financial',
      title: 'Financial',
      description: 'Practice financial discipline by limiting and eventually eliminating erroneous spending and making a commitment to giving and fiscal responsibility.',
      icon: 'cash' as const,
      color: '#EDC236',
    },
    {
      id: 'focus',
      title: 'Focus',
      description: 'Practice mental discipline by being intentional with your attention. This includes limiting entertainment, technology, phone and social media usage.',
      icon: 'eye' as const,
      color: '#E15F24',
    },
  ];

  const allSelected = selectedAreas.length === 3;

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
            Select Your Fasting Areas
          </Text>
          
          <Text className="text-gray-400 text-base leading-7 mb-2">
            In what areas would you like to fast?
          </Text>
        </View>

        {/* Area Cards */}
        <View className="px-6 mb-6">
          {areas.map((area) => {
            const isSelected = selectedAreas.includes(area.id);
            
            return (
              <Pressable
                key={area.id}
                onPress={() => toggleArea(area.id)}
                className="bg-gray-900 rounded-2xl p-6 mb-4 border-2"
                style={{
                  borderColor: isSelected ? area.color : '#374151',
                  backgroundColor: isSelected ? `${area.color}15` : '#1f2937',
                }}
              >
                <View className="flex-row items-start mb-4">
                  <View 
                    className="w-12 h-12 rounded-full items-center justify-center mr-4"
                    style={{ backgroundColor: `${area.color}30` }}
                  >
                    <Ionicons name={area.icon} size={24} color={area.color} />
                  </View>
                  
                  <View className="flex-1">
                    <Text className="text-white text-xl font-bold mb-2">{area.title}</Text>
                  </View>
                  
                  <View 
                    className="w-6 h-6 rounded-full border-2 items-center justify-center"
                    style={{ borderColor: isSelected ? area.color : '#6B7280' }}
                  >
                    {isSelected && (
                      <View className="w-3 h-3 rounded-full" style={{ backgroundColor: area.color }} />
                    )}
                  </View>
                </View>
                
                <Text className="text-gray-400 text-sm leading-6">
                  {area.description}
                </Text>
              </Pressable>
            );
          })}

          {/* All of the Above Option */}
          <Pressable
            onPress={() => toggleArea('all')}
            className="bg-gray-900 rounded-2xl p-6 border-2"
            style={{
              borderColor: allSelected ? '#D1FF43' : '#374151',
              backgroundColor: allSelected ? '#D1FF4315' : '#1f2937',
            }}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <View 
                  className="w-6 h-6 rounded-full border-2 items-center justify-center mr-4"
                  style={{ borderColor: allSelected ? '#D1FF43' : '#6B7280' }}
                >
                  {allSelected && (
                    <View className="w-3 h-3 rounded-full bg-[#D1FF43]" />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="text-white text-lg font-bold">All of the above</Text>
                  <Text className="text-gray-400 text-sm mt-1">
                    Fast from Food, Financial, and Focus areas
                  </Text>
                </View>
              </View>
              <Ionicons name="checkmark-circle" size={28} color={allSelected ? '#D1FF43' : '#6B7280'} />
            </View>
          </Pressable>
        </View>

        {/* Continue Button */}
        <View className="px-6">
          <Pressable
            onPress={handleContinue}
            disabled={selectedAreas.length === 0}
            className="rounded-xl py-4 items-center"
            style={{
              backgroundColor: selectedAreas.length > 0 ? '#D1FF43' : '#374151',
              opacity: selectedAreas.length > 0 ? 1 : 0.5,
            }}
          >
            <Text 
              className="text-lg font-bold"
              style={{ color: selectedAreas.length > 0 ? '#000000' : '#6B7280' }}
            >
              Continue
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
