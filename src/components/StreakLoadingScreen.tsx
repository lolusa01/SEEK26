import React, { useEffect, useRef } from "react";
import { View, Text, Animated, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

interface StreakLoadingScreenProps {
  streakCount: number;
  onAnimationComplete: () => void;
}

export default function StreakLoadingScreen({
  streakCount,
  onAnimationComplete,
}: StreakLoadingScreenProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const textFadeAnim = useRef(new Animated.Value(0)).current;
  const numberScaleAnim = useRef(new Animated.Value(0)).current;
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    
    const animationSequence = Animated.sequence([
      // Initial fade in
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      // Fire icon scale and rotate animation
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 3,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
      // Text fade in
      Animated.timing(textFadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      // Number scale animation
      Animated.spring(numberScaleAnim, {
        toValue: 1,
        tension: 60,
        friction: 4,
        useNativeDriver: true,
      }),
      // Hold for a moment
      Animated.delay(1500),
      // Fade out everything
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1.2,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
    ]);

    animationSequence.start(({ finished }) => {
      // Only call onAnimationComplete if component is still mounted and animation finished naturally
      if (isMounted.current && finished) {
        onAnimationComplete();
      }
    });

    return () => {
      isMounted.current = false;
      animationSequence.stop();
    };
  }, [
    fadeAnim,
    scaleAnim,
    rotateAnim,
    textFadeAnim,
    numberScaleAnim,
    onAnimationComplete,
  ]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const pulse = scaleAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 1.2, 1],
  });

  return (
    <SafeAreaView className="flex-1 bg-black">
      <Animated.View
        className="flex-1 items-center justify-center"
        style={{ opacity: fadeAnim }}
      >
        {/* Background gradient effect */}
        <View className="absolute inset-0">
          <View className="absolute inset-0 bg-yellow-400 opacity-5 rounded-full" />
        </View>

        {/* Main animation container */}
        <View className="items-center">
          {/* Fire icon with animation */}
          <Animated.View
            className="mb-8"
            style={{
              transform: [{ scale: pulse }, { rotate: spin }],
            }}
          >
            <View
              className="w-32 h-32 rounded-full items-center justify-center"
              style={{
                backgroundColor: "#E15F24",
                shadowColor: "#E15F24",
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: 20,
                elevation: 20,
              }}
            >
              <Ionicons name="flame" size={64} color="white" />
            </View>
          </Animated.View>

          {/* Text content */}
          <Animated.View
            className="items-center"
            style={{ opacity: textFadeAnim }}
          >
            <Text className="text-white text-2xl font-bold mb-4 text-center">
              Welcome Back!
            </Text>
            <Text className="text-gray-400 text-lg mb-8 text-center px-8">
              You&apos;re continuing your SEEK journey
            </Text>
          </Animated.View>

          {/* Streak number */}
          <Animated.View
            className="items-center"
            style={{
              opacity: textFadeAnim,
              transform: [{ scale: numberScaleAnim }],
            }}
          >
            <View className="flex-row items-center mb-4">
              <Ionicons name="flame" size={32} color="#D1FF43" />
              <Text className="text-[#D1FF43] text-6xl font-bold ml-2">
                {streakCount}
              </Text>
            </View>
            <Text className="text-white text-xl font-medium text-center">
              Day Streak
            </Text>
            <Text className="text-gray-400 text-base text-center mt-2">
              Keep going strong!
            </Text>
          </Animated.View>
        </View>

        {/* Floating particles effect */}
        <View className="absolute inset-0 pointer-events-none">
          {[...Array(8)].map((_, index) => (
            <Animated.View
              key={index}
              className="absolute"
              style={{
                left: Math.random() * screenWidth,
                top: Math.random() * screenHeight,
                opacity: fadeAnim,
                transform: [
                  {
                    translateY: fadeAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [50, -50],
                    }),
                  },
                ],
              }}
            >
              <Ionicons
                name="sparkles"
                size={16}
                color="#D1FF43"
                style={{ opacity: 0.6 }}
              />
            </Animated.View>
          ))}
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}