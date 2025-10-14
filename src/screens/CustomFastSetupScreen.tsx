import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore, FastingItem } from '../state/appStore';

interface CustomFastSetupScreenProps {
  navigation: any;
  route?: any;
}

// Available items to choose from in each category
const availableFastingItems = {
  Food: [
    { id: 'f1', name: 'Caffeine', icon: 'cafe-outline' },
    { id: 'f2', name: 'Sugar and Sugar Substitutes', icon: 'ice-cream-outline' },
    { id: 'f3', name: 'Alcohol', icon: 'beer-outline' },
    { id: 'f4', name: 'Dairy', icon: 'water-outline' },
    { id: 'f5', name: 'Red Meat', icon: 'restaurant-outline' },
    { id: 'f6', name: 'Fish', icon: 'fish-outline' },
    { id: 'f7', name: 'Chicken', icon: 'egg-outline' },
    { id: 'f8', name: 'Pork', icon: 'restaurant-outline' },
    { id: 'f9', name: 'All Meat', icon: 'nutrition-outline' },
    { id: 'f10', name: 'Fried Foods', icon: 'fast-food-outline' },
    { id: 'f11', name: 'Heavily Processed Foods', icon: 'pizza-outline' },
    { id: 'f12', name: 'White Bread', icon: 'basket-outline' },
    { id: 'f13', name: 'Potatoes', icon: 'leaf-outline' },
    { id: 'f14', name: 'Pasta', icon: 'restaurant-outline' },
  ],
  Finances: [
    { id: 'fn1', name: 'No Dining Out', icon: 'restaurant-outline' },
    { id: 'fn2', name: 'No Food Deliveries', icon: 'bicycle-outline' },
    { id: 'fn3', name: 'No Credit Card Purchases', icon: 'card-outline' },
    { id: 'fn4', name: 'No Online Shopping', icon: 'cart-outline' },
    { id: 'fn5', name: 'No In-Person Shopping', icon: 'storefront-outline' },
    { id: 'fn6', name: 'Review/Obtain Credit Score and Report', icon: 'document-text-outline' },
    { id: 'fn7', name: 'Create a Budget', icon: 'calculator-outline' },
    { id: 'fn8', name: 'Commit to Tithing', icon: 'heart-outline' },
    { id: 'fn9', name: 'Create a Plan to Eliminate Unnecessary Debt', icon: 'documents-outline' },
  ],
  Focus: [
    { id: 'fc1', name: 'Gaming', icon: 'game-controller-outline' },
    { id: 'fc2', name: 'Social Media', icon: 'logo-instagram' },
    { id: 'fc3', name: 'Digital Entertainment', icon: 'tv-outline' },
    { id: 'fc4', name: 'Technology', icon: 'laptop-outline' },
    { id: 'fc5', name: 'Texting', icon: 'chatbox-ellipses-outline' },
    { id: 'fc6', name: 'Non-Essential Communication', icon: 'chatbubbles-outline' },
  ],
};

