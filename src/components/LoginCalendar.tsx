import React from "react";
import { View, ScrollView, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface LoginCalendarProps {
  loginDates: string[];
}

export default function LoginCalendar({ loginDates }: LoginCalendarProps) {
  // Generate calendar days starting with today
  const generateCalendarDays = () => {
    const days = [];
    const today = new Date();
    
    // Find how many consecutive days of logins we have
    let dayCount = 0;
    for (let i = 0; i < loginDates.length; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const checkDateString = checkDate.toISOString().split("T")[0];
      
      if (loginDates.includes(checkDateString)) {
        dayCount++;
      } else {
        break;
      }
    }
    
    // Calculate how many days to show (minimum 7, maximum based on streak)
    const daysToShow = Math.max(7, Math.min(dayCount + 1, 14));
    
    // Generate days from most recent backwards
    for (let i = 0; i < daysToShow; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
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
        dayIndex: i,
      });
    }
    
    return days.reverse(); // Show oldest first, newest last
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