# 📊 SEEK App - Data Storage Guide

This guide explains where all data is stored, how to view it, and how to modify it.

---

## 🗂️ Data Storage Overview

The SEEK app uses **two layers of data storage**:

### 1. **Local Storage (Zustand + AsyncStorage)**
- Location: `/src/state/appStore.ts`
- Persists on device
- Used for: User profile, streaks, journal entries, saved resources
- **This is where your sample/mock data lives!**

### 2. **Remote Storage (Supabase)**
- Location: Cloud database
- Shared across devices
- Used for: Authentication, user profiles, backups
- Currently not fully connected (mock data is used instead)

---

## 📍 Where Sample Data is Located

### **1. User Profile Data**
**File:** `/src/state/appStore.ts` (lines 232-236)

```typescript
user: {
  firstName: "", // Set after login/registration
  lastName: "",
  profileImage: undefined
}
```

**How to view:**
- Open Profile Drawer → Shows your name and profile image
- Go to Settings → Profile section
- Edit Profile screen shows all profile data

**How to modify:**
- Tap profile icon → Edit Profile
- Or directly edit the initial state in `appStore.ts`

---

### **2. Streak & Login Data**
**File:** `/src/state/appStore.ts` (lines 238-241)

```typescript
currentStreak: 4,
longestStreak: 4,
lastLoginDate: new Date().toISOString().split("T")[0],
loginDates: generateTestLoginDates(), // Last 4 days
```

**How to view:**
- HomeScreen → Top right shows current/longest streaks
- HomeScreen → Calendar shows login dates (orange dots)

**How to modify:**
- Edit the numbers in `appStore.ts`
- Or use the app daily to naturally increment streaks

**Function generating test data:**
```typescript
// Lines 217-227
const generateTestLoginDates = (): string[] => {
  const today = new Date();
  const dates: string[] = [];
  
  for (let i = 3; i >= 0; i--) {
    const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
    dates.push(date.toISOString().split("T")[0]);
  }
  
  return dates;
};
```

---

### **3. Fast/Journey Data**
**File:** `/src/state/appStore.ts` (lines 244-248)

```typescript
fastStartDate: new Date(new Date().getTime() - 5 * 24 * 60 * 60 * 1000)
  .toISOString().split("T")[0], // 6 days ago
fastDuration: 30, // 30-day fast
currentWeek: 1,
fastingItems: mockFastingItems.filter(item => item.week <= 1),
```

**How to view:**
- HomeScreen → Countdown timer shows days remaining
- My Journey screen → Shows fasting items

**Mock Fasting Items (lines 199-214):**
```typescript
const mockFastingItems: FastingItem[] = [
  // Food items
  { id: "1", name: "Sweets", category: "Food", week: 1, icon: "ice-cream-outline" },
  { id: "2", name: "Fast Food", category: "Food", week: 1, icon: "fast-food-outline" },
  { id: "3", name: "Snacking", category: "Food", week: 1, icon: "nutrition-outline" },
  
  // Finances items
  { id: "4", name: "Coffee Shops", category: "Finances", week: 1, icon: "cafe-outline" },
  { id: "5", name: "Online Shopping", category: "Finances", week: 1, icon: "card-outline" },
  { id: "6", name: "Impulse Buys", category: "Finances", week: 1, icon: "cart-outline" },
  
  // Focus items
  { id: "7", name: "Social Media", category: "Focus", week: 1, icon: "phone-portrait-outline" },
  { id: "8", name: "Entertainment", category: "Focus", week: 1, icon: "tv-outline" },
  { id: "9", name: "News/Media", category: "Focus", week: 1, icon: "newspaper-outline" },
];
```

---

### **4. Devotional Data**
**File:** `/src/state/appStore.ts` (lines 93-151)

**Function:** `generateMockDevotionals()` - Creates 6 days of devotionals

**How to view:**
- HomeScreen → "Today's Devotional" card
- Devotional screen → Shows all devotionals
- Tap any devotional to read full content

**Structure:**
```typescript
{
  day: 1,
  date: "2025-01-01",
  theme: "Begin with Faith",
  scripture: "Matthew 17:20 - ...",
  content: "Full devotional text...",
  journalPrompt: "Reflection question...",
  backgroundImage: "https://..."
}
```

**Current devotionals:**
- Day 1: "Begin with Faith"
- Day 2: "The Power of Stillness"
- Day 3: "Embracing Gratitude"
- Day 4: "Surrendering Control"
- Day 5: "Living in Purpose"
- Day 6: "Strength in Community" (Today)

**How to add more:**
Edit lines 93-151 in `appStore.ts` and add more day objects.

---

### **5. Journal Entries**
**File:** `/src/state/appStore.ts` (lines 155-196)

**Function:** `generateMockJournalEntries()` - Creates sample entries

**How to view:**
- Journal screen → Shows all entries
- Tap any entry to read/edit

**Current entries:**
- Day 1 devotional entry
- Day 2 devotional entry
- Day 4 devotional entry
- 1 general entry ("Unexpected Blessings")

**How to add more:**
- Use the Journal screen to create new entries
- Or add to the `generateMockJournalEntries()` function

---

### **6. Resources (Articles, Guides, Media, Recipes)**
**File:** `/src/screens/HomeScreen.tsx` (lines 40-100)
**File:** `/src/screens/ResourcesScreen.tsx` (similar data)

**Constant:** `mockResources` - Array of 6 resources

**How to view:**
- HomeScreen → "Latest Resources" section (shows all 6)
- Resources screen → Filtered by category

