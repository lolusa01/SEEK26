import React from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

interface PrivacyPolicyScreenProps {
  navigation: any;
}

export default function PrivacyPolicyScreen({ navigation }: PrivacyPolicyScreenProps) {
  return (
    <SafeAreaView className="flex-1 bg-black">
      <View className="flex-1">
        {/* Header */}
        <View className="px-6 py-4 border-b border-gray-800">
          <View className="flex-row items-center">
            <Pressable
              onPress={() => navigation.goBack()}
              className="mr-4"
            >
              <Ionicons name="arrow-back" size={28} color="#FFFFFF" />
            </Pressable>
            <Text className="text-white text-2xl font-bold">Privacy Policy</Text>
          </View>
        </View>

        {/* Content */}
        <ScrollView
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingVertical: 24 }}
        >
          <Text className="text-gray-400 text-sm mb-4">
            Effective Date: November 15, 2025
          </Text>

          <Text className="text-white text-base mb-6">
            Alfred Street Baptist Church ("we," "us," "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use the SEEK mobile application.
          </Text>

          {/* Data Collection Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            1. Data Collection
          </Text>

          <Text className="text-white text-lg font-semibold mb-2">
            User-Provided Information
          </Text>
          <Text className="text-gray-300 text-base mb-4">
            We collect information you provide directly, including:{"\n"}
            • Account details (email, name, encrypted password){"\n"}
            • Fast participation data{"\n"}
            • Journal entries{"\n"}
            • Profile photos from your device library{"\n"}
            • Communication preferences
          </Text>

          <Text className="text-white text-lg font-semibold mb-2">
            Automatically Collected Information
          </Text>
          <Text className="text-gray-300 text-base mb-4">
            When you use the app, we automatically collect:{"\n"}
            • Device type, operating system, and version{"\n"}
            • Unique device identifiers{"\n"}
            • Mobile network information{"\n"}
            • Crash data and error reports (via Sentry)
          </Text>

          <Text className="text-white text-lg font-semibold mb-2">
            Third-Party Services
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            We use the following third-party services:{"\n"}
            • Supabase: Authentication and data storage{"\n"}
            • PostHog: Analytics{"\n"}
            • Sentry: Error tracking{"\n"}
            • Apple and Google: Sign-in services
          </Text>

          {/* Data Usage Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            2. Data Usage
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            We use your information to:{"\n"}
            • Create and manage your account{"\n"}
            • Personalize your experience{"\n"}
            • Deliver daily devotionals and notifications{"\n"}
            • Improve app functionality and user experience{"\n"}
            • Ensure security and prevent fraud{"\n"}
            • Comply with legal obligations
          </Text>

          {/* Data Sharing Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            3. Data Sharing
          </Text>
          <Text className="text-gray-300 text-base mb-4">
            We do not sell, rent, or lease your personal information to third parties.
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            We may share your data only:{"\n"}
            • With contracted service providers who assist in app operations{"\n"}
            • When legally required (court orders, legal processes){"\n"}
            • To protect our rights, safety, or property{"\n"}
            • With your explicit consent
          </Text>

          {/* User Rights Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            4. Your Rights
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            You have the right to:{"\n"}
            • Access and update your profile information{"\n"}
            • Delete your account permanently{"\n"}
            • Manage push notification preferences{"\n"}
            • Request a copy of your data{"\n"}
            {"\n"}
            Account deletion is permanent and completed within 30 days. All associated data, including journal entries, will be permanently removed.
          </Text>

          {/* Security Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            5. Security
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            We use industry-standard security measures to protect your data:{"\n"}
            • SSL/TLS encryption for data transmission{"\n"}
            • Encrypted password storage{"\n"}
            • Secure authentication systems{"\n"}
            {"\n"}
            While we strive to protect your information, no method of transmission over the internet is 100% secure.
          </Text>

          {/* Data Retention Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            6. Data Retention
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            • Account information: Retained for 10-12 months after last login{"\n"}
            • Journal entries: Retained until you delete them or your account{"\n"}
            • Analytics data: May be retained indefinitely in aggregated form{"\n"}
            • Deleted accounts: All data permanently removed within 30 days
          </Text>

          {/* Children's Privacy Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            7. Children's Privacy
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            Users must be at least 12 years old to use SEEK. Users aged 12-18 require parental consent. We do not knowingly collect information from children under 12 without parental consent.
          </Text>

          {/* Changes to Policy Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            8. Changes to This Policy
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy within the app and updating the "Effective Date" at the top.
          </Text>

          {/* Contact Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            9. Contact Us
          </Text>
          <Text className="text-gray-300 text-base mb-4">
            If you have questions about this Privacy Policy, please contact us:
          </Text>
          <Text className="text-white text-base mb-2">
            Email: seek@alfredstreet.org
          </Text>
          <Text className="text-white text-base mb-8">
            Address: 325 S. Patrick Street, Alexandria, VA 22314
          </Text>

          <Text className="text-gray-500 text-sm text-center mb-4">
            Full policy available at:{"\n"}
            https://seek.alfredstreet.org/privacy-policy/
          </Text>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
