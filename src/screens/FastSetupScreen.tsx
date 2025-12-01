import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, Modal, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAppStore } from '../state/appStore';

interface FastSetupScreenProps {
  navigation: any;
  route?: any;
}

type JourneyType = 'walker' | 'trekker' | 'hiker' | 'custom' | null;

/**
 * Parse date string in local timezone (prevents UTC offset issues)
 */
const parseLocalDate = (dateString: string): Date => {
  // Split the date string (format: YYYY-MM-DD)
  const [year, month, day] = dateString.split('-').map(Number);
  // Create date in local timezone at midnight (month is 0-indexed)
  return new Date(year, month - 1, day, 0, 0, 0, 0);
};

/**
 * Convert Date object to YYYY-MM-DD string in LOCAL timezone
 * (NOT UTC - prevents timezone shift when saving dates)
 */
const formatDateToLocalString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function FastSetupScreen({ navigation }: FastSetupScreenProps) {
  const { fastConfig, fastStartDate } = useAppStore();
  const [selectedJourney, setSelectedJourney] = useState<JourneyType>(null);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [customStartDate, setCustomStartDate] = useState(new Date());
  const [tempDate, setTempDate] = useState(new Date()); // Temporary date while picking
  const [showDatePicker, setShowDatePicker] = useState(false);

  if (__DEV__) {
  console.log('🚀 FastSetupScreen loaded. Current start date:', customStartDate);
  }

  // Check if this is edit mode (user already has a configuration)
  const isEditMode = fastConfig?.hasCompletedSetup;

  // Pre-select current journey and date if in edit mode
  useEffect(() => {
    if (isEditMode && fastConfig?.journeyType) {
      setSelectedJourney(fastConfig.journeyType);
    }
    if (fastStartDate) {
      const date = parseLocalDate(fastStartDate);
      setCustomStartDate(date);
      setTempDate(date);
    }
  }, [isEditMode, fastConfig, fastStartDate]);

  const handleContinue = () => {
    if (!selectedJourney) {
      setShowErrorModal(true);
      return;
    }

    const startDate = formatDateToLocalString(customStartDate);

    if (selectedJourney === 'custom') {
      // Navigate to the full custom flow starting with protocol choice (steady vs progressive)
      navigation.navigate('FastProtocolChoice', {
        journeyType: 'custom',
        startDate: startDate,
        fromEdit: true, // Flag to indicate we're coming from edit mode
      });
    } else if (selectedJourney) {
      // For walker/trekker/hiker, navigate to protocol choice screen
      // This allows users to select areas and protocol type (preset vs custom)
      navigation.navigate('FastProtocolChoice', {
        journeyType: selectedJourney,
        startDate: startDate,
        fromEdit: true,
      });
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    if (__DEV__) {
    console.log('📅 Date picker event:', event.type, 'Selected date:', selectedDate);
    }

    // Update the temporary date as the user selects
    if (selectedDate) {
      setTempDate(selectedDate);
    }

    // On Android with native picker, it auto-closes and we should handle it immediately
    // event.type can be: 'set' (user confirmed), 'dismissed' (user cancelled), or 'neutralButtonPressed'
    if (Platform.OS === 'android') {
      if (event.type === 'set' && selectedDate) {
        // User confirmed the date on Android's native picker
        setCustomStartDate(selectedDate);
        setShowDatePicker(false);
      } else if (event.type === 'dismissed') {
        // User cancelled
        setShowDatePicker(false);
      }
    }
    // On iOS, don't close - let the user tap our Confirm button
  };

  const handleOpenDatePicker = () => {
    if (__DEV__) {
    console.log('🔓 Opening date picker. Current date:', customStartDate);
    }
    if (__DEV__) {
    console.log('🔓 Temp date being set to:', customStartDate);
    }
    setTempDate(customStartDate); // Initialize temp date with current date
    setShowDatePicker(true);
    if (__DEV__) {
    console.log('🔓 showDatePicker set to true');
    }
  };

  const handleConfirmDate = () => {
    if (__DEV__) {
    console.log('✅ Confirming date. Temp date:', tempDate);
    }
    setCustomStartDate(tempDate); // Commit the temporary date
    setShowDatePicker(false);
    if (__DEV__) {
    console.log('✅ Custom start date set to:', tempDate);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const journeyOptions = [
    {
      id: 'walker' as const,
      title: 'The Walker',
      subtitle: 'Light to Medium Intensity',
      description: 'Committed to the journey; pacing and looking to build',
      icon: 'walk' as const,
      color: '#3D83A2',
      frequency: '3 days/week',
      commitments: [
        'Join/listen to SEEK Prayer Call',
        '15 mins Bible reading/study',
        '15 mins journaling/reflection',
      ],
    },
    {
      id: 'trekker' as const,
      title: 'The Trekker',
      subtitle: 'Medium Intensity',
      description: 'Accelerated commitment; looking to increase spiritual strength',
      icon: 'trending-up' as const,
      color: '#EDC236',
      frequency: '5 days/week',
      commitments: [
        '20 mins prayer',
        '20 mins Bible reading/study',
        '20 mins journaling/reflection',
      ],
    },
    {
      id: 'hiker' as const,
      title: 'The Hiker/Journeyman',
      subtitle: 'High Intensity',
      description: 'Focused commitment; traditional SEEK progressive fast',
      icon: 'flame' as const,
      color: '#E15F24',
      frequency: 'Daily',
      commitments: [
        '30 mins prayer',
        '30 mins Bible reading/study',
        '30 mins journaling/reflection',
      ],
      guidelines: 'Includes progressive Food, Financial, and Focus restrictions by week',
    },
    {
      id: 'custom' as const,
      title: 'Custom Journey',
      subtitle: 'Your Own Path',
      description: 'Design your own fasting experience',
      icon: 'create' as const,
      color: '#871A5B',
      frequency: 'Flexible',
      commitments: [
        'Choose your own restrictions',
        'Select Food, Financial, or Focus items',
        'Create your personalized path',
      ],
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="px-6 pt-8 pb-6">
          {/* Back Button (only show in edit mode) */}
          {isEditMode && (
            <Pressable onPress={() => navigation.goBack()} className="mb-4">
              <Ionicons name="arrow-back" size={28} color="#FFFFFF" />
            </Pressable>
          )}
          
          <Text className="text-white text-3xl font-bold mb-2">
            {isEditMode ? 'Update Your Journey' : 'Choose Your Journey'}
          </Text>
          <Text className="text-gray-400 text-base leading-6">
            {isEditMode 
              ? 'Change your fasting path or adjust your commitment level' 
              : 'Select a fasting path that matches your commitment level and spiritual goals'
            }
          </Text>
        </View>

        {/* Start Date Selection */}
        <View className="px-6 mb-6">
          <Text className="text-white text-lg font-bold mb-3">
            When would you like your fast to begin?
          </Text>
          <Pressable
            onPress={handleOpenDatePicker}
            className="bg-gray-900 rounded-xl p-5 border-2 border-gray-700"
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <Ionicons name="calendar" size={24} color="#D1FF43" />
                <View className="ml-4">
                  <Text className="text-white text-base font-semibold mb-1">
                    {formatDate(customStartDate)}
                  </Text>
                  <Text className="text-gray-400 text-xs">
                    Tap to change start date
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6B7280" />
            </View>
          </Pressable>
        </View>

        {/* Journey Cards */}
        {journeyOptions.map((option) => (
          <View key={option.id} className="px-6 mb-4">
            <Pressable
              onPress={() => setSelectedJourney(option.id)}
              className="rounded-2xl overflow-hidden border-2"
              style={{
                borderColor: selectedJourney === option.id ? option.color : '#374151',
                backgroundColor: selectedJourney === option.id ? `${option.color}15` : '#1f2937',
              }}
            >
              <View className="p-6">
                {/* Radio Button & Title */}
                <View className="flex-row items-start justify-between mb-4">
                  <View className="flex-row items-start flex-1">
                    <View 
                      className="w-6 h-6 rounded-full border-2 items-center justify-center mr-3 mt-1"
                      style={{ borderColor: selectedJourney === option.id ? option.color : '#6B7280' }}
                    >
                      {selectedJourney === option.id && (
                        <View className="w-3 h-3 rounded-full" style={{ backgroundColor: option.color }} />
                      )}
                    </View>
                    <View className="flex-1">
                      <Text className="text-white text-xl font-bold mb-1">{option.title}</Text>
                      <Text className="text-gray-400 text-sm">{option.subtitle}</Text>
                    </View>
                  </View>
                  {/* Icon */}
                  <View 
                    className="w-12 h-12 rounded-full items-center justify-center ml-2"
                    style={{ backgroundColor: `${option.color}20` }}
                  >
                    <Ionicons name={option.icon} size={24} color={option.color} />
                  </View>
                </View>

                {/* Description */}
                <Text className="text-gray-300 text-sm leading-5 mb-3">
                  {option.description}
                </Text>

                {/* Frequency Badge */}
                <View className="mb-3">
                  <View 
                    className="self-start px-3 py-1 rounded-full"
                    style={{ backgroundColor: `${option.color}30` }}
                  >
                    <Text className="text-xs font-bold" style={{ color: option.color }}>
                      {option.frequency}
                    </Text>
                  </View>
                </View>

                {/* Commitments */}
                <View className="space-y-2">
                  <Text className="text-white text-xs font-semibold uppercase tracking-wide mb-2">
                    Daily Devotional Time
                  </Text>
                  {option.commitments.map((commitment, index) => (
                    <View key={index} className="flex-row items-start">
                      <View 
                        className="w-1.5 h-1.5 rounded-full mt-1.5 mr-2"
                        style={{ backgroundColor: option.color }}
                      />
                      <Text className="text-gray-400 text-xs flex-1 leading-5">
                        {commitment}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* Guidelines for Hiker */}
                {option.guidelines && (
                  <View 
                    className="mt-4 rounded-xl p-3"
                    style={{ backgroundColor: `${option.color}10` }}
                  >
                    <Text className="text-xs leading-5" style={{ color: option.color }}>
                      <Text className="font-bold">Includes: </Text>
                      {option.guidelines}
                    </Text>
                  </View>
                )}
              </View>
            </Pressable>
          </View>
        ))}

        {/* Info Box */}
        <View className="px-6 mb-6">
          <View className="bg-gray-900 rounded-xl p-4 border border-gray-700">
            <View className="flex-row items-start">
              <Ionicons name="information-circle" size={20} color="#D1FF43" />
              <View className="flex-1 ml-3">
                <Text className="text-white text-sm font-semibold mb-1">
                  You can adjust your journey
                </Text>
                <Text className="text-gray-400 text-xs leading-5">
                  Your fasting preferences can be changed anytime in Settings. Choose what works best for your spiritual growth.
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Continue Button */}
        <View className="px-6">
          <Pressable
            onPress={handleContinue}
            disabled={!selectedJourney}
            className="rounded-xl py-4 items-center"
            style={{
              backgroundColor: selectedJourney ? '#D1FF43' : '#374151',
              opacity: selectedJourney ? 1 : 0.5,
            }}
          >
            <Text 
              className="text-lg font-bold"
              style={{ color: selectedJourney ? '#000000' : '#6B7280' }}
            >
              {selectedJourney === 'custom' 
                ? (isEditMode ? 'Update Custom Journey' : 'Customize Your Journey')
                : (isEditMode ? 'Save Changes' : 'Begin Your Journey')
              }
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Error Modal */}
      <Modal
        visible={showErrorModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowErrorModal(false)}
      >
        <Pressable 
          className="flex-1 bg-black/70 justify-center items-center px-6"
          onPress={() => setShowErrorModal(false)}
        >
          <Pressable 
            className="bg-gray-900 rounded-2xl p-6 w-full max-w-sm border border-gray-700"
            onPress={(e) => e.stopPropagation()}
          >
            <View className="items-center mb-4">
              <View className="w-16 h-16 rounded-full bg-red-500/20 items-center justify-center mb-4">
                <Ionicons name="alert-circle" size={32} color="#EF4444" />
              </View>
              <Text className="text-white text-xl font-bold mb-2 text-center">
                Please Select a Journey
              </Text>
              <Text className="text-gray-400 text-sm text-center leading-6">
                Choose which fasting journey fits your commitment level to continue.
              </Text>
            </View>
            
            <Pressable
              onPress={() => setShowErrorModal(false)}
              className="bg-red-500 rounded-xl py-3 items-center"
            >
              <Text className="text-white text-base font-bold">
                Got It
              </Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Date Picker Modal (iOS only - Android uses native picker) */}
      {showDatePicker && Platform.OS === 'ios' && (
        <Modal
          visible={showDatePicker}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDatePicker(false)}
        >
          <View className="flex-1 bg-black/70 justify-center items-center">
            <Pressable
              className="bg-gray-900 rounded-2xl p-6 mx-6"
              onPress={(e) => e.stopPropagation()}
            >
              <Text className="text-white text-xl font-bold mb-4">Choose Start Date</Text>
              <DateTimePicker
                value={tempDate}
                mode="date"
                display="spinner"
                onChange={onDateChange}
                textColor="#FFFFFF"
                minimumDate={new Date(Date.now() - 365 * 24 * 60 * 60 * 1000 * 10)}
                maximumDate={new Date(Date.now() + 365 * 24 * 60 * 60 * 1000 * 10)}
              />
              <Pressable
                onPress={handleConfirmDate}
                className="bg-[#D1FF43] rounded-xl py-3 mt-4"
              >
                <Text className="text-black text-center text-base font-bold">
                  Confirm
                </Text>
              </Pressable>
            </Pressable>
          </View>
        </Modal>
      )}

      {/* Android Native Date Picker */}
      {showDatePicker && Platform.OS === 'android' && (
        <DateTimePicker
          value={tempDate}
          mode="date"
          display="default"
          onChange={onDateChange}
          minimumDate={new Date(2020, 0, 1)}
          maximumDate={new Date(2030, 11, 31)}
        />
      )}
    </SafeAreaView>
  );
}
