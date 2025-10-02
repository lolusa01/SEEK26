## 🎯 Personalized Fast Start System - Implementation Guide

This system allows users to start their fast on any day they choose, and automatically shows them the correct devotional for their personal day count.

---

## ✅ What's Been Created

### 1. **FastSetupScreen** (`/src/screens/FastSetupScreen.tsx`)
A beautiful onboarding screen where users choose:
- **Option A:** Start at Day 1 (their own schedule)
- **Option B:** Join at current community day (e.g., Day 14)

### 2. **Fast Day Calculations** (`/src/utils/fastDayCalculations.ts`)
Helper functions to calculate:
- Current day based on personal start date
- Days remaining in fast
- Progress percentage
- Which devotionals are available
- Week number

### 3. **Devotional Sync Hook** (`/src/utils/useDevotionalSync.ts`)
Automatically updates the current devotional each day based on user's start date

### 4. **Updated App Store**
- `initializeFast()` now sets the correct devotional based on start date
- Uses helper functions for accurate day calculations

---

## 🚀 How It Works

### User Flow:

```
1. User opens app for first time
2. FastSetupScreen appears
3. User chooses:
   a) Start at Day 1 (today)
   b) Join at Day 14 (community day)
4. App calculates their personal start date
5. Countdown shows time remaining in THEIR fast
6. Devotionals match THEIR day count
7. Each day, app automatically shows next devotional
```

### Example Scenarios:

**Scenario 1: Start Fresh**
- User joins 2 weeks late
- Chooses "Start at Day 1"
- `fastStartDate` = today
- Today they see Day 1 devotional
- Tomorrow they see Day 2 devotional
- Countdown shows 30 days from today

**Scenario 2: Join Community**
- User joins 2 weeks late
- Community is on Day 14
- Chooses "Join at Day 14"
- `fastStartDate` = 13 days ago
- Today they see Day 14 devotional
- Tomorrow they see Day 15 devotional
- Countdown shows 16 days remaining
- Can still view Days 1-13 in Devotional section

---

## 📱 Implementation Steps

### Step 1: Add FastSetupScreen to Navigation

Update `/src/navigation/AppNavigator.tsx`:

```typescript
import FastSetupScreen from '../screens/FastSetupScreen';

// Add to your stack navigator:
<Stack.Screen 
  name="FastSetup" 
  component={FastSetupScreen}
  options={{
    headerShown: false,
    presentation: 'fullScreenModal',
  }}
/>
```

### Step 2: Show FastSetupScreen for New Users

In your main App or HomeScreen, check if user has set up their fast:

```typescript
import { useAppStore } from '@/state/appStore';

export default function App() {
  const { fastStartDate } = useAppStore();
  
  useEffect(() => {
    if (!fastStartDate) {
      // Navigate to FastSetupScreen
      navigation.navigate('FastSetup');
    }
  }, [fastStartDate]);
}
```

### Step 3: Add Devotional Sync to HomeScreen

Update `/src/screens/HomeScreen.tsx`:

```typescript
import { useDevotionalSync } from '@/utils/useDevotionalSync';
import { getCurrentFastDay } from '@/utils/fastDayCalculations';

export default function HomeScreen({ navigation }: any) {
  const { fastStartDate } = useAppStore();
  
  // Sync devotional to current day
  const { currentDay } = useDevotionalSync();
  
  return (
    <View>
      <Text>Day {currentDay} of 30</Text>
      {/* Rest of your HomeScreen */}
    </View>
  );
}
```

### Step 4: Update Countdown Component (Already Done!)

The countdown already uses `fastStartDate` and `fastDuration` from props, so it automatically adjusts:

```typescript
<CountdownTimer 
  startDate={fastStartDate} 
  duration={fastDuration} 
/>
```

---

## 🎨 Customization Options

### Set Community Start Date

Edit `/src/screens/FastSetupScreen.tsx`:

```typescript
export default function FastSetupScreen({ 
  communityStartDate = '2025-01-20' // <- Change this to your community start date
}: FastSetupScreenProps)
```

### Change Fast Duration

Default is 30 days, but you can change it:

```typescript
initializeFast(startDate, 40); // 40-day fast
```

### Disable Community Join Option

If you only want users to start at Day 1:

In `FastSetupScreen.tsx`, remove the second option card (starts at line 149).

---

## 📊 Devotional Management

### With Mock Data (Current Setup)

Currently using hardcoded devotionals in `appStore.ts`. This works but requires app updates to add new devotionals.

### With Sanity CMS (Recommended)

When you switch to Sanity:

1. **Fetch devotionals by day number:**
```typescript
import { getDevotionalByDay } from '@/api/supabase-service';

const { data } = await getDevotionalByDay(currentDay);
```

2. **Schedule devotionals in advance:**
- Add all 30 devotionals to Sanity
- Set `day` field (1-30)
- App fetches based on user's current day

3. **Benefits:**
- Add devotionals without app updates
- Edit content without redeploying
- Preview before publishing
- Schedule releases

---

## 🔧 Helper Functions Reference

### `getCurrentFastDay(fastStartDate)`
Returns current day number (1-30) based on user's start date

```typescript
const currentDay = getCurrentFastDay('2025-01-15');
// If today is 2025-01-20, returns 6
```

### `getDaysRemaining(fastStartDate, duration)`
Returns days left in the fast

```typescript
const remaining = getDaysRemaining('2025-01-15', 30);
// If today is 2025-01-20, returns 25
```

### `getFastProgress(fastStartDate, duration)`
Returns progress percentage (0-100)

```typescript
const progress = getFastProgress('2025-01-15', 30);
// If today is 2025-01-30, returns 50
```

### `hasFastDayPassed(fastStartDate, dayNumber)`
Check if a specific day is available

```typescript
const canViewDay5 = hasFastDayPassed('2025-01-15', 5);
// If today is 2025-01-20, returns true
```

---

## 🎯 Display Current Day

### In HomeScreen:

```typescript
const { fastStartDate } = useAppStore();
const currentDay = getCurrentFastDay(fastStartDate);

<Text>Day {currentDay} of 30</Text>
```

### In Progress Bar:

```typescript
const progress = getFastProgress(fastStartDate, 30);

<View style={{ width: `${progress}%`, height: 4, backgroundColor: '#D1FF43' }} />
```

### In Devotional List:

```typescript
const currentDay = getCurrentFastDay(fastStartDate);

devotionals.map(devotional => (
  <View key={devotional.day}>
    <Text>{devotional.theme}</Text>
    {devotional.day === currentDay && <Badge>Today</Badge>}
    {devotional.day < currentDay && <Badge>Completed</Badge>}
    {devotional.day > currentDay && <Badge>Upcoming</Badge>}
  </View>
))
```

---

## 🆘 Troubleshooting

### "User sees wrong devotional"
- Check `fastStartDate` is set correctly
- Verify `useDevotionalSync()` is called in HomeScreen
- Check timezone settings (dates should be in user's timezone)

### "Countdown shows wrong time"
- Ensure `fastStartDate` and `fastDuration` are passed to CountdownTimer
- Verify date format is YYYY-MM-DD

### "Community day calculation is off"
- Update `communityStartDate` in FastSetupScreen to match your actual start date

---

## 📚 Next Steps

1. **Add FastSetupScreen to your navigation**
2. **Show it to new users** on first launch
3. **Test both options** (Day 1 and Community Day)
4. **Verify countdown and devotionals** sync correctly
5. **Switch to Sanity CMS** for devotional management (see SUPABASE_SETUP.md)

---

**Everything is ready to go!** Users can now start their fast on any day and receive personalized devotionals. 🎉
