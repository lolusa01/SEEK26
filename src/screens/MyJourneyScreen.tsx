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

// Full resource data (matching ResourcesScreen)
const fullResourcesData = [
  {
    id: "1",
    title: "The Spiritual Discipline of Fasting",
    category: "Article" as const,
    description: "Understanding the biblical foundations and practical applications of fasting in modern life.",
    imageUrl: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=400&h=300&fit=crop",
    content: "Fasting is more than just abstaining from food. It is a spiritual discipline that has been practiced for thousands of years by people seeking to draw closer to God.\n\nIn the Bible, fasting is often accompanied by prayer and is used as a way to humble oneself before God, seek His will, and demonstrate dependence on Him rather than on physical sustenance.\n\nWhen we fast, we create space in our lives—both physically and spiritually—for God to work. We remove distractions and appetites that can crowd out our awareness of His presence.\n\nModern fasting can take many forms: from traditional food fasts to fasting from technology, entertainment, or other comforts that have become dependencies in our lives.\n\nThe key is not the specific thing we give up, but the posture of our heart as we do so. Are we seeking God? Are we making room for Him to speak? Are we acknowledging our need for Him above all else?\n\nAs you continue your SEEK journey, remember that fasting is not about earning God's favor—it's about positioning yourself to receive what He is already offering: His presence, His wisdom, and His peace.",
  },
  {
    id: "2",
    title: "Prayer and Meditation Guide",
    category: "Guide" as const,
    description: "A comprehensive guide to deepening your prayer life and developing a meditation practice.",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop",
    content: "STEP 1: Find Your Sacred Space\nIdentify a quiet place where you can pray without interruption. This could be a corner of your room, a favorite chair, or even a spot outdoors.\n\nSTEP 2: Set a Regular Time\nConsistency is key. Whether it's morning, midday, or evening, establishing a routine helps make prayer a natural part of your day.\n\nSTEP 3: Start with Gratitude\nBegin by thanking God for His blessings. Gratitude shifts our perspective and opens our hearts to His presence.\n\nSTEP 4: Confession and Honesty\nBring your struggles, failures, and fears to God. He already knows them—confession is for our benefit, not His.\n\nSTEP 5: Intercession\nPray for others—family, friends, community, and even those who have hurt you.\n\nSTEP 6: Listen\nPrayer is not just talking—it's listening. Spend time in silence, allowing God to speak to your heart.\n\nSTEP 7: Meditate on Scripture\nChoose a verse or passage and slowly read it multiple times. Ask God what He wants to reveal to you through His Word.\n\nRemember: There is no 'perfect' way to pray. God desires your authentic heart more than your perfect words.",
  },
  {
    id: "3",
    title: "Breaking Free from Distractions",
    category: "Media" as const,
    description: "Learn practical strategies to minimize distractions and create space for spiritual growth.",
    imageUrl: "https://images.unsplash.com/photo-1544273677-4c35a72e0d2a?w=400&h=300&fit=crop",
    duration: "12:45",
    mediaEmbedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    content: "In today's hyper-connected world, distractions are everywhere. Our phones buzz with notifications, our minds race with to-do lists, and we rarely experience true stillness.\n\nThis video explores practical strategies for creating margin in your life and protecting your attention for what matters most.\n\nWatch the video above to learn how to identify your biggest distractions and develop habits that lead to a more focused, intentional life.",
  },
  {
    id: "4",
    title: "Healthy Fasting Smoothie Bowl",
    category: "Recipe" as const,
    description: "A nutrient-dense breakfast to break your fast gently and nourish your body.",
    imageUrl: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=400&h=300&fit=crop",
    content: "INGREDIENTS:\n- 1 frozen banana\n- 1 cup frozen mixed berries\n- 1/2 cup almond milk\n- 1 tbsp almond butter\n- 1 tsp honey\n- Handful of spinach (optional)\n\nTOPPINGS:\n- Fresh berries\n- Sliced almonds\n- Chia seeds\n- Coconut flakes\n- Granola\n\nINSTRUCTIONS:\n1. Add frozen banana, berries, almond milk, almond butter, honey, and spinach to a blender.\n2. Blend on high until smooth and creamy. The consistency should be thick like soft-serve ice cream.\n3. Pour into a bowl.\n4. Arrange your favorite toppings on top.\n5. Enjoy immediately!\n\nWHY THIS RECIPE:\nWhen breaking a fast, it's important to ease back into eating with gentle, nutrient-rich foods. This smoothie bowl provides natural sugars, fiber, healthy fats, and protein to energize your body without overwhelming your digestive system.\n\nThe combination of fruits provides quick energy, while the almond butter offers sustained fuel. The toppings add texture and additional nutrients to start your day right.",
  },
  {
    id: "5",
    title: "Gratitude: Transforming Your Perspective",
    category: "Media" as const,
    description: "A conversation about cultivating gratitude and how it changes the way we see the world.",
    imageUrl: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=400&h=300&fit=crop",
    duration: "28:30",
    mediaEmbedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    content: "Gratitude is more than just saying 'thank you.' It's a fundamental shift in how we see our lives and circumstances.\n\nIn this podcast episode, we explore:\n- Why gratitude is scientifically proven to improve mental health\n- How gratitude transforms our relationship with God\n- Practical ways to cultivate a grateful heart\n- The difference between toxic positivity and genuine gratitude\n\nListen to the full episode above.",
  },
  {
    id: "6",
    title: "Simple Quinoa and Vegetable Bowl",
    category: "Recipe" as const,
    description: "A light, nourishing meal perfect for your fasting season.",
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    content: "INGREDIENTS:\n- 1 cup quinoa\n- 2 cups vegetable broth\n- 1 cup roasted chickpeas\n- 1 cup cherry tomatoes, halved\n- 1 cucumber, diced\n- 1/4 red onion, thinly sliced\n- 1 avocado, sliced\n- 2 cups mixed greens\n- Lemon tahini dressing\n\nDRESSING:\n- 3 tbsp tahini\n- 2 tbsp lemon juice\n- 1 clove garlic, minced\n- Water to thin\n- Salt and pepper to taste\n\nINSTRUCTIONS:\n1. Cook quinoa in vegetable broth according to package directions. Let cool.\n2. Roast chickpeas with olive oil, salt, and paprika at 400°F for 20 minutes.\n3. Prepare all vegetables and arrange in a bowl over mixed greens.\n4. Top with quinoa and roasted chickpeas.\n5. Whisk together dressing ingredients until smooth.\n6. Drizzle dressing over bowl and enjoy!\n\nNUTRITION BENEFITS:\nThis bowl is packed with plant-based protein, fiber, and healthy fats. It's filling without being heavy, making it ideal for maintaining energy during your fast.",
  },
  {
    id: "7",
    title: "Financial Stewardship Principles",
    category: "Guide" as const,
    description: "Biblical principles for managing money, giving generously, and finding contentment.",
    imageUrl: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=400&h=300&fit=crop",
    content: "PRINCIPLE 1: Everything Belongs to God\nWe are not owners but stewards of what God has entrusted to us. This mindset shift changes everything about how we handle money.\n\nPRINCIPLE 2: Give First\nHonor God with the firstfruits of your income, not the leftovers. Giving first requires faith and demonstrates trust.\n\nPRINCIPLE 3: Avoid Debt When Possible\nDebt creates bondage. While not all debt is sin, living below your means and avoiding unnecessary debt leads to financial freedom.\n\nPRINCIPLE 4: Save and Plan\nProverbs tells us to learn from the ant who stores up for winter. Saving demonstrates wisdom and prepares us for future needs.\n\nPRINCIPLE 5: Live with Contentment\nThe love of money is the root of evil. Learn to be content with what you have while working diligently.\n\nPRINCIPLE 6: Be Generous\nGod loves a cheerful giver. Look for opportunities to bless others with what He has given you.\n\nRemember: Financial fasting isn't just about spending less—it's about examining our heart's relationship with money and trusting God as our provider.",
  },
  {
    id: "8",
    title: "Finding Purpose in This Season",
    category: "Media" as const,
    description: "Understanding God's calling for your life and walking in your unique purpose.",
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
    duration: "18:22",
    mediaEmbedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    content: "Many people struggle with the question: 'What is my purpose?'\n\nBut perhaps the better question is: 'What is God calling me to in THIS season?'\n\nPurpose is not always a grand, lifetime calling. Sometimes it's simply being faithful in the small things right in front of you.\n\nThis message explores:\n- How to discern God's voice\n- The difference between your calling and your career\n- Why seasons matter\n- How to be faithful when you can't see the big picture\n\nWatch the full message above.",
  },
  {
    id: "9",
    title: "The Practice of Stillness",
    category: "Article" as const,
    description: "How to cultivate quiet moments with God in a noisy, distracted world.",
    imageUrl: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=400&h=300&fit=crop",
    content: "Be still and know that I am God. - Psalm 46:10\n\nIn our modern world, stillness has become a rare commodity. We fill every silence with noise—podcasts, music, scrolling, notifications.\n\nBut God invites us to something different: stillness.\n\nStillness is not emptiness. It's not boredom. It's the active practice of being present with God without agenda, without distraction, without words.\n\nHOW TO PRACTICE STILLNESS:\n\n1. Start Small\nBegin with just 5 minutes. Set a timer and sit in silence. Notice your thoughts but don't engage them. Return your attention to God's presence.\n\n2. Choose a Focus\nSome find it helpful to focus on their breath, a simple prayer phrase, or an image of Jesus. This gives the mind an anchor.\n\n3. Expect Resistance\nYour mind will wander. You'll feel restless. This is normal. Don't judge yourself—simply return to stillness.\n\n4. Be Consistent\nLike any practice, stillness becomes easier with repetition. Daily practice, even briefly, is better than occasional long sessions.\n\n5. Release Expectations\nStillness is not about having profound experiences or hearing God's voice audibly. It's about showing up and being available.\n\nIn time, you'll discover that stillness is not the absence of something but the presence of Someone. In the quiet, God meets us.",
  },
];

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

  const handleResourcePress = (resourceId: string) => {
    const fullResource = fullResourcesData.find(r => r.id === resourceId);
    if (fullResource) {
      setSelectedResource(fullResource);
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