import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ImageBackground,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../state/appStore";
import DevotionalModal from "../components/DevotionalModal";

export default function DevotionalScreen({ navigation }: any) {
  const { devotionals, currentDayDevotional } = useAppStore();
  const [showDevotionalModal, setShowDevotionalModal] = useState(false);
  const [selectedDevotional, setSelectedDevotional] = useState(currentDayDevotional);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("oldest");
  const [currentPage, setCurrentPage] = useState(0);
  const devotionalsPerPage = 6;

  const handleTodayDevotionalPress = () => {
    setSelectedDevotional(currentDayDevotional);
    setShowDevotionalModal(true);
  };

  const handleDevotionalCardPress = (devotional: any) => {
    // Navigate to detail screen instead of modal
    navigation.navigate("DevotionalDetail", { devotional });
  };

  const handleJournalNavigation = (devotionalDay: number, journalPrompt: string) => {
    setShowDevotionalModal(false);
    navigation.navigate("Journal", {
      devotionalDay,
      journalPrompt,
    });
  };

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === "newest" ? "oldest" : "newest");
  };

  // Filter out today's devotional from the list
  const pastDevotionals = devotionals
    .filter(d => d.day !== currentDayDevotional?.day)
    .sort((a, b) => {
      if (sortOrder === "newest") {
        return b.day - a.day; // Most recent first
      } else {
        return a.day - b.day; // Oldest first
      }
    });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const handleDownloadDevotional = () => {
    Linking.openURL("https://alfred-street-baptist-church-com.paperturn-view.com/?pid=ODg8859510&v=4.1");
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Today's Devotional Section with Background Header */}
        <View className="mb-8">
          <ImageBackground
            source={{
              uri: currentDayDevotional?.backgroundImage || "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop",
            }}
            className="h-64 justify-end"
            imageStyle={{ opacity: 0.6 }}
          >
            <View className="absolute inset-0 bg-black/15" />
            <View className="px-6 pb-6">
              <Text className="text-white text-lg font-bold mb-2 uppercase tracking-wide">
                TODAY&apos;S DEVOTIONAL
              </Text>
              <Pressable onPress={handleTodayDevotionalPress}>
                <Text className="text-white text-2xl font-bold mb-2">
                  {currentDayDevotional?.theme}
                </Text>
                {currentDayDevotional?.scripture && currentDayDevotional.scripture.includes(" - ") ? (
                  <>
                    <Text className="text-white/90 text-sm leading-5 mb-1">
                      {currentDayDevotional.scripture.split(" - ")[1]}
                    </Text>
                    <Text className="text-white/70 text-xs">
                      {currentDayDevotional.scripture.split(" - ")[0]}
                    </Text>
                  </>
                ) : (
                  <Text className="text-white/90 text-sm leading-5 mb-1">
                    {currentDayDevotional?.scripture}
                  </Text>
                )}
              </Pressable>
            </View>
          </ImageBackground>
        </View>

        {/* Past Devotionals Section */}
        <View className="px-6 mb-8">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-white text-lg font-bold uppercase tracking-wide">
              ALL DEVOTIONALS
            </Text>
            <Pressable onPress={toggleSortOrder} className="p-2">
              <Ionicons
                name={sortOrder === "newest" ? "arrow-down" : "arrow-up"}
                size={24}
                color="#D1FF43"
              />
            </Pressable>
          </View>

          {/* Three column grid */}
          <View className="flex-row flex-wrap">
            {pastDevotionals
              .slice(currentPage * devotionalsPerPage, (currentPage + 1) * devotionalsPerPage)
              .map((devotional, index) => (
                <Pressable
                  key={devotional.day}
                  onPress={() => handleDevotionalCardPress(devotional)}
                  className="w-[31%] mb-4"
                  style={{ marginRight: (index + 1) % 3 === 0 ? 0 : '3.5%' }}
                >
                  <ImageBackground
                    source={{
                      uri: devotional.backgroundImage || "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=300&fit=crop",
                    }}
                    className="w-full h-32 rounded-xl overflow-hidden justify-center items-center"
                    imageStyle={{ opacity: 0.6 }}
                  >
                    <View className="absolute inset-0 bg-black/30" />
                    <Text className="text-white text-2xl font-bold text-center">
                      Day {devotional.day}
                    </Text>
                  </ImageBackground>
                  <Text className="text-gray-400 text-xs mt-2 text-center">
                    {formatDate(devotional.date)}
                  </Text>
                </Pressable>
              ))}
          </View>

          {/* Pagination Controls */}
          {pastDevotionals.length > devotionalsPerPage && (
            <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: 16 }}>
              <Pressable
                onPress={() => setCurrentPage(Math.max(0, currentPage - 1))}
                disabled={currentPage === 0}
                style={{
                  padding: 8,
                  opacity: currentPage === 0 ? 0.3 : 1,
                }}
              >
                <Ionicons name="chevron-back" size={24} color="#D1FF43" />
              </Pressable>
              
              <Text style={{ color: "#D1FF43", fontSize: 14, fontWeight: "600", marginHorizontal: 16 }}>
                {currentPage + 1} / {Math.ceil(pastDevotionals.length / devotionalsPerPage)}
              </Text>
              
              <Pressable
                onPress={() => setCurrentPage(Math.min(Math.ceil(pastDevotionals.length / devotionalsPerPage) - 1, currentPage + 1))}
                disabled={currentPage >= Math.ceil(pastDevotionals.length / devotionalsPerPage) - 1}
                style={{
                  padding: 8,
                  opacity: currentPage >= Math.ceil(pastDevotionals.length / devotionalsPerPage) - 1 ? 0.3 : 1,
                }}
              >
                <Ionicons name="chevron-forward" size={24} color="#D1FF43" />
              </Pressable>
            </View>
          )}
        </View>

        {/* Download Full Devotional Button */}
        <View className="px-6 mb-8">
          <Pressable
            onPress={handleDownloadDevotional}
            className="bg-[#D1FF43] rounded-2xl p-5 items-center"
          >
            <View className="flex-row items-center">
              <Ionicons name="download-outline" size={20} color="#000000" style={{ marginRight: 8 }} />
              <Text className="text-black text-base font-bold">
                Download the Full Devotional
              </Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>

      {/* Devotional Modal for Today */}
      <DevotionalModal
        visible={showDevotionalModal}
        devotional={selectedDevotional}
        onClose={() => setShowDevotionalModal(false)}
        onJournalPress={handleJournalNavigation}
      />
    </SafeAreaView>
  );
}