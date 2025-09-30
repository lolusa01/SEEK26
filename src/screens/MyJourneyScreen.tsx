import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ImageBackground,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAppStore } from "../state/appStore";
import LoginCalendar from "../components/LoginCalendar";

export default function MyJourneyScreen({ navigation }: any) {
  const {
    currentStreak,
    longestStreak,
    loginDates,
    currentWeek,
    fastingItems,
    journalEntries,
    devotionals,
    savedResources,
    updateJournalEntry,
    deleteJournalEntry,
    unsaveResource,
  } = useAppStore();

  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  const [editedContent, setEditedContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const entriesPerPage = 3;

  const handleCardPress = (entry: any) => {
    if (entry.isGeneral) {
      // General entry
      setSelectedEntry({ 
        ...entry, 
        theme: entry.title || "Personal Reflection",
        journalPrompt: null, // No prompt for general entries
      });
    } else {
      // Devotional entry
      const devotional = devotionals.find(d => d.day === entry.devotionalDay);
      setSelectedEntry({ 
        ...entry, 
        theme: devotional?.theme || `Day ${entry.devotionalDay}`,
        journalPrompt: devotional?.journalPrompt || "",
      });
    }
    setEditedContent(entry.content);
    setIsEditing(false);
  };

  const handleSaveEdit = () => {
    if (selectedEntry) {
      updateJournalEntry(selectedEntry.id, editedContent, selectedEntry.title);
      setSelectedEntry({ ...selectedEntry, content: editedContent });
      setIsEditing(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Entry",
      "Are you sure you want to delete this journal entry?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            if (selectedEntry) {
              deleteJournalEntry(selectedEntry.id);
              setSelectedEntry(null);
            }
          },
        },
      ]
    );
  };

  const handleWriteEntry = () => {
    navigation.navigate("Journal");
  };

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === "newest" ? "oldest" : "newest");
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const renderEntryCard = (entry: any) => {
    const devotional = devotionals.find(d => d.day === entry.devotionalDay);
    const isGeneral = entry.isGeneral;
    
    return (
      <Pressable
        key={entry.id}
        onPress={() => handleCardPress(entry)}
        style={{ 
          backgroundColor: isGeneral ? "#1a1a1a" : "#1f2937",
          borderRadius: 12,
          padding: 16,
          marginBottom: 12,
        }}
      >
        {/* Entry Type Badge */}
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
          <Ionicons 
            name={isGeneral ? "create-outline" : "book-outline"} 
            size={16} 
            color={isGeneral ? "#D1FF43" : "#FFFFFF"} 
          />
          <Text 
            style={{ 
              color: isGeneral ? "#D1FF43" : "#FFFFFF",
              fontSize: 12,
              fontWeight: "600",
              marginLeft: 4,
              textTransform: "uppercase",
              letterSpacing: 1,
            }}
          >
            {isGeneral ? "PERSONAL" : "DEVOTIONAL"}
          </Text>
        </View>
        
        <Text 
          style={{ color: "white", fontSize: 18, fontWeight: "600", marginBottom: 8 }}
          numberOfLines={2}
        >
          {isGeneral 
            ? (entry.title || "Personal Reflection")
            : (devotional?.theme || `Day ${entry.devotionalDay}`)
          }
        </Text>
        <Text style={{ color: "#9CA3AF", fontSize: 14 }} numberOfLines={3}>
          {entry.content}
        </Text>
        <Text style={{ color: "#6B7280", fontSize: 12, marginTop: 12 }}>
          {formatDate(entry.createdAt)}
        </Text>
      </Pressable>
    );
  };

  // Filter and add missing IDs to legacy entries
  const validEntries = journalEntries.map(entry => {
    // If entry doesn't have an ID, generate one from devotionalDay or timestamp
    if (!entry.id) {
      return {
        ...entry,
        id: entry.devotionalDay ? `legacy-day-${entry.devotionalDay}` : `legacy-${Date.now()}-${Math.random()}`,
        isGeneral: entry.isGeneral ?? false, // Default to false if undefined
      };
    }
    return entry;
  });
  
  // Sort journal entries
  const sortedEntries = [...validEntries].sort((a, b) => {
    if (sortOrder === "newest") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    } else {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
  });

  // Group fasting items by category
  const groupedItems = {
    Food: fastingItems.filter((item) => item.category === "Food"),
    Finances: fastingItems.filter((item) => item.category === "Finances"),
    Focus: fastingItems.filter((item) => item.category === "Focus"),
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Food":
        return "#E15F24";
      case "Finances":
        return "#EDC236";
      case "Focus":
        return "#3D83A2";
      default:
        return "#D1FF43";
    }
  };

  const getResourceCategoryColor = (category: string) => {
    switch (category) {
      case "Article":
        return "#E15F24";
      case "Media":
        return "#871A5B";
      case "Guide":
        return "#EDC236";
      case "Recipe":
        return "#3D83A2";
      default:
        return "#D1FF43";
    }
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
          <Text className="text-white text-2xl font-bold">My Journey</Text>
        </View>

        {/* Login Calendar */}
        <View className="px-6 mb-6">
          <LoginCalendar loginDates={loginDates} />
        </View>

        {/* Streak Cards */}
        <View className="px-6 mb-8">
          <View className="flex-row space-x-3">
            <View className="flex-1 bg-gray-900 rounded-xl p-4 items-center border-2 border-white">
              <Ionicons name="flame" size={32} color="#E15F24" />
              <Text className="text-white text-3xl font-bold mt-2">
                {currentStreak}
              </Text>
              <Text className="text-gray-400 text-xs mt-1 uppercase tracking-wide">
                Current Streak
              </Text>
            </View>

            <View className="flex-1 bg-gray-900 rounded-xl p-4 items-center border-2 border-white">
              <Ionicons name="flame" size={32} color="#EDC236" />
              <Text className="text-white text-3xl font-bold mt-2">
                {longestStreak}
              </Text>
              <Text className="text-gray-400 text-xs mt-1 uppercase tracking-wide">
                Longest Streak
              </Text>
            </View>
          </View>
        </View>

        {/* Your Fast Section */}
        <View className="px-6 mb-8">
          <View className="bg-gray-900 rounded-2xl p-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-white text-lg font-bold uppercase tracking-wide">
                YOUR FAST
              </Text>
              <View className="bg-[#871A5B] rounded-full px-3 py-1">
                <Text className="text-white text-sm font-bold">Week {currentWeek}</Text>
              </View>
            </View>

            <Text className="text-gray-400 text-sm mb-6">
              Progressive fasting items you&apos;re giving up during your SEEK journey
            </Text>

            {/* Food Category */}
            {groupedItems.Food.length > 0 && (
              <View className="mb-6">
                <View className="flex-row items-center mb-3">
                  <View
                    className="w-1 h-6 rounded-full mr-3"
                    style={{ backgroundColor: getCategoryColor("Food") }}
                  />
                  <Text className="text-white text-lg font-semibold">Food</Text>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: 0 }}
                >
                  {groupedItems.Food.map((item) => (
                    <View key={item.id} className="mr-4 items-center" style={{ minWidth: 80 }}>
                      <View
                        className="w-14 h-14 rounded-full items-center justify-center mb-2"
                        style={{
                          backgroundColor: getCategoryColor("Food"),
                          paddingTop: 3,
                        }}
                      >
                        <Ionicons name={item.icon as any} size={22} color="white" />
                      </View>
                      <Text className="text-xs text-center font-medium text-white">
                        {item.name}
                      </Text>
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Finances Category */}
            {groupedItems.Finances.length > 0 && (
              <View className="mb-6">
                <View className="flex-row items-center mb-3">
                  <View
                    className="w-1 h-6 rounded-full mr-3"
                    style={{ backgroundColor: getCategoryColor("Finances") }}
                  />
                  <Text className="text-white text-lg font-semibold">Finances</Text>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: 0 }}
                >
                  {groupedItems.Finances.map((item) => (
                    <View key={item.id} className="mr-4 items-center" style={{ minWidth: 80 }}>
                      <View
                        className="w-14 h-14 rounded-full items-center justify-center mb-2"
                        style={{
                          backgroundColor: getCategoryColor("Finances"),
                          paddingTop: 3,
                        }}
                      >
                        <Ionicons name={item.icon as any} size={22} color="white" />
                      </View>
                      <Text className="text-xs text-center font-medium text-white">
                        {item.name}
                      </Text>
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Focus Category */}
            {groupedItems.Focus.length > 0 && (
              <View>
                <View className="flex-row items-center mb-3">
                  <View
                    className="w-1 h-6 rounded-full mr-3"
                    style={{ backgroundColor: getCategoryColor("Focus") }}
                  />
                  <Text className="text-white text-lg font-semibold">Focus</Text>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: 0 }}
                >
                  {groupedItems.Focus.map((item) => (
                    <View key={item.id} className="mr-4 items-center" style={{ minWidth: 80 }}>
                      <View
                        className="w-14 h-14 rounded-full items-center justify-center mb-2"
                        style={{
                          backgroundColor: getCategoryColor("Focus"),
                          paddingTop: 3,
                        }}
                      >
                        <Ionicons name={item.icon as any} size={22} color="white" />
                      </View>
                      <Text className="text-xs text-center font-medium text-white">
                        {item.name}
                      </Text>
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>
        </View>

        {/* Reflections Section */}
        <View className="px-6 mb-8">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-white text-lg font-bold uppercase tracking-wide">
              REFLECTIONS
            </Text>
            <View className="flex-row items-center space-x-2">
              <Pressable onPress={toggleSortOrder} className="p-2">
                <Ionicons
                  name={sortOrder === "newest" ? "arrow-down" : "arrow-up"}
                  size={24}
                  color="#D1FF43"
                />
              </Pressable>
            </View>
          </View>

          <View>
            {/* Journal Entry Cards */}
            {sortedEntries.length > 0 ? (
              <View style={{ marginBottom: 16 }}>
                {sortedEntries
                  .slice(currentPage * entriesPerPage, (currentPage + 1) * entriesPerPage)
                  .map(renderEntryCard)}
                
                {/* Pagination Controls */}
                {sortedEntries.length > entriesPerPage && (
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
                      {currentPage + 1} / {Math.ceil(sortedEntries.length / entriesPerPage)}
                    </Text>
                    
                    <Pressable
                      onPress={() => setCurrentPage(Math.min(Math.ceil(sortedEntries.length / entriesPerPage) - 1, currentPage + 1))}
                      disabled={currentPage >= Math.ceil(sortedEntries.length / entriesPerPage) - 1}
                      style={{
                        padding: 8,
                        opacity: currentPage >= Math.ceil(sortedEntries.length / entriesPerPage) - 1 ? 0.3 : 1,
                      }}
                    >
                      <Ionicons name="chevron-forward" size={24} color="#D1FF43" />
                    </Pressable>
                  </View>
                )}
              </View>
            ) : (
              <View className="bg-gray-900 rounded-xl p-8 items-center mb-4">
                <Ionicons name="book-outline" size={48} color="#666666" />
                <Text className="text-gray-400 text-center mt-4">
                  No journal entries yet. Start writing to track your spiritual journey!
                </Text>
              </View>
            )}
            
            {/* Write Entry Button */}
            <Pressable
              onPress={handleWriteEntry}
              className="bg-[#D1FF43] rounded-xl p-4 items-center"
            >
              <Text className="text-black text-base font-bold uppercase tracking-wide">
                Write an Entry
              </Text>
            </Pressable>
          </View>
        </View>

        {/* My Resources Section */}
        {savedResources.length > 0 && (
          <View className="px-6 mb-8">
            <Text className="text-white text-lg font-bold uppercase tracking-wide mb-4">
              MY RESOURCES
            </Text>
            <View>
              {savedResources.map((resource) => (
                <Pressable
                  key={resource.id}
                  onPress={() => navigation.navigate("Resources")}
                  className="mb-3 rounded-2xl overflow-hidden"
                >
                  <ImageBackground
                    source={{ uri: resource.imageUrl }}
                    className="h-32"
                  >
                    <LinearGradient
                      colors={["transparent", "rgba(0,0,0,0.8)"]}
                      className="absolute inset-0"
                      start={{ x: 0.5, y: 0 }}
                      end={{ x: 0.5, y: 1 }}
                    />
                    <View className="flex-1 p-4 justify-between">
                      <View className="self-start px-2 py-1 rounded-full" style={{ backgroundColor: getResourceCategoryColor(resource.category) }}>
                        <Text className="text-white text-xs font-semibold uppercase">
                          {resource.category}
                        </Text>
                      </View>
                      <View className="flex-row justify-between items-end">
                        <View className="flex-1 mr-2">
                          <Text className="text-white text-lg font-bold" numberOfLines={2}>
                            {resource.title}
                          </Text>
                        </View>
                        <Pressable
                          onPress={(e) => {
                            e.stopPropagation();
                            unsaveResource(resource.id);
                          }}
                          className="bg-black/50 rounded-full p-2"
                        >
                          <Ionicons name="trash-outline" size={18} color="#E15F24" />
                        </Pressable>
                      </View>
                    </View>
                  </ImageBackground>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Journal Entry Modal */}
      <Modal
        visible={selectedEntry !== null}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View className="flex-1 bg-black">
          <SafeAreaView className="flex-1">
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : "height"}
              className="flex-1"
            >
              {/* Header */}
              <View className="px-6 pt-4 pb-2 flex-row justify-between items-center">
                <Pressable onPress={() => setSelectedEntry(null)} className="p-2">
                  <Ionicons name="close" size={28} color="white" />
                </Pressable>
                <View className="flex-row space-x-4">
                  {isEditing ? (
                    <Pressable onPress={handleSaveEdit} className="p-2">
                      <Text className="text-[#D1FF43] text-base font-semibold">Save</Text>
                    </Pressable>
                  ) : (
                    <>
                      <Pressable onPress={() => setIsEditing(true)} className="p-2">
                        <Text className="text-[#D1FF43] text-base font-semibold">Edit</Text>
                      </Pressable>
                      <Pressable onPress={handleDelete} className="p-2">
                        <Text className="text-red-500 text-base font-semibold">Delete</Text>
                      </Pressable>
                    </>
                  )}
                </View>
              </View>

              <ScrollView className="flex-1 px-6" keyboardShouldPersistTaps="handled">
                <Text className="text-[#D1FF43] text-2xl font-bold mb-2">
                  {selectedEntry?.theme}
                </Text>
                <Text className="text-gray-400 text-sm mb-6">
                  {selectedEntry && formatDate(selectedEntry.createdAt)}
                </Text>

                {/* Journal Prompt */}
                {selectedEntry?.journalPrompt && (
                  <View className="bg-gray-900 rounded-xl p-4 mb-6">
                    <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
                      <Ionicons name="book-outline" size={16} color="#FFFFFF" />
                      <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "600", marginLeft: 4, textTransform: "uppercase", letterSpacing: 1 }}>
                        Reflection Prompt
                      </Text>
                    </View>
                    <Text className="text-white text-base leading-6">
                      {selectedEntry.journalPrompt}
                    </Text>
                  </View>
                )}

                {isEditing ? (
                  <View className="mb-6">
                    {/* WYSIWYG Toolbar */}
                    <View className="flex-row bg-gray-800 rounded-t-xl px-4 py-3 space-x-3 border-b border-gray-700">
                      <Pressable
                        onPress={() => setIsBold(!isBold)}
                        className="px-3 py-2 rounded-lg"
                        style={{ backgroundColor: isBold ? "#D1FF43" : "transparent" }}
                      >
                        <Text 
                          className="font-bold text-base"
                          style={{ color: isBold ? "#000" : "#D1FF43" }}
                        >
                          B
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => setIsItalic(!isItalic)}
                        className="px-3 py-2 rounded-lg"
                        style={{ backgroundColor: isItalic ? "#D1FF43" : "transparent" }}
                      >
                        <Text 
                          className="italic text-base"
                          style={{ color: isItalic ? "#000" : "#D1FF43" }}
                        >
                          I
                        </Text>
                      </Pressable>
                    </View>
                    
                    {/* Text Input */}
                    <View className="bg-gray-900 rounded-b-xl p-4">
                      <TextInput
                        value={editedContent}
                        onChangeText={setEditedContent}
                        placeholder="Write your reflection..."
                        placeholderTextColor="#666666"
                        multiline
                        numberOfLines={20}
                        textAlignVertical="top"
                        className="text-white text-base leading-7 min-h-[400px]"
                        style={{ 
                          fontSize: 16, 
                          lineHeight: 24,
                          fontWeight: isBold ? "bold" : "normal",
                          fontStyle: isItalic ? "italic" : "normal",
                        }}
                      />
                    </View>
                  </View>
                ) : (
                  <View className="bg-gray-900 rounded-xl p-6">
                    <Text className="text-white text-base leading-7">
                      {selectedEntry?.content}
                    </Text>
                  </View>
                )}
              </ScrollView>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}