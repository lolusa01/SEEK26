# My Journey Screen Updates - Implementation Guide

## Summary of Changes

### ✅ Completed Changes
1. **Settings Screen** - Removed "View App Data" button

### 🔄 Remaining Changes for My Journey Screen

#### 1. Add Profile Header
**Location:** After `{/* Header */}` at line ~385

**Replace:**
```tsx
        {/* Header */}
        <View className="px-6 py-4">
          <Text className="text-white text-2xl font-bold">My Journey</Text>
        </View>
```

**With:**
```tsx
        {/* Header with Profile */}
        <View className="px-6 py-4">
          <View className="flex-row justify-between items-center mb-4">
            {/* Left side - Profile */}
            <Pressable 
              onPress={() => setShowProfileDrawer(true)}
              className="flex-row items-center justify-center"
            >
              <View className="w-12 h-12 rounded-full bg-gray-700 items-center justify-center mr-3 overflow-hidden">
                {user.profileImage ? (
                  <Image 
                    source={{ uri: user.profileImage }} 
                    style={{ width: 48, height: 48 }}
                  />
                ) : (
                  <Ionicons name="person" size={24} color="#D1FF43" />
                )}
              </View>
              <View>
                <Text className="text-white text-lg font-medium">
                  Welcome {user.firstName || "Friend"}
                </Text>
                <Text className="text-gray-400 text-xs">
                  View your profile
                </Text>
              </View>
            </Pressable>
          </View>
          <Text className="text-white text-2xl font-bold">My Journey</Text>
        </View>
```

#### 2. Add Required Imports
**At the top of the file:**
```tsx
import { Image } from "react-native"; // Add to existing imports
import ProfileDrawer from "../components/ProfileDrawer"; // Add after LoginCalendar import
```

#### 3. Add State Variables
**In useAppStore destructuring (~line 110):**
```tsx
const {
  user,          // ADD THIS
  setUser,       // ADD THIS
  currentStreak,
  longestStreak,
  loginDates,
  currentWeek,
  fastingItems,
  journalEntries,
  devotionals,
  savedResources,
  updateJournalEntry,
  deleteJournalEntry,
  unsaveResource,
  saveResource,
  isResourceSaved,
  fastConfig,
  fastStartDate, // ADD THIS
} = useAppStore();
```

**Add new state (~line 127):**
```tsx
const [showProfileDrawer, setShowProfileDrawer] = useState(false);
```

#### 4. Add Helper Functions
**After state declarations (~line 136):**
```tsx
// Calculate if fast has started and countdown
const fastHasStarted = () => {
  if (!fastStartDate) return false;
  const today = new Date();
  const startDate = new Date(fastStartDate);
  return today >= startDate;
};

const getCountdownDays = () => {
  if (!fastStartDate) return 0;
  const today = new Date();
  const startDate = new Date(fastStartDate);
  const diffTime = startDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
};
```

#### 5. Add Countdown to Your Fast Card
**Location:** After the description text in the "Your Fast" card (~line 483), BEFORE `{/* Check if user has completed setup */}`

**Add:**
```tsx
            {/* Countdown if fast hasn't started */}
            {!fastHasStarted() && fastStartDate && fastConfig?.hasCompletedSetup && (
              <View className="bg-[#D1FF43]/10 border border-[#D1FF43]/30 rounded-xl p-4 mb-6">
                <Text className="text-[#D1FF43] text-sm font-semibold mb-2">
                  Your fast will begin in:
                </Text>
                <View className="flex-row items-center">
                  <Ionicons name="time-outline" size={24} color="#D1FF43" />
                  <Text className="text-white text-2xl font-bold ml-3">
                    {getCountdownDays()} {getCountdownDays() === 1 ? 'day' : 'days'}
                  </Text>
                </View>
              </View>
            )}
```

#### 6. Add "Update Your Fast" Button
**Location:** At the END of the "Your Fast" card, just before the closing `</View>` of the card

**Find the end of the fast items display (after all the categories) and add:**
```tsx
            {/* Update Fast Button */}
            {fastConfig?.hasCompletedSetup && (
              <Pressable
                onPress={() => {
                  // Navigate to fast setup to modify
                  navigation.navigate('FastSetup');
                }}
                className="bg-gray-800 border border-gray-700 rounded-xl py-3 mt-6"
              >
                <View className="flex-row items-center justify-center">
                  <Ionicons name="create-outline" size={20} color="#D1FF43" />
                  <Text className="text-white text-base font-semibold ml-2">
                    Update Your Fast
                  </Text>
                </View>
              </Pressable>
            )}
```

#### 7. Add ProfileDrawer Component
**At the very end of the return statement, just before the final closing tags:**
```tsx
      </ScrollView>

      {/* Profile Drawer */}
      <ProfileDrawer
        visible={showProfileDrawer}
        onClose={() => setShowProfileDrawer(false)}
        userName={user.firstName || "Friend"}
        profileImage={user.profileImage}
        onEditProfile={() => {
          setShowProfileDrawer(false);
          navigation.navigate('ProfileEdit');
        }}
        onSettings={() => {
          setShowProfileDrawer(false);
          navigation.navigate('Settings');
        }}
        onUpdateFast={() => {
          setShowProfileDrawer(false);
          navigation.navigate('FastSetup');
        }}
      />

      {/* All the existing modals below this... */}
    </SafeAreaView>
```

## Testing Checklist

After making these changes:
- [ ] Profile icon and welcome message appears at top of My Journey screen
- [ ] Clicking profile opens the ProfileDrawer
- [ ] If fast hasn't started yet, countdown appears in Your Fast card
- [ ] "Update Your Fast" button appears at bottom of Your Fast card
- [ ] Clicking "Update Your Fast" navigates to fast setup
- [ ] Settings menu no longer shows "View App Data" button

## Files Modified
1. `/src/screens/SettingsScreen.tsx` ✅ Complete
2. `/src/screens/MyJourneyScreen.tsx` - Needs manual edits as described above

---

**Status:** Settings complete, MyJourneyScreen needs implementation
**Date:** January 2026
