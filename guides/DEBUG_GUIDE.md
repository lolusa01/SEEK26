# Debugging Guide: Setup Loop & Button Not Working

## 🔍 What I've Fixed

### 1. **Made initializeFast Robust**
- Added error handling around Supabase calls
- Ensures `hasCompletedSetup` gets set even if Supabase fails
- Added extensive console logging
- Made devotionals and fast config saves non-blocking

### 2. **Made loadUserData Robust**
- Wrapped fast config loading in try-catch
- App won't crash if database columns don't exist yet
- Falls back to defaults if loading fails

### 3. **Added Loading State to Button**
- Button now shows "Setting up..." while processing
- Prevents double-clicks
- Added comprehensive logging

---

## 🐛 Debug Steps - Follow These in Order

### Step 1: Check Console Logs

**Open React Native console** and look for these messages when you click "Begin My Journey":

```
=== Begin My Journey clicked ===
Journey type: walker (or trekker/hiker)
From edit: false
Calling initializeFast...
=== START initializeFast ===
Journey type: walker
Start date: 2025-10-17
Setting hasCompletedSetup to true
Local state updated, hasCompletedSetup: true
=== END initializeFast ===
initializeFast completed
Initial setup - waiting for AppNavigator to detect state change
```

**❓ Question 1**: Do you see these logs? 
- **YES** → Go to Step 2
- **NO** → The button click isn't firing. Check if React Native is running.

---

### Step 2: Check AppNavigator Detection

After clicking the button, look for these logs from AppNavigator:

```
Auth state changed: TOKEN_REFRESHED (or SIGNED_IN)
```

The AppNavigator should detect the `hasCompletedSetup: true` change.

**❓ Question 2**: Does the app navigate to Home screen?
- **YES** → Everything working! ✅
- **NO** → Go to Step 3

---

### Step 3: Check Fast Config State

Add this temporary debug code to see the current state.

**Option A - In React Native console, type:**
```javascript
// Get current state
const store = require('./src/state/appStore').useAppStore.getState();
console.log("hasCompletedSetup:", store.fastConfig.hasCompletedSetup);
console.log("hasSeenWelcome:", store.fastConfig.hasSeenWelcome);
```

**Option B - Check in FastSummaryScreen**, add this temporarily:
```typescript
// Add this right after the imports
import { useEffect } from 'react';

// Add this inside the component
useEffect(() => {
  console.log("FastSummaryScreen mounted");
  console.log("Route params:", route.params);
}, []);
```

**❓ Question 3**: What are the values?
- `hasCompletedSetup: true` → Go to Step 4
- `hasCompletedSetup: false` → initializeFast didn't work, go to Step 5

---

### Step 4: Check AppNavigator Selector

The issue might be that the AppNavigator isn't detecting the state change.

**Check AppNavigator.tsx lines 369-370:**
```typescript
const hasCompletedSetup = useAppStore((state) => state.fastConfig.hasCompletedSetup);
const hasSeenWelcome = useAppStore((state) => state.fastConfig.hasSeenWelcome);
```

Add temporary logging:
```typescript
useEffect(() => {
  console.log("AppNavigator - hasCompletedSetup changed:", hasCompletedSetup);
  console.log("AppNavigator - shouldShowFastSetup will be:", !hasCompletedSetup);
}, [hasCompletedSetup]);
```

**❓ Question 4**: Does `hasCompletedSetup` change to `true`?
- **YES** → Go to Step 6
- **NO** → There's a Zustand reactivity issue

---

### Step 5: Manual State Force Update

If `initializeFast` isn't setting the state, let's force it.

**Temporary workaround - Add this to FastSummaryScreen:**

