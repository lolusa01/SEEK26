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
  Image,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { signUpWithEmail, signInWithGoogle } from "../api/auth-service";
import { signInWithApple } from "../api/auth-service";
import * as AppleAuthentication from "expo-apple-authentication";

interface RegisterScreenProps {
  navigation: any;
  onRegisterSuccess?: () => void;
}

export default function RegisterScreen({ navigation, onRegisterSuccess }: RegisterScreenProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Apple auth state - commented out for future use
   const [isAppleAuthAvailable, setIsAppleAuthAvailable] = React.useState(false);
  React.useEffect(() => {
  AppleAuthentication.isAvailableAsync().then(setIsAppleAuthAvailable);
  }, []);

  const validateForm = (): boolean => {
    if (!firstName.trim()) {
      setError("Please enter your first name");
      return false;
    }

    if (!lastName.trim()) {
      setError("Please enter your last name");
      return false;
    }

    if (!email.trim()) {
      setError("Please enter your email");
      return false;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      return false;
    }

    if (!password) {
      setError("Please enter a password");
      return false;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return false;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return false;
    }

    return true;
  };

  const handleEmailRegister = async () => {
    if (!validateForm()) {
      return;
    }

    Keyboard.dismiss();
    setLoading(true);
    setError("");

    const { data, error: authError } = await signUpWithEmail(email, password, firstName, lastName);

    setLoading(false);

    if (authError) {
      setError(authError.message);
    } else if (data) {
      // Check if email confirmation is required
      if (data.user && !data.session) {
        setError("Please check your email to confirm your account before logging in.");
      } else {
        onRegisterSuccess?.();
      }
    }
  };

  const handleGoogleRegister = async () => {
    setLoading(true);
    setError("");

    const { data, error: authError } = await signInWithGoogle();

    setLoading(false);

    if (authError) {
      // Check if user cancelled the authentication
      if (authError.message === "Authentication was cancelled") {
        // User cancelled - just return, no error message
        return;
      }
      // Actual error occurred
      setError(authError.message);
    } else if (data) {
      onRegisterSuccess?.();
    }
  };

  // Apple register handler - commented out for future use
  const handleAppleRegister = async () => {
    setLoading(true);
     setError("");
     const { data, error: authError } = await signInWithApple();
 setLoading(false);
  
    if (authError) {
       // Check if user cancelled
      if (authError.message.includes("cancelled")) {
       //  User cancelled - just return, no error
        return;
      }
    setError(authError.message);
    } else if (data) {
     onRegisterSuccess?.();
   }
  };

  const openTermsOfService = () => {
    Linking.openURL("https://seek.alfredstreet.org/terms-of-service/");
  };

  const openPrivacyPolicy = () => {
    Linking.openURL("https://seek.alfredstreet.org/privacy-policy/");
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
          <View className="px-6 pt-4 pb-6 items-center">
            <Image
              source={{ uri: "https://images.composerapi.com/a2aa582e-3581-4848-8a56-6dbbe54e9751.jpg" }}
              style={{ width: 280, height: 90, resizeMode: "contain" }}
            />
            <Text className="text-white text-4xl font-bold mb-2 mt-4">
              Create Account
            </Text>
            <Text className="text-gray-400 text-base">
              Begin your SEEK journey today
            </Text>
          </View>

          {/* Error Message */}
          {error ? (
            <View className="mx-6 mb-4 bg-red-500/20 border border-red-500 rounded-xl p-4">
              <Text className="text-red-400 text-sm">{error}</Text>
            </View>
          ) : null}

          {/* Registration Form */}
          <View className="px-6 mb-6">
            {/* First Name Input */}
            <View className="mb-4">
              <Text className="text-gray-400 text-sm mb-2 font-medium">
                First Name
              </Text>
              <View className="bg-gray-900 rounded-xl border border-gray-800">
                <TextInput
                  className="text-white px-4 py-4 text-base"
                  placeholder="Enter your first name"
                  placeholderTextColor="#6b7280"
                  value={firstName}
                  onChangeText={setFirstName}
                  autoCapitalize="words"
                  editable={!loading}
                />
              </View>
            </View>

            {/* Last Name Input */}
            <View className="mb-4">
              <Text className="text-gray-400 text-sm mb-2 font-medium">
                Last Name
              </Text>
              <View className="bg-gray-900 rounded-xl border border-gray-800">
                <TextInput
                  className="text-white px-4 py-4 text-base"
                  placeholder="Enter your last name"
                  placeholderTextColor="#6b7280"
                  value={lastName}
                  onChangeText={setLastName}
                  autoCapitalize="words"
                  editable={!loading}
                />
              </View>
            </View>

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
            <View className="mb-4">
              <Text className="text-gray-400 text-sm mb-2 font-medium">
                Password
              </Text>
              <View className="bg-gray-800 rounded-xl border border-gray-700 flex-row items-center">
                <TextInput
                  className="text-white px-4 py-4 text-base flex-1"
                  placeholder="Create a password"
                  placeholderTextColor="#6b7280"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  editable={!loading}
                  style={{ color: "#ffffff" }}
                  textContentType="newPassword"
                  autoComplete="password-new"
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

            {/* Confirm Password Input */}
            <View className="mb-6">
              <Text className="text-gray-400 text-sm mb-2 font-medium">
                Confirm Password
              </Text>
              <View className="bg-gray-800 rounded-xl border border-gray-700 flex-row items-center">
                <TextInput
                  className="text-white px-4 py-4 text-base flex-1"
                  placeholder="Confirm your password"
                  placeholderTextColor="#6b7280"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  editable={!loading}
                  style={{ color: "#ffffff" }}
                  textContentType="newPassword"
                  autoComplete="password-new"
                />
                <Pressable
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="px-4"
                  disabled={loading}
                >
                  <Ionicons
                    name={showConfirmPassword ? "eye-off" : "eye"}
                    size={22}
                    color="#9ca3af"
                  />
                </Pressable>
              </View>
            </View>

            {/* Create Account Button */}
            <Pressable
              onPress={handleEmailRegister}
              disabled={loading}
              className="bg-[#D1FF43] rounded-full py-4"
              style={{ opacity: loading ? 0.6 : 1 }}
            >
              {loading ? (
                <ActivityIndicator color="#000000" />
              ) : (
                <Text className="text-black text-center text-base font-bold">
                  Create Account
                </Text>
              )}
            </Pressable>
          </View>

          {/* Divider */}
          <View className="flex-row items-center px-6 mb-6">
            <View className="flex-1 h-px bg-gray-800" />
            <Text className="text-gray-500 text-sm px-4">Or sign up with</Text>
            <View className="flex-1 h-px bg-gray-800" />
          </View>

          {/* Social Sign Up Buttons */}
          <View className="px-6 mb-8">
            {/* Google Sign Up */}
            <Pressable
              onPress={handleGoogleRegister}
              disabled={loading}
              className="bg-gray-900 border border-gray-800 rounded-full py-4 flex-row items-center justify-center"
              style={{ opacity: loading ? 0.6 : 1 }}
            >
              <Ionicons name="logo-google" size={20} color="#EA4335" />
              <Text className="text-white text-base font-semibold ml-2">
                Continue with Google
              </Text>
            </Pressable>

            {/* Apple Sign Up - commented out for future use */}
            {isAppleAuthAvailable && (
              <Pressable
                onPress={handleAppleRegister}
                disabled={loading}
                className="bg-gray-900 border border-gray-800 rounded-full py-4 flex-row items-center justify-center mt-3"
                style={{ opacity: loading ? 0.6 : 1 }}
              >
                <Ionicons name="logo-apple" size={20} color="#FFFFFF" />
                <Text className="text-white text-base font-semibold ml-2">
                  Continue with Apple
                </Text>
              </Pressable>
            )} 
          </View>

          {/* Terms & Privacy */}
          <View className="px-6 mb-6">
            <Text className="text-gray-500 text-xs text-center leading-5">
              By creating an account, you agree to our{"\n"}
              <Text className="text-[#D1FF43]" onPress={openTermsOfService}>
                Terms of Service
              </Text>
              {" and "}
              <Text className="text-[#D1FF43]" onPress={openPrivacyPolicy}>
                Privacy Policy
              </Text>
            </Text>
          </View>

          {/* Sign In Link */}
          <View className="flex-row items-center justify-center px-6">
            <Text className="text-gray-400 text-base">
              Already have an account?{" "}
            </Text>
            <Pressable
              onPress={() => navigation.navigate("Login")}
              disabled={loading}
            >
              <Text className="text-[#D1FF43] text-base font-bold">
                Sign In
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
