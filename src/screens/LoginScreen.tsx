import React, { useState, useEffect } from "react";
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
import * as AppleAuthentication from "expo-apple-authentication";
import { signInWithEmail, signInWithGoogle, signInWithApple, signInWithFacebook } from "../api/auth-service";

interface LoginScreenProps {
  navigation: any;
  onLoginSuccess?: () => void;
}

export default function LoginScreen({ navigation, onLoginSuccess }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [appleAuthAvailable, setAppleAuthAvailable] = useState(false);

  useEffect(() => {
    // Check if Apple Authentication is available
    const checkAppleAuth = async () => {
      const isAvailable = await AppleAuthentication.isAvailableAsync();
      setAppleAuthAvailable(isAvailable);
    };
    checkAppleAuth();
  }, []);

  const handleEmailLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password");
      return;
    }

    Keyboard.dismiss();
    setLoading(true);
    setError("");

    const { data, error: authError } = await signInWithEmail(email, password);

    setLoading(false);

    if (authError) {
      setError(authError.message);
    } else if (data) {
      onLoginSuccess?.();
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError("");

    const { data, error: authError } = await signInWithGoogle();

    setLoading(false);

    if (authError) {
      setError(authError.message);
    } else if (data) {
      onLoginSuccess?.();
    }
  };

  const handleAppleLogin = async () => {
    setLoading(true);
    setError("");

    const { data, error: authError } = await signInWithApple();

    setLoading(false);

    if (authError) {
      setError(authError.message);
    } else if (data) {
      onLoginSuccess?.();
    }
  };

  const handleFacebookLogin = async () => {
    setLoading(true);
    setError("");

    const { data, error: authError } = await signInWithFacebook();

    setLoading(false);

    if (authError) {
      setError(authError.message);
    } else if (data) {
      onLoginSuccess?.();
    }
  };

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
          {/* Header */}
          <View className="px-6 pt-8 pb-6">
            <Text className="text-white text-4xl font-bold mb-2">
              Welcome Back
            </Text>
            <Text className="text-gray-400 text-base">
              Sign in to continue your SEEK journey
            </Text>
          </View>

          {/* Error Message */}
          {error ? (
            <View className="mx-6 mb-4 bg-red-500/20 border border-red-500 rounded-xl p-4">
              <Text className="text-red-400 text-sm">{error}</Text>
            </View>
          ) : null}

          {/* Email and Password Form */}
          <View className="px-6 mb-6">
            {/* Email Input */}
            <View className="mb-4">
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

            {/* Password Input */}
            <View className="mb-6">
              <Text className="text-gray-400 text-sm mb-2 font-medium">
                Password
              </Text>
              <View className="bg-gray-800 rounded-xl border border-gray-700 flex-row items-center">
                <TextInput
                  className="text-white px-4 py-4 text-base flex-1"
                  placeholder="Enter your password"
                  placeholderTextColor="#6b7280"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  editable={!loading}
                  style={{ color: '#ffffff' }}
                />
                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  className="px-4"
                  disabled={loading}
                >
                  <Ionicons
                    name={showPassword ? "eye-off" : "eye"}
                    size={22}
                    color="#9ca3af"
                  />
                </Pressable>
              </View>
            </View>

            {/* Sign In Button */}
            <Pressable
              onPress={handleEmailLogin}
              disabled={loading}
              className="bg-[#D1FF43] rounded-full py-4 mb-4"
              style={{ opacity: loading ? 0.6 : 1 }}
            >
              {loading ? (
                <ActivityIndicator color="#000000" />
              ) : (
                <Text className="text-black text-center text-base font-bold">
                  Sign In
                </Text>
              )}
            </Pressable>

            {/* Forgot Password */}
            <Pressable
              onPress={() => navigation.navigate("ForgotPassword")}
              disabled={loading}
            >
              <Text className="text-[#D1FF43] text-center text-sm font-medium">
                Forgot Password?
              </Text>
            </Pressable>
          </View>

          {/* Divider */}
          <View className="flex-row items-center px-6 mb-6">
            <View className="flex-1 h-px bg-gray-800" />
            <Text className="text-gray-500 text-sm px-4">Or continue with</Text>
            <View className="flex-1 h-px bg-gray-800" />
          </View>

          {/* Social Login Buttons */}
          <View className="px-6 mb-8">
            {/* Apple Sign In */}
            {appleAuthAvailable && (
              <Pressable
                onPress={handleAppleLogin}
                disabled={loading}
                className="bg-white rounded-full py-4 mb-3 flex-row items-center justify-center"
                style={{ opacity: loading ? 0.6 : 1 }}
              >
                <Ionicons name="logo-apple" size={20} color="#000000" />
                <Text className="text-black text-base font-semibold ml-2">
                  Continue with Apple
                </Text>
              </Pressable>
            )}

            {/* Google Sign In */}
            <Pressable
              onPress={handleGoogleLogin}
              disabled={loading}
              className="bg-gray-900 border border-gray-800 rounded-full py-4 mb-3 flex-row items-center justify-center"
              style={{ opacity: loading ? 0.6 : 1 }}
            >
              <Ionicons name="logo-google" size={20} color="#EA4335" />
              <Text className="text-white text-base font-semibold ml-2">
                Continue with Google
              </Text>
            </Pressable>

            {/* Facebook Sign In */}
            <Pressable
              onPress={handleFacebookLogin}
              disabled={loading}
              className="bg-[#1877F2] rounded-full py-4 flex-row items-center justify-center"
              style={{ opacity: loading ? 0.6 : 1 }}
            >
              <Ionicons name="logo-facebook" size={20} color="#FFFFFF" />
              <Text className="text-white text-base font-semibold ml-2">
                Continue with Facebook
              </Text>
            </Pressable>
          </View>

          {/* Sign Up Link */}
          <View className="flex-row items-center justify-center px-6">
            <Text className="text-gray-400 text-base">
              {"Don't have an account? "}
            </Text>
            <Pressable
              onPress={() => navigation.navigate("Register")}
              disabled={loading}
            >
              <Text className="text-[#D1FF43] text-base font-bold">
                Sign Up
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
