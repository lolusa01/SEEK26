import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import { useAppStore } from "../state/appStore";
import { updateUserInfo } from "../api/user-service";

// Country data
const COUNTRIES = [
  { value: "", label: "Select a country" },
  { value: "US", label: "United States" },
  { value: "CA", label: "Canada" },
  { value: "GB", label: "United Kingdom" },
  { value: "AU", label: "Australia" },
  { value: "NZ", label: "New Zealand" },
  { value: "IE", label: "Ireland" },
  { value: "ZA", label: "South Africa" },
  { value: "OTHER", label: "Other" },
];

// State/Province data by country
const STATES_BY_COUNTRY: { [key: string]: { value: string; label: string }[] } = {
  US: [
    { value: "", label: "Select a state" },
    { value: "AL", label: "Alabama" },
    { value: "AK", label: "Alaska" },
    { value: "AZ", label: "Arizona" },
    { value: "AR", label: "Arkansas" },
    { value: "CA", label: "California" },
    { value: "CO", label: "Colorado" },
    { value: "CT", label: "Connecticut" },
    { value: "DE", label: "Delaware" },
    { value: "FL", label: "Florida" },
    { value: "GA", label: "Georgia" },
    { value: "HI", label: "Hawaii" },
    { value: "ID", label: "Idaho" },
    { value: "IL", label: "Illinois" },
    { value: "IN", label: "Indiana" },
    { value: "IA", label: "Iowa" },
    { value: "KS", label: "Kansas" },
    { value: "KY", label: "Kentucky" },
    { value: "LA", label: "Louisiana" },
    { value: "ME", label: "Maine" },
    { value: "MD", label: "Maryland" },
    { value: "MA", label: "Massachusetts" },
    { value: "MI", label: "Michigan" },
    { value: "MN", label: "Minnesota" },
    { value: "MS", label: "Mississippi" },
    { value: "MO", label: "Missouri" },
    { value: "MT", label: "Montana" },
    { value: "NE", label: "Nebraska" },
    { value: "NV", label: "Nevada" },
    { value: "NH", label: "New Hampshire" },
    { value: "NJ", label: "New Jersey" },
    { value: "NM", label: "New Mexico" },
    { value: "NY", label: "New York" },
    { value: "NC", label: "North Carolina" },
    { value: "ND", label: "North Dakota" },
    { value: "OH", label: "Ohio" },
    { value: "OK", label: "Oklahoma" },
    { value: "OR", label: "Oregon" },
    { value: "PA", label: "Pennsylvania" },
    { value: "RI", label: "Rhode Island" },
    { value: "SC", label: "South Carolina" },
    { value: "SD", label: "South Dakota" },
    { value: "TN", label: "Tennessee" },
    { value: "TX", label: "Texas" },
    { value: "UT", label: "Utah" },
    { value: "VT", label: "Vermont" },
    { value: "VA", label: "Virginia" },
    { value: "WA", label: "Washington" },
    { value: "WV", label: "West Virginia" },
    { value: "WI", label: "Wisconsin" },
    { value: "WY", label: "Wyoming" },
    { value: "DC", label: "District of Columbia" },
  ],
  CA: [
    { value: "", label: "Select a province" },
    { value: "AB", label: "Alberta" },
    { value: "BC", label: "British Columbia" },
    { value: "MB", label: "Manitoba" },
    { value: "NB", label: "New Brunswick" },
    { value: "NL", label: "Newfoundland and Labrador" },
    { value: "NT", label: "Northwest Territories" },
    { value: "NS", label: "Nova Scotia" },
    { value: "NU", label: "Nunavut" },
    { value: "ON", label: "Ontario" },
    { value: "PE", label: "Prince Edward Island" },
    { value: "QC", label: "Quebec" },
    { value: "SK", label: "Saskatchewan" },
    { value: "YT", label: "Yukon" },
  ],
  GB: [
    { value: "", label: "Select a region" },
    { value: "ENG", label: "England" },
    { value: "SCT", label: "Scotland" },
    { value: "WLS", label: "Wales" },
    { value: "NIR", label: "Northern Ireland" },
  ],
  AU: [
    { value: "", label: "Select a state/territory" },
    { value: "ACT", label: "Australian Capital Territory" },
    { value: "NSW", label: "New South Wales" },
    { value: "NT", label: "Northern Territory" },
    { value: "QLD", label: "Queensland" },
    { value: "SA", label: "South Australia" },
    { value: "TAS", label: "Tasmania" },
    { value: "VIC", label: "Victoria" },
    { value: "WA", label: "Western Australia" },
  ],
  NZ: [
    { value: "", label: "Select a region" },
    { value: "AUK", label: "Auckland" },
    { value: "BOP", label: "Bay of Plenty" },
    { value: "CAN", label: "Canterbury" },
    { value: "GIS", label: "Gisborne" },
    { value: "HKB", label: "Hawke's Bay" },
    { value: "MWT", label: "Manawatu-Whanganui" },
    { value: "MBH", label: "Marlborough" },
    { value: "NSN", label: "Nelson" },
    { value: "NTL", label: "Northland" },
    { value: "OTA", label: "Otago" },
    { value: "STL", label: "Southland" },
    { value: "TKI", label: "Taranaki" },
    { value: "TAS", label: "Tasman" },
    { value: "WKO", label: "Waikato" },
    { value: "WGN", label: "Wellington" },
    { value: "WTC", label: "West Coast" },
  ],
};

