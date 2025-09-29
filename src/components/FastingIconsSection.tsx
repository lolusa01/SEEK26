import React from "react";
import { View, Text, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { FastingItem } from "../state/appStore";

interface FastingIconsSectionProps {
  currentWeek: number;
  fastingItems: FastingItem[];
}

export default function FastingIconsSection({
  currentWeek,
  fastingItems,
}: FastingIconsSectionProps) {
  // Group items by category and sort by week (newest first)
  const groupedItems = {
    Food: fastingItems.filter((item) => item.category === "Food").sort((a, b) => b.week - a.week),
    Finances: fastingItems.filter((item) => item.category === "Finances").sort((a, b) => b.week - a.week),
    Focus: fastingItems.filter((item) => item.category === "Focus").sort((a, b) => b.week - a.week),
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Food":
        return "#E15F24";
      case "Finances":
        return "#EDC236";
      case "Focus":
        return "#3D83A2";
      default:
        return "#D1FF43";
    }
  };

  const renderCategory = (category: keyof typeof groupedItems) => {
    const items = groupedItems[category];
    if (items.length === 0) return null;

    return (
      <View key={category} className="flex-1 px-2">
        <View className="flex-row items-center justify-center mb-3">
          <View
            className="w-1 h-6 rounded-full mr-2"
            style={{ backgroundColor: getCategoryColor(category) }}
          />
          <Text className="text-white text-base font-semibold">{category}</Text>
        </View>
        
        <ScrollView
          showsVerticalScrollIndicator={false}
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 10 }}
        >
          {items.map((item) => (
            <View
              key={item.id}
              className="mb-4 items-center"
            >
              <View
                className="w-14 h-14 rounded-full items-center justify-center mb-2"
                style={{
                  backgroundColor: getCategoryColor(category),
                  opacity: item.week <= currentWeek ? 1 : 0.4,
                  paddingTop: 3,
                }}
              >
                <Ionicons
                  name={item.icon as any}
                  size={22}
                  color={item.week <= currentWeek ? "white" : "#666666"}
                />
              </View>
              <Text
                className="text-xs text-center font-medium"
                style={{
                  color: item.week <= currentWeek ? "white" : "#666666",
                }}
              >
                {item.name}
              </Text>
              {item.week === currentWeek && (
                <View className="absolute -top-1 -right-1">
                  <View className="w-4 h-4 bg-[#D1FF43] rounded-full items-center justify-center">
                    <Text className="text-black text-xs font-bold">!</Text>
                  </View>
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      </View>
    );
  };

  return (
    <View className="bg-gray-900 rounded-2xl p-6">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-white text-lg font-bold uppercase tracking-wide">YOUR FAST</Text>
        <View className="bg-[#871A5B] rounded-full px-3 py-1">
          <Text className="text-white text-sm font-bold">Week {currentWeek}</Text>
        </View>
      </View>
      
      <Text className="text-gray-400 text-sm mb-6">
        Progressive fasting items you&apos;re giving up during your SEEK journey
      </Text>

      {/* Three column layout with vertical scrolling */}
      <View className="flex-row" style={{ height: 220 }}>
        {renderCategory("Food")}
        {renderCategory("Finances")}
        {renderCategory("Focus")}
      </View>
    </View>
  );
}