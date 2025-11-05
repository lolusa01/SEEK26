import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../state/appStore";

export default function JournalScreen({ navigation, route }: any) {
  const { addJournalEntry, updateJournalEntry } = useAppStore();
  const { devotionalDay, journalPrompt, existingEntry } = route.params || {};

  const isGeneral = !devotionalDay; // General entry if no devotional day provided
  const isEditing = !!existingEntry;

  const [title, setTitle] = useState(existingEntry?.title || "");
  const [content, setContent] = useState(existingEntry?.content || "");
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);

  const MAX_CHARACTERS = 10000;
  const characterCount = content.length;
  const isOverLimit = characterCount > MAX_CHARACTERS;
  const isNearLimit = characterCount > MAX_CHARACTERS * 0.9; // 90% threshold

  const handleSave = () => {
    if (!content.trim()) {
      return; // Don't save empty entries
    }

    if (isOverLimit) {
      return; // Don't save entries over character limit
    }

    if (isEditing) {
      // Update existing entry
      updateJournalEntry(existingEntry.id, content, isGeneral ? title : undefined);
    } else {
      // Create new entry
      const newEntry = {
        id: `entry-${Date.now()}`,
        devotionalDay: isGeneral ? undefined : devotionalDay,
        title: isGeneral ? (title || "Personal Reflection") : undefined,
        content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isGeneral,
      };
      addJournalEntry(newEntry);
    }
    
    navigation.goBack();
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        {/* Header */}
        <View className="px-6 pt-4 pb-2 flex-row justify-between items-center border-b border-gray-800">
          <Pressable onPress={() => navigation.goBack()} className="p-2">
            <Ionicons name="close" size={28} color="white" />
          </Pressable>
          <Text className="text-white text-lg font-semibold">
            {isEditing ? "Edit Entry" : (isGeneral ? "New Reflection" : "Devotional Reflection")}
          </Text>
          <Pressable
            onPress={handleSave}
            className="px-4 py-2 rounded-lg"
            style={{ backgroundColor: (content.trim() && !isOverLimit) ? "#D1FF43" : "#333" }}
            disabled={!content.trim() || isOverLimit}
          >
            <Text
              className="font-bold"
              style={{ color: (content.trim() && !isOverLimit) ? "#000" : "#666" }}
            >
              Save
            </Text>
          </Pressable>
        </View>

        <ScrollView
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="py-6">
            {/* Entry Type Badge */}
            <View className="flex-row items-center mb-4">
              <Ionicons 
                name={isGeneral ? "create-outline" : "book-outline"} 
                size={20} 
                color={isGeneral ? "#D1FF43" : "#871A5B"} 
              />
              <Text 
                className="text-sm font-semibold ml-2 uppercase tracking-wide"
                style={{ color: isGeneral ? "#D1FF43" : "#871A5B" }}
              >
                {isGeneral ? "Personal Reflection" : "Devotional Reflection"}
              </Text>
            </View>

            {/* Title Input for General Entries */}
            {isGeneral && (
              <View className="mb-4">
                <Text className="text-gray-400 text-sm mb-2 uppercase tracking-wide">
                  Title (Optional)
                </Text>
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Give your reflection a title..."
                  placeholderTextColor="#666666"
                  className="bg-gray-900 rounded-xl p-4 text-white text-lg font-semibold"
                  style={{ fontSize: 18 }}
                />
              </View>
            )}

            {/* Journal Prompt for Devotional Entries */}
            {!isGeneral && journalPrompt && (
              <View className="bg-gray-900 rounded-xl p-4 mb-6">
                <Text className="text-[#871A5B] text-sm font-semibold mb-2 uppercase tracking-wide">
                  Reflection Prompt
                </Text>
                <Text className="text-gray-300 text-base leading-6">
                  {journalPrompt}
                </Text>
              </View>
            )}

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

            {/* Content Input */}
            <View className="bg-gray-900 rounded-b-xl p-4 mb-2">
              <TextInput
                value={content}
                onChangeText={setContent}
                placeholder="Start writing your thoughts..."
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
                  color: isOverLimit ? "#EF4444" : "#FFFFFF",
                }}
              />
            </View>

            {/* Character Counter */}
            <View className="flex-row justify-between items-center px-2 mb-6">
              <Text
                className="text-xs"
                style={{
                  color: isOverLimit ? "#EF4444" : isNearLimit ? "#FBBF24" : "#666666"
                }}
              >
                {characterCount.toLocaleString()} / {MAX_CHARACTERS.toLocaleString()} characters
              </Text>
              {isOverLimit && (
                <View className="flex-row items-center">
                  <Ionicons name="alert-circle" size={16} color="#EF4444" />
                  <Text className="text-xs text-red-500 ml-1">
                    {(characterCount - MAX_CHARACTERS).toLocaleString()} over limit
                  </Text>
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}