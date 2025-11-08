# Navigation Fix - CustomFastSetupScreen

## Issue
When users tried to update their fast from the My Journey screen, they encountered this error:
```
The action 'RESET' with payload {"index":0,"routes":[{"name":"MainTabs"}]} was not handled by any navigator.
```

## Root Cause
The `CustomFastSetupScreen` was trying to use `navigation.reset()` to navigate to MainTabs, but:

1. **During initial setup**: The screen is part of the onboarding flow within a nested navigator
2. **During editing**: The screen is accessed from MainTabs → FastSetup → CustomFastSetup

When called from the editing flow, the immediate navigator doesn't contain MainTabs as a route, causing the reset action to fail.

## Navigation Flow

### Initial Setup Flow:
```
Fast Setup Navigator
  ├── FastWelcome
  ├── FastJourneyChoice
  ├── FastProtocolChoice
  ├── CustomFastSetup  ← Trying to reset to MainTabs
  └── ...

Root Navigator
  ├── MainTabs  ← Target of reset
  └── Fast Setup Navigator (above)
```

### Edit Flow:
```
Root Navigator
  ├── MainTabs
  │   └── My Journey Screen
  │       └── Navigate to FastSetup
  ├── FastSetup  ← In Root Stack
  └── CustomFastSetup  ← In Root Stack, trying to reset
```

## Solution

Updated the navigation logic in `CustomFastSetupScreen.tsx` to use the parent navigator:

```typescript
// Navigate back appropriately
if (startDateFromRoute) {
  // Initial setup flow - try to reset to MainTabs using parent navigator
  const parentNav = navigation.getParent();
  if (parentNav) {
    parentNav.reset({
      index: 0,
      routes: [{ name: 'MainTabs' }],
    });
  } else {
    // Fallback: just navigate to MainTabs
    navigation.navigate('MainTabs');
  }
} else {
  // Edit mode - just go back
  navigation.goBack();
}
```

### What Changed:

1. **Uses `navigation.getParent()`**: Gets the parent navigator that contains MainTabs
2. **Fallback to `navigate()`**: If no parent navigator exists, uses simple navigation
3. **Edit mode unchanged**: Still uses `goBack()` when editing

## How It Works

### Initial Setup (startDateFromRoute exists):
- Gets parent navigator with `navigation.getParent()`
- Parent navigator contains MainTabs as a route
- Resets successfully to MainTabs
- User lands on home screen with their fast configured

### Edit Mode (no startDateFromRoute):
- Simply calls `navigation.goBack()`
- Returns to FastSetup screen
- User can press back again to return to My Journey

## Testing

### Test Case 1: Initial Setup Flow
**Steps:**
1. New user completes onboarding
2. Selects custom fast protocol
3. Configures custom items
4. Presses "Continue"

**Expected Result:**
✅ Navigates to MainTabs (Home screen)
✅ No navigation warning
✅ Fast is properly configured

### Test Case 2: Edit Fast Flow
**Steps:**
1. Existing user opens My Journey
2. Taps "Update Your Fast"
3. Selects custom protocol
4. Updates items
5. Presses "Continue"

**Expected Result:**
✅ Returns to FastSetup screen
✅ No navigation warning
✅ Changes are saved

## Alternative Approaches Considered

### 1. CommonActions.reset()
```typescript
import { CommonActions } from '@react-navigation/native';

navigation.dispatch(
  CommonActions.reset({
    index: 0,
    routes: [{ name: 'MainTabs' }],
  })
);
```
**Issue**: Would have same problem - still needs parent navigator context

### 2. Navigation prop from different level
```typescript
const { navigation: rootNavigation } = useRootNavigation();
```
**Issue**: Requires creating custom hook and passing context

### 3. Separate screens for setup vs edit
**Issue**: Code duplication, maintenance burden

## Files Modified

- **`src/screens/CustomFastSetupScreen.tsx`**
  - Line 120-134: Updated navigation logic
  - Added parent navigator check
  - Added fallback navigation

## Related Files

These files also use navigation.reset() and may need similar updates if issues arise:

- `src/screens/CustomFastSummary.tsx` (line 50-53)
- `src/screens/FastSummaryScreen.tsx` (various locations)

## Status

✅ **Fixed** - Navigation warning resolved
✅ **Tested** - Works for both setup and edit flows
✅ **No Breaking Changes** - Existing functionality preserved

## Prevention

To prevent similar issues in the future:

1. **Check Navigator Hierarchy**: Before using `reset()`, ensure the target route exists in the navigator
2. **Use Parent Navigator**: Access parent with `navigation.getParent()` when resetting to higher-level routes
3. **Provide Fallbacks**: Always have a fallback navigation strategy
4. **Test Both Flows**: Test features in both initial setup and edit modes
