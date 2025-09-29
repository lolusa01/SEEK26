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

const { width: screenWidth } = Dimensions.get("window");

interface DevotionalModalProps {
  visible: boolean;
  devotional: DevotionalData | null;
  onClose: () => void;
  onJournalPress: () => void;
}

export default function DevotionalModal({
  visible,
  devotional,
  onClose,
  onJournalPress,
}: DevotionalModalProps) {
  const [currentPage, setCurrentPage] = useState(0);

  if (!devotional) return null;

  const handleNext = () => {
    if (currentPage < 2) {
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
    onJournalPress();
  };

  const renderProgressBar = () => (
    <View className="flex-row justify-center space-x-2 mb-4">
      {[0, 1, 2].map((index) => (
        <View
          key={index}
          className="h-1 rounded-full"
          style={{
            backgroundColor: index <= currentPage ? "#D1FF43" : "#333333",
            width: screenWidth / 3.5,
          }}
        />
      ))}
    </View>
  );

  const renderPage = () => {
    switch (currentPage) {
      case 0:
        return (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          >
            <ImageBackground
              source={{
                uri: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop",
              }}
              className="w-full h-64 mb-6 rounded-2xl overflow-hidden justify-end"
              imageStyle={{ opacity: 0.8 }}
            >
              <View className="absolute inset-0 bg-black/50" />
              <View className="p-6">
                <Text className="text-white text-3xl font-bold mb-2">
                  Day {devotional.day}
                </Text>
                <Text className="text-white text-xl font-semibold">
                  {devotional.theme}
                </Text>
              </View>
            </ImageBackground>

            <View className="px-6">
              <Text className="text-[#D1FF43] text-lg font-semibold mb-4">
                Today&apos;s Scripture
              </Text>
              <View className="bg-gray-900 rounded-2xl p-6">
                <Text className="text-white text-lg leading-7">
                  {devotional.scripture}
                </Text>
              </View>
            </View>
          </ScrollView>
        );

      case 1:
        return (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          >
            <View className="px-6">
              <Text className="text-[#D1FF43] text-2xl font-bold mb-6">
                Today&apos;s Devotional
              </Text>
              <View className="bg-gray-900 rounded-2xl p-6">
                <Text className="text-white text-base leading-7">
                  {devotional.content}
                </Text>
              </View>
            </View>
          </ScrollView>
        );

      case 2:
        return (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          >
            <View className="px-6">
              <Text className="text-[#D1FF43] text-2xl font-bold mb-6">
                Journal Prompt
              </Text>
              <View className="bg-gray-900 rounded-2xl p-6 mb-6">
                <Text className="text-white text-lg leading-7">
                  {devotional.journalPrompt}
                </Text>
              </View>

              <Pressable
                onPress={handleJournal}
                className="bg-[#D1FF43] rounded-2xl p-4 items-center"
              >
                <Text className="text-black text-lg font-bold">
                  Open Journal
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        );

      default:
        return null;
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View className="flex-1 bg-black">
        <SafeAreaView className="flex-1">
          <View className="px-6 pt-4 pb-2">
            {renderProgressBar()}
            
            <View className="flex-row justify-between items-center mb-6">
              <Pressable onPress={onClose} className="p-2">
                <Ionicons name="close" size={24} color="#ffffff" />
              </Pressable>
              
              <View className="flex-row space-x-4">
                {currentPage > 0 && (
                  <Pressable onPress={handlePrevious} className="p-2">
                    <Ionicons name="chevron-back" size={24} color="#D1FF43" />
                  </Pressable>
                )}
                
                {currentPage < 2 && (
                  <Pressable onPress={handleNext} className="p-2">
                    <Ionicons name="chevron-forward" size={24} color="#D1FF43" />
                  </Pressable>
                )}
              </View>
            </View>
          </View>

          <View className="flex-1">{renderPage()}</View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}