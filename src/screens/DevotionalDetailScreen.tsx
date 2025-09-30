import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ImageBackground,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import { useAppStore } from "../state/appStore";

const { height: screenHeight } = Dimensions.get("window");

export default function DevotionalDetailScreen({ route, navigation }: any) {
  const { devotional } = route.params;
  const { journalEntries, devotionals, currentDayDevotional } = useAppStore();
  
  const [devotionalExpanded, setDevotionalExpanded] = useState(false);
  const [reflectionExpanded, setReflectionExpanded] = useState(false);
  
  // Find journal entry for this devotional day
  // Handle legacy entries that might not have isGeneral or id fields
  const journalEntry = journalEntries.find(e => 
    (e.isGeneral === false || e.isGeneral === undefined) && 
    e.devotionalDay === devotional.day
  );
  const hasJournalEntry = !!journalEntry;

  // Find next and previous devotionals - exclude today's devotional
  const currentIndex = devotionals.findIndex(d => d.day === devotional.day);
  
  const potentialNext = currentIndex < devotionals.length - 1 ? devotionals[currentIndex + 1] : null;
  const nextDevotional = potentialNext?.day === currentDayDevotional?.day ? null : potentialNext;
  
  const potentialPrev = currentIndex > 0 ? devotionals[currentIndex - 1] : null;
  const prevDevotional = potentialPrev?.day === currentDayDevotional?.day ? null : potentialPrev;

  const handleNextDevotional = () => {
    if (nextDevotional) {
      navigation.push("DevotionalDetail", { devotional: nextDevotional });
    }
  };

  const handlePrevDevotional = () => {
    if (prevDevotional) {
      navigation.push("DevotionalDetail", { devotional: prevDevotional });
    }
  };

  // Swipe gestures
  const swipeGesture = Gesture.Pan()
    .onEnd((event) => {
      const swipeThreshold = 50; // Minimum swipe distance
      if (event.translationX < -swipeThreshold && nextDevotional) {
        // Swipe left - go to next
        handleNextDevotional();
      } else if (event.translationX > swipeThreshold && prevDevotional) {
        // Swipe right - go to previous
        handlePrevDevotional();
      }
    });

  // Tap gesture for expanding/collapsing devotional content
  const tapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      setDevotionalExpanded(!devotionalExpanded);
    });

  const truncateText = (text: string, lines: number = 8) => {
    const lineArray = text.split("\n");
    if (lineArray.length <= lines) {
      return text;
    }
    return lineArray.slice(0, lines).join("\n") + "...";
  };
  
  const shouldShowReadMore = (text: string, lines: number = 8) => {
    return text.split("\n").length > lines;
  };

  const handleAddReflection = () => {
    navigation.navigate("Journal", {
      devotionalDay: devotional.day,
      journalPrompt: devotional.journalPrompt,
    });
  };

  const handleEditReflection = () => {
    navigation.navigate("Journal", {
      devotionalDay: devotional.day,
      journalPrompt: devotional.journalPrompt,
      existingEntry: journalEntry,
    });
  };

  const parseScripture = (scripture: string) => {
    const parts = scripture.split(" - ");
    const verse = parts[1] || scripture;
    const reference = parts[0] || "";
    return { verse, reference };
  };

  const { verse, reference } = parseScripture(devotional.scripture);

  // Combine gestures
  const composedGesture = Gesture.Simultaneous(swipeGesture, tapGesture);

  return (
    <GestureDetector gesture={composedGesture}>
      <View className="flex-1 bg-black">
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
        {/* Header with gradient background */}
        <View style={{ height: screenHeight * 0.45, minHeight: 400 }}>
          <ImageBackground
            source={{
              uri: devotional.backgroundImage || "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop",
            }}
            className="flex-1"
            imageStyle={{ opacity: 0.8 }}
          >
            <View className="absolute inset-0 bg-black/30" />
            <LinearGradient
              colors={["transparent", "#000000"]}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: "50%",
              }}
            />
            
            <SafeAreaView className="flex-1">
              {/* Back Button - Fixed at top with high z-index */}
              <View className="px-6 pt-4 pb-2 mb-1" style={{ zIndex: 100 }}>
                <Pressable
                  onPress={() => navigation.navigate("DevotionalMain")}
                  className="w-10 h-10 rounded-full bg-black/70 items-center justify-center"
                  style={{ zIndex: 101 }}
                >
                  <Ionicons name="arrow-back" size={24} color="white" />
                </Pressable>
              </View>

              {/* Left Navigation Arrow */}
              {prevDevotional && (
                <Pressable
                  onPress={handlePrevDevotional}
                  style={{
                    position: "absolute",
                    left: 16,
                    top: "50%",
                    transform: [{ translateY: -20 }],
                    zIndex: 100,
                  }}
                  className="w-10 h-10 rounded-full bg-black/70 items-center justify-center"
                >
                  <Ionicons name="chevron-back" size={28} color="white" />
                </Pressable>
              )}

              {/* Right Navigation Arrow */}
              {nextDevotional && (
                <Pressable
                  onPress={handleNextDevotional}
                  style={{
                    position: "absolute",
                    right: 16,
                    top: "50%",
                    transform: [{ translateY: -20 }],
                    zIndex: 100,
                  }}
                  className="w-10 h-10 rounded-full bg-black/70 items-center justify-center"
                >
                  <Ionicons name="chevron-forward" size={28} color="white" />
                </Pressable>
              )}

              {/* Content - Fixed at bottom with padding */}
              <View className="flex-1 justify-end px-6 pb-12" style={{ zIndex: 1 }}>
                <Text className="text-[#D1FF43] text-4xl font-bold mb-3 text-center">
                  Day {devotional.day}
                </Text>
                
                <Text 
                  className="text-white text-xl text-center mb-4 px-4"
                  style={{ fontFamily: 'Georgia', lineHeight: 28 }}
                >
                  "{verse}"
                </Text>
                
                <Text className="text-white/80 text-base text-center font-medium">
                  {reference}
                </Text>
              </View>
            </SafeAreaView>
          </ImageBackground>
        </View>

        {/* Content Section */}
        <View className="bg-black px-6 py-8">
          {/* Devotional Section */}
          <View className="mb-8">
            <Text className="text-[#D1FF43] text-2xl font-bold mb-4">
              {devotional.theme}
            </Text>
            <View className="bg-gray-900 rounded-2xl p-6">
              <Text className="text-white text-base leading-7">
                {devotionalExpanded ? devotional.content : truncateText(devotional.content, 8)}
              </Text>
              {shouldShowReadMore(devotional.content, 8) && (
                <Pressable onPress={() => setDevotionalExpanded(!devotionalExpanded)} className="mt-4">
                  <Text className="text-[#D1FF43] text-sm font-semibold">
                    {devotionalExpanded ? "Read Less" : "Read More"}
                  </Text>
                </Pressable>
              )}
            </View>
          </View>

          {/* Reflection Section */}
          <View>
            <Text className="text-[#D1FF43] text-2xl font-bold mb-4 uppercase tracking-wide">
              REFLECTION
            </Text>
            
            <View className="bg-gray-900 rounded-2xl p-6">
              {/* Journal Prompt */}
              <Text className="text-gray-400 text-base leading-7 mb-6 italic">
                {devotional.journalPrompt}
              </Text>

              {/* User's Journal Entry or Add Button */}
              {hasJournalEntry ? (
                <View>
                  <View className="border-t border-gray-700 pt-6">
                    <Text className="text-white text-base leading-7">
                      {reflectionExpanded ? journalEntry.content : truncateText(journalEntry.content, 8)}
                    </Text>
                  </View>
                  
                  <View className="flex-row items-center mt-4 space-x-4">
                    {shouldShowReadMore(journalEntry.content, 8) && (
                      <Pressable onPress={() => setReflectionExpanded(!reflectionExpanded)}>
                        <Text className="text-[#D1FF43] text-sm font-semibold">
                          {reflectionExpanded ? "Read Less" : "Read More"}
                        </Text>
                      </Pressable>
                    )}
                    
                    <Pressable onPress={handleEditReflection} className="ml-4">
                      <Text className="text-[#D1FF43] text-sm font-semibold">
                        Edit
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <Pressable
                  onPress={handleAddReflection}
                  className="bg-[#D1FF43] rounded-xl p-4 items-center mt-4"
                >
                  <Text className="text-black text-base font-bold uppercase tracking-wide">
                    Add a Reflection
                  </Text>
                </Pressable>
              )}
            </View>
          </View>

          {/* Next Devotional Link */}
          {nextDevotional && (
            <View className="px-6 py-6 items-end">
              <Pressable
                onPress={handleNextDevotional}
                className="flex-row items-center"
              >
                <Text className="text-[#D1FF43] text-base font-semibold mr-2">
                  Next
                </Text>
                <Ionicons name="arrow-forward" size={20} color="#D1FF43" />
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
    </GestureDetector>
  );
}