export default function CustomFastSetupScreen({ navigation, route }: CustomFastSetupScreenProps) {
  const { initializeFast, setCustomFastItems, fastConfig, fastingItems, fastStartDate } = useAppStore();
  
  // Get route params if coming from setup flow
  const routeParams = route?.params || {};
  const journeyTypeFromRoute = routeParams.journeyType;
  const startDateFromRoute = routeParams.startDate;
  const selectedAreasFromRoute = routeParams.areas || ['food', 'financial', 'focus'];
  
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showErrorModal, setShowErrorModal] = useState(false);
  
  // Check if this is edit mode
  const isEditMode = fastConfig?.hasCompletedSetup && fastConfig?.journeyType === 'custom';
  
  // Determine which categories to show based on selected areas
  const showFood = selectedAreasFromRoute.includes('food');
  const showFinancial = selectedAreasFromRoute.includes('financial');
  const showFocus = selectedAreasFromRoute.includes('focus');
  
  // Pre-select existing items if in edit mode
  useEffect(() => {
    if (isEditMode && fastingItems.length > 0) {
      const existingIds = fastingItems.map(item => item.id);
      setSelectedItems(existingIds);
    }
  }, [isEditMode, fastingItems]);

  const toggleItem = (itemId: string) => {
    if (selectedItems.includes(itemId)) {
      setSelectedItems(selectedItems.filter(id => id !== itemId));
    } else {
      setSelectedItems([...selectedItems, itemId]);
    }
  };

  const handleContinue = () => {
    if (selectedItems.length === 0) {
      setShowErrorModal(true);
      return;
    }

    // Convert selected items to FastingItem format
    const customFastingItems: FastingItem[] = [];
    
    Object.entries(availableFastingItems).forEach(([category, items]) => {
      items.forEach(item => {
        if (selectedItems.includes(item.id)) {
          customFastingItems.push({
            id: item.id,
            name: item.name,
            category: category as "Food" | "Finances" | "Focus",
            week: 1,
            icon: item.icon,
          });
        }
      });
    });

    // Initialize or update fast with custom journey type
    const startDate = startDateFromRoute || (isEditMode ? fastStartDate : new Date().toISOString().split('T')[0]);
    const journeyType = journeyTypeFromRoute || 'custom';
    
    // Save the changes
    initializeFast(startDate, 30, journeyType, selectedAreasFromRoute, false);
    setCustomFastItems(customFastingItems);
    
    // Navigate back appropriately
    if (startDateFromRoute) {
      // Initial setup flow - try to reset to MainTabs using parent navigator
      const parentNav = navigation.getParent();
      if (parentNav) {
        parentNav.reset({
          index: 0,
          routes: [{ name: 'MainTabs' }],
        });
      } else {
        // Fallback: just navigate to MainTabs
        navigation.navigate('MainTabs');
      }
    } else {
      // Edit mode - just go back
      navigation.goBack();
    }
  };

  const getCategoryCount = (category: keyof typeof availableFastingItems) => {
    return availableFastingItems[category].filter(item => 
      selectedItems.includes(item.id)
    ).length;
  };

  const categoryColors = {
    Food: '#3D83A2',
    Finances: '#EDC236',
    Focus: '#E15F24',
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
          <Text className="text-white text-3xl font-bold mb-2">
            {isEditMode ? 'Update Your Custom Fast' : 'Customize Your Fast'}
          </Text>
          <Text className="text-gray-400 text-base leading-6">
            {isEditMode 
              ? 'Adjust the items you want to fast from during your journey'
              : 'Select the items you want to fast from during your journey'
            }
          </Text>
          
          {/* Selection Counter */}
          {selectedItems.length > 0 && (
            <View className="mt-4 bg-gray-900 rounded-xl p-4 border border-gray-700">
              <Text className="text-white font-semibold">
                {selectedItems.length} {selectedItems.length === 1 ? 'item' : 'items'} selected
              </Text>
            </View>
          )}
        </View>

        {/* Food Section */}
        {showFood && (
          <View className="px-6 mb-6">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <View 
                  className="w-10 h-10 rounded-full items-center justify-center mr-3"
                  style={{ backgroundColor: `${categoryColors.Food}30` }}
                >
                  <Ionicons name="nutrition" size={20} color={categoryColors.Food} />
                </View>
                <Text className="text-white text-xl font-bold">Food</Text>
              </View>
              {getCategoryCount('Food') > 0 && (
                <View 
                  className="px-3 py-1 rounded-full"
                  style={{ backgroundColor: `${categoryColors.Food}30` }}
                >
                  <Text className="text-xs font-bold" style={{ color: categoryColors.Food }}>
                    {getCategoryCount('Food')} selected
                  </Text>
                </View>
              )}
            </View>
            
            <View className="space-y-2">
              {availableFastingItems.Food.map(item => (
                <Pressable
                  key={item.id}
                  onPress={() => toggleItem(item.id)}
                  className="flex-row items-center bg-gray-900 rounded-xl p-4 mb-2 border-2"
                  style={{
                    borderColor: selectedItems.includes(item.id) ? categoryColors.Food : '#374151',
                    backgroundColor: selectedItems.includes(item.id) ? `${categoryColors.Food}15` : '#1f2937',
                  }}
                >
                  <View 
                    className="w-10 h-10 rounded-full items-center justify-center mr-3"
                    style={{ backgroundColor: `${categoryColors.Food}20` }}
                  >
                    <Ionicons name={item.icon as any} size={20} color={categoryColors.Food} />
                  </View>
                  <Text className="text-white flex-1 font-medium">{item.name}</Text>
                  <View 
                    className="w-6 h-6 rounded-full border-2 items-center justify-center"
                    style={{ borderColor: selectedItems.includes(item.id) ? categoryColors.Food : '#6B7280' }}
                  >
                    {selectedItems.includes(item.id) && (
                      <View className="w-3 h-3 rounded-full" style={{ backgroundColor: categoryColors.Food }} />
                    )}
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Finances Section */}
        {showFinancial && (
          <View className="px-6 mb-6">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <View 
                  className="w-10 h-10 rounded-full items-center justify-center mr-3"
                  style={{ backgroundColor: `${categoryColors.Finances}30` }}
                >
                  <Ionicons name="cash" size={20} color={categoryColors.Finances} />
                </View>
                <Text className="text-white text-xl font-bold">Finances</Text>
              </View>
              {getCategoryCount('Finances') > 0 && (
                <View 
                  className="px-3 py-1 rounded-full"
                  style={{ backgroundColor: `${categoryColors.Finances}30` }}
                >
                  <Text className="text-xs font-bold" style={{ color: categoryColors.Finances }}>
                    {getCategoryCount('Finances')} selected
                  </Text>
                </View>
              )}
            </View>
            
            <View className="space-y-2">
              {availableFastingItems.Finances.map(item => (
                <Pressable
                  key={item.id}
                  onPress={() => toggleItem(item.id)}
                  className="flex-row items-center bg-gray-900 rounded-xl p-4 mb-2 border-2"
                  style={{
                    borderColor: selectedItems.includes(item.id) ? categoryColors.Finances : '#374151',
                    backgroundColor: selectedItems.includes(item.id) ? `${categoryColors.Finances}15` : '#1f2937',
                  }}
                >
                  <View 
                    className="w-10 h-10 rounded-full items-center justify-center mr-3"
                    style={{ backgroundColor: `${categoryColors.Finances}20` }}
                  >
                    <Ionicons name={item.icon as any} size={20} color={categoryColors.Finances} />
                  </View>
                  <Text className="text-white flex-1 font-medium">{item.name}</Text>
                  <View 
                    className="w-6 h-6 rounded-full border-2 items-center justify-center"
                    style={{ borderColor: selectedItems.includes(item.id) ? categoryColors.Finances : '#6B7280' }}
                  >
                    {selectedItems.includes(item.id) && (
                      <View className="w-3 h-3 rounded-full" style={{ backgroundColor: categoryColors.Finances }} />
                    )}
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Focus Section */}
        {showFocus && (
          <View className="px-6 mb-6">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <View 
                  className="w-10 h-10 rounded-full items-center justify-center mr-3"
                  style={{ backgroundColor: `${categoryColors.Focus}30` }}
                >
                  <Ionicons name="eye" size={20} color={categoryColors.Focus} />
                </View>
                <Text className="text-white text-xl font-bold">Focus</Text>
              </View>
              {getCategoryCount('Focus') > 0 && (
                <View 
                  className="px-3 py-1 rounded-full"
                  style={{ backgroundColor: `${categoryColors.Focus}30` }}
                >
                  <Text className="text-xs font-bold" style={{ color: categoryColors.Focus }}>
                    {getCategoryCount('Focus')} selected
                  </Text>
                </View>
              )}
            </View>
            
            <View className="space-y-2">
              {availableFastingItems.Focus.map(item => (
                <Pressable
                  key={item.id}
                  onPress={() => toggleItem(item.id)}
                  className="flex-row items-center bg-gray-900 rounded-xl p-4 mb-2 border-2"
                  style={{
                    borderColor: selectedItems.includes(item.id) ? categoryColors.Focus : '#374151',
                    backgroundColor: selectedItems.includes(item.id) ? `${categoryColors.Focus}15` : '#1f2937',
                  }}
                >
                  <View 
                    className="w-10 h-10 rounded-full items-center justify-center mr-3"
                    style={{ backgroundColor: `${categoryColors.Focus}20` }}
                  >
                    <Ionicons name={item.icon as any} size={20} color={categoryColors.Focus} />
                  </View>
                  <Text className="text-white flex-1 font-medium">{item.name}</Text>
                  <View 
                    className="w-6 h-6 rounded-full border-2 items-center justify-center"
                    style={{ borderColor: selectedItems.includes(item.id) ? categoryColors.Focus : '#6B7280' }}
                  >
                    {selectedItems.includes(item.id) && (
                      <View className="w-3 h-3 rounded-full" style={{ backgroundColor: categoryColors.Focus }} />
                    )}
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Info Box */}
        <View className="px-6 mb-6">
          <View className="bg-gray-900 rounded-xl p-4 border border-gray-700">
            <View className="flex-row items-start">
              <Ionicons name="information-circle" size={20} color="#D1FF43" />
              <View className="flex-1 ml-3">
                <Text className="text-white text-sm font-semibold mb-1">
                  Your custom journey
                </Text>
                <Text className="text-gray-400 text-xs leading-5">
                  You can adjust your fasting items anytime in Settings. Select what works best for your spiritual growth.
                </Text>
              </View>
            </View>
          </View>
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
              {isEditMode ? 'Save Changes' : 'Begin My Custom Journey'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Error Modal */}
      <Modal
        visible={showErrorModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowErrorModal(false)}
      >
        <Pressable 
          className="flex-1 bg-black/70 justify-center items-center px-6"
          onPress={() => setShowErrorModal(false)}
        >
          <Pressable 
            className="bg-gray-900 rounded-2xl p-6 w-full max-w-sm border border-gray-700"
            onPress={(e) => e.stopPropagation()}
          >
            <View className="items-center mb-4">
              <View className="w-16 h-16 rounded-full bg-red-500/20 items-center justify-center mb-4">
                <Ionicons name="alert-circle" size={32} color="#EF4444" />
              </View>
              <Text className="text-white text-xl font-bold mb-2 text-center">
                Please Select Items
              </Text>
              <Text className="text-gray-400 text-sm text-center leading-6">
                Choose at least one item to fast from during your journey.
              </Text>
            </View>
            
            <Pressable
              onPress={() => setShowErrorModal(false)}
              className="bg-red-500 rounded-xl py-3 items-center"
            >
              <Text className="text-white text-base font-bold">
                Got It
              </Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
