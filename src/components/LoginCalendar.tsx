import React from "react";
import { View, ScrollView, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface LoginCalendarProps {
  loginDates: string[];
}

export default function LoginCalendar({ loginDates }: LoginCalendarProps) {
  // Generate last 14 days for the calendar
  const generateCalendarDays = () => {
    const days = [];
    const today = new Date();
    
    for (let i = 13; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split("T")[0];
      
      // Format date as "Sep 29"
      const formattedDate = date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      
      days.push({
        date: dateString,
        formattedDate,
        hasLogin: loginDates.includes(dateString),
        isToday: i === 0,
      });
    }
    
    return days;
  };

  const calendarDays = generateCalendarDays();

  return (
    <View className="mt-4">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 0 }}
      >
        <View className="flex-row space-x-3 px-2">
          {calendarDays.map((day) => (
            <View key={day.date} className="items-center min-w-[50px]">
              <Text
                className="text-xs font-medium mb-2"
                style={{
                  color: day.isToday ? "#D1FF43" : "#666666",
                }}
              >
                {day.formattedDate}
              </Text>
              {day.hasLogin ? (
                <Ionicons
                  name="flame"
                  size={24}
                  color={day.isToday ? "#D1FF43" : "#E15F24"}
                />
              ) : (
                <View
                  className="w-6 h-6 rounded-full border-2 border-gray-600"
                  style={{
                    borderColor: day.isToday ? "#D1FF43" : "#666666",
                  }}
                />
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}