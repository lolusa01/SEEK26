import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ImageBackground,
  Linking,
  Modal,
  Dimensions,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useAppStore } from "../state/appStore";
import { WebView } from "react-native-webview";
import * as Haptics from "expo-haptics";
import Autolink from "react-native-autolink";

// Components
import CountdownTimer from "../components/CountdownTimer";
import LoginCalendar from "../components/LoginCalendar";
import DevotionalModal from "../components/DevotionalModal";
import ProfileDrawer from "../components/ProfileDrawer";
import PreFastCountdown from "../components/PreFastCountdown";
import { supabase } from "../api/supabase";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface Resource {
  id: string;
  title: string;
  category: "Guide" | "Article" | "Media" | "Recipe";
  description: string;
  imageUrl: string;
  content: string;
  mediaEmbedUrl?: string;
  duration?: string;
  createdAt: string;
}

// Mock resources - matching ResourcesScreen with full content
const mockResources: Resource[] = [
  {
    id: "1",
    title: "The Spiritual Discipline of Fasting",
    category: "Article",
    description: "Understanding the biblical foundations and practical applications of fasting in modern life.",
    imageUrl: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=400&h=300&fit=crop",
    content: "Fasting is more than just abstaining from food. It is a spiritual discipline that has been practiced for thousands of years by people seeking to draw closer to God.\n\nIn the Bible, fasting is often accompanied by prayer and is used as a way to humble oneself before God, seek His will, and demonstrate dependence on Him rather than on physical sustenance.\n\nWhen we fast, we create space in our lives—both physically and spiritually—for God to work. We remove distractions and appetites that can crowd out our awareness of His presence.\n\nModern fasting can take many forms: from traditional food fasts to fasting from technology, entertainment, or other comforts that have become dependencies in our lives.\n\nThe key is not the specific thing we give up, but the posture of our heart as we do so. Are we seeking God? Are we making room for Him to speak? Are we acknowledging our need for Him above all else?\n\nAs you continue your SEEK journey, remember that fasting is not about earning God's favor—it's about positioning yourself to receive what He is already offering: His presence, His wisdom, and His peace.",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "2",
    title: "Prayer and Meditation Guide",
    category: "Guide",
    description: "A comprehensive guide to deepening your prayer life and developing a meditation practice.",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop",
    content: "STEP 1: Find Your Sacred Space\nIdentify a quiet place where you can pray without interruption. This could be a corner of your room, a favorite chair, or even a spot outdoors.\n\nSTEP 2: Set a Regular Time\nConsistency is key. Whether it's morning, midday, or evening, establishing a routine helps make prayer a natural part of your day.\n\nSTEP 3: Start with Gratitude\nBegin by thanking God for His blessings. Gratitude shifts our perspective and opens our hearts to His presence.\n\nSTEP 4: Confession and Honesty\nBring your struggles, failures, and fears to God. He already knows them—confession is for our benefit, not His.\n\nSTEP 5: Intercession\nPray for others—family, friends, community, and even those who have hurt you.\n\nSTEP 6: Listen\nPrayer is not just talking—it's listening. Spend time in silence, allowing God to speak to your heart.\n\nSTEP 7: Meditate on Scripture\nChoose a verse or passage and slowly read it multiple times. Ask God what He wants to reveal to you through His Word.\n\nRemember: There is no 'perfect' way to pray. God desires your authentic heart more than your perfect words.",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "3",
    title: "Breaking Free from Distractions",
    category: "Media",
    description: "Learn practical strategies to minimize distractions and create space for spiritual growth.",
    imageUrl: "https://images.unsplash.com/photo-1544273677-4c35a72e0d2a?w=400&h=300&fit=crop",
    duration: "12:45",
    mediaEmbedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    content: "In today's hyper-connected world, distractions are everywhere. Our phones buzz with notifications, our minds race with to-do lists, and we rarely experience true stillness.\n\nThis video explores practical strategies for creating margin in your life and protecting your attention for what matters most.\n\nWatch the video above to learn how to identify your biggest distractions and develop habits that lead to a more focused, intentional life.",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "4",
    title: "Healthy Fasting Smoothie Bowl",
    category: "Recipe",
    description: "A nutrient-dense breakfast to break your fast gently and nourish your body.",
    imageUrl: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=400&h=300&fit=crop",
    content: "INGREDIENTS:\n- 1 frozen banana\n- 1 cup frozen mixed berries\n- 1/2 cup almond milk\n- 1 tbsp almond butter\n- 1 tsp honey\n- Handful of spinach (optional)\n\nTOPPINGS:\n- Fresh berries\n- Sliced almonds\n- Chia seeds\n- Coconut flakes\n- Granola\n\nINSTRUCTIONS:\n1. Add frozen banana, berries, almond milk, almond butter, honey, and spinach to a blender.\n2. Blend on high until smooth and creamy. The consistency should be thick like soft-serve ice cream.\n3. Pour into a bowl.\n4. Arrange your favorite toppings on top.\n5. Enjoy immediately!\n\nWHY THIS RECIPE:\nWhen breaking a fast, it's important to ease back into eating with gentle, nutrient-rich foods. This smoothie bowl provides natural sugars, fiber, healthy fats, and protein to energize your body without overwhelming your digestive system.\n\nThe combination of fruits provides quick energy, while the almond butter offers sustained fuel. The toppings add texture and additional nutrients to start your day right.",
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "5",
    title: "Gratitude: Transforming Your Perspective",
    category: "Media",
    description: "A conversation about cultivating gratitude and how it changes the way we see the world.",
    imageUrl: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=400&h=300&fit=crop",
    duration: "28:30",
    mediaEmbedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    content: "Gratitude is more than just saying 'thank you.' It's a fundamental shift in how we see our lives and circumstances.\n\nIn this podcast episode, we explore:\n- Why gratitude is scientifically proven to improve mental health\n- How gratitude transforms our relationship with God\n- Practical ways to cultivate a grateful heart\n- The difference between toxic positivity and genuine gratitude\n\nListen to the full episode above.",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "6",
    title: "Simple Quinoa and Vegetable Bowl",
    category: "Recipe",
    description: "A light, nourishing meal perfect for your fasting season.",
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    content: "INGREDIENTS:\n- 1 cup quinoa\n- 2 cups vegetable broth\n- 1 cup roasted chickpeas\n- 1 cup cherry tomatoes, halved\n- 1 cucumber, diced\n- 1/4 red onion, thinly sliced\n- 1 avocado, sliced\n- 2 cups mixed greens\n- Lemon tahini dressing\n\nDRESSING:\n- 3 tbsp tahini\n- 2 tbsp lemon juice\n- 1 clove garlic, minced\n- Water to thin\n- Salt and pepper to taste\n\nINSTRUCTIONS:\n1. Cook quinoa in vegetable broth according to package directions. Let cool.\n2. Roast chickpeas with olive oil, salt, and paprika at 400°F for 20 minutes.\n3. Prepare all vegetables and arrange in a bowl over mixed greens.\n4. Top with quinoa and roasted chickpeas.\n5. Whisk together dressing ingredients until smooth.\n6. Drizzle dressing over bowl and enjoy!\n\nNUTRITION BENEFITS:\nThis bowl is packed with plant-based protein, fiber, and healthy fats. It's filling without being heavy, making it ideal for maintaining energy during your fast.",
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export default function HomeScreen({ navigation }: any) {
  const {
    user,
    currentStreak,
    longestStreak,
    loginDates,
    fastStartDate,
    fastDuration,
    currentDayDevotional,
    updateLoginStreak,
    saveResource,
    unsaveResource,
    isResourceSaved,
    setUser,
    fastConfig,
  } = useAppStore();

  const [showDevotionalModal, setShowDevotionalModal] = useState(false);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [showSavedMessage, setShowSavedMessage] = useState(false);
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    // Update streak when component mounts
    updateLoginStreak();
    
    // Get user email
    const getUserEmail = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email) {
        setUserEmail(user.email);
      }
    };
    getUserEmail();
    
    // Clean up invalid profile images (local file paths)
    if (user.profileImage && !user.profileImage.startsWith('http')) {
      console.log("Cleaning up invalid profile image:", user.profileImage);
      setUser({ profileImage: undefined });
    }
    
    // Debug: Log profile image
    console.log("HomeScreen - user.profileImage:", user.profileImage);
  }, [updateLoginStreak, user.profileImage, setUser]);

  const handleDevotionalPress = () => {
    setShowDevotionalModal(true);
  };

  const handleJournalNavigation = (devotionalDay: number, journalPrompt: string) => {
    setShowDevotionalModal(false);
    navigation.navigate("Journal", {
      devotionalDay,
      journalPrompt,
    });
  };

  const handleZoomCall = () => {
    Linking.openURL("https://us02web.zoom.us/j/85159127697");
  };

  const handlePhoneCall = () => {
    Linking.openURL("tel:+13017158592,,85159127697#");
  };

  const handleArchive = () => {
    navigation.navigate("Prayer");
  };

  const handleMerchPress = () => {
    Linking.openURL("https://seek25.myspreadshop.com/");
  };

  const getCategoryColor = (category: string) => {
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

  const handleResourcePress = (resource: Resource) => {
    setSelectedResource(resource);
  };

  const handleLogout = async () => {
    try {
      // Sign out from Supabase - AppNavigator will detect this and clear data
      await supabase.auth.signOut();
      console.log("User logged out successfully");
      
      // Navigation will be handled by AppNavigator auth state listener
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleProfileImageChange = (imageUri: string) => {
    setUser({ profileImage: imageUri });
  };

  const handleSaveToggle = async () => {
    if (!selectedResource) return;

    if (isResourceSaved(selectedResource.id)) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      unsaveResource(selectedResource.id);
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

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Header Section */}
        <View className="px-6 py-4">
          {/* Top Row - Profile and Streaks */}
          <View className="flex-row justify-between items-center mb-4">
            {/* Left side - Profile */}
            <Pressable 
              onPress={() => setShowProfileDrawer(true)}
              className="flex-row items-center justify-center mt-2"
            >
              <View className="w-12 h-12 rounded-full bg-gray-700 items-center justify-center mr-3 overflow-hidden">
                {user.profileImage && user.profileImage.startsWith('http') ? (
                  <Image 
                    source={{ uri: user.profileImage }} 
                    style={{ width: 48, height: 48 }}
                    onError={(error) => {
                      console.error("Failed to load profile image:", error.nativeEvent.error);
                      console.log("Image URI was:", user.profileImage);
                      // Clear invalid image from store
                      setUser({ profileImage: undefined });
                    }}
                    onLoad={() => {
                      console.log("Profile image loaded successfully");
                    }}
                  />
                ) : (
                  <Ionicons name="person" size={24} color="#D1FF43" />
                )}
              </View>
              <Text className="text-white text-lg font-medium">
                Welcome {user.firstName || "Friend"}
              </Text>
            </Pressable>

            {/* Right side - Streaks */}
            <View className="items-center">
              <Text className="text-gray-400 text-sm mb-1">Your Streaks</Text>
              <View className="flex-row items-center space-x-4">
                <View className="items-center">
                  <View className="flex-row items-center">
                    <Ionicons name="flame" size={20} color="#E15F24" />
                    <Text className="text-white text-lg font-bold ml-1">
                      {currentStreak}
                    </Text>
                  </View>
                  <Text className="text-gray-400 text-xs mt-1">current</Text>
                </View>
                <View className="w-px h-6 bg-gray-600" />
                <View className="items-center">
                  <View className="flex-row items-center">
                    <Ionicons name="flame" size={20} color="#EDC236" />
                    <Text className="text-white text-lg font-bold ml-1">
                      {longestStreak}
                    </Text>
                  </View>
                  <Text className="text-gray-400 text-xs mt-1">longest</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Calendar */}
          <LoginCalendar loginDates={loginDates} />

          {/* Countdown Timer */}
          <View className="mt-3">
            {new Date(fastStartDate) > new Date() ? (
              <>
                <Text className="text-white text-center text-base font-medium mb-2 uppercase tracking-wide">
                  YOUR SEEK JOURNEY BEGINS IN:
                </Text>
                <PreFastCountdown startDate={fastStartDate} />
              </>
            ) : (
              <>
                <Text className="text-white text-center text-base font-medium mb-2 uppercase tracking-wide">
                  YOUR SEEK JOURNEY ENDS IN:
                </Text>
                <CountdownTimer
                  startDate={fastStartDate}
                  duration={fastDuration}
                />
              </>
            )}
          </View>
        </View>

        {/* Daily Devotional Section */}
        <View className="px-6 mb-8">
          <Text className="text-white text-lg font-bold mb-4 uppercase tracking-wide">
            TODAY&apos;S DEVOTIONAL
          </Text>
          <Pressable
            onPress={handleDevotionalPress}
            className="rounded-2xl overflow-hidden h-48"
          >
            <ImageBackground
              source={{
                uri: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop",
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

        {/* Prayer Call Section */}
        <View className="px-6 mb-8">
          <Text className="text-white text-lg font-bold mb-4 uppercase tracking-wide">PRAYER CALL</Text>
          <View className="flex-row space-x-3">
            <Pressable 
              onPress={handleZoomCall}
              className="flex-1 rounded-xl p-6 items-center" 
              style={{ backgroundColor: "#3D83A2" }}
            >
              <Ionicons name="videocam" size={32} color="white" />
              <Text className="text-white text-sm font-semibold mt-3 text-center leading-5">
                Join via{'\n'}Zoom
              </Text>
            </Pressable>

            <Pressable 
              onPress={handlePhoneCall}
              className="flex-1 rounded-xl p-6 items-center" 
              style={{ backgroundColor: "#871A5B" }}
            >
              <Ionicons name="call" size={32} color="white" />
              <Text className="text-white text-sm font-semibold mt-3 text-center leading-5">
                Join via{'\n'}Phone
              </Text>
            </Pressable>

            <Pressable 
              onPress={handleArchive}
              className="flex-1 rounded-xl p-6 items-center" 
              style={{ backgroundColor: "#EDC236" }}
            >
              <Ionicons name="archive" size={32} color="white" />
              <Text className="text-white text-sm font-semibold mt-3 text-center leading-5">
                View the{'\n'}Archive
              </Text>
            </Pressable>
          </View>
        </View>

        {/* SEEK Merch Card */}
        <View className="px-6 mb-8">
          <Pressable
            onPress={handleMerchPress}
            className="rounded-2xl overflow-hidden"
            style={{
              backgroundColor: "#D1FF43",
            }}
          >
            <View className="flex-row items-center justify-between p-6">
              <View className="flex-1">
                <Text className="text-black text-2xl font-bold mb-1">
                  Get Your SEEK Merch! 🛍️
                </Text>
                <Text className="text-black/70 text-sm font-medium">
                  Shop exclusive SEEK apparel and gear
                </Text>
              </View>
              <Ionicons name="arrow-forward-circle" size={48} color="#000000" />
            </View>
            
            {/* Decorative gradient accent */}
            <View 
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                width: 150,
                height: 150,
                backgroundColor: "#871A5B",
                opacity: 0.15,
                borderRadius: 1000,
                transform: [{ translateX: 50 }, { translateY: -50 }],
              }}
            />
            <View 
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                width: 100,
                height: 100,
                backgroundColor: "#E15F24",
                opacity: 0.15,
                borderRadius: 1000,
                transform: [{ translateX: -30 }, { translateY: 30 }],
              }}
            />
          </Pressable>
        </View>

        {/* Latest Resources Section */}
        <View className="px-6">
          <Text className="text-white text-lg font-bold mb-4 uppercase tracking-wide">
            LATEST RESOURCES
          </Text>
          <View className="flex-row flex-wrap justify-between">
            {mockResources.map((resource) => (
              <Pressable
                key={resource.id}
                onPress={() => handleResourcePress(resource)}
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
                      style={{ backgroundColor: getCategoryColor(resource.category) }}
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
          <Pressable 
            onPress={() => navigation.navigate("Resources")}
            className="bg-gray-800 rounded-xl p-4 items-center mt-4 mb-4"
          >
            <Text className="text-[#D1FF43] text-lg font-medium">
              View All Resources
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Devotional Modal */}
      <DevotionalModal
        visible={showDevotionalModal}
        devotional={currentDayDevotional}
        onClose={() => setShowDevotionalModal(false)}
        onJournalPress={handleJournalNavigation}
      />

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
                      style={{ backgroundColor: getCategoryColor(selectedResource.category) }}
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

                {/* Full Content with Hyperlink Support */}
                <Autolink
                  text={selectedResource.content}
                  linkStyle={{ color: "#D1FF43", textDecorationLine: "underline" }}
                  style={{ color: "#FFFFFF", fontSize: 16, lineHeight: 28 }}
                />
              </View>
            </ScrollView>

            {/* Save Button */}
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
        onClose={() => {
          setShowProfileDrawer(false);
        }}
        userName={user.firstName || "Friend"}
        userEmail={userEmail}
        profileImage={user.profileImage}
        onMyFastPress={() => {
          setShowProfileDrawer(false);
          // Check if user has completed fast setup
          if (fastConfig?.hasCompletedSetup) {
            // Navigate to FastEditSummary to see current fast details
            navigation.navigate("FastEditSummary");
          } else {
            // New user - send through setup flow starting with welcome screen
            navigation.navigate("FastWelcome");
          }
        }}
        onNotificationsPress={() => {
          setShowProfileDrawer(false);
          navigation.navigate("NotificationSettings");
        }}
        onEditProfilePress={() => {
          setShowProfileDrawer(false);
          // Navigate up two levels: HomeStack -> TabNavigator -> RootStack
          navigation.getParent()?.getParent()?.navigate("ProfileEdit");
        }}
        onSettingsPress={() => {
          setShowProfileDrawer(false);
          // Navigate up two levels: HomeStack -> TabNavigator -> RootStack
          navigation.getParent()?.getParent()?.navigate("Settings");
        }}
        onLogoutPress={handleLogout}
        onProfileImageChange={handleProfileImageChange}
      />
    </SafeAreaView>
  );
}