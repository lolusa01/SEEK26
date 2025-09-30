import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ImageBackground,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../state/appStore";
import DevotionalModal from "../components/DevotionalModal";

export default function DevotionalScreen({ navigation }: any) {
  const { devotionals, currentDayDevotional } = useAppStore();
  const [showDevotionalModal, setShowDevotionalModal] = useState(false);
  const [selectedDevotional, setSelectedDevotional] = useState(currentDayDevotional);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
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

  const handleJournalNavigation = () => {
    setShowDevotionalModal(false);
    navigation.navigate("Journal");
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

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Header */}
        <View className="px-6 py-4">
          <Text className="text-white text-3xl font-bold">Devotionals</Text>
        </View>

        {/* Today's Devotional Section */}
        <View className="px-6 mb-8">
          <Text className="text-white text-lg font-bold mb-4 uppercase tracking-wide">
            TODAY&apos;S DEVOTIONAL
          </Text>
          <Pressable
            onPress={handleTodayDevotionalPress}
            className="rounded-2xl overflow-hidden h-48"
          >
            <ImageBackground
              source={{
                uri: currentDayDevotional?.backgroundImage || "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop",
              }}
              className="flex-1 justify-end"
              imageStyle={{ opacity: 0.7 }}
            >
              <View className="absolute inset-0 bg-black/25" />
              <View className="p-6">
                <Text className="text-white text-2xl font-bold mb-2">
                  {currentDayDevotional?.theme}
                </Text>
                <Text className="text-white/90 text-sm leading-5 mb-1">
                  {currentDayDevotional?.scripture?.split(" - ")[1] || currentDayDevotional?.scripture}
                </Text>
                <Text className="text-white/70 text-xs">
                  {currentDayDevotional?.scripture?.split(" - ")[0] || ""}
                </Text>
              </View>
            </ImageBackground>
          </Pressable>
        </View>

        {/* Past Devotionals Section */}
        <View className="px-6 mb-8">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-white text-lg font-bold uppercase tracking-wide">
              PAST DEVOTIONALS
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
                    imageStyle={{ opacity: 0.7 }}
                  >
                    <View className="absolute inset-0 bg-black/40" />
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