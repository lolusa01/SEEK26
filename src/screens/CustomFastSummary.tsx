import React from 'react';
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
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day, 0, 0, 0, 0); // Parse in local timezone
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
      if (__DEV__) {
      console.log("=== Begin My Journey clicked (Custom) ===");
      }
      if (__DEV__) {
      console.log("Start date:", startDate);
      }
      if (__DEV__) {
      console.log("From edit:", fromEdit);
      }
      if (__DEV__) {
      console.log("Areas:", areas);
      }
      if (__DEV__) {
      console.log("Food items:", foodItems.length);
      }
      if (__DEV__) {
      console.log("Financial items:", financialItems.length);
      }
      if (__DEV__) {
      console.log("Focus items:", focusItems.length);
      }
      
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
      
      if (__DEV__) {
      console.log("Total custom items:", allCustomItems.length);
      }
      
      // Initialize the fast with custom selections
      if (__DEV__) {
      console.log("Calling initializeFast...");
      }
      await initializeFast(startDate, 30, 'custom', areas, false);
      if (__DEV__) {
      console.log("initializeFast completed");
      }
      
      // Store custom items (including action items with isAction property)
      if (__DEV__) {
      console.log("Setting custom fast items...");
      }
      const { setCustomFastItems } = useAppStore.getState();
      await setCustomFastItems(allCustomItems);
      if (__DEV__) {
      console.log("Custom items set");
      }
      
      // Check if state was updated
      const currentState = useAppStore.getState();
      if (__DEV__) {
      console.log("hasCompletedSetup after init:", currentState.fastConfig.hasCompletedSetup);
      }
      if (__DEV__) {
      console.log("Fasting items count:", currentState.fastingItems.length);
      }
      
      if (fromEdit) {
        // If editing, use reset to navigate back to main app
        if (__DEV__) {
        console.log("✅ Update complete! Navigating back to main app...");
        }
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainTabs' }],
        });
      } else {
        // If initial setup, wait for AppNavigator to switch
        if (__DEV__) {
        console.log("✅ Setup complete! Waiting for app to transition...");
        }
        await new Promise(resolve => setTimeout(resolve, 500));
        if (__DEV__) {
        console.log("🎉 Transition complete!");
        }
      }
      
    } catch (error) {
      if (__DEV__) {
      console.error("Error in handleBeginJourney:", error);
      }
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