const GENDERS = [
  { value: "", label: "Select gender" },
  { value: "Female", label: "Female" },
  { value: "Male", label: "Male" },
  { value: "Non-Binary", label: "Non-Binary" },
  { value: "Prefer Not to Say", label: "Prefer Not to Say" },
];

const AGE_GROUPS = [
  { value: "", label: "Select age group" },
  { value: "18-35", label: "18 - 35" },
  { value: "35-50", label: "35 - 50" },
  { value: "51+", label: "51 and older" },
];

export default function UserInfoCollectionScreen({ navigation }: any) {
  const { setUser } = useAppStore();

  const [mobileNumber, setMobileNumber] = useState("");
  const [smsConsent, setSmsConsent] = useState(false);
  const [country, setCountry] = useState("");
  const [tempCountry, setTempCountry] = useState("");
  const [stateProvince, setStateProvince] = useState("");
  const [tempStateProvince, setTempStateProvince] = useState("");
  const [gender, setGender] = useState("");
  const [tempGender, setTempGender] = useState("");
  const [ageGroup, setAgeGroup] = useState("");
  const [tempAgeGroup, setTempAgeGroup] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Modal states
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [showStatePicker, setShowStatePicker] = useState(false);
  const [showGenderPicker, setShowGenderPicker] = useState(false);
  const [showAgeGroupPicker, setShowAgeGroupPicker] = useState(false);

  // Get states/provinces for selected country
  const availableStates = country ? STATES_BY_COUNTRY[country] || [] : [];

  // Get label for selected value
  const getCountryLabel = () => {
    const found = COUNTRIES.find((c) => c.value === country);
    return found ? found.label : "Select a country";
  };

  const getStateLabel = () => {
    const found = availableStates.find((s) => s.value === stateProvince);
    return found ? found.label : "Select a state/province";
  };

  const getGenderLabel = () => {
    const found = GENDERS.find((g) => g.value === gender);
    return found ? found.label : "Select gender";
  };

  const getAgeGroupLabel = () => {
    const found = AGE_GROUPS.find((a) => a.value === ageGroup);
    return found ? found.label : "Select age group";
  };

  // Handle country change
  const handleOpenCountryPicker = () => {
    setTempCountry(country);
    setShowCountryPicker(true);
  };

  const handleConfirmCountry = () => {
    if (tempCountry !== country) {
      setCountry(tempCountry);
      setStateProvince(""); // Reset state when country changes
    }
    setShowCountryPicker(false);
  };

  // Handle state picker
  const handleOpenStatePicker = () => {
    setTempStateProvince(stateProvince);
    setShowStatePicker(true);
  };

  const handleConfirmState = () => {
    setStateProvince(tempStateProvince);
    setShowStatePicker(false);
  };

  // Handle gender picker
  const handleOpenGenderPicker = () => {
    setTempGender(gender);
    setShowGenderPicker(true);
  };

  const handleConfirmGender = () => {
    setGender(tempGender);
    setShowGenderPicker(false);
  };

  // Handle age group picker
  const handleOpenAgeGroupPicker = () => {
    setTempAgeGroup(ageGroup);
    setShowAgeGroupPicker(true);
  };

  const handleConfirmAgeGroup = () => {
    setAgeGroup(tempAgeGroup);
    setShowAgeGroupPicker(false);
  };

  const validateForm = () => {
    if (!country) {
      setError("Please select a country");
      return false;
    }
    if (availableStates.length > 0 && !stateProvince) {
      setError("Please select a state/province");
      return false;
    }
    if (!gender) {
      setError("Please select your gender");
      return false;
    }
    if (!ageGroup) {
      setError("Please select your age group");
      return false;
    }
    return true;
  };

  const handleContinue = async () => {
    setError("");

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Update user info in Supabase
      await updateUserInfo({
        mobileNumber: mobileNumber || null,
        smsConsent,
        country,
        stateProvince: stateProvince || null,
        gender,
        ageGroup,
      });

      // Update local state
      setUser({
        mobileNumber: mobileNumber || undefined,
        smsConsent,
        country,
        stateProvince: stateProvince || undefined,
        gender,
        ageGroup,
      });

      // Navigate to next screen
      navigation.navigate("FastJourneyChoice");
    } catch (err) {
      if (__DEV__) {
        console.error("Error saving user info:", err);
      }
      setError("Failed to save information. Please try again.");
    } finally {
      setIsLoading(false);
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
        <View className="px-6 pt-6 pb-4">
          <Text className="text-white text-3xl font-bold">
            Tell Us About Yourself
          </Text>
        </View>

        {/* Form */}
        <View className="px-6">
          {/* Mobile Number */}
          <View className="mb-6">
            <Text className="text-white text-base font-semibold mb-2">
              Mobile Number
            </Text>
            <TextInput
              value={mobileNumber}
              onChangeText={setMobileNumber}
              placeholder="(123) 456-7890"
              placeholderTextColor="#666666"
              keyboardType="phone-pad"
              className="bg-gray-900 text-white rounded-xl px-4 py-4 text-base"
            />

            {/* SMS Consent Checkbox */}
            <Pressable
              onPress={() => setSmsConsent(!smsConsent)}
              className="flex-row items-start mt-3"
            >
              <View
                className="w-6 h-6 rounded border-2 items-center justify-center mr-3 mt-0.5"
                style={{
                  borderColor: smsConsent ? "#D1FF43" : "#666666",
                  backgroundColor: smsConsent ? "#D1FF43" : "transparent",
                }}
              >
                {smsConsent && (
                  <Ionicons name="checkmark" size={16} color="#000000" />
                )}
              </View>
              <Text className="text-gray-300 text-sm flex-1 leading-5">
                I agree to receive event updates via SMS about ASBC SEEK
              </Text>
            </Pressable>
          </View>

          {/* Country */}
          <View className="mb-6">
            <Text className="text-white text-base font-semibold mb-2">
              Country <Text className="text-red-500">*</Text>
            </Text>
            <Pressable
              onPress={handleOpenCountryPicker}
              className="bg-gray-900 rounded-xl p-4 border-2"
              style={{
                borderColor: country ? "#D1FF43" : "#374151",
              }}
            >
              <View className="flex-row items-center justify-between">
                <Text
                  className="text-base"
                  style={{ color: country ? "#FFFFFF" : "#666666" }}
                >
                  {getCountryLabel()}
                </Text>
                <Ionicons
                  name="chevron-down"
                  size={20}
                  color={country ? "#D1FF43" : "#666666"}
                />
              </View>
            </Pressable>
          </View>

          {/* State/Province */}
          {availableStates.length > 0 && (
            <View className="mb-6">
              <Text className="text-white text-base font-semibold mb-2">
                State/Province <Text className="text-red-500">*</Text>
              </Text>
              <Pressable
                onPress={handleOpenStatePicker}
                className="bg-gray-900 rounded-xl p-4 border-2"
                style={{
                  borderColor: stateProvince ? "#D1FF43" : "#374151",
                }}
              >
                <View className="flex-row items-center justify-between">
                  <Text
                    className="text-base"
                    style={{ color: stateProvince ? "#FFFFFF" : "#666666" }}
                  >
                    {getStateLabel()}
                  </Text>
                  <Ionicons
                    name="chevron-down"
                    size={20}
                    color={stateProvince ? "#D1FF43" : "#666666"}
                  />
                </View>
              </Pressable>
            </View>
          )}

          {/* Gender */}
          <View className="mb-6">
            <Text className="text-white text-base font-semibold mb-2">
              Gender <Text className="text-red-500">*</Text>
            </Text>
            <Pressable
              onPress={handleOpenGenderPicker}
              className="bg-gray-900 rounded-xl p-4 border-2"
              style={{
                borderColor: gender ? "#D1FF43" : "#374151",
              }}
            >
              <View className="flex-row items-center justify-between">
                <Text
                  className="text-base"
                  style={{ color: gender ? "#FFFFFF" : "#666666" }}
                >
                  {getGenderLabel()}
                </Text>
                <Ionicons
                  name="chevron-down"
                  size={20}
                  color={gender ? "#D1FF43" : "#666666"}
                />
              </View>
            </Pressable>
          </View>

          {/* Age Group */}
          <View className="mb-6">
            <Text className="text-white text-base font-semibold mb-2">
              Age Group <Text className="text-red-500">*</Text>
            </Text>
            <Pressable
              onPress={handleOpenAgeGroupPicker}
              className="bg-gray-900 rounded-xl p-4 border-2"
              style={{
                borderColor: ageGroup ? "#D1FF43" : "#374151",
              }}
            >
              <View className="flex-row items-center justify-between">
                <Text
                  className="text-base"
                  style={{ color: ageGroup ? "#FFFFFF" : "#666666" }}
                >
                  {getAgeGroupLabel()}
                </Text>
                <Ionicons
                  name="chevron-down"
                  size={20}
                  color={ageGroup ? "#D1FF43" : "#666666"}
                />
              </View>
            </Pressable>
          </View>

          {/* Error Message */}
          {error ? (
            <View className="bg-red-500/20 border border-red-500 rounded-xl p-4 mb-6">
              <Text className="text-red-500 text-center text-sm">{error}</Text>
            </View>
          ) : null}

          {/* Continue Button */}
          <Pressable
            onPress={handleContinue}
            disabled={isLoading}
            className="bg-[#D1FF43] rounded-xl py-4 items-center mt-4"
            style={{ opacity: isLoading ? 0.6 : 1 }}
          >
            <Text className="text-black text-base font-bold uppercase tracking-wide">
              {isLoading ? "Saving..." : "Continue"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Country Picker Modal */}
      {Platform.OS === "ios" && (
        <Modal
          visible={showCountryPicker}
          transparent={true}
          animationType="slide"
        >
          <View className="flex-1 justify-end bg-black/50">
            <View className="bg-gray-900 rounded-t-3xl">
              <View className="flex-row justify-between items-center px-6 py-4 border-b border-gray-700">
                <Pressable onPress={() => setShowCountryPicker(false)}>
                  <Text className="text-gray-400 text-base">Cancel</Text>
                </Pressable>
                <Text className="text-white text-base font-semibold">
                  Select Country
                </Text>
                <Pressable onPress={handleConfirmCountry}>
                  <Text className="text-[#D1FF43] text-base font-semibold">
                    Confirm
                  </Text>
                </Pressable>
              </View>
              <Picker
                selectedValue={tempCountry}
                onValueChange={setTempCountry}
                style={{ backgroundColor: "#1F2937", color: "#FFFFFF" }}
              >
                {COUNTRIES.map((c) => (
                  <Picker.Item key={c.value} label={c.label} value={c.value} />
                ))}
              </Picker>
            </View>
          </View>
        </Modal>
      )}

      {/* State Picker Modal */}
      {Platform.OS === "ios" && availableStates.length > 0 && (
        <Modal
          visible={showStatePicker}
          transparent={true}
          animationType="slide"
        >
          <View className="flex-1 justify-end bg-black/50">
            <View className="bg-gray-900 rounded-t-3xl">
              <View className="flex-row justify-between items-center px-6 py-4 border-b border-gray-700">
                <Pressable onPress={() => setShowStatePicker(false)}>
                  <Text className="text-gray-400 text-base">Cancel</Text>
                </Pressable>
                <Text className="text-white text-base font-semibold">
                  Select State/Province
                </Text>
                <Pressable onPress={handleConfirmState}>
                  <Text className="text-[#D1FF43] text-base font-semibold">
                    Confirm
                  </Text>
                </Pressable>
              </View>
              <Picker
                selectedValue={tempStateProvince}
                onValueChange={setTempStateProvince}
                style={{ backgroundColor: "#1F2937", color: "#FFFFFF" }}
              >
                {availableStates.map((s) => (
                  <Picker.Item key={s.value} label={s.label} value={s.value} />
                ))}
              </Picker>
            </View>
          </View>
        </Modal>
      )}

      {/* Gender Picker Modal */}
      {Platform.OS === "ios" && (
        <Modal
          visible={showGenderPicker}
          transparent={true}
          animationType="slide"
        >
          <View className="flex-1 justify-end bg-black/50">
            <View className="bg-gray-900 rounded-t-3xl">
              <View className="flex-row justify-between items-center px-6 py-4 border-b border-gray-700">
                <Pressable onPress={() => setShowGenderPicker(false)}>
                  <Text className="text-gray-400 text-base">Cancel</Text>
                </Pressable>
                <Text className="text-white text-base font-semibold">
                  Select Gender
                </Text>
                <Pressable onPress={handleConfirmGender}>
                  <Text className="text-[#D1FF43] text-base font-semibold">
                    Confirm
                  </Text>
                </Pressable>
              </View>
              <Picker
                selectedValue={tempGender}
                onValueChange={setTempGender}
                style={{ backgroundColor: "#1F2937", color: "#FFFFFF" }}
              >
                {GENDERS.map((g) => (
                  <Picker.Item key={g.value} label={g.label} value={g.value} />
                ))}
              </Picker>
            </View>
          </View>
        </Modal>
      )}

      {/* Age Group Picker Modal */}
      {Platform.OS === "ios" && (
        <Modal
          visible={showAgeGroupPicker}
          transparent={true}
          animationType="slide"
        >
          <View className="flex-1 justify-end bg-black/50">
            <View className="bg-gray-900 rounded-t-3xl">
              <View className="flex-row justify-between items-center px-6 py-4 border-b border-gray-700">
                <Pressable onPress={() => setShowAgeGroupPicker(false)}>
                  <Text className="text-gray-400 text-base">Cancel</Text>
                </Pressable>
                <Text className="text-white text-base font-semibold">
                  Select Age Group
                </Text>
                <Pressable onPress={handleConfirmAgeGroup}>
                  <Text className="text-[#D1FF43] text-base font-semibold">
                    Confirm
                  </Text>
                </Pressable>
              </View>
              <Picker
                selectedValue={tempAgeGroup}
                onValueChange={setTempAgeGroup}
                style={{ backgroundColor: "#1F2937", color: "#FFFFFF" }}
              >
                {AGE_GROUPS.map((a) => (
                  <Picker.Item key={a.value} label={a.label} value={a.value} />
                ))}
              </Picker>
            </View>
          </View>
        </Modal>
      )}

      {/* Android Pickers - use native dialog */}
      {Platform.OS === "android" && showCountryPicker && (
        <Modal visible={true} transparent={true} animationType="fade">
          <View className="flex-1 justify-center items-center bg-black/70">
            <View className="bg-gray-900 rounded-2xl p-4 w-4/5 max-w-sm">
              <Text className="text-white text-lg font-semibold mb-4 text-center">
                Select Country
              </Text>
              <Picker
                selectedValue={tempCountry}
                onValueChange={(value) => {
                  setCountry(value);
                  if (value !== country) {
                    setStateProvince(""); // Reset state
                  }
                  setShowCountryPicker(false);
                }}
                style={{ color: "#FFFFFF" }}
              >
                {COUNTRIES.map((c) => (
                  <Picker.Item key={c.value} label={c.label} value={c.value} />
                ))}
              </Picker>
            </View>
          </View>
        </Modal>
      )}

      {Platform.OS === "android" && showStatePicker && (
        <Modal visible={true} transparent={true} animationType="fade">
          <View className="flex-1 justify-center items-center bg-black/70">
            <View className="bg-gray-900 rounded-2xl p-4 w-4/5 max-w-sm">
              <Text className="text-white text-lg font-semibold mb-4 text-center">
                Select State/Province
              </Text>
              <Picker
                selectedValue={tempStateProvince}
                onValueChange={(value) => {
                  setStateProvince(value);
                  setShowStatePicker(false);
                }}
                style={{ color: "#FFFFFF" }}
              >
                {availableStates.map((s) => (
                  <Picker.Item key={s.value} label={s.label} value={s.value} />
                ))}
              </Picker>
            </View>
          </View>
        </Modal>
      )}

      {Platform.OS === "android" && showGenderPicker && (
        <Modal visible={true} transparent={true} animationType="fade">
          <View className="flex-1 justify-center items-center bg-black/70">
            <View className="bg-gray-900 rounded-2xl p-4 w-4/5 max-w-sm">
              <Text className="text-white text-lg font-semibold mb-4 text-center">
                Select Gender
              </Text>
              <Picker
                selectedValue={tempGender}
                onValueChange={(value) => {
                  setGender(value);
                  setShowGenderPicker(false);
                }}
                style={{ color: "#FFFFFF" }}
              >
                {GENDERS.map((g) => (
                  <Picker.Item key={g.value} label={g.label} value={g.value} />
                ))}
              </Picker>
            </View>
          </View>
        </Modal>
      )}

      {Platform.OS === "android" && showAgeGroupPicker && (
        <Modal visible={true} transparent={true} animationType="fade">
          <View className="flex-1 justify-center items-center bg-black/70">
            <View className="bg-gray-900 rounded-2xl p-4 w-4/5 max-w-sm">
              <Text className="text-white text-lg font-semibold mb-4 text-center">
                Select Age Group
              </Text>
              <Picker
                selectedValue={tempAgeGroup}
                onValueChange={(value) => {
                  setAgeGroup(value);
                  setShowAgeGroupPicker(false);
                }}
                style={{ color: "#FFFFFF" }}
              >
                {AGE_GROUPS.map((a) => (
                  <Picker.Item key={a.value} label={a.label} value={a.value} />
                ))}
              </Picker>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}
