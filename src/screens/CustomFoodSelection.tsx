import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface CustomFoodSelectionScreenProps {
  navigation: any;
  route: any;
}

interface FoodItem {
  id: string;
  name: string;
  icon: string;
}

const foodOptions: FoodItem[] = [
  { id: 'caffeine', name: 'Caffeine', icon: 'cafe-outline' },
  { id: 'sugar', name: 'Sugar and Sugar Substitutes', icon: 'nutrition-outline' },
  { id: 'alcohol', name: 'Alcohol', icon: 'beer-outline' },
  { id: 'dairy', name: 'Dairy', icon: 'water-outline' },
  { id: 'red-meat', name: 'Red Meat', icon: 'restaurant-outline' },
  { id: 'fish', name: 'Fish', icon: 'fish-outline' },
  { id: 'chicken', name: 'Chicken', icon: 'nutrition-outline' },
  { id: 'pork', name: 'Pork', icon: 'restaurant-outline' },
  { id: 'all-meat', name: 'All Meat', icon: 'restaurant-outline' },
  { id: 'fried-foods', name: 'Fried Foods', icon: 'fast-food-outline' },
  { id: 'processed-foods', name: 'Heavily Processed Foods', icon: 'pizza-outline' },
  { id: 'white-bread', name: 'White Bread', icon: 'nutrition-outline' },
  { id: 'potatoes', name: 'Potatoes', icon: 'nutrition-outline' },
  { id: 'pasta', name: 'Pasta', icon: 'nutrition-outline' },
];

export default function CustomFoodSelectionScreen({ navigation, route }: CustomFoodSelectionScreenProps) {
  const { journeyType, startDate, areas, fastType, fromEdit } = route.params;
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
      navigation.navigate('CustomFoodWeekAssignment', {
        journeyType,
        startDate,
        areas,
        fastType,
        selectedFoodItems: selectedItems,
        fromEdit,
      });
    } else {
      // Steady fast - assign all to week 1 and move to next area
      const foodItems = selectedItems.map(id => ({
        id,
        week: 1,
        name: foodOptions.find(opt => opt.id === id)?.name || id,
        icon: foodOptions.find(opt => opt.id === id)?.icon || 'nutrition-outline',
      }));

      // Navigate to next selected area, or to prayer selection if no more areas
      if (areas.includes('financial')) {
        navigation.navigate('CustomFinancialSelection', {
          journeyType,
          startDate,
          areas,
          fastType,
          foodItems,
          fromEdit,
        });
      } else if (areas.includes('focus')) {
        navigation.navigate('CustomFocusSelection', {
          journeyType,
          startDate,
          areas,
          fastType,
          foodItems,
          financialItems: [],
          fromEdit,
        });
      } else {
        // No more areas, go to prayer/devotional selection
        navigation.navigate('CustomPrayerSelection', {
          journeyType,
          startDate,
          areas,
          fastType,
          foodItems,
          financialItems: [],
          focusItems: [],
          fromEdit,
        });
      }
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
            Food Selections
          </Text>
          
          <Text className="text-gray-400 text-base leading-7 mb-2">
            What food items would you like to abstain from over the course of your fast?
          </Text>

          {selectedItems.length > 0 && (
            <View className="mt-4 bg-gray-900 rounded-xl p-4 border border-gray-700">
              <Text className="text-white font-semibold">
                {selectedItems.length} {selectedItems.length === 1 ? 'item' : 'items'} selected
              </Text>
            </View>
          )}
        </View>

        {/* Food Items Grid */}
        <View className="px-6 mb-6">
          {foodOptions.map((item) => {
            const isSelected = selectedItems.includes(item.id);
            
            return (
              <Pressable
                key={item.id}
                onPress={() => toggleItem(item.id)}
                className="bg-gray-900 rounded-xl p-4 mb-3 border-2 flex-row items-center"
                style={{
                  borderColor: isSelected ? '#3D83A2' : '#374151',
                  backgroundColor: isSelected ? '#3D83A215' : '#1f2937',
                }}
              >
                <View 
                  className="w-10 h-10 rounded-full items-center justify-center mr-4"
                  style={{ backgroundColor: '#3D83A230' }}
                >
                  <Ionicons name={item.icon as any} size={20} color="#3D83A2" />
                </View>
                
                <Text className="text-white text-base flex-1">{item.name}</Text>
                
                <View 
                  className="w-6 h-6 rounded-full border-2 items-center justify-center"
                  style={{ borderColor: isSelected ? '#3D83A2' : '#6B7280' }}
                >
                  {isSelected && (
                    <View className="w-3 h-3 rounded-full" style={{ backgroundColor: '#3D83A2' }} />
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
