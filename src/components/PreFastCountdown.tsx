import React, { useState, useEffect } from "react";
import { View, Text } from "react-native";

interface PreFastCountdownProps {
  startDate: string;
}

export default function PreFastCountdown({ startDate }: PreFastCountdownProps) {
  const [timeUntilStart, setTimeUntilStart] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const calculateTimeUntilStart = () => {
      const start = new Date(startDate);
      const now = new Date();
      const diff = start.getTime() - now.getTime();

      if (diff > 0) {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor(
          (diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
        );
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        setTimeUntilStart({ days, hours, minutes, seconds });
      } else {
        setTimeUntilStart({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTimeUntilStart();
    const interval = setInterval(calculateTimeUntilStart, 1000);

    return () => clearInterval(interval);
  }, [startDate]);

  return (
    <View className="p-3">
      <View className="flex-row justify-center items-center space-x-2">
        <View className="items-center">
          <Text className="text-white text-2xl font-bold text-center min-w-[60px]">
            {timeUntilStart.days.toString().padStart(2, "0")}
          </Text>
          <Text className="text-[#D1FF43] text-sm mt-1 font-semibold">DAYS</Text>
        </View>

        <Text className="text-white text-2xl font-bold">:</Text>

        <View className="items-center">
          <Text className="text-white text-2xl font-bold text-center min-w-[60px]">
            {timeUntilStart.hours.toString().padStart(2, "0")}
          </Text>
          <Text className="text-[#E15F24] text-sm mt-1 font-semibold">HOURS</Text>
        </View>

        <Text className="text-white text-2xl font-bold">:</Text>

        <View className="items-center">
          <Text className="text-white text-2xl font-bold text-center min-w-[60px]">
            {timeUntilStart.minutes.toString().padStart(2, "0")}
          </Text>
          <Text className="text-[#871A5B] text-sm mt-1 font-semibold">MINUTES</Text>
        </View>

        <Text className="text-white text-2xl font-bold">:</Text>

        <View className="items-center">
          <Text className="text-white text-2xl font-bold text-center min-w-[60px]">
            {timeUntilStart.seconds.toString().padStart(2, "0")}
          </Text>
          <Text className="text-[#3D83A2] text-sm mt-1 font-semibold">SECONDS</Text>
        </View>
      </View>
    </View>
  );
}
