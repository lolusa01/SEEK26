import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface CustomFocusSelectionScreenProps {
  navigation: any;
  route: any;
}

interface FocusItem {
  id: string;
  name: string;
  icon: string;
}

const focusOptions: FocusItem[] = [
  { id: 'gaming', name: 'Gaming', icon: 'game-controller-outline' },
  { id: 'social-media', name: 'Social Media', icon: 'logo-instagram' },
  { id: 'digital-entertainment', name: 'Digital Entertainment', icon: 'tv-outline' },
  { id: 'technology', name: 'Technology', icon: 'laptop-outline' },
  { id: 'texting', name: 'Texting', icon: 'chatbox-ellipses-outline' },
  { id: 'non-essential-communication', name: 'Non-Essential Communication', icon: 'chatbubbles-outline' },
];

export default function CustomFocusSelectionScreen({ navigation, route }: CustomFocusSelectionScreenProps) {
  const { journeyType, startDate, areas, fastType, foodItems, financialItems, fromEdit } = route.params;
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const toggleItem = (itemId: string) => {
    if (selectedItems.includes(itemId)) {
      setSelectedItems(selectedItems.filter(id => id !== itemId));
    } else {
      setSelectedItems([...selectedItems, itemId]);
    }
  };

  const handleContinue = () => {
    if (selectedItems.length === 0) return;

    if (fastType === 'progressive') {
      // Navigate to week assignment screen
      navigation.navigate('CustomFocusWeekAssignment', {
        journeyType,
        startDate,
        areas,
        fastType,
        foodItems,
        financialItems,
        selectedFocusItems: selectedItems,
        fromEdit,
      });
    } else {
      // Steady fast - assign all to week 1 and move to devotional practices
      const focusItems = selectedItems.map(id => ({
        id,
        week: 1,
        name: focusOptions.find(opt => opt.id === id)?.name || id,
        icon: focusOptions.find(opt => opt.id === id)?.icon || 'phone-portrait-outline',
      }));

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
            Focus Selections
          </Text>
          
          <Text className="text-gray-400 text-base leading-7 mb-2">
            In what areas would you like to shift your focus?
          </Text>

          {selectedItems.length > 0 && (
            <View className="mt-4 bg-gray-900 rounded-xl p-4 border border-gray-700">
              <Text className="text-white font-semibold">
                {selectedItems.length} {selectedItems.length === 1 ? 'item' : 'items'} selected
              </Text>
            </View>
          )}
        </View>

        {/* Focus Items Grid */}
        <View className="px-6 mb-6">
          {focusOptions.map((item) => {
            const isSelected = selectedItems.includes(item.id);
            
            return (
              <Pressable
                key={item.id}
                onPress={() => toggleItem(item.id)}
                className="bg-gray-900 rounded-xl p-4 mb-3 border-2 flex-row items-center"
                style={{
                  borderColor: isSelected ? '#E15F24' : '#374151',
                  backgroundColor: isSelected ? '#E15F2415' : '#1f2937',
                }}
              >
                <View 
                  className="w-10 h-10 rounded-full items-center justify-center mr-4"
                  style={{ backgroundColor: '#E15F2430' }}
                >
                  <Ionicons name={item.icon as any} size={20} color="#E15F24" />
                </View>
                
                <Text className="text-white text-base flex-1">{item.name}</Text>
                
                <View 
                  className="w-6 h-6 rounded-full border-2 items-center justify-center"
                  style={{ borderColor: isSelected ? '#E15F24' : '#6B7280' }}
                >
                  {isSelected && (
                    <View className="w-3 h-3 rounded-full" style={{ backgroundColor: '#E15F24' }} />
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Continue Button */}
        <View className="px-6">
          <Pressable
            onPress={handleContinue}
            disabled={selectedItems.length === 0}
            className="rounded-xl py-4 items-center"
            style={{
              backgroundColor: selectedItems.length > 0 ? '#D1FF43' : '#374151',
              opacity: selectedItems.length > 0 ? 1 : 0.5,
            }}
          >
            <Text 
              className="text-lg font-bold"
              style={{ color: selectedItems.length > 0 ? '#000000' : '#6B7280' }}
            >
              {fastType === 'progressive' ? 'Assign to Weeks' : 'Continue'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
