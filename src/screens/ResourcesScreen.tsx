import React, { useState } from "react";
import { View, Text, ScrollView, Pressable, ImageBackground, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

interface Resource {
  id: string;
  title: string;
  category: "Article" | "Video" | "Guide" | "Book" | "Podcast";
  description: string;
  imageUrl: string;
  duration?: string;
  url?: string;
}

const mockResources: Resource[] = [
  {
    id: "1",
    title: "The Spiritual Discipline of Fasting",
    category: "Article",
    description: "Understanding the biblical foundations and practical applications of fasting in modern life.",
    imageUrl: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=400&h=300&fit=crop",
    url: "https://example.com/fasting-discipline",
  },
  {
    id: "2",
    title: "Prayer and Meditation Guide",
    category: "Guide",
    description: "A comprehensive guide to deepening your prayer life and developing a meditation practice.",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop",
    url: "https://example.com/prayer-guide",
  },
  {
    id: "3",
    title: "Breaking Free from Distractions",
    category: "Video",
    description: "Learn practical strategies to minimize distractions and create space for spiritual growth.",
    imageUrl: "https://images.unsplash.com/photo-1544273677-4c35a72e0d2a?w=400&h=300&fit=crop",
    duration: "12:45",
    url: "https://example.com/breaking-free",
  },
  {
    id: "4",
    title: "The Power of Community",
    category: "Article",
    description: "Discover how community strengthens faith and why we need each other on our spiritual journey.",
    imageUrl: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=400&h=300&fit=crop",
    url: "https://example.com/community-power",
  },
  {
    id: "5",
    title: "Gratitude: Transforming Your Perspective",
    category: "Podcast",
    description: "A conversation about cultivating gratitude and how it changes the way we see the world.",
    imageUrl: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=400&h=300&fit=crop",
    duration: "28:30",
    url: "https://example.com/gratitude-podcast",
  },
  {
    id: "6",
    title: "Financial Stewardship Principles",
    category: "Guide",
    description: "Biblical principles for managing money, giving generously, and finding contentment.",
    imageUrl: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=400&h=300&fit=crop",
    url: "https://example.com/financial-guide",
  },
  {
    id: "7",
    title: "Celebration of Discipline",
    category: "Book",
    description: "Richard Foster's classic on the path to spiritual growth through time-tested practices.",
    imageUrl: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=400&h=300&fit=crop",
    url: "https://example.com/celebration-discipline",
  },
  {
    id: "8",
    title: "Finding Purpose in Season",
    category: "Video",
    description: "Understanding God's calling for your life and walking in your unique purpose.",
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
    duration: "18:22",
    url: "https://example.com/finding-purpose",
  },
  {
    id: "9",
    title: "The Practice of Stillness",
    category: "Article",
    description: "How to cultivate quiet moments with God in a noisy, distracted world.",
    imageUrl: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=400&h=300&fit=crop",
    url: "https://example.com/practice-stillness",
  },
];

export default function ResourcesScreen() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const categories = ["All", "Article", "Video", "Guide", "Book", "Podcast"];

  const filteredResources = selectedCategory === "All" 
    ? mockResources 
    : mockResources.filter(r => r.category === selectedCategory);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Article":
        return "#E15F24";
      case "Video":
        return "#871A5B";
      case "Guide":
        return "#EDC236";
      case "Book":
        return "#3D83A2";
      case "Podcast":
        return "#D1FF43";
      default:
        return "#666666";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Article":
        return "document-text";
      case "Video":
        return "videocam";
      case "Guide":
        return "compass";
      case "Book":
        return "book";
      case "Podcast":
        return "mic";
      default:
        return "folder";
    }
  };

  const handleResourcePress = (resource: Resource) => {
    if (resource.url) {
      Linking.openURL(resource.url);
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

        {/* Resources Grid */}
        <View className="px-6">
          {filteredResources.map((resource) => (
            <Pressable
              key={resource.id}
              onPress={() => handleResourcePress(resource)}
              className="mb-4 rounded-2xl overflow-hidden"
            >
              <ImageBackground
                source={{ uri: resource.imageUrl }}
                className="h-48"
                imageStyle={{ opacity: 0.6 }}
              >
                <View className="absolute inset-0 bg-black/30" />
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
    </SafeAreaView>
  );
}