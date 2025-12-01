import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface FastPresetProtocolScreenProps {
  navigation: any;
  route: any;
}

export default function FastPresetProtocolScreen({ navigation, route }: FastPresetProtocolScreenProps) {
  const { journeyType, startDate, areas, fromEdit } = route.params;

  const hasFood = areas.includes('food');
  const hasFinancial = areas.includes('financial');
  const hasFocus = areas.includes('focus');

  const handleContinue = () => {
    navigation.navigate('FastIntensitySelection', {
      journeyType,
      startDate,
      areas,
      isPreset: true,
      fromEdit: fromEdit,
    });
  };

  const foodProtocol = [
    {
      week: 1,
      items: ['No coffee/caffeine', 'No sugar/sugar substitutes', 'No alcohol'],
    },
    {
      week: 2,
      items: ['No dairy', 'No red meat', 'No fried foods'],
    },
    {
      week: 3,
      items: ['Daniel Fast (Whole Grains, Fruit, Nuts, Beans and Legumes, Vegetables, Fruit Juice and Water)'],
    },
    {
      week: 4,
      items: ['7am-7pm Liquid fast', 'Daniel Fast in the evenings'],
    },
  ];

  const financialProtocol = [
    {
      week: 1,
      items: ['No food deliveries', 'Review/obtain your credit score and credit report (Credit Karma, annualcreditreport.com)'],
    },
    {
      week: 2,
      items: ['No eating out', 'No credit card purchases', 'Create a budget'],
    },
    {
      week: 3,
      items: ['No shopping, online or in person', 'Only purchases of necessity i.e. groceries, medication, household items'],
    },
    {
      week: 4,
      items: ['Commit to Tithing', 'Create a plan to eliminate unnecessary debt'],
    },
  ];

  const focusProtocol = [
    {
      week: 1,
      items: ['Limit Gaming and Social Media to 2 hours a day total'],
    },
    {
      week: 2,
      items: ['No Gaming or Social Media'],
    },
    {
      week: 3,
      items: ['No Digital Entertainment', 'Limit non-essential communication to 2 hours a day'],
    },
    {
      week: 4,
      items: ['No distractions – An entire week of silence', 'No Non-Essential Texting or Phone calls outside of business', 'This week is purely devoted to hearing the voice of God speak in the silence'],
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
          <Pressable onPress={() => navigation.goBack()} className="mb-4">
            <Ionicons name="arrow-back" size={28} color="#FFFFFF" />
          </Pressable>
          
          <Text className="text-white text-3xl font-bold mb-4">
            Your Progressive SEEK Plan
          </Text>
          
          <Text className="text-gray-400 text-base leading-7 mb-2">
            Each week you will add additional restrictions/take additional actions:
          </Text>
        </View>

        {/* Food Protocol */}
        {hasFood && (
          <View className="px-6 mb-8">
            <View className="flex-row items-center mb-4">
              <View className="w-10 h-10 rounded-full bg-[#3D83A2]/20 items-center justify-center mr-3">
                <Ionicons name="nutrition" size={20} color="#3D83A2" />
              </View>
              <Text className="text-white text-2xl font-bold">Food</Text>
            </View>

            {foodProtocol.map((week) => (
              <View key={`food-${week.week}`} className="bg-gray-900 rounded-2xl p-5 mb-3 border border-gray-700">
                <Text className="text-[#D1FF43] text-sm font-bold mb-3 uppercase tracking-wide">
                  Week {week.week}
                </Text>
                {week.items.map((item, index) => (
                  <View key={index} className="flex-row items-start mb-2">
                    <View className="w-1.5 h-1.5 rounded-full bg-[#3D83A2] mt-2 mr-3" />
                    <Text className="text-gray-300 text-sm leading-6 flex-1">{item}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {/* Financial Protocol */}
        {hasFinancial && (
          <View className="px-6 mb-8">
            <View className="flex-row items-center mb-4">
              <View className="w-10 h-10 rounded-full bg-[#EDC236]/20 items-center justify-center mr-3">
                <Ionicons name="cash" size={20} color="#EDC236" />
              </View>
              <Text className="text-white text-2xl font-bold">Financial</Text>
            </View>

            {financialProtocol.map((week) => (
              <View key={`financial-${week.week}`} className="bg-gray-900 rounded-2xl p-5 mb-3 border border-gray-700">
                <Text className="text-[#D1FF43] text-sm font-bold mb-3 uppercase tracking-wide">
                  Week {week.week}
                </Text>
                {week.items.map((item, index) => (
                  <View key={index} className="flex-row items-start mb-2">
                    <View className="w-1.5 h-1.5 rounded-full bg-[#EDC236] mt-2 mr-3" />
                    <Text className="text-gray-300 text-sm leading-6 flex-1">{item}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {/* Focus Protocol */}
        {hasFocus && (
          <View className="px-6 mb-8">
            <View className="flex-row items-center mb-4">
              <View className="w-10 h-10 rounded-full bg-[#E15F24]/20 items-center justify-center mr-3">
                <Ionicons name="eye" size={20} color="#E15F24" />
              </View>
              <Text className="text-white text-2xl font-bold">Focus</Text>
            </View>

            {focusProtocol.map((week) => (
              <View key={`focus-${week.week}`} className="bg-gray-900 rounded-2xl p-5 mb-3 border border-gray-700">
                <Text className="text-[#D1FF43] text-sm font-bold mb-3 uppercase tracking-wide">
                  Week {week.week}
                </Text>
                {week.items.map((item, index) => (
                  <View key={index} className="flex-row items-start mb-2">
                    <View className="w-1.5 h-1.5 rounded-full bg-[#E15F24] mt-2 mr-3" />
                    <Text className="text-gray-300 text-sm leading-6 flex-1">{item}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {/* Continue Button */}
        <View className="px-6">
          <Pressable
            onPress={handleContinue}
            className="bg-[#D1FF43] rounded-xl py-4 items-center"
          >
            <Text className="text-black text-lg font-bold">
              Continue to Commitment Level
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
