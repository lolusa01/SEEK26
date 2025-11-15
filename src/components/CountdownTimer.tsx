import React, { useState, useEffect } from "react";
import { View, Text } from "react-native";

interface CountdownTimerProps {
  startDate: string;
  duration: number; // in days
  onComplete?: () => void; // Callback when countdown reaches zero
}

export default function CountdownTimer({
  startDate,
  duration,
  onComplete,
}: CountdownTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [hasCompleted, setHasCompleted] = useState(false);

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

        // Trigger completion callback only once
        if (!hasCompleted && onComplete) {
          setHasCompleted(true);
          onComplete();
        }
      }
    };

    calculateTimeRemaining();
    const interval = setInterval(calculateTimeRemaining, 1000);

    return () => clearInterval(interval);
  }, [startDate, duration, hasCompleted, onComplete]);

  return (
    <View className="p-3">
      <View className="flex-row justify-center items-center space-x-2">
        <View className="items-center">
          <Text className="text-white text-2xl font-bold text-center min-w-[60px]">
            {timeRemaining.days.toString().padStart(2, "0")}
          </Text>
          <Text className="text-[#D1FF43] text-sm mt-1 font-semibold">DAYS</Text>
        </View>

        <Text className="text-white text-2xl font-bold">:</Text>

        <View className="items-center">
          <Text className="text-white text-2xl font-bold text-center min-w-[60px]">
            {timeRemaining.hours.toString().padStart(2, "0")}
          </Text>
          <Text className="text-[#E15F24] text-sm mt-1 font-semibold">HOURS</Text>
        </View>

        <Text className="text-white text-2xl font-bold">:</Text>

        <View className="items-center">
          <Text className="text-white text-2xl font-bold text-center min-w-[60px]">
            {timeRemaining.minutes.toString().padStart(2, "0")}
          </Text>
          <Text className="text-[#871A5B] text-sm mt-1 font-semibold">MINUTES</Text>
        </View>

        <Text className="text-white text-2xl font-bold">:</Text>

        <View className="items-center">
          <Text className="text-white text-2xl font-bold text-center min-w-[60px]">
            {timeRemaining.seconds.toString().padStart(2, "0")}
          </Text>
          <Text className="text-[#3D83A2] text-sm mt-1 font-semibold">SECONDS</Text>
        </View>
      </View>
    </View>
  );
}