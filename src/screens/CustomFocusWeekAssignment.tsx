import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface CustomFocusWeekAssignmentScreenProps {
  navigation: any;
  route: any;
}

const focusOptions = [
  { id: 'gaming', name: 'Gaming', icon: 'game-controller-outline' },
  { id: 'social-media', name: 'Social Media', icon: 'logo-instagram' },
  { id: 'digital-entertainment', name: 'Digital Entertainment', icon: 'tv-outline' },
  { id: 'technology', name: 'Technology', icon: 'laptop-outline' },
  { id: 'texting', name: 'Texting', icon: 'chatbox-ellipses-outline' },
  { id: 'non-essential-communication', name: 'Non-Essential Communication', icon: 'chatbubbles-outline' },
];

export default function CustomFocusWeekAssignmentScreen({ navigation, route }: CustomFocusWeekAssignmentScreenProps) {
  const { journeyType, startDate, areas, fastType, foodItems, financialItems, selectedFocusItems, fromEdit } = route.params;
  
  // Initialize all items to week 1 (now supports multiple weeks per item)
  const [itemWeeks, setItemWeeks] = useState<{ [key: string]: number[] }>(
    selectedFocusItems.reduce((acc: any, id: string) => ({ ...acc, [id]: [1] }), {})
  );

  const toggleWeek = (itemId: string, week: number) => {
    setItemWeeks(prev => {
      const currentWeeks = prev[itemId] || [];
      const isSelected = currentWeeks.includes(week);
      
      if (isSelected) {
        // Remove week (but keep at least one week selected)
        const newWeeks = currentWeeks.filter(w => w !== week);
        return { ...prev, [itemId]: newWeeks.length > 0 ? newWeeks : [week] };
      } else {
        // Add week
        return { ...prev, [itemId]: [...currentWeeks, week].sort() };
      }
    });
  };

  const getItemsByWeek = (week: number) => {
    return selectedFocusItems.filter((id: string) => itemWeeks[id]?.includes(week));
  };

  const handleContinue = () => {
    // Create one entry per item per week
    const focusItems = selectedFocusItems.flatMap((id: string) => 
      itemWeeks[id].map(week => ({
        id,
        week,
        name: focusOptions.find(opt => opt.id === id)?.name || id,
        icon: focusOptions.find(opt => opt.id === id)?.icon || 'phone-portrait-outline',
      }))
    );

    navigation.navigate('CustomPrayerSelection', {
      journeyType,
      startDate,
      areas,
      fastType,
      foodItems,
      financialItems,
      focusItems,
      fromEdit,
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
            Assign to Weeks
          </Text>
          
          <Text className="text-gray-400 text-base leading-7">
            Select which week(s) you want to start each item. You can assign items to multiple weeks by tapping the week numbers.
          </Text>
        </View>

        {/* Week by Week Display */}
        {[1, 2, 3, 4].map(week => {
          const weekItems = getItemsByWeek(week);
          
          return (
            <View key={week} className="px-6 mb-6">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-[#D1FF43] text-lg font-bold">Week {week}</Text>
                <Text className="text-gray-500 text-sm">
                  {weekItems.length} {weekItems.length === 1 ? 'item' : 'items'}
                </Text>
              </View>

              {weekItems.length === 0 ? (
                <View className="bg-gray-900/50 rounded-xl p-4 border border-dashed border-gray-700">
                  <Text className="text-gray-600 text-center text-sm">
                    No items assigned to this week
                  </Text>
                </View>
              ) : (
                weekItems.map((id: string) => {
                  const item = focusOptions.find(opt => opt.id === id);
                  if (!item) return null;

                  return (
                    <View key={id} className="bg-gray-900 rounded-xl p-4 mb-2 border border-gray-700">
                      <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center flex-1">
                          <View 
                            className="w-10 h-10 rounded-full items-center justify-center mr-3"
                            style={{ backgroundColor: '#E15F2430' }}
                          >
                            <Ionicons name={item.icon as any} size={20} color="#E15F24" />
                          </View>
                          <Text className="text-white text-base flex-1">{item.name}</Text>
                        </View>

                        {/* Week Selector Buttons */}
                        <View className="flex-row space-x-1">
                          {[1, 2, 3, 4].map(w => {
                            const isSelected = itemWeeks[id]?.includes(w);
                            return (
                              <Pressable
                                key={w}
                                onPress={() => toggleWeek(id, w)}
                                className="w-8 h-8 rounded-lg items-center justify-center border-2"
                                style={{
                                  backgroundColor: isSelected ? '#D1FF43' : 'transparent',
                                  borderColor: isSelected ? '#D1FF43' : '#374151',
                                }}
                              >
                                <Text 
                                  className="text-xs font-bold"
                                  style={{ color: isSelected ? '#000000' : '#9CA3AF' }}
                                >
                                  {w}
                                </Text>
                              </Pressable>
                            );
                          })}
                        </View>
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          );
        })}

        {/* Continue Button */}
        <View className="px-6">
          <Pressable
            onPress={handleContinue}
            className="bg-[#D1FF43] rounded-xl py-4 items-center"
          >
            <Text className="text-black text-lg font-bold">
              Continue
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