**Current resources:**
1. "The Spiritual Discipline of Fasting" (Article)
2. "Prayer and Meditation Guide" (Guide)
3. "Breaking Free from Distractions" (Media - video)
4. "Healthy Fasting Smoothie Bowl" (Recipe)
5. "Gratitude: Transforming Your Perspective" (Media - podcast)
6. "Simple Quinoa and Vegetable Bowl" (Recipe)

**Structure:**
```typescript
{
  id: string,
  title: string,
  category: "Guide" | "Article" | "Media" | "Recipe",
  description: string,
  imageUrl: string,
  content: string, // Full text content
  mediaEmbedUrl?: string, // For videos/podcasts
  duration?: string, // For media
  createdAt: string
}
```

---

### **7. Saved Resources**
**File:** `/src/state/appStore.ts` (line 255)

```typescript
savedResources: [], // Empty by default, fills when you save resources
```

**How to view:**
- My Journey screen → "Saved Resources" section
- Shows resources you've bookmarked from HomeScreen/Resources

**How to save:**
- Open any resource → Tap "Save to My Resources" button
- It will appear in My Journey

---

## 🔍 How to View All Data in Real-Time

### **Method 1: Use React DevTools (Best)**
1. Install React DevTools browser extension
2. Open your app in Expo Go
3. Shake device → "Open React DevTools"
4. Navigate to Components → Find `AppStore`
5. See all state in real-time

### **Method 2: Add Debug Panel (Already done!)**
I added a debug panel on HomeScreen that shows:
- Drawer state
- User profile data
- Recent actions

### **Method 3: AsyncStorage Inspector**
For iOS Simulator:
```bash
# View AsyncStorage data
xcrun simctl get_app_container booted host.exp.Exponent data
# Navigate to Documents/RCTAsyncLocalStorage/manifest.json
```

For Android:
```bash
adb shell
cd /data/data/host.exp.exponent/files
cat RCTAsyncLocalStorage_V1/app-storage
```

### **Method 4: Log to Screen**
Add this to any screen:

```typescript
import { useAppStore } from "../state/appStore";

// In component:
const appState = useAppStore();

return (
  <ScrollView>
    <Text>{JSON.stringify(appState, null, 2)}</Text>
  </ScrollView>
);
```

---

## 🛠️ How to Modify Sample Data

### **Quick Edit: Change Initial State**
Edit `/src/state/appStore.ts` starting at line 229:

```typescript
export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // ✏️ Edit these values:
      user: {
        firstName: "John",  // Change this
        lastName: "Doe",    // Change this
      },
      
      currentStreak: 10,    // Change this
      longestStreak: 15,    // Change this
      
      fastDuration: 40,     // Change this (30, 40, 60 days)
      
      // etc...
    })
  )
);
```

### **Clear All Data (Start Fresh)**
Run this script:
```bash
node clear-storage.js
```

Or add a button to your app:
```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

const clearAllData = async () => {
  await AsyncStorage.clear();
  console.log('All data cleared!');
};
```

---

## 📊 Data Persistence

**What gets saved:** (defined in lines 377-390)
```typescript
partialize: (state) => ({
  user: state.user,
  currentStreak: state.currentStreak,
  longestStreak: state.longestStreak,
  lastLoginDate: state.lastLoginDate,
  loginDates: state.loginDates,
  fastStartDate: state.fastStartDate,
  fastDuration: state.fastDuration,
  currentWeek: state.currentWeek,
  journalEntries: state.journalEntries,
  savedResources: state.savedResources,
})
```

**What does NOT get saved:**
- Devotionals (regenerated on app start)
- Fasting items (regenerated based on current week)
- Temporary UI state

---

## 🔄 Syncing with Supabase (Future)

Currently, the app uses **local mock data only**. To sync with Supabase:

1. **Run the database setup:**
   - Execute `/supabase-setup.sql` in Supabase SQL Editor

2. **Enable syncing:**
   - Uncomment sync functions in `useDevotionalSync.ts`
   - Add sync calls in screens that modify data

3. **Migration:**
   - Add functions to upload local data to Supabase
   - Add functions to download Supabase data to local

---

## 📝 Summary Table

| Data Type | Location | How to View | How to Edit |
|-----------|----------|-------------|-------------|
| **User Profile** | `appStore.ts` line 233 | Profile Drawer | Edit Profile screen |
| **Streaks** | `appStore.ts` line 238 | HomeScreen header | Auto-updates daily |
| **Login Dates** | `appStore.ts` line 241 | HomeScreen calendar | Auto-updates daily |
| **Fast Data** | `appStore.ts` line 244 | HomeScreen countdown | Fast Setup screen |
| **Fasting Items** | `appStore.ts` line 199 | My Journey screen | Edit in code |
| **Devotionals** | `appStore.ts` line 93 | Devotional screen | Edit in code |
| **Journal Entries** | `appStore.ts` line 155 | Journal screen | Journal screen |
| **Resources** | `HomeScreen.tsx` line 40 | Resources screen | Edit in code |
| **Saved Resources** | `appStore.ts` line 255 | My Journey screen | Save from Resources |

---

## 🎯 Next Steps

Want to:
- **Add more devotionals?** → Edit `generateMockDevotionals()` in `appStore.ts`
- **Add more resources?** → Edit `mockResources` in `HomeScreen.tsx` and `ResourcesScreen.tsx`
- **Change fast duration?** → Edit `fastDuration: 30` in `appStore.ts`
- **Add more fasting items?** → Edit `mockFastingItems` in `appStore.ts`
- **Clear all data?** → Run `node clear-storage.js`

---

**Need help modifying any specific data? Let me know!** 🚀
