import React from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

interface TermsOfServiceScreenProps {
  navigation: any;
}

export default function TermsOfServiceScreen({ navigation }: TermsOfServiceScreenProps) {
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
            <Text className="text-white text-2xl font-bold">Terms of Service</Text>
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
            Welcome to SEEK, the mobile application for Alfred Street Baptist Church's annual communal spiritual fast. By using this app, you agree to these Terms of Service.
          </Text>

          {/* Purpose Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            1. Purpose & Service
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            The SEEK app supports Alfred Street Baptist Church's annual communal spiritual fast and provides:{"\n"}
            • Fast registration and participation tracking{"\n"}
            • Daily devotionals and prayers{"\n"}
            • Educational resources{"\n"}
            • Private journaling{"\n"}
            • Push notifications and reminders{"\n"}
            • Community prayer calls and events
          </Text>

          {/* Eligibility Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            2. Age & Eligibility
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            • Users must be at least 12 years old to use SEEK{"\n"}
            • Users aged 12-18 require parental or guardian consent{"\n"}
            • By creating an account, you confirm you meet these requirements{"\n"}
            • We reserve the right to verify age and request documentation
          </Text>

          {/* Account Management Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            3. Account Management
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            • You may create an account using email/password or third-party authentication (Apple Sign-In, Google Sign-In){"\n"}
            • Annual re-registration is required for each fast cycle{"\n"}
            • You are responsible for maintaining account security{"\n"}
            • Keep your login credentials confidential{"\n"}
            • Notify us immediately of any unauthorized access{"\n"}
            • You are responsible for all activities under your account
          </Text>

          {/* Prohibited Conduct Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            4. Prohibited Conduct
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            You may not:{"\n"}
            • Use the app for any unlawful purpose{"\n"}
            • Impersonate others or provide false information{"\n"}
            • Infringe on intellectual property rights{"\n"}
            • Attempt unauthorized access to our systems{"\n"}
            • Introduce malware, viruses, or harmful code{"\n"}
            • Reverse engineer or decompile the app{"\n"}
            • Interfere with app functionality or other users' access
          </Text>

          {/* Privacy & Journaling Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            5. Privacy & Journal Entries
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            • All journal entries you create are private to you only{"\n"}
            • Journal entries cannot be viewed by other users, ASBC staff, or any third parties{"\n"}
            • We use industry-standard encryption to protect your data{"\n"}
            • Account deletion permanently removes all data within 30 days{"\n"}
            • See our Privacy Policy for complete details on data handling
          </Text>

          {/* Intellectual Property Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            6. Intellectual Property
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            • Alfred Street Baptist Church retains ownership of all app content{"\n"}
            • This includes devotionals, prayers, educational materials, and app design{"\n"}
            • You may view and use materials for personal spiritual growth{"\n"}
            • You may not republish, redistribute, or use content commercially{"\n"}
            • You may not modify or create derivative works without permission{"\n"}
            • SEEK name, logo, and branding are property of ASBC
          </Text>

          {/* Health Disclaimer Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            7. Health & Fasting Disclaimer
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            • Fasting can have health implications{"\n"}
            • Consult your healthcare provider before participating in any fast{"\n"}
            • The app is not a substitute for professional medical advice{"\n"}
            • ASBC is not responsible for health consequences from fasting{"\n"}
            • Discontinue fasting if you experience adverse health effects{"\n"}
            • Each person should fast according to their own physical abilities
          </Text>

          {/* Liability Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            8. Disclaimers & Limitations
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            • The app is provided "as is" without warranties of any kind{"\n"}
            • We do not guarantee uninterrupted or error-free service{"\n"}
            • ASBC disclaims all warranties, express or implied{"\n"}
            • We are not liable for indirect, incidental, or consequential damages{"\n"}
            • Our liability is limited to the maximum extent permitted by law{"\n"}
            • Some jurisdictions do not allow these limitations
          </Text>

          {/* Modifications Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            9. Modifications to Terms
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            • We may update these Terms of Service at any time{"\n"}
            • Changes will be posted within the app{"\n"}
            • Continued use after changes constitutes acceptance{"\n"}
            • Material changes will be notified via push notification or email
          </Text>

          {/* Termination Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            10. Termination
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            • You may delete your account at any time{"\n"}
            • We may suspend or terminate accounts for Terms violations{"\n"}
            • Upon termination, all data will be deleted within 30 days{"\n"}
            • Certain provisions survive termination (e.g., intellectual property, limitations of liability)
          </Text>

          {/* Governing Law Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            11. Governing Law & Disputes
          </Text>
          <Text className="text-gray-300 text-base mb-6">
            • These Terms are governed by Virginia law{"\n"}
            • Disputes will be handled exclusively in Alexandria, Virginia courts{"\n"}
            • You agree to submit to the jurisdiction of these courts{"\n"}
            • Claims must be filed within one year of the incident{"\n"}
            • Virginia law applies without regard to conflict of law provisions
          </Text>

          {/* Contact Section */}
          <Text className="text-[#D1FF43] text-xl font-bold mb-3">
            12. Contact Information
          </Text>
          <Text className="text-gray-300 text-base mb-4">
            For questions about these Terms of Service, contact us:
          </Text>
          <Text className="text-white text-base mb-2">
            Email: seek@alfredstreet.org
          </Text>
          <Text className="text-white text-base mb-8">
            Address: 325 S. Patrick Street, Alexandria, VA 22314
          </Text>

          {/* Acceptance Section */}
          <View className="bg-gray-900 rounded-2xl p-4 mb-8">
            <Text className="text-[#D1FF43] text-base font-semibold mb-2">
              Acceptance of Terms
            </Text>
            <Text className="text-gray-300 text-sm">
              By creating an account and using SEEK, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service and our Privacy Policy.
            </Text>
          </View>

          <Text className="text-gray-500 text-sm text-center mb-4">
            Full terms available at:{"\n"}
            https://seek.alfredstreet.org/terms-of-service/
          </Text>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
