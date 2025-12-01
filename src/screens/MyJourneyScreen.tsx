import React, { useState, useEffect } from "react";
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
  Dimensions,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useAppStore } from "../state/appStore";
import LoginCalendar from "../components/LoginCalendar";
import { WebView } from "react-native-webview";
import * as Haptics from "expo-haptics";
import { getCumulativePresetItems, getActionItemsForWeek } from "../utils/fastingIcons";
import { getCurrentWeek } from "../utils/fastDayCalculations";
import { supabase } from "../api/supabase";
import ProfileDrawer from "../components/ProfileDrawer";
import PreFastCountdown from "../components/PreFastCountdown";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

/**
 * Parse date string in local timezone (prevents UTC offset issues)
 */
const parseLocalDate = (dateString: string): Date => {
  // Split the date string (format: YYYY-MM-DD)
  const [year, month, day] = dateString.split('-').map(Number);
  // Create date in local timezone at midnight (month is 0-indexed)
  return new Date(year, month - 1, day, 0, 0, 0, 0);
};

/**
 * Check if fast has started (comparing dates at midnight only, not time of day)
 */
const hasFastStarted = (fastStartDate: string): boolean => {
  const startDate = parseLocalDate(fastStartDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Reset to midnight for date-only comparison
  return startDate <= today; // Fast has started if start date is today or in the past
};

export default function MyJourneyScreen({ navigation }: any) {
  const {
    user,
    currentStreak,
    longestStreak,
    loginDates,
    fastingItems,
    journalEntries,
    journalHasMore,
    journalLoading,
    loadJournalEntries,
    devotionals,
    savedResources,
    updateJournalEntry,
    deleteJournalEntry,
    unsaveResource,
    saveResource,
    isResourceSaved,
    fastConfig,
    fastStartDate,
    setUser,
  } = useAppStore();

  // Calculate current week dynamically based on fast start date
  const currentWeek = getCurrentWeek(fastStartDate);

  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  const [editedContent, setEditedContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [selectedResource, setSelectedResource] = useState<any>(null);
  const [showSavedMessage, setShowSavedMessage] = useState(false);
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const entriesPerPage = 3;

  useEffect(() => {
    // Get user email
    const getUserEmail = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser?.email) {
        setUserEmail(authUser.email);
      }
    };
    getUserEmail();
  }, []);

  // Entries come pre-sorted from API (newest first)
  // Only re-sort if user wants oldest first
  const sortedEntries = sortOrder === "oldest"
    ? [...journalEntries].reverse()
    : journalEntries;

  // Load more entries when reaching last page
  useEffect(() => {
    const totalPages = Math.ceil(sortedEntries.length / entriesPerPage);
    const isOnLastPage = currentPage === totalPages - 1;

    if (isOnLastPage && journalHasMore && !journalLoading) {
      loadJournalEntries(true);
    }
  }, [currentPage, sortedEntries.length, journalHasMore, journalLoading, loadJournalEntries, entriesPerPage]);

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

  // Paginate entries
  const displayEntries = sortedEntries.slice(
    currentPage * entriesPerPage,
    (currentPage + 1) * entriesPerPage
  );

  // Total pages calculation
  const totalPages = Math.ceil(sortedEntries.length / entriesPerPage);
  const hasNavigation = sortedEntries.length > entriesPerPage || journalHasMore;

  // Group fasting items by week (newest first), then by category
  const itemsByWeek: { [week: number]: { Food: any[], Finances: any[], Focus: any[] } } = {};
  
  fastingItems.forEach((item) => {
    if (!itemsByWeek[item.week]) {
      itemsByWeek[item.week] = { Food: [], Finances: [], Focus: [] };
    }
    itemsByWeek[item.week][item.category].push(item);
  });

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

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Article":
        return "document-text";
      case "Media":
        return "play-circle";
      case "Guide":
        return "compass";
      case "Recipe":
        return "restaurant";
      default:
        return "folder";
    }
  };

  const handleResourcePress = async (resourceId: string) => {
    // Fetch the full resource from Supabase
    try {
      const { data, error } = await supabase
        .from("resources")
        .select("*")
        .eq("id", resourceId)
        .single();

      if (error) {
        if (__DEV__) {
          console.error("Error fetching resource:", error);
        }
        Alert.alert("Error", "Unable to load resource. Please try again.");
        return;
      }

      if (data) {
        // Transform Supabase resource to app format
        const fullResource = {
          id: data.id,
          title: data.title,
          category: data.category as "Guide" | "Article" | "Media" | "Recipe" | "Downloads",
          description: data.description,
          imageUrl: data.image_url,
          content: data.content,
          mediaEmbedUrl: data.media_embed_url,
          duration: data.duration,
          downloadUrl: data.download_url,
          fileType: data.file_type,
          fileSize: data.file_size,
        };
        setSelectedResource(fullResource);
      }
    } catch (err) {
      if (__DEV__) {
        console.error("Error in handleResourcePress:", err);
      }
      Alert.alert("Error", "Unable to load resource. Please try again.");
    }
  };

  const handleSaveToggle = async () => {
    if (!selectedResource) return;
    
    if (isResourceSaved(selectedResource.id)) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      unsaveResource(selectedResource.id);
      setSelectedResource(null); // Close modal after unsaving
    } else {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      saveResource({
        id: selectedResource.id,
        title: selectedResource.title,
        category: selectedResource.category,
        description: selectedResource.description,
        imageUrl: selectedResource.imageUrl,
        savedAt: new Date().toISOString(),
      });
      
      // Show saved message
      setShowSavedMessage(true);
      setTimeout(() => {
        setShowSavedMessage(false);
      }, 2000);
    }
  };

  const handleLogout = async () => {
    try {
      // Sign out from Supabase - AppNavigator will detect this and clear data
      await supabase.auth.signOut();
      if (__DEV__) {
      console.log("User logged out successfully");
      }
      
      // Navigation will be handled by AppNavigator auth state listener
    } catch (error) {
      if (__DEV__) {
      console.error("Logout error:", error);
      }
    }
  };

  const handleProfileImageChange = (imageUri: string) => {
    setUser({ profileImage: imageUri });
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Header with Profile */}
        <View className="px-6 py-4">
          <Pressable 
            onPress={() => setShowProfileDrawer(true)}
            className="flex-row items-center mb-4"
          >
            <View className="w-12 h-12 rounded-full bg-gray-700 items-center justify-center mr-3 overflow-hidden">
              {user.profileImage ? (
                <Image 
                  source={{ uri: user.profileImage }} 
                  style={{ width: 48, height: 48 }}
                />
              ) : (
                <Ionicons name="person" size={24} color="#D1FF43" />
              )}
            </View>
            <Text className="text-white text-xl font-medium">
              {user.firstName || "Friend"}&apos;s Journey
            </Text>
          </Pressable>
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

        {/* Your Fast Section - Updated for Preset Protocol */}
        <View className="px-6 mb-8">
          <View className="bg-gray-900 rounded-2xl p-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-white text-lg font-bold uppercase tracking-wide">
                YOUR FAST
              </Text>
              {hasFastStarted(fastStartDate) ? (
                <View className="bg-[#871A5B] rounded-full px-3 py-1">
                  <Text className="text-white text-sm font-bold">Week {currentWeek}</Text>
                </View>
              ) : null}
            </View>

            {/* Check if fast has started */}
            {!hasFastStarted(fastStartDate) ? (
              <>
                <Text className="text-white text-center text-base font-medium mb-2 uppercase tracking-wide">
                  YOUR FAST WILL BEGIN IN:
                </Text>
                <PreFastCountdown startDate={fastStartDate} />
              </>
            ) : (
              <>
                <Text className="text-gray-400 text-sm mb-6">
                  {fastConfig?.isPreset 
                    ? "Progressive fasting items you're giving up during your SEEK journey" 
                    : "Items you're fasting from during your SEEK journey"
                  }
                </Text>

                {/* Check if user has completed setup */}
                {!fastConfig?.hasCompletedSetup ? (
                  <Text className="text-gray-500 text-center py-8">
                    No fasting items yet. Complete your fast setup to begin.
                  </Text>
                ) : fastConfig?.isPreset ? (
              /* Preset Protocol Display */
              <>
                {/* Food Category - Preset */}
                {fastConfig.areas?.includes('food') && (
                  <View className="mb-5">
                    <View className="flex-row items-center mb-3">
                      <View
                        className="w-1 h-5 rounded-full mr-2"
                        style={{ backgroundColor: getCategoryColor("Food") }}
                      />
                      <Text className="text-white text-base font-semibold">Food</Text>
                    </View>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ paddingHorizontal: 0 }}
                    >
                      {getCumulativePresetItems('food', currentWeek, fastConfig.areas || []).map((item, index) => (
                        <View key={`food-${index}`} className="mr-4 items-center" style={{ minWidth: 75 }}>
                          <View
                            className="w-12 h-12 rounded-full items-center justify-center mb-2 relative"
                            style={{
                              backgroundColor: getCategoryColor("Food"),
                              paddingTop: 2,
                            }}
                          >
                            <Ionicons name={item.icon as any} size={20} color="white" />
                            {item.hasTimeLimit && (
                              <View className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#D1FF43] items-center justify-center">
                                <Ionicons name="hourglass-outline" size={12} color="#000000" />
                              </View>
                            )}
                          </View>
                          <Text className="text-xs text-center font-medium text-white" numberOfLines={2}>
                            {item.name}
                          </Text>
                        </View>
                      ))}
                    </ScrollView>
                  </View>
                )}

                {/* Financial Category - Preset */}
                {fastConfig.areas?.includes('financial') && (
                  <View className="mb-5">
                    <View className="flex-row items-center mb-3">
                      <View
                        className="w-1 h-5 rounded-full mr-2"
                        style={{ backgroundColor: getCategoryColor("Finances") }}
                      />
                      <Text className="text-white text-base font-semibold">Financial</Text>
                    </View>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ paddingHorizontal: 0 }}
                    >
                      {getCumulativePresetItems('financial', currentWeek, fastConfig.areas || []).map((item, index) => (
                        <View key={`financial-${index}`} className="mr-4 items-center" style={{ minWidth: 75 }}>
                          <View
                            className="w-12 h-12 rounded-full items-center justify-center mb-2 relative"
                            style={{
                              backgroundColor: getCategoryColor("Finances"),
                              paddingTop: 2,
                            }}
                          >
                            <Ionicons name={item.icon as any} size={20} color="white" />
                            {item.hasTimeLimit && (
                              <View className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#D1FF43] items-center justify-center">
                                <Ionicons name="hourglass-outline" size={12} color="#000000" />
                              </View>
                            )}
                          </View>
                          <Text className="text-xs text-center font-medium text-white" numberOfLines={2}>
                            {item.name}
                          </Text>
                        </View>
                      ))}
                    </ScrollView>
                  </View>
                )}

                {/* Focus Category - Preset */}
                {fastConfig.areas?.includes('focus') && (
                  <View className="mb-5">
                    <View className="flex-row items-center mb-3">
                      <View
                        className="w-1 h-5 rounded-full mr-2"
                        style={{ backgroundColor: getCategoryColor("Focus") }}
                      />
                      <Text className="text-white text-base font-semibold">Focus</Text>
                    </View>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ paddingHorizontal: 0 }}
                    >
                      {getCumulativePresetItems('focus', currentWeek, fastConfig.areas || []).map((item, index) => (
                        <View key={`focus-${index}`} className="mr-4 items-center" style={{ minWidth: 75 }}>
                          <View
                            className="w-12 h-12 rounded-full items-center justify-center mb-2 relative"
                            style={{
                              backgroundColor: getCategoryColor("Focus"),
                              paddingTop: 2,
                            }}
                          >
                            <Ionicons name={item.icon as any} size={20} color="white" />
                            {item.hasTimeLimit && (
                              <View className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#D1FF43] items-center justify-center">
                                <Ionicons name="hourglass-outline" size={12} color="#000000" />
                              </View>
                            )}
                          </View>
                          <Text className="text-xs text-center font-medium text-white" numberOfLines={2}>
                            {item.name}
                          </Text>
                        </View>
                      ))}
                    </ScrollView>
                  </View>
                )}

                {/* Action Items Section for Preset */}
                {getActionItemsForWeek(currentWeek, fastConfig.areas || []).length > 0 && (
                  <View className="mt-6 pt-6 border-t border-gray-700">
                    <Text className="text-white text-base font-bold mb-4">
                      Action Items This Week
                    </Text>
                    {getActionItemsForWeek(currentWeek, fastConfig.areas || []).map((action, index) => (
                      <View key={index} className="bg-black/30 rounded-xl p-4 mb-3 border border-gray-700">
                        <View className="flex-row items-start">
                          <View 
                            className="w-8 h-8 rounded-full items-center justify-center mr-3 mt-0.5"
                            style={{ backgroundColor: getCategoryColor(action.category === 'food' ? 'Food' : action.category === 'financial' ? 'Finances' : 'Focus') + '30' }}
                          >
                            <Ionicons 
                              name={action.icon as any} 
                              size={16} 
                              color={getCategoryColor(action.category === 'food' ? 'Food' : action.category === 'financial' ? 'Finances' : 'Focus')} 
                            />
                          </View>
                          <Text className="text-gray-300 text-sm leading-6 flex-1">
                            {action.text}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </>
            ) : (
              /* Custom Protocol Display - only show current week */
              !itemsByWeek[currentWeek] || 
              (itemsByWeek[currentWeek].Food.length === 0 && 
               itemsByWeek[currentWeek].Finances.length === 0 && 
               itemsByWeek[currentWeek].Focus.length === 0) ? (
                <Text className="text-gray-500 text-center py-8">
                  No fasting items for this week.
                </Text>
              ) : (
                <>
                  {(() => {
                    const weekItems = itemsByWeek[currentWeek];
                    const hasItems = weekItems.Food.length > 0 || weekItems.Finances.length > 0 || weekItems.Focus.length > 0;
                    
                    if (!hasItems) return null;
                    
                    return (
                      <View>
                        {/* Week Header */}
                        <View className="flex-row items-center justify-between mb-4 pb-2 border-b border-gray-700">
                          <Text className="text-[#D1FF43] text-sm font-bold uppercase tracking-wide">
                            Week {currentWeek}
                          </Text>
                          <View className="bg-[#D1FF43]/20 rounded-full px-2 py-1">
                            <Text className="text-[#D1FF43] text-xs font-semibold">Current Week</Text>
                          </View>
                        </View>

                      {/* Food Category */}
                      {weekItems.Food.length > 0 && (
                        <View className="mb-5">
                          <View className="flex-row items-center mb-3">
                            <View
                              className="w-1 h-5 rounded-full mr-2"
                              style={{ backgroundColor: getCategoryColor("Food") }}
                            />
                            <Text className="text-white text-base font-semibold">Food</Text>
                          </View>
                          <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{ paddingHorizontal: 0 }}
                          >
                            {weekItems.Food.map((item, index) => (
                              <View key={`food-${item.id}-${item.week}-${index}`} className="mr-4 items-center" style={{ minWidth: 75 }}>
                                <View
                                  className="w-12 h-12 rounded-full items-center justify-center mb-2"
                                  style={{
                                    backgroundColor: getCategoryColor("Food"),
                                    paddingTop: 2,
                                  }}
                                >
                                  <Ionicons name={item.icon as any} size={20} color="white" />
                                </View>
                                <Text className="text-xs text-center font-medium text-white" numberOfLines={2}>
                                  {item.name}
                                </Text>
                              </View>
                            ))}
                          </ScrollView>
                        </View>
                      )}

                      {/* Finances Category */}
                      {weekItems.Finances.length > 0 && (
                        <View className="mb-5">
                          <View className="flex-row items-center mb-3">
                            <View
                              className="w-1 h-5 rounded-full mr-2"
                              style={{ backgroundColor: getCategoryColor("Finances") }}
                            />
                            <Text className="text-white text-base font-semibold">Finances</Text>
                          </View>
                          <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{ paddingHorizontal: 0 }}
                          >
                            {weekItems.Finances.map((item, index) => (
                              <View key={`finances-${item.id}-${item.week}-${index}`} className="mr-4 items-center" style={{ minWidth: 75 }}>
                                <View
                                  className="w-12 h-12 rounded-full items-center justify-center mb-2"
                                  style={{
                                    backgroundColor: getCategoryColor("Finances"),
                                    paddingTop: 2,
                                  }}
                                >
                                  <Ionicons name={item.icon as any} size={20} color="white" />
                                </View>
                                <Text className="text-xs text-center font-medium text-white" numberOfLines={2}>
                                  {item.name}
                                </Text>
                              </View>
                            ))}
                          </ScrollView>
                        </View>
                      )}

                      {/* Focus Category */}
                      {weekItems.Focus.length > 0 && (
                        <View>
                          <View className="flex-row items-center mb-3">
                            <View
                              className="w-1 h-5 rounded-full mr-2"
                              style={{ backgroundColor: getCategoryColor("Focus") }}
                            />
                            <Text className="text-white text-base font-semibold">Focus</Text>
                          </View>
                          <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{ paddingHorizontal: 0 }}
                          >
                            {weekItems.Focus.map((item, index) => (
                              <View key={`focus-${item.id}-${item.week}-${index}`} className="mr-4 items-center" style={{ minWidth: 75 }}>
                                <View
                                  className="w-12 h-12 rounded-full items-center justify-center mb-2"
                                  style={{
                                    backgroundColor: getCategoryColor("Focus"),
                                    paddingTop: 2,
                                  }}
                                >
                                  <Ionicons name={item.icon as any} size={20} color="white" />
                                </View>
                                <Text className="text-xs text-center font-medium text-white" numberOfLines={2}>
                                  {item.name}
                                </Text>
                              </View>
                            ))}
                          </ScrollView>
                        </View>
                        )}
                      </View>
                    );
                  })()}
                  
                  {/* Action Items Section for Custom Protocol */}
                  {(() => {
                    const customActionItems = fastingItems
                      .filter(item => item.isAction === true && item.week === currentWeek && item.category === "Finances");
                    
                    if (customActionItems.length === 0) return null;
                    
                    return (
                      <View className="mt-6 pt-6 border-t border-gray-700">
                        <Text className="text-white text-base font-bold mb-4">
                          Action Items This Week
                        </Text>
                        {customActionItems.map((action) => (
                          <View key={action.id} className="bg-black/30 rounded-xl p-4 mb-3 border border-gray-700">
                            <View className="flex-row items-start">
                              <View 
                                className="w-8 h-8 rounded-full items-center justify-center mr-3 mt-0.5"
                                style={{ backgroundColor: getCategoryColor("Finances") + '30' }}
                              >
                                <Ionicons 
                                  name={action.icon as any} 
                                  size={16} 
                                  color={getCategoryColor("Finances")} 
                                />
                              </View>
                              <Text className="text-gray-300 text-sm leading-6 flex-1">
                                {action.name}
                              </Text>
                            </View>
                          </View>
                        ))}
                      </View>
                    );
                  })()}
                </>
              )
            )}
              </>
            )}
          </View>

          {/* Update Your Fast Button */}
          {fastConfig?.hasCompletedSetup && (
            <Pressable
              onPress={() => {
                navigation.getParent()?.getParent()?.navigate("FastEditSummary");
              }}
              className="bg-gray-800 border border-gray-700 rounded-xl py-4 mt-4"
            >
              <View className="flex-row items-center justify-center">
                <Ionicons name="settings-outline" size={20} color="#D1FF43" />
                <Text className="text-[#D1FF43] text-base font-semibold ml-2">
                  Update Your Fast
                </Text>
              </View>
            </Pressable>
          )}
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
            {journalEntries.length > 0 ? (
              <>
                <View style={{ marginBottom: 16 }}>
                  {displayEntries.map((entry) => renderEntryCard(entry))}
                </View>

                {/* Pagination Controls */}
                {hasNavigation && (
                  <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", marginBottom: 16 }}>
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
                      {currentPage + 1} / {journalHasMore ? `${totalPages}+` : totalPages}
                    </Text>

                    <Pressable
                      onPress={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage >= totalPages - 1 && !journalHasMore}
                      style={{
                        padding: 8,
                        opacity: (currentPage >= totalPages - 1 && !journalHasMore) ? 0.3 : 1,
                      }}
                    >
                      <Ionicons name="chevron-forward" size={24} color="#D1FF43" />
                    </Pressable>
                  </View>
                )}
              </>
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
            <View className="flex-row flex-wrap justify-between">
              {savedResources.map((resource) => (
                <Pressable
                  key={resource.id}
                  onPress={() => handleResourcePress(resource.id)}
                  className="w-[48%] rounded-xl mb-3 overflow-hidden"
                >
                  <ImageBackground
                    source={{ uri: resource.imageUrl }}
                    className="w-full h-40"
                  >
                    <LinearGradient
                      colors={["transparent", "rgba(0,0,0,0.85)"]}
                      className="absolute inset-0"
                      start={{ x: 0.5, y: 0 }}
                      end={{ x: 0.5, y: 1 }}
                    />
                    <View className="flex-1 p-4 justify-between">
                      <View 
                        className="self-start px-2 py-1 rounded-full" 
                        style={{ backgroundColor: getResourceCategoryColor(resource.category) }}
                      >
                        <Text className="text-white text-xs font-semibold uppercase">
                          {resource.category}
                        </Text>
                      </View>
                      <View>
                        <Text className="text-white text-sm font-bold" numberOfLines={2}>
                          {resource.title}
                        </Text>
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

      {/* Resource Modal */}
      <Modal
        visible={selectedResource !== null}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        {selectedResource && (
          <View className="flex-1 bg-black">
            {/* Saved Toast Notification */}
            {showSavedMessage && (
              <View 
                className="absolute top-0 left-0 right-0 z-50"
                style={{ paddingTop: 60 }}
              >
                <View className="mx-6 bg-[#D1FF43] rounded-2xl p-4 flex-row items-center shadow-lg">
                  <View className="bg-black/10 rounded-full p-2 mr-3">
                    <Ionicons name="checkmark-circle" size={24} color="#000000" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-black text-base font-bold">Saved to My Journey!</Text>
                    <Text className="text-black/70 text-sm">Find it in the My Journey section</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Header Image */}
            <ImageBackground
              source={{ uri: selectedResource.imageUrl }}
              style={{ height: SCREEN_HEIGHT * 0.4 }}
            >
              <LinearGradient
                colors={["rgba(0,0,0,0.4)", "rgba(0,0,0,0.8)"]}
                className="absolute inset-0"
              />
              <SafeAreaView className="flex-1">
                {/* Close Button - Positioned Absolutely */}
                <View className="absolute top-0 right-0 z-50" style={{ paddingTop: 50, paddingRight: 24 }}>
                  <Pressable
                    onPress={() => setSelectedResource(null)}
                    className="bg-black/50 rounded-full p-3"
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons name="close" size={28} color="white" />
                  </Pressable>
                </View>

                {/* Title and Category - Positioned at Bottom */}
                <View className="absolute bottom-0 left-0 right-0 p-6">
                  <View className="flex-row items-center mb-3">
                    <View
                      className="flex-row items-center px-3 py-1 rounded-full"
                      style={{ backgroundColor: getResourceCategoryColor(selectedResource.category) }}
                    >
                      <Ionicons
                        name={getCategoryIcon(selectedResource.category) as any}
                        size={14}
                        color="white"
                      />
                      <Text className="text-white text-xs font-semibold ml-1 uppercase">
                        {selectedResource.category}
                      </Text>
                    </View>
                    {selectedResource.duration && (
                      <View className="bg-black/50 px-3 py-1 rounded-full ml-2">
                        <Text className="text-white text-xs font-medium">
                          {selectedResource.duration}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text className="text-white text-3xl font-bold">
                    {selectedResource.title}
                  </Text>
                </View>
              </SafeAreaView>
            </ImageBackground>

            {/* Content */}
            <ScrollView
              className="flex-1"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 40 }}
            >
              <View className="px-6 py-6">
                {/* Media Embed */}
                {selectedResource.mediaEmbedUrl && (
                  <View className="mb-6 rounded-2xl overflow-hidden" style={{ height: 200 }}>
                    <WebView
                      source={{ uri: selectedResource.mediaEmbedUrl }}
                      allowsFullscreenVideo
                      mediaPlaybackRequiresUserAction
                    />
                  </View>
                )}

                {/* Description */}
                <Text className="text-gray-400 text-base leading-6 mb-6">
                  {selectedResource.description}
                </Text>

                {/* Full Content */}
                <Text className="text-white text-base leading-7">
                  {selectedResource.content}
                </Text>
              </View>
            </ScrollView>

            {/* Save/Unsave Button */}
            <SafeAreaView edges={["bottom"]} className="bg-black border-t border-gray-800">
              <View className="px-6 py-4">
                <Pressable 
                  onPress={handleSaveToggle}
                  className="rounded-full py-4 items-center"
                  style={{
                    backgroundColor: isResourceSaved(selectedResource.id) ? "#1f2937" : "#D1FF43",
                  }}
                >
                  <View className="flex-row items-center">
                    <Ionicons 
                      name={isResourceSaved(selectedResource.id) ? "checkmark-circle" : "bookmark-outline"} 
                      size={20} 
                      color={isResourceSaved(selectedResource.id) ? "#D1FF43" : "#000000"}
                      style={{ marginRight: 8 }}
                    />
                    <Text 
                      className="text-lg font-bold"
                      style={{ color: isResourceSaved(selectedResource.id) ? "#D1FF43" : "#000000" }}
                    >
                      {isResourceSaved(selectedResource.id) ? "Saved to My Resources" : "Save to My Resources"}
                    </Text>
                  </View>
                </Pressable>
              </View>
            </SafeAreaView>
          </View>
        )}
      </Modal>

      {/* Profile Drawer */}
      <ProfileDrawer
        visible={showProfileDrawer}
        onClose={() => setShowProfileDrawer(false)}
        userName={user.firstName || "Friend"}
        userEmail={userEmail}
        profileImage={user.profileImage}
        onMyFastPress={() => {
          setShowProfileDrawer(false);
          if (fastConfig?.hasCompletedSetup) {
            navigation.getParent()?.getParent()?.navigate("FastEditSummary");
          } else {
            navigation.getParent()?.getParent()?.navigate("FastWelcome");
          }
        }}
        onNotificationsPress={() => {
          setShowProfileDrawer(false);
          navigation.getParent()?.getParent()?.navigate("NotificationSettings");
        }}
        onEditProfilePress={() => {
          setShowProfileDrawer(false);
          // Navigate up two levels: MyJourneyStack -> TabNavigator -> RootStack
          navigation.getParent()?.getParent()?.navigate("ProfileEdit");
        }}
        onSettingsPress={() => {
          setShowProfileDrawer(false);
          // Navigate up two levels: MyJourneyStack -> TabNavigator -> RootStack
          navigation.getParent()?.getParent()?.navigate("Settings");
        }}
        onLogoutPress={handleLogout}
        onProfileImageChange={handleProfileImageChange}
      />
    </SafeAreaView>
  );
}