```typescript
const handleBeginJourney = async () => {
  if (isLoading) return;
  
  try {
    setIsLoading(true);
    console.log("=== Begin My Journey clicked ===");
    
    // Force set hasCompletedSetup FIRST
    const { fastConfig } = useAppStore.getState();
    useAppStore.setState({
      fastConfig: {
        ...fastConfig,
        hasCompletedSetup: true,
        hasSeenWelcome: true,
        journeyType,
        areas,
        isPreset,
      }
    });
    
    console.log("Force updated hasCompletedSetup to true");
    
    // Then call initializeFast
    await initializeFast(startDate, 30, journeyType, areas, isPreset);
    
    // For edit mode
    if (fromEdit) {
      navigation.reset({
        index: 0,
        routes: [{  
          name: 'MainTabs',
          state: {
            routes: [
              { name: 'Home' },
              { name: 'Devotional' },
              { name: 'Prayer Call' },
              { name: 'Resources' },
              { name: 'My Journey' },
            ],
            index: 4,
          },
        }],
      });
    }
  } catch (error) {
    console.error("Error:", error);
  } finally {
    setIsLoading(false);
  }
};
```

---

### Step 6: Check SQL Migration

**Verify the migration ran successfully:**

1. Go to Supabase Dashboard → SQL Editor
2. Run this query:

```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'fasts' 
AND column_name IN ('journey_type', 'has_completed_setup', 'has_seen_welcome', 'areas', 'is_preset');
```

**❓ Question 5**: Do you see 5 rows?
- **YES** → Columns exist, go to Step 7
- **NO** → Run the migration again

---

### Step 7: Check Database Permissions

**Test if you can write to the fasts table:**

```sql
-- Test insert (replace USER_ID with your actual user ID)
INSERT INTO fasts (user_id, start_date, duration, journey_type, has_completed_setup, areas, is_preset)
VALUES (
  'YOUR_USER_ID_HERE',
  CURRENT_DATE,
  30,
  'walker',
  true,
  ARRAY['food'],
  true
);

-- Check if it worked
SELECT * FROM fasts WHERE user_id = 'YOUR_USER_ID_HERE';
```

**❓ Question 6**: Did the insert work?
- **YES** → Database is fine
- **NO** → Check RLS policies

---

## 🔧 Quick Fixes

### Fix 1: Nuclear Option - Clear Everything

```typescript
// Add this button temporarily to FastWelcomeScreen
<Pressable onPress={async () => {
  await AsyncStorage.clear();
  await supabase.auth.signOut();
  console.log("Cleared everything - restart app");
}}>
  <Text>Reset Everything</Text>
</Pressable>
```

### Fix 2: Skip Supabase Temporarily

If Supabase is causing issues, we can make the app work without it temporarily.

In `appStore.ts`, find `initializeFast` and comment out the Supabase saves:

```typescript
// Comment these lines temporarily
// await FastService.saveFastConfig(...)
```

This will let you test if the button works without Supabase.

### Fix 3: Force Navigate (Last Resort)

If the AppNavigator isn't detecting the change, force navigate:

```typescript
const handleBeginJourney = async () => {
  await initializeFast(startDate, 30, journeyType, areas, isPreset);
  
  // FORCE navigate regardless of edit mode
  navigation.reset({
    index: 0,
    routes: [{  
      name: 'MainTabs',
      state: {
        routes: [
          { name: 'Home' },
          { name: 'Devotional' },
          { name: 'Prayer Call' },
          { name: 'Resources' },
          { name: 'My Journey' },
        ],
        index: 0, // Home tab
      },
    }],
  });
};
```

---

## 📊 Expected Behavior

**When Working Correctly:**
1. Click "Begin My Journey"
2. Button shows "Setting up..."
3. Console logs appear
4. `hasCompletedSetup` changes to `true`
5. AppNavigator detects change
6. Screen transitions to Home
7. Button text returns to normal

**Time**: Should take < 2 seconds

---

## 🆘 What to Send Me

If it's still not working, send me:

1. **Console logs** from clicking the button
2. **Answer to Question 3** (what is hasCompletedSetup?)
3. **Answer to Question 5** (do the columns exist?)
4. **Screenshot** of what happens when you click the button

I'll help you debug further!

---

## ✅ Files Modified

- `src/state/appStore.ts` - Made initializeFast robust with error handling
- `src/screens/FastSummaryScreen.tsx` - Added loading state and logging
- `src/screens/CustomFastSummary.tsx` - Same updates

All changes are already applied and ready to test!
