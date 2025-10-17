import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface CustomFinancialSelectionScreenProps {
  navigation: any;
  route: any;
}

interface FinancialItem {
  id: string;
  name: string;
  icon: string;
  isAction?: boolean; // true for action items vs restrictions
}

const financialOptions: FinancialItem[] = [
  { id: 'dining-out', name: 'No Eating Out', icon: 'restaurant-outline' },
  { id: 'food-deliveries', name: 'No Food Deliveries', icon: 'bicycle-outline' },
  { id: 'credit-card', name: 'No Credit Card Purchases', icon: 'card-outline' },
  { id: 'online-shopping', name: 'No Online Shopping', icon: 'cart-outline' },
  { id: 'in-person-shopping', name: 'No In-Person Shopping', icon: 'storefront-outline' },
  { id: 'credit-report', name: 'Review/Obtain Credit Score and Report', icon: 'document-text-outline', isAction: true },
  { id: 'budget', name: 'Create a Budget', icon: 'calculator-outline', isAction: true },
  { id: 'tithing', name: 'Commit to Tithing', icon: 'heart-outline', isAction: true },
  { id: 'debt-plan', name: 'Create a Plan to Eliminate Unnecessary Debt', icon: 'documents-outline', isAction: true },
];

export default function CustomFinancialSelectionScreen({ navigation, route }: CustomFinancialSelectionScreenProps) {
  const { journeyType, startDate, areas, fastType, foodItems, fromEdit } = route.params;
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
      navigation.navigate('CustomFinancialWeekAssignment', {
        journeyType,
        startDate,
        areas,
        fastType,
        foodItems,
        selectedFinancialItems: selectedItems,
        fromEdit,
      });
    } else {
      // Steady fast - assign all to week 1 and move to next area
      const financialItems = selectedItems.map(id => ({
        id,
        week: 1,
        name: financialOptions.find(opt => opt.id === id)?.name || id,
        icon: financialOptions.find(opt => opt.id === id)?.icon || 'wallet-outline',
        isAction: financialOptions.find(opt => opt.id === id)?.isAction || false,
      }));

      // Navigate to focus if selected, otherwise go to prayer/devotional selection
      if (areas.includes('focus')) {
        navigation.navigate('CustomFocusSelection', {
          journeyType,
          startDate,
          areas,
          fastType,
          foodItems,
          financialItems,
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
          financialItems,
          focusItems: [],
          fromEdit,
        });
      }
    }
  };

  const restrictions = financialOptions.filter(item => !item.isAction);
  const actions = financialOptions.filter(item => item.isAction);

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
            Financial Selections
          </Text>
          
          <Text className="text-gray-400 text-base leading-7 mb-2">
            What financial practices would you like to implement during your fast?
          </Text>

          {selectedItems.length > 0 && (
            <View className="mt-4 bg-gray-900 rounded-xl p-4 border border-gray-700">
              <Text className="text-white font-semibold">
                {selectedItems.length} {selectedItems.length === 1 ? 'item' : 'items'} selected
              </Text>
            </View>
          )}
        </View>

        {/* Restrictions Section */}
        <View className="px-6 mb-6">
          <Text className="text-white text-lg font-bold mb-3">Financial Restrictions</Text>
          {restrictions.map((item) => {
            const isSelected = selectedItems.includes(item.id);
            
            return (
              <Pressable
                key={item.id}
                onPress={() => toggleItem(item.id)}
                className="bg-gray-900 rounded-xl p-4 mb-3 border-2 flex-row items-center"
                style={{
                  borderColor: isSelected ? '#EDC236' : '#374151',
                  backgroundColor: isSelected ? '#EDC23615' : '#1f2937',
                }}
              >
                <View 
                  className="w-10 h-10 rounded-full items-center justify-center mr-4"
                  style={{ backgroundColor: '#EDC23630' }}
                >
                  <Ionicons name={item.icon as any} size={20} color="#EDC236" />
                </View>
                
                <Text className="text-white text-base flex-1">{item.name}</Text>
                
                <View 
                  className="w-6 h-6 rounded-full border-2 items-center justify-center"
                  style={{ borderColor: isSelected ? '#EDC236' : '#6B7280' }}
                >
                  {isSelected && (
                    <View className="w-3 h-3 rounded-full" style={{ backgroundColor: '#EDC236' }} />
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Action Items Section */}
        <View className="px-6 mb-6">
          <Text className="text-white text-lg font-bold mb-3">Action Items</Text>
          {actions.map((item) => {
            const isSelected = selectedItems.includes(item.id);
            
            return (
              <Pressable
                key={item.id}
                onPress={() => toggleItem(item.id)}
                className="bg-gray-900 rounded-xl p-4 mb-3 border-2 flex-row items-center"
                style={{
                  borderColor: isSelected ? '#EDC236' : '#374151',
                  backgroundColor: isSelected ? '#EDC23615' : '#1f2937',
                }}
              >
                <View 
                  className="w-10 h-10 rounded-full items-center justify-center mr-4"
                  style={{ backgroundColor: '#EDC23630' }}
                >
                  <Ionicons name={item.icon as any} size={20} color="#EDC236" />
                </View>
                
                <Text className="text-white text-base flex-1">{item.name}</Text>
                
                <View 
                  className="w-6 h-6 rounded-full border-2 items-center justify-center"
                  style={{ borderColor: isSelected ? '#EDC236' : '#6B7280' }}
                >
                  {isSelected && (
                    <View className="w-3 h-3 rounded-full" style={{ backgroundColor: '#EDC236' }} />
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
