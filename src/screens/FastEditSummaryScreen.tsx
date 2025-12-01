import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../state/appStore';

interface FastEditSummaryScreenProps {
  navigation: any;
}

/**
 * Parse date string in local timezone (prevents UTC offset issues)
 */
const parseLocalDate = (dateString: string): Date => {
  // Split the date string (format: YYYY-MM-DD)
  const [year, month, day] = dateString.split('-').map(Number);
  // Create date in local timezone at midnight (month is 0-indexed)
  return new Date(year, month - 1, day, 0, 0, 0, 0);
};

export default function FastEditSummaryScreen({ navigation }: FastEditSummaryScreenProps) {
  const {
    fastStartDate,
    fastConfig,
    fastingItems,
    fastDuration,
  } = useAppStore();

  const formatDate = (dateString: string) => {
    const date = parseLocalDate(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const journeyTitles: { [key: string]: string } = {
    walker: 'The Walker',
    trekker: 'The Trekker',
    hiker: 'The Hiker/Journeyman',
    custom: 'Custom Journey',
  };

  const journeyFrequency: { [key: string]: string } = {
    walker: '3 days/week',
    trekker: '5 days/week',
    hiker: 'Daily',
    custom: 'Custom',
  };

  const getAreaTitle = (area: string) => {
    switch (area) {
      case 'food': return 'Food';
      case 'financial': return 'Financial';
      case 'focus': return 'Focus';
      default: return area;
    }
  };

  const getAreaColor = (area: string) => {
    switch (area) {
      case 'food': return '#3D83A2';
      case 'financial': return '#EDC236';
      case 'focus': return '#E15F24';
      default: return '#D1FF43';
    }
  };

  // Group items by category and week
  const groupedItems: { [category: string]: { [week: number]: any[] } } = {};
  fastingItems.forEach(item => {
    if (!groupedItems[item.category]) {
      groupedItems[item.category] = {};
    }
    if (!groupedItems[item.category][item.week]) {
      groupedItems[item.category][item.week] = [];
    }
    groupedItems[item.category][item.week].push(item);
  });

  const handleUpdateJourney = () => {
    navigation.navigate('FastProtocolChoice', {
      fromEdit: true,
      startDate: fastStartDate,
    });
  };

  const handleClose = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header with Close Button */}
        <View className="px-6 pt-8 pb-6 flex-row items-center justify-between">
          <Text className="text-white text-3xl font-bold">
            Your Current Fast
          </Text>
          <Pressable onPress={handleClose} className="p-2">
            <Ionicons name="close" size={28} color="#FFFFFF" />
          </Pressable>
        </View>

        {/* Fast Summary Card */}
        <View className="px-6 mb-6">
          <View className="bg-gray-900 rounded-2xl p-6 border border-gray-700">
            {/* Journey Type */}
            <View className="mb-6">
              <Text className="text-gray-400 text-sm mb-2 uppercase tracking-wide">
                Commitment Level
              </Text>
              <Text className="text-white text-xl font-bold">
                {fastConfig?.journeyType ? journeyTitles[fastConfig.journeyType] : 'Not Set'}
              </Text>
              <Text className="text-gray-400 text-sm mt-1">
                {fastConfig?.journeyType ? journeyFrequency[fastConfig.journeyType] : ''}
              </Text>
            </View>

            {/* Start Date */}
            <View className="mb-6 pb-6 border-b border-gray-700">
              <Text className="text-gray-400 text-sm mb-2 uppercase tracking-wide">
                Start Date
              </Text>
              <Text className="text-white text-base">
                {formatDate(fastStartDate)}
              </Text>
            </View>

            {/* Duration */}
            <View className="mb-6 pb-6 border-b border-gray-700">
              <Text className="text-gray-400 text-sm mb-2 uppercase tracking-wide">
                Duration
              </Text>
              <Text className="text-white text-base">
                {fastDuration} days
              </Text>
            </View>

            {/* Fast Type */}
            <View className="mb-6 pb-6 border-b border-gray-700">
              <Text className="text-gray-400 text-sm mb-2 uppercase tracking-wide">
                Fast Type
              </Text>
              <Text className="text-white text-base">
                {fastConfig?.isPreset ? 'Preset Protocol' : 'Custom Protocol'}
              </Text>
            </View>

            {/* Areas */}
            {fastConfig?.areas && fastConfig.areas.length > 0 && (
              <View className="mb-6 pb-6 border-b border-gray-700">
                <Text className="text-gray-400 text-sm mb-3 uppercase tracking-wide">
                  Fasting Areas
                </Text>
                <View className="flex-row flex-wrap">
                  {fastConfig.areas.map((area, index) => (
                    <View
                      key={index}
                      className="rounded-full px-4 py-2 mr-2 mb-2"
                      style={{ backgroundColor: `${getAreaColor(area)}20`, borderColor: getAreaColor(area), borderWidth: 1 }}
                    >
                      <Text className="text-sm font-semibold" style={{ color: getAreaColor(area) }}>
                        {getAreaTitle(area)}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Fasting Items by Category */}
            {fastingItems.length > 0 && (
              <View>
                <Text className="text-gray-400 text-sm mb-4 uppercase tracking-wide">
                  Fasting Items
                </Text>

                {Object.keys(groupedItems).map((category) => (
                  <View key={category} className="mb-4">
                    <Text className="text-white text-base font-bold mb-3" style={{ color: getAreaColor(category.toLowerCase()) }}>
                      {category}
                    </Text>

                    {/* Show all items for this category without week grouping */}
                    <View className="flex-row flex-wrap">
                      {Object.keys(groupedItems[category])
                        .sort((a, b) => Number(a) - Number(b))
                        .flatMap((week) => groupedItems[category][Number(week)])
                        .map((item, index) => (
                          <View
                            key={`${item.id}-${index}`}
                            className="bg-gray-800 rounded-lg px-3 py-2 mr-2 mb-2 flex-row items-center"
                          >
                            <Ionicons name={item.icon as any} size={14} color="#D1FF43" />
                            <Text className="text-white text-xs ml-2">{item.name}</Text>
                          </View>
                        ))}
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Update Journey Button */}
        <View className="px-6">
          <Pressable
            onPress={handleUpdateJourney}
            className="bg-[#D1FF43] rounded-xl py-4 items-center"
          >
            <Text className="text-black text-lg font-bold">
              Update Your Journey
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
