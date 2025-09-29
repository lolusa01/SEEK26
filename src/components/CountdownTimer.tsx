import React, { useState, useEffect } from "react";
import { View, Text } from "react-native";

interface CountdownTimerProps {
  startDate: string;
  duration: number; // in days
}

export default function CountdownTimer({
  startDate,
  duration,
}: CountdownTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const calculateTimeRemaining = () => {
      const start = new Date(startDate);
      const end = new Date(start.getTime() + duration * 24 * 60 * 60 * 1000);
      const now = new Date();
      const diff = end.getTime() - now.getTime();

      if (diff > 0) {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor(
          (diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
        );
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        setTimeRemaining({ days, hours, minutes, seconds });
      } else {
        setTimeRemaining({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTimeRemaining();
    const interval = setInterval(calculateTimeRemaining, 1000);

    return () => clearInterval(interval);
  }, [startDate, duration]);

  return (
    <View className="bg-gray-900 rounded-2xl p-6">
      <View className="flex-row justify-center items-center space-x-4">
        <View className="items-center">
          <View className="bg-[#D1FF43] rounded-lg px-4 py-2 min-w-[60px]">
            <Text className="text-black text-2xl font-bold text-center">
              {timeRemaining.days.toString().padStart(2, "0")}
            </Text>
          </View>
          <Text className="text-gray-400 text-sm mt-2">Days</Text>
        </View>

        <Text className="text-white text-2xl font-bold">:</Text>

        <View className="items-center">
          <View className="bg-[#E15F24] rounded-lg px-4 py-2 min-w-[60px]">
            <Text className="text-white text-2xl font-bold text-center">
              {timeRemaining.hours.toString().padStart(2, "0")}
            </Text>
          </View>
          <Text className="text-gray-400 text-sm mt-2">Hours</Text>
        </View>

        <Text className="text-white text-2xl font-bold">:</Text>

        <View className="items-center">
          <View className="bg-[#871A5B] rounded-lg px-4 py-2 min-w-[60px]">
            <Text className="text-white text-2xl font-bold text-center">
              {timeRemaining.minutes.toString().padStart(2, "0")}
            </Text>
          </View>
          <Text className="text-gray-400 text-sm mt-2">Minutes</Text>
        </View>

        <Text className="text-white text-2xl font-bold">:</Text>

        <View className="items-center">
          <View className="bg-[#3D83A2] rounded-lg px-4 py-2 min-w-[60px]">
            <Text className="text-white text-2xl font-bold text-center">
              {timeRemaining.seconds.toString().padStart(2, "0")}
            </Text>
          </View>
          <Text className="text-gray-400 text-sm mt-2">Seconds</Text>
        </View>
      </View>
    </View>
  );
}