import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { resetPassword } from "../api/auth-service";

interface ForgotPasswordScreenProps {
  navigation: any;
}

export default function ForgotPasswordScreen({ navigation }: ForgotPasswordScreenProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleResetPassword = async () => {
    if (!email.trim()) {
      setError("Please enter your email address");
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    Keyboard.dismiss();
    setLoading(true);
    setError("");

    const { error: authError } = await resetPassword(email);

    setLoading(false);

    if (authError) {
      // Handle different error types
      let errorMessage = authError.message;
      
      // Check if it's a JSON string or object
      if (typeof errorMessage === 'string' && errorMessage.includes('{')) {
        // Try to parse JSON errors
        try {
          const parsed = JSON.parse(errorMessage);
          if (parsed.status === 504) {
            errorMessage = "Request timed out. Please check your email configuration in Supabase and try again.";
          } else {
            errorMessage = "Failed to send reset email. Please try again later.";
          }
        } catch {
          // If parsing fails, show a user-friendly message
          errorMessage = "Failed to send reset email. Please check your SMTP settings in Supabase.";
        }
      }
      
      setError(errorMessage);
    } else {
      setSuccess(true);
    }
  };

  if (success) {
    return (
      <SafeAreaView className="flex-1 bg-black">
        <View className="flex-1 px-6 justify-center items-center">
          <View className="bg-[#D1FF43]/10 rounded-full p-6 mb-6">
            <Ionicons name="mail" size={64} color="#D1FF43" />
          </View>
          
          <Text className="text-white text-3xl font-bold text-center mb-3">
            Check Your Email
          </Text>
          
          <Text className="text-gray-400 text-base text-center mb-8 leading-6">
            We have sent password reset instructions to{"\n"}
            <Text className="text-white font-medium">{email}</Text>
          </Text>

          <Pressable
            onPress={() => navigation.goBack()}
            className="bg-[#D1FF43] rounded-full py-4 px-8 w-full"
          >
            <Text className="text-black text-center text-base font-bold">
              Back to Login
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setSuccess(false);
              setEmail("");
            }}
            className="mt-4"
          >
            <Text className="text-gray-400 text-sm">
              {"Didn't receive the email? "}
              <Text className="text-[#D1FF43] font-medium">Try again</Text>
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-black">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Back Button */}
          <View className="px-6 pt-4 pb-2">
            <Pressable
              onPress={() => navigation.goBack()}
              className="flex-row items-center"
              disabled={loading}
            >
              <Ionicons name="arrow-back" size={24} color="#D1FF43" />
              <Text className="text-[#D1FF43] text-base font-medium ml-2">
                Back
              </Text>
            </Pressable>
          </View>

          {/* Header */}
          <View className="px-6 pt-8 pb-6">
            <Text className="text-white text-4xl font-bold mb-2">
              Reset Password
            </Text>
            <Text className="text-gray-400 text-base leading-6">
              Enter your email address and we will send you instructions to reset your password
            </Text>
          </View>

          {/* Error Message */}
          {error ? (
            <View className="mx-6 mb-4 bg-red-500/20 border border-red-500 rounded-xl p-4">
              <Text className="text-red-400 text-sm">{error}</Text>
            </View>
          ) : null}

          {/* Email Input */}
          <View className="px-6 mb-6">
            <Text className="text-gray-400 text-sm mb-2 font-medium">
              Email
            </Text>
            <View className="bg-gray-900 rounded-xl border border-gray-800">
              <TextInput
                className="text-white px-4 py-4 text-base"
                placeholder="Enter your email"
                placeholderTextColor="#6b7280"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                editable={!loading}
              />
            </View>
          </View>

          {/* Reset Button */}
          <View className="px-6">
            <Pressable
              onPress={handleResetPassword}
              disabled={loading}
              className="bg-[#D1FF43] rounded-full py-4"
              style={{ opacity: loading ? 0.6 : 1 }}
            >
              {loading ? (
                <ActivityIndicator color="#000000" />
              ) : (
                <Text className="text-black text-center text-base font-bold">
                  Send Reset Instructions
                </Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
