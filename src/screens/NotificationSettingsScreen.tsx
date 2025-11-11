import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, Pressable, Switch, Alert, Platform, Modal, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
  registerForPushNotificationsAsync,
  checkNotificationPermissions,
  scheduleDailyDevotionalReminder,
  scheduleFastDayReminder,
  scheduleJournalReminder,
  cancelAllNotifications,
  scheduleNotification,
} from "../utils/notifications";

interface CustomNotification {
  id: string;
  title: string;
  body: string;
  hour: number;
  minute: number;
  enabled: boolean;
}

interface NotificationSettingsScreenProps {
  navigation: any;
}

export default function NotificationSettingsScreen({ navigation }: NotificationSettingsScreenProps) {
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [devotionalReminder, setDevotionalReminder] = useState(true);
  const [fastDayReminder, setFastDayReminder] = useState(true);
  const [journalReminder, setJournalReminder] = useState(true);
  const [customNotifications, setCustomNotifications] = useState<CustomNotification[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newNotificationTitle, setNewNotificationTitle] = useState("");
  const [newNotificationBody, setNewNotificationBody] = useState("");
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);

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

  const handleAddCustomNotification = async () => {
    if (!newNotificationTitle.trim()) {
      Alert.alert("Error", "Please enter a notification title.");
      return;
    }
    
    const customNotification: CustomNotification = {
      id: Date.now().toString(),
      title: newNotificationTitle.trim(),
      body: newNotificationBody.trim() || "Reminder",
      hour: selectedTime.getHours(),
      minute: selectedTime.getMinutes(),
      enabled: true,
    };
    
    // Schedule the notification
    const trigger: Notifications.DailyTriggerInput = {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: customNotification.hour,
      minute: customNotification.minute,
    };
    
    await scheduleNotification(
      customNotification.title,
      customNotification.body,
      trigger
    );
    
    setCustomNotifications([...customNotifications, customNotification]);
    setShowAddModal(false);
    setNewNotificationTitle("");
    setNewNotificationBody("");
    setSelectedTime(new Date());
    
    Alert.alert(
      "Notification Added",
      `Your custom reminder has been scheduled for ${formatTime(customNotification.hour, customNotification.minute)}.`,
      [{ text: "OK" }]
    );
  };

  const handleToggleCustomNotification = async (id: string, value: boolean) => {
    const notification = customNotifications.find(n => n.id === id);
    if (!notification) return;
    
    if (value) {
      // Re-schedule the notification
      const trigger: Notifications.DailyTriggerInput = {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: notification.hour,
        minute: notification.minute,
      };
      
      await scheduleNotification(
        notification.title,
        notification.body,
        trigger
      );
    } else {
      // Cancel the notification
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      for (const scheduledNotification of scheduled) {
        if (scheduledNotification.content.title === notification.title) {
          await Notifications.cancelScheduledNotificationAsync(scheduledNotification.identifier);
        }
      }
    }
    
    setCustomNotifications(
      customNotifications.map(n => 
        n.id === id ? { ...n, enabled: value } : n
      )
    );
  };

  const handleDeleteCustomNotification = async (id: string) => {
    const notification = customNotifications.find(n => n.id === id);
    if (!notification) return;
    
    Alert.alert(
      "Delete Notification",
      `Are you sure you want to delete "${notification.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            // Cancel the scheduled notification
            const scheduled = await Notifications.getAllScheduledNotificationsAsync();
            for (const scheduledNotification of scheduled) {
              if (scheduledNotification.content.title === notification.title) {
                await Notifications.cancelScheduledNotificationAsync(scheduledNotification.identifier);
              }
            }
            
            setCustomNotifications(customNotifications.filter(n => n.id !== id));
          }
        }
      ]
    );
  };

  const formatTime = (hour: number, minute: number) => {
    const period = hour >= 12 ? "PM" : "AM";
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    const displayMinute = minute.toString().padStart(2, "0");
    return `${displayHour}:${displayMinute} ${period}`;
  };

  const onTimeChange = (_event: any, selectedDate?: Date) => {
    setShowTimePicker(false);
    if (selectedDate) {
      setSelectedTime(selectedDate);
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

        {/* Custom Notifications Section */}
        {notificationsEnabled && (
          <>
            <View className="px-6 mb-4 mt-6 flex-row items-center justify-between">
              <Text className="text-gray-400 text-sm font-semibold uppercase tracking-wide">
                Custom Reminders
              </Text>
              <Pressable
                onPress={() => setShowAddModal(true)}
                className="bg-[#D1FF43] rounded-full px-4 py-2 flex-row items-center"
              >
                <Ionicons name="add" size={18} color="#000000" />
                <Text className="text-black text-sm font-semibold ml-1">Add</Text>
              </Pressable>
            </View>

            {customNotifications.length === 0 ? (
              <View className="px-6 mb-4">
                <View className="bg-gray-900/50 rounded-xl p-6 border border-gray-800">
                  <Text className="text-gray-400 text-sm text-center">
                    No custom reminders yet. Tap "Add" to create one.
                  </Text>
                </View>
              </View>
            ) : (
              customNotifications.map((notification) => (
                <View key={notification.id} className="px-6 mb-4">
                  <View className="bg-gray-900 rounded-2xl p-5">
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1 pr-4">
                        <View className="flex-row items-center mb-2">
                          <View className="w-8 h-8 rounded-full bg-[#EDC236]/20 items-center justify-center mr-3">
                            <Ionicons name="notifications" size={16} color="#EDC236" />
                          </View>
                          <Text className="text-white text-base font-semibold flex-1">
                            {notification.title}
                          </Text>
                          <Pressable
                            onPress={() => handleDeleteCustomNotification(notification.id)}
                            className="ml-2 p-2"
                          >
                            <Ionicons name="trash-outline" size={20} color="#ef4444" />
                          </Pressable>
                        </View>
                        {notification.body && (
                          <Text className="text-gray-400 text-sm mb-1">
                            {notification.body}
                          </Text>
                        )}
                        <Text className="text-gray-400 text-sm">
                          {formatTime(notification.hour, notification.minute)}
                        </Text>
                      </View>
                      <Switch
                        value={notification.enabled}
                        onValueChange={(value) => handleToggleCustomNotification(notification.id, value)}
                        trackColor={{ false: "#374151", true: "#D1FF43" }}
                        thumbColor="#FFFFFF"
                        ios_backgroundColor="#374151"
                      />
                    </View>
                  </View>
                </View>
              ))
            )}
          </>
        )}

        {/* Info Note - Updated */}
        <View className="px-6 mt-4">
          <View className="bg-gray-900/50 rounded-xl p-4 border border-gray-800">
            <View className="flex-row items-start">
              <Ionicons name="information-circle" size={20} color="#D1FF43" />
              <Text className="text-gray-400 text-sm ml-3 flex-1 leading-5">
                Default notification times are fixed, but you can add custom reminders with your own times and messages.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Add Custom Notification Modal */}
      <Modal
        visible={showAddModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddModal(false)}
      >
        <Pressable
          className="flex-1 bg-black/80 justify-center items-center"
          onPress={() => setShowAddModal(false)}
        >
          <Pressable
            className="bg-gray-900 rounded-3xl mx-6 w-full max-w-md"
            onPress={(e) => e.stopPropagation()}
          >
            <View className="p-6">
              {/* Modal Header */}
              <View className="flex-row items-center justify-between mb-6">
                <Text className="text-white text-2xl font-bold">
                  Add Custom Reminder
                </Text>
                <Pressable onPress={() => setShowAddModal(false)}>
                  <Ionicons name="close" size={28} color="#FFFFFF" />
                </Pressable>
              </View>

              {/* Title Input */}
              <View className="mb-4">
                <Text className="text-gray-400 text-sm font-semibold mb-2 uppercase tracking-wide">
                  Notification Title
                </Text>
                <TextInput
                  className="bg-gray-800 text-white rounded-xl px-4 py-3 text-base"
                  placeholder="E.g., Prayer Time"
                  placeholderTextColor="#6B7280"
                  value={newNotificationTitle}
                  onChangeText={setNewNotificationTitle}
                  maxLength={50}
                />
              </View>

              {/* Body Input */}
              <View className="mb-4">
                <Text className="text-gray-400 text-sm font-semibold mb-2 uppercase tracking-wide">
                  Message (Optional)
                </Text>
                <TextInput
                  className="bg-gray-800 text-white rounded-xl px-4 py-3 text-base"
                  placeholder="E.g., Take a moment to pray"
                  placeholderTextColor="#6B7280"
                  value={newNotificationBody}
                  onChangeText={setNewNotificationBody}
                  maxLength={100}
                  multiline
                  numberOfLines={2}
                />
              </View>

              {/* Time Picker */}
              <View className="mb-6">
                <Text className="text-gray-400 text-sm font-semibold mb-2 uppercase tracking-wide">
                  Notification Time
                </Text>
                <Pressable
                  onPress={() => setShowTimePicker(true)}
                  className="bg-gray-800 rounded-xl px-4 py-3 flex-row items-center justify-between"
                >
                  <Text className="text-white text-base">
                    {formatTime(selectedTime.getHours(), selectedTime.getMinutes())}
                  </Text>
                  <Ionicons name="time" size={20} color="#D1FF43" />
                </Pressable>
              </View>

              {/* Buttons */}
              <View className="flex-row space-x-3">
                <Pressable
                  onPress={() => setShowAddModal(false)}
                  className="flex-1 bg-gray-800 rounded-xl py-3"
                >
                  <Text className="text-white text-center text-base font-semibold">
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handleAddCustomNotification}
                  className="flex-1 bg-[#D1FF43] rounded-xl py-3"
                >
                  <Text className="text-black text-center text-base font-bold">
                    Add Reminder
                  </Text>
                </Pressable>
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Time Picker Modal */}
      {showTimePicker && (
        <Modal
          visible={showTimePicker}
          transparent
          animationType="fade"
          onRequestClose={() => setShowTimePicker(false)}
        >
          <Pressable
            className="flex-1 bg-black/70 justify-center items-center"
            onPress={() => setShowTimePicker(false)}
          >
            <View className="bg-gray-900 rounded-2xl p-6 mx-6">
              <Text className="text-white text-xl font-bold mb-4">Select Time</Text>
              <DateTimePicker
                value={selectedTime}
                mode="time"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={onTimeChange}
                textColor="#FFFFFF"
              />
              <Pressable
                onPress={() => setShowTimePicker(false)}
                className="bg-[#D1FF43] rounded-xl py-3 mt-4"
              >
                <Text className="text-black text-center text-base font-bold">
                  Confirm
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Modal>
      )}
    </SafeAreaView>
  );
}
