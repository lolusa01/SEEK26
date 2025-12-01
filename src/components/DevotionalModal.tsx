import React, { useState } from "react";
import {
  View,
  Text,
  Modal,
  Pressable,
  ScrollView,
  Dimensions,
  ImageBackground,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { DevotionalData } from "../state/appStore";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  runOnJS,
} from "react-native-reanimated";

const { width: screenWidth } = Dimensions.get("window");

interface DevotionalModalProps {
  visible: boolean;
  devotional: DevotionalData | null;
  onClose: () => void;
  onJournalPress: (devotionalDay: number, journalPrompt: string) => void;
}

export default function DevotionalModal({
  visible,
  devotional,
  onClose,
  onJournalPress,
}: DevotionalModalProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const translateX = useSharedValue(0);

  const handleNext = () => {
    if (currentPage < 3) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrevious = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleJournal = () => {
    setCurrentPage(0);
    if (devotional) {
      onJournalPress(devotional.day, devotional.journalPrompt);
    }
  };


  // Gesture handler for swipe functionality
  const panGesture = Gesture.Pan()
    .onStart(() => {
      // Gesture started
    })
    .onUpdate((event) => {
      translateX.value = event.translationX;
    })
    .onEnd((event) => {
      const shouldGoNext = event.translationX < -50 && event.velocityX < -500;
      const shouldGoPrevious = event.translationX > 50 && event.velocityX > 500;
      
      if (shouldGoNext) {
        runOnJS(handleNext)();
      } else if (shouldGoPrevious) {
        runOnJS(handlePrevious)();
      }
      
      translateX.value = withSpring(0);
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  const renderProgressBar = () => (
    <View className="flex-row justify-center space-x-2 mb-4">
      {[0, 1, 2, 3].map((index) => (
        <View
          key={index}
          className="h-1 rounded-full"
          style={{
            backgroundColor: index <= currentPage ? "#D1FF43" : "#333333",
            width: screenWidth / 4.5,
          }}
        />
      ))}
    </View>
  );

  const parseScripture = (scripture: string) => {
    const parts = scripture.split(" - ");
    const verse = parts[1] || scripture;
    const reference = parts[0] || "";
    return { verse, reference };
  };

  const renderPage = () => {
    if (!devotional) return null;

    const { reference } = parseScripture(devotional.scripture);

    switch (currentPage) {
      case 0:
        return (
          <ImageBackground
            source={{
              uri: devotional.backgroundImage || "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop",
            }}
            className="flex-1"
            imageStyle={{ opacity: 0.8 }}
            resizeMode="cover"
          >
            <View className="absolute inset-0 bg-black/35" />
            <ScrollView
              className="flex-1"
              contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingVertical: 60 }}
              showsVerticalScrollIndicator={false}
            >
              <View className="items-center justify-center px-8">
                <Text className="text-[#D1FF43] text-4xl font-bold mb-8 text-center">
                  Day {devotional.day}
                </Text>

                <Text className="text-white/90 text-lg text-center font-medium">
                  {reference}
                </Text>
              </View>
            </ScrollView>
          </ImageBackground>
        );

      case 1:
        return (
          <View className="flex-1">
            <ScrollView
              showsVerticalScrollIndicator={true}
              contentContainerStyle={{ paddingBottom: 100, paddingTop: 40 }}
              scrollEnabled={true}
              persistentScrollbar={true}
            >
              <View className="px-8">
                <Text className="text-[#D1FF43] text-3xl font-bold mb-2 text-center">
                  {devotional.theme}
                </Text>
                {devotional.author && (
                  <Text className="text-gray-400 text-base mb-6 text-center">
                    {devotional.author}
                  </Text>
                )}
                <View className="bg-gray-900/80 rounded-3xl p-8">
                  <Text className="text-white text-lg leading-8">
                    {devotional.content}
                  </Text>
                </View>
              </View>
            </ScrollView>
          </View>
        );

      case 2:
        return devotional.prayer ? (
          <View className="flex-1">
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 100, paddingTop: 40 }}
              scrollEnabled={true}
            >
              <View className="px-8">
                <Text className="text-[#D1FF43] text-2xl font-bold mb-8 text-center uppercase tracking-wide">
                  PRAYER
                </Text>

                <View className="bg-gray-900/80 rounded-3xl p-8 mb-8">
                  <Text className="text-white text-lg leading-8 italic">
                    {devotional.prayer}
                  </Text>
                </View>
              </View>
            </ScrollView>
          </View>
        ) : (
          // If no prayer, show journal prompt instead
          <View className="flex-1">
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 100, paddingTop: 40 }}
              scrollEnabled={true}
            >
              <View className="px-8">
                <Text className="text-[#D1FF43] text-2xl font-bold mb-8 text-center uppercase tracking-wide">
                  JOURNAL PROMPT
                </Text>

                <View className="bg-gray-900/80 rounded-3xl p-8 mb-8">
                  <Text className="text-white text-lg leading-8 text-center">
                    {devotional.journalPrompt}
                  </Text>
                </View>

                <Pressable
                  onPress={handleJournal}
                  className="bg-[#D1FF43] rounded-2xl p-6 items-center"
                >
                  <Text className="text-black text-lg font-bold uppercase tracking-wide">
                    Add a Reflection
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        );

      case 3:
        return (
          <View className="flex-1">
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 100, paddingTop: 40 }}
              scrollEnabled={true}
            >
              <View className="px-8">
                <Text className="text-[#D1FF43] text-2xl font-bold mb-8 text-center uppercase tracking-wide">
                  JOURNAL PROMPT
                </Text>

                <View className="bg-gray-900/80 rounded-3xl p-8 mb-8">
                  <Text className="text-white text-lg leading-8 text-center">
                    {devotional.journalPrompt}
                  </Text>
                </View>

                <Pressable
                  onPress={handleJournal}
                  className="bg-[#D1FF43] rounded-2xl p-6 items-center"
                >
                  <Text className="text-black text-lg font-bold uppercase tracking-wide">
                    Add a Reflection
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        );

      default:
        return null;
    }
  };

  // Don't render the modal if there's no devotional data
  if (!devotional) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View className="flex-1 bg-black">
          <SafeAreaView className="flex-1">
            <View className="px-6 pt-4 pb-2">
              {renderProgressBar()}
              
              <View className="absolute top-16 right-6 z-10">
                <Pressable onPress={onClose} className="p-2">
                  <Ionicons name="close" size={24} color="#ffffff" />
                </Pressable>
              </View>
            </View>

            <GestureDetector gesture={panGesture}>
              <Animated.View style={[{ flex: 1 }, animatedStyle]}>
                {renderPage()}
              </Animated.View>
            </GestureDetector>

            {/* Navigation buttons */}
            <View className="absolute bottom-8 left-0 right-0 flex-row justify-between px-8 pointer-events-box-none">
              {currentPage > 0 ? (
                <Pressable
                  onPress={handlePrevious}
                  className="bg-white/20 rounded-full p-3 pointer-events-auto"
                >
                  <Ionicons name="chevron-back" size={24} color="#D1FF43" />
                </Pressable>
              ) : (
                <View className="w-12" />
              )}

              {currentPage < 3 ? (
                <Pressable
                  onPress={handleNext}
                  className="bg-white/20 rounded-full p-3 pointer-events-auto"
                >
                  <Ionicons name="chevron-forward" size={24} color="#D1FF43" />
                </Pressable>
              ) : (
                <View className="w-12" />
              )}
            </View>
          </SafeAreaView>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}