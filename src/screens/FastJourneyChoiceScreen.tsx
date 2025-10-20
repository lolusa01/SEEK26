import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface FastJourneyChoiceScreenProps {
  navigation: any;
  route?: any;
}

export default function FastJourneyChoiceScreen({ navigation, route }: FastJourneyChoiceScreenProps) {
  const fromEdit = route?.params?.fromEdit || false;
  
  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      // If can't go back (editing from main app), navigate to main tabs
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    }
  };
  
  const handleContinue = () => {
    // Navigate directly to protocol choice without requiring selection
    navigation.navigate('FastProtocolChoice', {
      fromEdit: fromEdit,
    });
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
          <Pressable onPress={handleBack} className="mb-4">
            <Ionicons name="arrow-back" size={28} color="#FFFFFF" />
          </Pressable>
          
          <Text className="text-gray-400 text-lg leading-7 mb-8">
            We recognize everyone{"'"}s experience with fasting will differ, but believe as long as your heart is set on feeding your spirit and gaining a closer walk with God, all roads lead to Him! Here is a summary of the different paths available for SEEK26:
          </Text>
        </View>

        {/* Journey Information */}
        {journeyOptions.map((option, index) => (
          <View key={option.id} className="px-6 mb-8">
            <View className="flex-row items-start mb-3">
              <View 
                className="w-12 h-12 rounded-full items-center justify-center mr-4"
                style={{ backgroundColor: `${option.color}20` }}
              >
                <Ionicons name={option.icon} size={24} color={option.color} />
              </View>
              <View className="flex-1">
                <Text className="text-white text-xl font-bold mb-1">{option.title}</Text>
                <Text style={{ color: option.color }} className="text-sm font-semibold mb-2">
                  {option.subtitle}
                </Text>
                <Text className="text-gray-300 text-base leading-6">
                  {option.description}
                </Text>
              </View>
            </View>
            
            {/* Divider (except for last item) */}
            {index < journeyOptions.length - 1 && (
              <View className="mt-4 border-b border-gray-800" />
            )}
          </View>
        ))}

        {/* Info Note */}
        <View className="px-6 mb-6 mt-2">
          <View className="flex-row items-start">
            <Ionicons name="information-circle" size={20} color="#D1FF43" />
            <Text className="text-gray-400 text-sm leading-6 ml-3 flex-1">
              You also have the option to create your own custom journey in the next step.
            </Text>
          </View>
        </View>

        {/* Continue Button */}
        <View className="px-6">
          <Pressable
            onPress={handleContinue}
            className="rounded-xl py-4 items-center"
            style={{ backgroundColor: '#D1FF43' }}
          >
            <Text className="text-lg font-bold text-black">
              Continue
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
