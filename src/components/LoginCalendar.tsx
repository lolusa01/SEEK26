import React from "react";
import { View, ScrollView, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface LoginCalendarProps {
  loginDates: string[];
}

export default function LoginCalendar({ loginDates }: LoginCalendarProps) {
  // Generate calendar days based on login history
  const generateCalendarDays = () => {
    const days = [];
    const today = new Date();
    const todayString = today.toISOString().split("T")[0];
    
    // Check if user has any previous logins (excluding today)
    const pastLogins = loginDates.filter(date => date < todayString);
    const hasPreviousLogins = pastLogins.length > 0;
    
    if (hasPreviousLogins) {
      // Show previous days + today
      // Find how many consecutive past days have logins
      let consecutiveDays = 0;
      for (let i = 1; i <= 14; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(today.getDate() - i);
        const checkDateString = checkDate.toISOString().split("T")[0];
        
        if (loginDates.includes(checkDateString)) {
          consecutiveDays++;
        } else {
          break;
        }
      }
      
      // Show past days (for scrolling) + today
      const totalDays = Math.max(7, consecutiveDays + 1);
      
      for (let i = totalDays - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateString = date.toISOString().split("T")[0];
        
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
    } else {
      // No previous logins - show today + future days (left to right)
      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const dateString = date.toISOString().split("T")[0];
        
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
          isFuture: i > 0,
        });
      }
    }
    
    return days;
  };

  const calendarDays = generateCalendarDays();

  const today = new Date();
  const todayString = today.toISOString().split("T")[0];
  const pastLogins = loginDates.filter(date => date < todayString);
  const hasPreviousLogins = pastLogins.length > 0;

  return (
    <View className="mt-4">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 0 }}
        // If there are previous logins, scroll to show today near the end
        // If no previous logins, start at the beginning
      >
        <View className="flex-row space-x-3 px-2">
          {calendarDays.map((day) => (
            <View key={day.date} className="items-center min-w-[50px]">
              <Text
                className="text-xs font-medium mb-2"
                style={{
                  color: day.isToday ? "#D1FF43" : day.isFuture ? "#444444" : "#666666",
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
                  className="w-6 h-6 rounded-full border-2"
                  style={{
                    borderColor: day.isToday ? "#D1FF43" : day.isFuture ? "#333333" : "#666666",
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