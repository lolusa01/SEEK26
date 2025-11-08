import React, { useState, useEffect, Fragment } from "react";
import { View, Text, ScrollView, Pressable, ImageBackground, Modal, Dimensions, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useAppStore } from "../state/appStore";
import { WebView } from "react-native-webview";
import * as Haptics from "expo-haptics";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { fetchAllResources, Resource as DBResource } from "../api/resources-service";
import Autolink from "react-native-autolink";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface Resource {
  id: string;
  title: string;
  category: "Guide" | "Article" | "Media" | "Recipe" | "Downloads";
  description: string;
  imageUrl: string;
  content: string;
  mediaEmbedUrl?: string;
  duration?: string;
  downloadUrl?: string;
  fileType?: string;
  fileSize?: number;
  createdAt: string;
}

// Transform database resource to app resource format
const transformResource = (dbResource: DBResource): Resource => ({
  // Use resource_id if available, otherwise fall back to database id
  id: dbResource.resource_id || dbResource.id,
  title: dbResource.title,
  category: dbResource.category,
  description: dbResource.description,
  imageUrl: dbResource.image_url,
  content: dbResource.content,
  mediaEmbedUrl: dbResource.media_embed_url,
  duration: dbResource.duration,
  downloadUrl: dbResource.download_url,
  fileType: dbResource.file_type,
  fileSize: dbResource.file_size,
  createdAt: dbResource.created_at,
});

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
  {
    id: "7",
    title: "Financial Stewardship Principles",
    category: "Guide",
    description: "Biblical principles for managing money, giving generously, and finding contentment.",
    imageUrl: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=400&h=300&fit=crop",
    content: "PRINCIPLE 1: Everything Belongs to God\nWe are not owners but stewards of what God has entrusted to us. This mindset shift changes everything about how we handle money.\n\nPRINCIPLE 2: Give First\nHonor God with the firstfruits of your income, not the leftovers. Giving first requires faith and demonstrates trust.\n\nPRINCIPLE 3: Avoid Debt When Possible\nDebt creates bondage. While not all debt is sin, living below your means and avoiding unnecessary debt leads to financial freedom.\n\nPRINCIPLE 4: Save and Plan\nProverbs tells us to learn from the ant who stores up for winter. Saving demonstrates wisdom and prepares us for future needs.\n\nPRINCIPLE 5: Live with Contentment\nThe love of money is the root of evil. Learn to be content with what you have while working diligently.\n\nPRINCIPLE 6: Be Generous\nGod loves a cheerful giver. Look for opportunities to bless others with what He has given you.\n\nRemember: Financial fasting isn't just about spending less—it's about examining our heart's relationship with money and trusting God as our provider.",
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "8",
    title: "Finding Purpose in This Season",
    category: "Media",
    description: "Understanding God's calling for your life and walking in your unique purpose.",
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
    duration: "18:22",
    mediaEmbedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    content: "Many people struggle with the question: 'What is my purpose?'\n\nBut perhaps the better question is: 'What is God calling me to in THIS season?'\n\nPurpose is not always a grand, lifetime calling. Sometimes it's simply being faithful in the small things right in front of you.\n\nThis message explores:\n- How to discern God's voice\n- The difference between your calling and your career\n- Why seasons matter\n- How to be faithful when you can't see the big picture\n\nWatch the full message above.",
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "9",
    title: "The Practice of Stillness",
    category: "Article",
    description: "How to cultivate quiet moments with God in a noisy, distracted world.",
    imageUrl: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=400&h=300&fit=crop",
    content: "Be still and know that I am God. - Psalm 46:10\n\nIn our modern world, stillness has become a rare commodity. We fill every silence with noise—podcasts, music, scrolling, notifications.\n\nBut God invites us to something different: stillness.\n\nStillness is not emptiness. It's not boredom. It's the active practice of being present with God without agenda, without distraction, without words.\n\nHOW TO PRACTICE STILLNESS:\n\n1. Start Small\nBegin with just 5 minutes. Set a timer and sit in silence. Notice your thoughts but don't engage them. Return your attention to God's presence.\n\n2. Choose a Focus\nSome find it helpful to focus on their breath, a simple prayer phrase, or an image of Jesus. This gives the mind an anchor.\n\n3. Expect Resistance\nYour mind will wander. You'll feel restless. This is normal. Don't judge yourself—simply return to stillness.\n\n4. Be Consistent\nLike any practice, stillness becomes easier with repetition. Daily practice, even briefly, is better than occasional long sessions.\n\n5. Release Expectations\nStillness is not about having profound experiences or hearing God's voice audibly. It's about showing up and being available.\n\nIn time, you'll discover that stillness is not the absence of something but the presence of Someone. In the quiet, God meets us.",
    createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export default function ResourcesScreen() {
  // Force Metro to rebuild - cache buster v2
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [showSavedMessage, setShowSavedMessage] = useState(false);
  // Initialize with empty array to prevent flash of mock data
  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const saveResource = useAppStore((s) => s.saveResource);
  const unsaveResource = useAppStore((s) => s.unsaveResource);
  const isResourceSaved = useAppStore((s) => s.isResourceSaved);
  const categories = ["All", "Guide", "Article", "Media", "Recipe", "Downloads"];

  // Fetch resources from database on mount
  useEffect(() => {
    loadResources();
  }, []);

  const loadResources = async () => {
    try {
      setIsLoading(true);
      const dbResources = await fetchAllResources();

      if (dbResources.length > 0) {
        // Use database resources if available
        setResources(dbResources.map(transformResource));
      } else {
        // Fall back to mock resources if database is empty
        setResources(mockResources);
      }
    } catch (error) {
      console.error("Error loading resources:", error);
      // Fall back to mock resources on error
      setResources(mockResources);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredResources = selectedCategory === "All"
    ? resources
    : resources.filter(r => r.category === selectedCategory);

  // Force refresh v8
  React.useEffect(() => {
    console.log('ResourcesScreen mounted - v8 - composite key');
  }, []);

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
      case "Downloads":
        return "#10B981";
      default:
        return "#666666";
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
      case "Downloads":
        return "download";
      default:
        return "folder";
    }
  };

  const handleResourcePress = (resource: Resource) => {
    setSelectedResource(resource);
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

  const handleDownload = async () => {
    if (!selectedResource?.downloadUrl) return;

    try {
      setIsDownloading(true);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      // Get file extension from URL or file type
      const fileExtension = selectedResource.fileType?.split("/")[1] || "jpg";
      const fileName = `${selectedResource.title.replace(/[^a-z0-9]/gi, "_")}.${fileExtension}`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;

      // Download the file
      const downloadResult = await FileSystem.downloadAsync(
        selectedResource.downloadUrl,
        fileUri
      );

      if (downloadResult.status === 200) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        // Check if sharing is available
        const isSharingAvailable = await Sharing.isAvailableAsync();

        if (isSharingAvailable) {
          // Share/save the file
          await Sharing.shareAsync(downloadResult.uri, {
            mimeType: selectedResource.fileType,
            dialogTitle: `Save ${selectedResource.title}`,
          });
        } else {
          Alert.alert("Success", "File downloaded successfully!");
        }
      } else {
        throw new Error("Download failed");
      }
    } catch (error) {
      console.error("Download error:", error);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Failed to download file. Please try again.");
    } finally {
      setIsDownloading(false);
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
          <Text className="text-white text-2xl font-bold mb-2">Resources</Text>
          <Text className="text-gray-400 text-sm">
            Explore articles, videos, and guides to deepen your spiritual journey
          </Text>
        </View>

        {/* Category Filter */}
        <View className="px-6 mb-6">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: 24 }}
          >
            {categories.map((category) => (
              <Pressable
                key={category}
                onPress={() => setSelectedCategory(category)}
                className="mr-3 px-4 py-2 rounded-full"
                style={{
                  backgroundColor: selectedCategory === category ? "#D1FF43" : "#1f2937",
                }}
              >
                <Text
                  className="text-sm font-semibold"
                  style={{
                    color: selectedCategory === category ? "#000000" : "#FFFFFF",
                  }}
                >
                  {category}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Resources Grid - Updated */}
        <View style={{ paddingHorizontal: 24 }}>
          {filteredResources.map((resource, index) => (
            <Pressable
              key={`resource-${resource.id}-${index}`}
              onPress={() => handleResourcePress(resource)}
              style={{ marginBottom: 16, borderRadius: 16, overflow: 'hidden' }}
            >
              <ImageBackground
                source={{ uri: resource.imageUrl }}
                className="h-48"
              >
              {/* Dark overlay for better text legibility */}
              <View className="absolute inset-0 bg-black/40" />
              <LinearGradient
                colors={["rgba(0,0,0,0.3)", "rgba(0,0,0,0.85)"]}
                className="absolute inset-0"
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
              />
              <View className="flex-1 p-5 justify-between">
                {/* Category Badge */}
                <View className="flex-row items-center self-start">
                  <View
                    className="flex-row items-center px-3 py-1 rounded-full"
                    style={{ backgroundColor: getCategoryColor(resource.category) }}
                  >
                    <Ionicons
                      name={getCategoryIcon(resource.category) as any}
                      size={14}
                      color="white"
                    />
                    <Text className="text-white text-xs font-semibold ml-1 uppercase">
                      {resource.category}
                    </Text>
                  </View>
                  {resource.duration && (
                    <View className="bg-black/50 px-2 py-1 rounded-full ml-2">
                      <Text className="text-white text-xs font-medium">
                        {resource.duration}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Content */}
                <View>
                  <Text className="text-white text-xl font-bold mb-2">
                    {resource.title}
                  </Text>
                  <Text className="text-white/90 text-sm leading-5">
                    {resource.description}
                  </Text>
                </View>
              </View>
            </ImageBackground>
          </Pressable>
          ))}
        </View>

        {/* Empty State */}
        {filteredResources.length === 0 && (
          <View className="px-6 py-12 items-center">
            <Ionicons name="folder-open-outline" size={64} color="#666666" />
            <Text className="text-gray-400 text-center mt-4">
              No resources found in this category
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Full-Screen Resource Modal */}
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
                      key="modal-category-badge"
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
                      <View key="modal-duration-badge" className="bg-black/50 px-3 py-1 rounded-full ml-2">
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

            {/* Save/Download Buttons */}
            <SafeAreaView edges={["bottom"]} className="bg-black border-t border-gray-800">
              <View className="px-6 py-4">
                {/* Download Button (for Downloads category) */}
                {selectedResource.category === "Downloads" && selectedResource.downloadUrl && (
                  <Pressable
                    onPress={handleDownload}
                    disabled={isDownloading}
                    className="rounded-full py-4 items-center mb-3"
                    style={{
                      backgroundColor: "#10B981",
                      opacity: isDownloading ? 0.6 : 1,
                    }}
                  >
                    <View className="flex-row items-center">
                      <Ionicons
                        name={isDownloading ? "hourglass-outline" : "download"}
                        size={20}
                        color="#FFFFFF"
                        style={{ marginRight: 8 }}
                      />
                      <Text className="text-white text-lg font-bold">
                        {isDownloading ? "Downloading..." : "Download File"}
                      </Text>
                    </View>
                  </Pressable>
                )}

                {/* Save to My Resources Button */}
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
    </SafeAreaView>
  );
}