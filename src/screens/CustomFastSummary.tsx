import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../state/appStore';

interface CustomFastSummaryScreenProps {
  navigation: any;
  route: any;
}

export default function CustomFastSummaryScreen({ navigation, route }: CustomFastSummaryScreenProps) {
  const { startDate, areas, fastType, foodItems = [], financialItems = [], focusItems = [], prayerPractice, bibleStudy, journaling, fromEdit } = route.params;
  const { initializeFast } = useAppStore();
  const [isLoading, setIsLoading] = React.useState(false);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const handleBeginJourney = async () => {
    if (isLoading) return; // Prevent double-clicks
    
    try {
      setIsLoading(true);
      console.log("=== Begin My Journey clicked (Custom) ===");
      console.log("Start date:", startDate);
      console.log("Areas:", areas);
      console.log("Food items:", foodItems.length);
      console.log("Financial items:", financialItems.length);
      console.log("Focus items:", focusItems.length);
      
      // Combine all custom items into a single array with proper category mapping
      const allCustomItems = [
        ...foodItems.map((item: any) => ({
          ...item,
          category: 'Food' as const,
        })),
        ...financialItems.map((item: any) => ({
          ...item,
          category: 'Finances' as const,
        })),
        ...focusItems.map((item: any) => ({
          ...item,
          category: 'Focus' as const,
        })),
      ];
      
      console.log("Total custom items:", allCustomItems.length);
      
      // Initialize the fast with custom selections
      console.log("Calling initializeFast...");
      await initializeFast(startDate, 30, 'custom', areas, false);
      console.log("initializeFast completed");
      
      // Store custom items (including action items with isAction property)
      console.log("Setting custom fast items...");
      const { setCustomFastItems } = useAppStore.getState();
      await setCustomFastItems(allCustomItems);
      console.log("Custom items set");
      
      // Check if state was updated
      const currentState = useAppStore.getState();
      console.log("hasCompletedSetup after init:", currentState.fastConfig.hasCompletedSetup);
      console.log("Fasting items count:", currentState.fastingItems.length);
      console.log("State update confirmed, waiting 100ms for React to re-render...");
      
      // Small delay to allow React to process state updates
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // ALWAYS navigate after setup completes (don't rely on AppNavigator detection)
      console.log("Navigating to screen...");
      navigation.reset({
        index: 0,
        routes: [
          { 
            name: 'MainTabs',
            state: {
              routes: [
                { name: 'Home' },
                { name: 'Devotional' },
                { name: 'Prayer Call' },
                { name: 'Resources' },
                { name: 'My Journey' },
              ],
              index: fromEdit ? 4 : 0, // My Journey if editing, Home if initial setup
            },
          },
        ],
      });
      console.log("Navigation reset called");
    } catch (error) {
      console.error("Error in handleBeginJourney:", error);
      alert("There was an error completing setup. Please try again.");
    } finally {
      setIsLoading(false);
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
          <View className="flex-row items-center justify-center mb-6">
            <View className="w-16 h-16 rounded-full bg-[#D1FF43]/20 items-center justify-center">
              <Ionicons name="checkmark-circle" size={40} color="#D1FF43" />
            </View>
          </View>
          
          <Text className="text-white text-3xl font-bold mb-2 text-center">
            Your Custom SEEK Journey
          </Text>
          
          <Text className="text-gray-400 text-base text-center">
            Review your customized program
          </Text>
        </View>

        {/* Summary Card */}
        <View className="px-6 mb-6">
          <View className="bg-gray-900 rounded-2xl p-6 border border-gray-700">
            {/* Fast Type */}
            <View className="mb-6 pb-6 border-b border-gray-700">
              <Text className="text-gray-500 text-xs uppercase tracking-wide mb-2">
                Fast Type
              </Text>
              <Text className="text-white text-xl font-bold">
                {fastType === 'steady' ? 'Steady Fast' : 'Progressive Fast'}
              </Text>
              <Text className="text-gray-400 text-sm mt-1">
                {fastType === 'steady' 
                  ? 'All items for entire duration' 
                  : 'Adding items each week'
                }
              </Text>
            </View>

            {/* Start Date */}
            <View className="mb-6 pb-6 border-b border-gray-700">
              <Text className="text-gray-500 text-xs uppercase tracking-wide mb-2">
                Start Date
              </Text>
              <View className="flex-row items-center">
                <Ionicons name="calendar" size={20} color="#D1FF43" />
                <Text className="text-white text-base ml-3">
                  {formatDate(startDate)}
                </Text>
              </View>
            </View>

            {/* Food Items */}
            {foodItems.length > 0 && (
              <View className="mb-6 pb-6 border-b border-gray-700">
                <Text className="text-gray-500 text-xs uppercase tracking-wide mb-3">
                  Food Restrictions ({foodItems.length} items)
                </Text>
                <View className="flex-row flex-wrap">
                  {foodItems.map((item: any, index: number) => (
                    <View key={`${item.id}-${item.week}-${index}`} className="bg-[#3D83A2]/20 rounded-full px-3 py-2 mr-2 mb-2 flex-row items-center">
                      <Ionicons name={item.icon} size={14} color="#3D83A2" />
                      <Text className="text-[#3D83A2] text-sm ml-1 font-medium">{item.name}</Text>
                      {fastType === 'progressive' && (
                        <Text className="text-[#3D83A2] text-xs ml-1"> • W{item.week}</Text>
                      )}
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Financial Items */}
            {financialItems.length > 0 && (
              <View className="mb-6 pb-6 border-b border-gray-700">
                <Text className="text-gray-500 text-xs uppercase tracking-wide mb-3">
                  Financial Practices ({financialItems.length} items)
                </Text>
                <View className="flex-row flex-wrap">
                  {financialItems.map((item: any, index: number) => (
                    <View key={`${item.id}-${item.week}-${index}`} className="bg-[#EDC236]/20 rounded-full px-3 py-2 mr-2 mb-2 flex-row items-center">
                      <Ionicons name={item.icon} size={14} color="#EDC236" />
                      <Text className="text-[#EDC236] text-sm ml-1 font-medium">{item.name}</Text>
                      {fastType === 'progressive' && (
                        <Text className="text-[#EDC236] text-xs ml-1"> • W{item.week}</Text>
                      )}
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Focus Items */}
            {focusItems.length > 0 && (
              <View className="mb-6 pb-6 border-b border-gray-700">
                <Text className="text-gray-500 text-xs uppercase tracking-wide mb-3">
                  Focus Areas ({focusItems.length} items)
                </Text>
                <View className="flex-row flex-wrap">
                  {focusItems.map((item: any, index: number) => (
                    <View key={`${item.id}-${item.week}-${index}`} className="bg-[#E15F24]/20 rounded-full px-3 py-2 mr-2 mb-2 flex-row items-center">
                      <Ionicons name={item.icon} size={14} color="#E15F24" />
                      <Text className="text-[#E15F24] text-sm ml-1 font-medium">{item.name}</Text>
                      {fastType === 'progressive' && (
                        <Text className="text-[#E15F24] text-xs ml-1"> • W{item.week}</Text>
                      )}
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Devotional Practices */}
            <View>
              <Text className="text-gray-500 text-xs uppercase tracking-wide mb-3">
                Daily Devotional Practices
              </Text>
              
              {/* Prayer */}
              <View className="flex-row items-center mb-2">
                <Ionicons name="heart" size={16} color="#D1FF43" />
                <Text className="text-white text-sm ml-2">
                  Prayer: {prayerPractice.minutes} mins daily
                </Text>
              </View>

              {/* Bible Study */}
              <View className="flex-row items-center mb-2">
                <Ionicons name="book" size={16} color="#D1FF43" />
                <Text className="text-white text-sm ml-2">
                  Bible Study: {bibleStudy.minutes} mins daily
                </Text>
              </View>

              {/* Journaling */}
              <View className="flex-row items-center">
                <Ionicons name="create" size={16} color="#D1FF43" />
                <Text className="text-white text-sm ml-2">
                  Journaling: {journaling.minutes} mins daily
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Begin Journey Button */}
        <View className="px-6">
          <Pressable
            onPress={handleBeginJourney}
            disabled={isLoading}
            className="bg-[#D1FF43] rounded-xl py-4 items-center mb-3"
            style={{ opacity: isLoading ? 0.5 : 1 }}
          >
            <Text className="text-black text-lg font-bold">
              {isLoading ? 'Setting up...' : 'Begin My Journey'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.goBack()}
            disabled={isLoading}
            className="bg-gray-800 border border-gray-700 rounded-xl py-4 items-center"
          >
            <Text className="text-white text-base font-semibold">
              Go Back
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
