import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, Pressable, Switch, Alert, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import {
  registerForPushNotificationsAsync,
  checkNotificationPermissions,
  scheduleDailyDevotionalReminder,
  scheduleFastDayReminder,
  scheduleJournalReminder,
  cancelAllNotifications,
} from "../utils/notifications";

interface NotificationSettingsScreenProps {
  navigation: any;
}

export default function NotificationSettingsScreen({ navigation }: NotificationSettingsScreenProps) {
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [devotionalReminder, setDevotionalReminder] = useState(true);
  const [fastDayReminder, setFastDayReminder] = useState(true);
  const [journalReminder, setJournalReminder] = useState(true);

  useEffect(() => {
    loadNotificationSettings();
  }, []);

  const loadNotificationSettings = async () => {
    try {
      const permissionGranted = await checkNotificationPermissions();
      setNotificationsEnabled(permissionGranted);
      
      // Check if there are scheduled notifications
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      console.log("Scheduled notifications:", scheduled.length);
    } catch (error) {
      console.error("Error loading notification settings:", error);
    }
  };

  const handleEnableNotifications = async (value: boolean) => {
    if (value) {
      // Request permissions
      const permissionGranted = await registerForPushNotificationsAsync();
      
      if (!permissionGranted) {
        Alert.alert(
          "Permission Denied",
          "Notifications are not available. Please enable notifications in your device settings.",
          [{ text: "OK" }]
        );
        return;
      }
      
      setNotificationsEnabled(true);
      
      // Schedule default reminders
      await scheduleDailyDevotionalReminder(8, 0); // 8:00 AM
      await scheduleFastDayReminder(7, 0); // 7:00 AM
      await scheduleJournalReminder(20, 0); // 8:00 PM
      
      setDevotionalReminder(true);
      setFastDayReminder(true);
      setJournalReminder(true);
      
      Alert.alert(
        "Notifications Enabled",
        "You will now receive daily reminders for devotionals, fast days, and journaling.",
        [{ text: "OK" }]
      );
    } else {
      // Disable all notifications
      await cancelAllNotifications();
      setNotificationsEnabled(false);
      setDevotionalReminder(false);
      setFastDayReminder(false);
      setJournalReminder(false);
      
      Alert.alert(
        "Notifications Disabled",
        "All reminders have been turned off.",
        [{ text: "OK" }]
      );
    }
  };

  const handleDevotionalReminder = async (value: boolean) => {
    if (!notificationsEnabled) {
      Alert.alert(
        "Enable Notifications",
        "Please enable notifications first.",
        [{ text: "OK" }]
      );
      return;
    }
    
    setDevotionalReminder(value);
    
    if (value) {
      await scheduleDailyDevotionalReminder(8, 0); // 8:00 AM
    } else {
      // Cancel devotional notifications
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      for (const notification of scheduled) {
        if (notification.content.title === "Today's Devotional") {
          await Notifications.cancelScheduledNotificationAsync(notification.identifier);
        }
      }
    }
  };

  const handleFastDayReminder = async (value: boolean) => {
    if (!notificationsEnabled) {
      Alert.alert(
        "Enable Notifications",
        "Please enable notifications first.",
        [{ text: "OK" }]
      );
      return;
    }
    
    setFastDayReminder(value);
    
    if (value) {
      await scheduleFastDayReminder(7, 0); // 7:00 AM
    } else {
      // Cancel fast day notifications
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      for (const notification of scheduled) {
        if (notification.content.title === "Fast Day Reminder") {
          await Notifications.cancelScheduledNotificationAsync(notification.identifier);
        }
      }
    }
  };

  const handleJournalReminder = async (value: boolean) => {
    if (!notificationsEnabled) {
      Alert.alert(
        "Enable Notifications",
        "Please enable notifications first.",
        [{ text: "OK" }]
      );
      return;
    }
    
    setJournalReminder(value);
    
    if (value) {
      await scheduleJournalReminder(20, 0); // 8:00 PM
    } else {
      // Cancel journal notifications
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      for (const notification of scheduled) {
        if (notification.content.title === "Reflection Time") {
          await Notifications.cancelScheduledNotificationAsync(notification.identifier);
        }
      }
    }
  };

  const handleOpenSystemSettings = () => {
    if (Platform.OS === "ios") {
      Alert.alert(
        "Open Settings",
        "To change notification permissions, go to Settings > SEEK > Notifications",
        [{ text: "OK" }]
      );
    } else {
      Alert.alert(
        "Open Settings",
        "To change notification permissions, go to Settings > Apps > SEEK > Notifications",
        [{ text: "OK" }]
      );
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Header */}
        <View className="px-6 py-6 flex-row items-center">
          <Pressable onPress={() => navigation.goBack()} className="mr-4">
            <Ionicons name="arrow-back" size={28} color="#FFFFFF" />
          </Pressable>
          <Text className="text-white text-3xl font-bold">Notifications</Text>
        </View>

        {/* Main Toggle */}
        <View className="px-6 mb-8">
          <View className="bg-gray-900 rounded-2xl p-5">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-1 pr-4">
                <Text className="text-white text-lg font-semibold mb-1">
                  Enable Notifications
                </Text>
                <Text className="text-gray-400 text-sm">
                  Receive reminders for devotionals, fast days, and journaling
                </Text>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={handleEnableNotifications}
                trackColor={{ false: "#374151", true: "#D1FF43" }}
                thumbColor="#FFFFFF"
                ios_backgroundColor="#374151"
              />
            </View>
            
            {!notificationsEnabled && (
              <Pressable
                onPress={handleOpenSystemSettings}
                className="bg-gray-800 rounded-xl p-3 mt-2"
              >
                <Text className="text-[#D1FF43] text-sm text-center">
                  Open System Settings
                </Text>
              </Pressable>
            )}
          </View>
        </View>

        {/* Individual Reminders */}
        {notificationsEnabled && (
          <>
            <View className="px-6 mb-4">
              <Text className="text-gray-400 text-sm font-semibold mb-3 uppercase tracking-wide">
                Daily Reminders
              </Text>
            </View>

            {/* Devotional Reminder */}
            <View className="px-6 mb-4">
              <View className="bg-gray-900 rounded-2xl p-5">
                <View className="flex-row items-center justify-between">
                  <View className="flex-1 pr-4">
                    <View className="flex-row items-center mb-2">
                      <View className="w-8 h-8 rounded-full bg-[#D1FF43]/20 items-center justify-center mr-3">
                        <Ionicons name="book" size={16} color="#D1FF43" />
                      </View>
                      <Text className="text-white text-base font-semibold">
                        Daily Devotional
                      </Text>
                    </View>
                    <Text className="text-gray-400 text-sm">
                      8:00 AM - Morning devotional reminder
                    </Text>
                  </View>
                  <Switch
                    value={devotionalReminder}
                    onValueChange={handleDevotionalReminder}
                    trackColor={{ false: "#374151", true: "#D1FF43" }}
                    thumbColor="#FFFFFF"
                    ios_backgroundColor="#374151"
                  />
                </View>
              </View>
            </View>

            {/* Fast Day Reminder */}
            <View className="px-6 mb-4">
              <View className="bg-gray-900 rounded-2xl p-5">
                <View className="flex-row items-center justify-between">
                  <View className="flex-1 pr-4">
                    <View className="flex-row items-center mb-2">
                      <View className="w-8 h-8 rounded-full bg-[#E15F24]/20 items-center justify-center mr-3">
                        <Ionicons name="flame" size={16} color="#E15F24" />
                      </View>
                      <Text className="text-white text-base font-semibold">
                        Fast Day
                      </Text>
                    </View>
                    <Text className="text-gray-400 text-sm">
                      7:00 AM - Fast day reminder
                    </Text>
                  </View>
                  <Switch
                    value={fastDayReminder}
                    onValueChange={handleFastDayReminder}
                    trackColor={{ false: "#374151", true: "#D1FF43" }}
                    thumbColor="#FFFFFF"
                    ios_backgroundColor="#374151"
                  />
                </View>
              </View>
            </View>

            {/* Journal Reminder */}
            <View className="px-6 mb-4">
              <View className="bg-gray-900 rounded-2xl p-5">
                <View className="flex-row items-center justify-between">
                  <View className="flex-1 pr-4">
                    <View className="flex-row items-center mb-2">
                      <View className="w-8 h-8 rounded-full bg-[#3D83A2]/20 items-center justify-center mr-3">
                        <Ionicons name="create" size={16} color="#3D83A2" />
                      </View>
                      <Text className="text-white text-base font-semibold">
                        Evening Reflection
                      </Text>
                    </View>
                    <Text className="text-gray-400 text-sm">
                      8:00 PM - Journal reminder
                    </Text>
                  </View>
                  <Switch
                    value={journalReminder}
                    onValueChange={handleJournalReminder}
                    trackColor={{ false: "#374151", true: "#D1FF43" }}
                    thumbColor="#FFFFFF"
                    ios_backgroundColor="#374151"
                  />
                </View>
              </View>
            </View>
          </>
        )}

        {/* Info Note */}
        <View className="px-6 mt-4">
          <View className="bg-gray-900/50 rounded-xl p-4 border border-gray-800">
            <View className="flex-row items-start">
              <Ionicons name="information-circle" size={20} color="#D1FF43" />
              <Text className="text-gray-400 text-sm ml-3 flex-1 leading-5">
                Notification times are currently fixed. Custom timing options will be available in a future update.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
