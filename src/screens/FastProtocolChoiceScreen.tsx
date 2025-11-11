import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, Modal, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

interface FastProtocolChoiceScreenProps {
  navigation: any;
  route: any;
}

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

export default function FastProtocolChoiceScreen({ navigation, route }: FastProtocolChoiceScreenProps) {
  // Journey type is no longer required - default to 'walker' if not provided
  const journeyType = route?.params?.journeyType || 'walker';
  const fromEdit = route?.params?.fromEdit || false;
  const providedStartDate = route?.params?.startDate;
  
  const [protocolType, setProtocolType] = useState<'preset' | 'custom' | null>(null);
  const [fastType, setFastType] = useState<'steady' | 'progressive' | null>(null);
  const [startDateOption, setStartDateOption] = useState<'seek26' | 'custom' | null>(null);
  const [customDate, setCustomDate] = useState(
    providedStartDate ? new Date(providedStartDate) : new Date()
  );
  const [tempDate, setTempDate] = useState(
    providedStartDate ? new Date(providedStartDate) : new Date()
  );
  const [showDatePicker, setShowDatePicker] = useState(false);

  const seek26StartDate = new Date('2026-01-12');

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      // If can't go back (editing from main app), navigate to main tabs
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    }
  };

  const handleContinue = () => {
    if (!protocolType) return;
    if (protocolType === 'custom' && !fastType) return;
    if (!startDateOption) return;

    const startDate = startDateOption === 'seek26'
      ? formatDateToLocalString(seek26StartDate)
      : formatDateToLocalString(customDate);

    if (protocolType === 'preset') {
      // Navigate to area selection
      navigation.navigate('FastAreaSelection', { 
        journeyType, 
        startDate,
        isPreset: true,
        fromEdit: fromEdit 
      });
    } else {
      // Navigate to custom area selection with fastType
      navigation.navigate('FastAreaSelection', { 
        journeyType, 
        startDate,
        isPreset: false,
        fastType: fastType,
        fromEdit: fromEdit
      });
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    // Update the temporary date as the user selects
    if (selectedDate) {
      setTempDate(selectedDate);
    }

    // On Android with native picker, handle the event types
    if (Platform.OS === 'android') {
      if (event.type === 'set' && selectedDate) {
        // User confirmed the date on Android's native picker
        setCustomDate(selectedDate);
        setShowDatePicker(false);
      } else if (event.type === 'dismissed') {
        // User cancelled
        setShowDatePicker(false);
      }
    }
    // On iOS, don't close - let the user tap our Confirm button
  };

  const handleConfirmDate = () => {
    setCustomDate(tempDate); // Commit the temporary date
    setShowDatePicker(false);
  };

  const handleOpenDatePicker = () => {
    setTempDate(customDate); // Initialize temp date with current custom date
    setShowDatePicker(true);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="px-6 pt-8 pb-6">
          <Pressable onPress={handleBack} className="mb-4">
            <Ionicons name="arrow-back" size={28} color="#FFFFFF" />
          </Pressable>
          
          <Text className="text-white text-3xl font-bold mb-4">
            Choose Your Journey
          </Text>
        </View>

        {/* Protocol Type Selection */}
        <View className="px-6 mb-8">
          <Text className="text-white text-xl font-bold mb-4">
            Would you like to follow a preset program or customized SEEK journey?
          </Text>
          
          <Pressable
            onPress={() => setProtocolType('preset')}
            className="bg-gray-900 rounded-xl p-5 mb-3 border-2"
            style={{
              borderColor: protocolType === 'preset' ? '#D1FF43' : '#374151',
              backgroundColor: protocolType === 'preset' ? '#D1FF4310' : '#1f2937',
            }}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <View 
                  className="w-6 h-6 rounded-full border-2 items-center justify-center mr-4"
                  style={{ borderColor: protocolType === 'preset' ? '#D1FF43' : '#6B7280' }}
                >
                  {protocolType === 'preset' && (
                    <View className="w-3 h-3 rounded-full bg-[#D1FF43]" />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="text-white text-lg font-semibold mb-1">Preset Protocol</Text>
                  <Text className="text-gray-400 text-sm">
                    Follow our structured weekly progression
                  </Text>
                </View>
              </View>
              <Ionicons name="list" size={24} color={protocolType === 'preset' ? '#D1FF43' : '#6B7280'} />
            </View>
          </Pressable>

          <Pressable
            onPress={() => setProtocolType('custom')}
            className="bg-gray-900 rounded-xl p-5 border-2"
            style={{
              borderColor: protocolType === 'custom' ? '#D1FF43' : '#374151',
              backgroundColor: protocolType === 'custom' ? '#D1FF4310' : '#1f2937',
            }}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <View 
                  className="w-6 h-6 rounded-full border-2 items-center justify-center mr-4"
                  style={{ borderColor: protocolType === 'custom' ? '#D1FF43' : '#6B7280' }}
                >
                  {protocolType === 'custom' && (
                    <View className="w-3 h-3 rounded-full bg-[#D1FF43]" />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="text-white text-lg font-semibold mb-1">Customize</Text>
                  <Text className="text-gray-400 text-sm">
                    Create your own fasting plan
                  </Text>
                </View>
              </View>
              <Ionicons name="create" size={24} color={protocolType === 'custom' ? '#D1FF43' : '#6B7280'} />
            </View>
          </Pressable>
        </View>

        {/* Custom Fast Type Selection - Only show if Custom is selected */}
        {protocolType === 'custom' && (
          <View className="px-6 mb-8">
            <Text className="text-white text-xl font-bold mb-4">
              What type of custom fast would you like?
            </Text>
            
            <Pressable
              onPress={() => setFastType('steady')}
              className="bg-gray-900 rounded-xl p-5 mb-3 border-2"
              style={{
                borderColor: fastType === 'steady' ? '#D1FF43' : '#374151',
                backgroundColor: fastType === 'steady' ? '#D1FF4310' : '#1f2937',
              }}
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View 
                    className="w-6 h-6 rounded-full border-2 items-center justify-center mr-4"
                    style={{ borderColor: fastType === 'steady' ? '#D1FF43' : '#6B7280' }}
                  >
                    {fastType === 'steady' && (
                      <View className="w-3 h-3 rounded-full bg-[#D1FF43]" />
                    )}
                  </View>
                  <View className="flex-1">
                    <Text className="text-white text-lg font-semibold mb-1">Steady Fast</Text>
                    <Text className="text-gray-400 text-sm">
                      Give up selected items for the entire duration
                    </Text>
                  </View>
                </View>
                <Ionicons name="remove-circle-outline" size={24} color={fastType === 'steady' ? '#D1FF43' : '#6B7280'} />
              </View>
            </Pressable>

            <Pressable
              onPress={() => setFastType('progressive')}
              className="bg-gray-900 rounded-xl p-5 border-2"
              style={{
                borderColor: fastType === 'progressive' ? '#D1FF43' : '#374151',
                backgroundColor: fastType === 'progressive' ? '#D1FF4310' : '#1f2937',
              }}
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View 
                    className="w-6 h-6 rounded-full border-2 items-center justify-center mr-4"
                    style={{ borderColor: fastType === 'progressive' ? '#D1FF43' : '#6B7280' }}
                  >
                    {fastType === 'progressive' && (
                      <View className="w-3 h-3 rounded-full bg-[#D1FF43]" />
                    )}
                  </View>
                  <View className="flex-1">
                    <Text className="text-white text-lg font-semibold mb-1">Progressive Fast</Text>
                    <Text className="text-gray-400 text-sm">
                      Add new items each week in addition to previous selections
                    </Text>
                  </View>
                </View>
                <Ionicons name="add-circle-outline" size={24} color={fastType === 'progressive' ? '#D1FF43' : '#6B7280'} />
              </View>
            </Pressable>
          </View>
        )}

        {/* Start Date Selection */}
        <View className="px-6 mb-8">
          <Text className="text-white text-xl font-bold mb-4">
            When would you like your fast to begin?
          </Text>
          
          <Pressable
            onPress={() => setStartDateOption('seek26')}
            className="bg-gray-900 rounded-xl p-5 mb-3 border-2"
            style={{
              borderColor: startDateOption === 'seek26' ? '#D1FF43' : '#374151',
              backgroundColor: startDateOption === 'seek26' ? '#D1FF4310' : '#1f2937',
            }}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <View 
                  className="w-6 h-6 rounded-full border-2 items-center justify-center mr-4"
                  style={{ borderColor: startDateOption === 'seek26' ? '#D1FF43' : '#6B7280' }}
                >
                  {startDateOption === 'seek26' && (
                    <View className="w-3 h-3 rounded-full bg-[#D1FF43]" />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="text-white text-lg font-semibold mb-1">
                    At the start of SEEK26
                  </Text>
                  <Text className="text-gray-400 text-sm">
                    January 12, 2026
                  </Text>
                </View>
              </View>
              <Ionicons name="calendar" size={24} color={startDateOption === 'seek26' ? '#D1FF43' : '#6B7280'} />
            </View>
          </Pressable>

          <Pressable
            onPress={() => setStartDateOption('custom')}
            className="bg-gray-900 rounded-xl p-5 border-2"
            style={{
              borderColor: startDateOption === 'custom' ? '#D1FF43' : '#374151',
              backgroundColor: startDateOption === 'custom' ? '#D1FF4310' : '#1f2937',
            }}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <View 
                  className="w-6 h-6 rounded-full border-2 items-center justify-center mr-4"
                  style={{ borderColor: startDateOption === 'custom' ? '#D1FF43' : '#6B7280' }}
                >
                  {startDateOption === 'custom' && (
                    <View className="w-3 h-3 rounded-full bg-[#D1FF43]" />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="text-white text-lg font-semibold mb-1">
                    Set my own start date
                  </Text>
                  <Text className="text-gray-400 text-sm">
                    Choose a custom date
                  </Text>
                </View>
              </View>
              <Ionicons name="calendar-outline" size={24} color={startDateOption === 'custom' ? '#D1FF43' : '#6B7280'} />
            </View>
          </Pressable>

          {/* Custom Date Picker */}
          {startDateOption === 'custom' && (
            <View className="mt-4">
              <Pressable
                onPress={handleOpenDatePicker}
                className="bg-gray-800 rounded-xl p-4 border border-[#D1FF43]"
              >
                <View className="flex-row items-center justify-between">
                  <Text className="text-white text-base">
                    Selected Date: {formatDate(customDate)}
                  </Text>
                  <Ionicons name="chevron-forward" size={20} color="#D1FF43" />
                </View>
              </Pressable>
            </View>
          )}
        </View>

        {/* Continue Button */}
        <View className="px-6">
          <Pressable
            onPress={handleContinue}
            disabled={!protocolType || !startDateOption || (protocolType === 'custom' && !fastType)}
            className="rounded-xl py-4 items-center"
            style={{
              backgroundColor: (protocolType && startDateOption && (protocolType === 'preset' || fastType)) ? '#D1FF43' : '#374151',
              opacity: (protocolType && startDateOption && (protocolType === 'preset' || fastType)) ? 1 : 0.5,
            }}
          >
            <Text 
              className="text-lg font-bold"
              style={{ color: (protocolType && startDateOption && (protocolType === 'preset' || fastType)) ? '#000000' : '#6B7280' }}
            >
              Continue
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Date Picker Modal (iOS only - Android uses native picker) */}
      {showDatePicker && Platform.OS === 'ios' && (
        <Modal
          visible={showDatePicker}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDatePicker(false)}
        >
          <Pressable
            className="flex-1 bg-black/70 justify-center items-center"
            onPress={() => setShowDatePicker(false)}
          >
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
          </Pressable>
        </Modal>
      )}

      {/* Android Native Date Picker */}
      {showDatePicker && Platform.OS === 'android' && (
        <DateTimePicker
          value={tempDate}
          mode="date"
          display="default"
          onChange={onDateChange}
          minimumDate={new Date(Date.now() - 365 * 24 * 60 * 60 * 1000 * 10)}
          maximumDate={new Date(Date.now() + 365 * 24 * 60 * 60 * 1000 * 10)}
        />
      )}
    </SafeAreaView>
  );
}
