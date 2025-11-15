import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../state/appStore';

interface FastSummaryScreenProps {
  navigation: any;
  route: any;
}

export default function FastSummaryScreen({ navigation, route }: FastSummaryScreenProps) {
  const { journeyType, startDate, areas, isPreset, fromEdit } = route.params;
  const { initializeFast } = useAppStore();
  const [isLoading, setIsLoading] = React.useState(false);

  const journeyTitles: { [key: string]: string } = {
    walker: 'The Walker',
    trekker: 'The Trekker',
    hiker: 'The Hiker/Journeyman',
  };

  const journeyFrequency: { [key: string]: string } = {
    walker: '3 days/week',
    trekker: '5 days/week',
    hiker: 'Daily',
  };

  const formatDate = (dateString: string) => {
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day, 0, 0, 0, 0); // Parse in local timezone
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getAreaIcon = (area: string) => {
    switch (area) {
      case 'food': return 'nutrition';
      case 'financial': return 'cash';
      case 'focus': return 'eye';
      default: return 'checkmark';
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

  const getAreaTitle = (area: string) => {
    switch (area) {
      case 'food': return 'Food';
      case 'financial': return 'Financial';
      case 'focus': return 'Focus';
      default: return area;
    }
  };

  const handleBeginJourney = async () => {
    if (isLoading) return; // Prevent double-clicks
    
    try {
      setIsLoading(true);
      if (__DEV__) {
      console.log("=== Begin My Journey clicked ===");
      }
      if (__DEV__) {
      console.log("Journey type:", journeyType);
      }
      if (__DEV__) {
      console.log("From edit:", fromEdit);
      }
      
      // Initialize the fast with all selections
      if (__DEV__) {
      console.log("Calling initializeFast...");
      }
      await initializeFast(startDate, 30, journeyType, areas, isPreset);
      if (__DEV__) {
      console.log("initializeFast completed");
      }
      
      // Check if state was updated
      const currentState = useAppStore.getState();
      if (__DEV__) {
      console.log("hasCompletedSetup after init:", currentState.fastConfig.hasCompletedSetup);
      }
      
      if (fromEdit) {
        // If editing, navigate to My Journey screen to see the updated fast
        if (__DEV__) {
        console.log("✅ Update complete! Navigating to My Journey...");
        }
        navigation.reset({
          index: 0,
          routes: [
            {
              name: 'MainTabs',
              state: {
                routes: [
                  { name: 'Home' },
                  { name: 'Devotional' },
                  { name: 'Prayer' },
                  { name: 'Resources' },
                  { name: 'My Journey' }
                ],
                index: 4, // Index of "My Journey" tab
              }
            }
          ],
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
            Your SEEK Journey
          </Text>
          
          <Text className="text-gray-400 text-base text-center">
            Review your fast configuration
          </Text>
        </View>

        {/* Summary Card */}
        <View className="px-6 mb-6">
          <View className="bg-gray-900 rounded-2xl p-6 border border-gray-700">
            {/* Journey Type */}
            <View className="mb-6">
              <Text className="text-gray-500 text-xs uppercase tracking-wide mb-2">
                Commitment Level
              </Text>
              <View className="flex-row items-center justify-between">
                <Text className="text-white text-xl font-bold">
                  {journeyTitles[journeyType]}
                </Text>
                <View className="bg-[#D1FF43]/20 px-3 py-1 rounded-full">
                  <Text className="text-[#D1FF43] text-sm font-semibold">
                    {journeyFrequency[journeyType]}
                  </Text>
                </View>
              </View>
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

            {/* Protocol Type */}
            <View className="mb-6 pb-6 border-b border-gray-700">
              <Text className="text-gray-500 text-xs uppercase tracking-wide mb-2">
                Protocol Type
              </Text>
              <View className="flex-row items-center">
                <Ionicons 
                  name={isPreset ? 'list' : 'create'} 
                  size={20} 
                  color="#D1FF43" 
                />
                <Text className="text-white text-base ml-3">
                  {isPreset ? 'Preset Progressive Protocol' : 'Custom Protocol'}
                </Text>
              </View>
            </View>

            {/* Fasting Areas */}
            <View>
              <Text className="text-gray-500 text-xs uppercase tracking-wide mb-3">
                Fasting Areas
              </Text>
              {areas.map((area: string) => {
                const color = getAreaColor(area);
                return (
                  <View 
                    key={area} 
                    className="flex-row items-center mb-3 bg-black/30 rounded-xl p-3"
                  >
                    <View 
                      className="w-10 h-10 rounded-full items-center justify-center mr-3"
                      style={{ backgroundColor: `${color}20` }}
                    >
                      <Ionicons name={getAreaIcon(area) as any} size={20} color={color} />
                    </View>
                    <Text className="text-white text-base font-medium">
                      {getAreaTitle(area)}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        {/* Info Box */}
        <View className="px-6 mb-6">
          <View className="bg-gradient-to-br from-[#871A5B]/20 to-[#E15F24]/20 rounded-2xl p-5 border border-[#871A5B]/30">
            <View className="flex-row items-start">
              <Ionicons name="information-circle" size={20} color="#D1FF43" />
              <View className="flex-1 ml-3">
                <Text className="text-white text-sm font-semibold mb-2">
                  Ready to begin?
                </Text>
                <Text className="text-gray-400 text-sm leading-6">
                  You can modify your fast configuration anytime from your profile settings.
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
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
            className="bg-gray-800 rounded-xl py-4 items-center border border-gray-700"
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
