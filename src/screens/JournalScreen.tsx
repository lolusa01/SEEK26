import React, { useState } from "react";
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

export default function JournalScreen({ navigation }: any) {
  const [journalEntry, setJournalEntry] = useState("");

  const handleSave = () => {
    // Here you would save the journal entry
    console.log("Saving journal entry:", journalEntry);
    navigation.goBack();
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="py-6">
            <Text className="text-white text-2xl font-bold mb-2">
              Journal Reflection
            </Text>
            <Text className="text-gray-400 text-lg mb-6">
              What are you hoping to discover about yourself and your
              relationship with God during these 30 days? Write about your
              intentions and prayers for this SEEK journey.
            </Text>

            <View className="bg-gray-900 rounded-xl p-4 mb-6">
              <TextInput
                value={journalEntry}
                onChangeText={setJournalEntry}
                placeholder="Start writing your thoughts..."
                placeholderTextColor="#666666"
                multiline
                numberOfLines={15}
                textAlignVertical="top"
                className="text-white text-base leading-6 min-h-[300px]"
                style={{ fontSize: 16, lineHeight: 24 }}
              />
            </View>

            <View className="flex-row space-x-3">
              <Pressable
                onPress={() => navigation.goBack()}
                className="flex-1 bg-gray-800 rounded-xl p-4 items-center"
              >
                <Text className="text-white text-lg font-medium">Cancel</Text>
              </Pressable>

              <Pressable
                onPress={handleSave}
                className="flex-1 bg-[#D1FF43] rounded-xl p-4 items-center"
              >
                <Text className="text-black text-lg font-bold">Save Entry</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}