# Supabase Fast Configuration Setup Guide

## Overview
This guide explains how to set up Supabase to store user fast configurations, ensuring that fast data is tied to user accounts and persists across devices.

## Problem Solved
Previously, fast configuration was only stored locally in AsyncStorage, which caused:
- Fast data from one user appearing for a different user on the same device
- Users losing their fast configuration when switching devices
- No cloud backup of fast setup

## Solution
Fast configuration is now stored in Supabase and tied to each user's profile, allowing:
- ✅ Each user has their own fast configuration
- ✅ Fast data persists across devices
- ✅ No data leakage between users on the same device
- ✅ Cloud backup and recovery

---

## Step 1: Run the SQL Migration

**File**: `add-fast-config-columns.sql`

Run this SQL script in your Supabase SQL Editor to add the necessary columns to your database:

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Click **New Query**
4. Copy and paste the entire contents of `add-fast-config-columns.sql`
5. Click **Run** (or press Cmd/Ctrl + Enter)

### What This Migration Does:

**Adds to `fasts` table:**
- `journey_type` (text) - The user's chosen journey: walker, trekker, hiker, or custom
- `has_completed_setup` (boolean) - Whether the user has finished the setup flow
- `has_seen_welcome` (boolean) - Whether the user has seen the welcome screen
- `areas` (text array) - The fasting areas selected: food, financial, focus
- `is_preset` (boolean) - Whether using preset or custom protocol
- `updated_at` (timestamp) - Last update timestamp

**Adds to `fasting_items` table:**
- `is_action` (boolean) - Whether the item is a financial action item

**Creates indexes:**
- `idx_fasts_user_id` - For faster user fast lookups
- `idx_fasting_items_fast_id` - For faster fasting items queries

---

## Step 2: Verify the Migration

After running the migration, you should see a success message like:

```
✅ Fast configuration columns migration complete!
========================================
journey_type column: EXISTS ✓
has_completed_setup column: EXISTS ✓
areas column: EXISTS ✓
========================================
```

You can also verify manually by checking the `fasts` table structure in the Supabase Table Editor.

---

## Step 3: Test the Implementation

The code changes have already been applied. Here's what was updated:

### New Service File: `src/api/fast-service.ts`
- `fetchFastConfig()` - Loads fast configuration from Supabase
- `saveFastConfig()` - Saves/updates fast configuration in Supabase
- `markSetupComplete()` - Marks setup as complete
- `markWelcomeSeen()` - Marks welcome screen as seen

### Updated: `src/state/appStore.ts`
- `loadUserData()` - Now loads fast configuration from Supabase
- `initializeFast()` - Now saves to Supabase when user completes setup
- `setCustomFastItems()` - Now saves to Supabase
- `updateFastStartDate()` - Now saves to Supabase
- `markWelcomeAsSeen()` - Now saves to Supabase
- `clearUserData()` - Now properly clears all data (no local persistence)
- `partialize()` - Only persists devotionals locally (not fast config)

---

## Step 4: Test User Flows

### Test 1: New User Setup
1. Register a new user
2. Complete the fast setup flow
3. Verify you're taken to the home screen
4. Log out
5. Log in again
6. ✅ Verify you go directly to home screen (not setup)

### Test 2: Multiple Users on Same Device
1. Log in as User A
2. Complete fast setup with specific preferences
3. Log out
4. Register/login as User B
5. ✅ Verify User B sees the setup flow (not User A's data)
6. Complete setup for User B with different preferences
7. Log out and log back in as User A
8. ✅ Verify User A's fast configuration is still intact

### Test 3: Cross-Device Sync
1. Log in on Device 1
2. Complete fast setup
3. Log out
4. Log in with the same account on Device 2
5. ✅ Verify the fast configuration from Device 1 is loaded

---

## Data Flow

### On Login:
```
1. User logs in
2. AppNavigator detects authentication
3. loadUserData() is called
4. fetchFastConfig() loads from Supabase
5. Fast configuration is populated in app store
6. If hasCompletedSetup = true → Home screen
7. If hasCompletedSetup = false → Setup flow
```

### On Setup Completion:
```
1. User completes setup screens
2. initializeFast() is called
3. Fast configuration saved to app store
4. saveFastConfig() saves to Supabase
5. hasCompletedSetup set to true
6. AppNavigator detects change
7. User navigated to Home screen
```

### On Logout:
```
1. User logs out
2. clearUserData() is called
3. All user data cleared (including fast config)
4. Supabase data remains intact
5. Next login will fetch from Supabase
```

---

## Database Schema Reference

### `fasts` Table (Updated)
```sql
id                    uuid PRIMARY KEY
user_id               uuid REFERENCES users(id)
start_date            date NOT NULL
duration              integer DEFAULT 30
current_week          integer DEFAULT 1
journey_type          text ('walker'|'trekker'|'hiker'|'custom')
has_completed_setup   boolean DEFAULT false
has_seen_welcome      boolean DEFAULT false
areas                 text[] (array of 'food'|'financial'|'focus')
is_preset             boolean DEFAULT false
created_at            timestamp
updated_at            timestamp
```

### `fasting_items` Table (Updated)
```sql
id          uuid PRIMARY KEY
user_id     uuid REFERENCES users(id)
fast_id     uuid REFERENCES fasts(id)
name        text NOT NULL
category    text ('Food'|'Finances'|'Focus')
week        integer NOT NULL
icon        text NOT NULL
is_action   boolean DEFAULT false
created_at  timestamp
```

---

## Troubleshooting

### Issue: Migration fails with "column already exists"
**Solution**: This is safe to ignore - it means the columns were already added in a previous run.

### Issue: Users still see setup after logging in again
**Possible causes**:
1. Migration not run - Check that `has_completed_setup` column exists
2. Fast not saved - Check the Supabase logs for errors during save
3. Caching issue - Clear app data and try again

**Debug steps**:
```typescript
// Add temporary logging in loadUserData
const fastData = await FastService.fetchFastConfig();
console.log("Fast data loaded:", fastData);
```

### Issue: Fast configuration not syncing between devices
**Possible causes**:
1. Not logged in with the same account
2. Fast not saved to Supabase - Check logs
3. Network issues - Check Supabase connection

---

## Rollback (If Needed)

If you need to rollback these changes:

1. **Remove the columns** (run in Supabase SQL Editor):
```sql
ALTER TABLE public.fasts 
DROP COLUMN IF EXISTS journey_type,
DROP COLUMN IF EXISTS has_completed_setup,
DROP COLUMN IF EXISTS has_seen_welcome,
DROP COLUMN IF EXISTS areas,
DROP COLUMN IF EXISTS is_preset,
DROP COLUMN IF EXISTS updated_at;

ALTER TABLE public.fasting_items
DROP COLUMN IF EXISTS is_action;
```

2. **Revert code changes**:
   - Git revert or manually restore previous versions of:
     - `src/api/fast-service.ts` (delete this file)
     - `src/state/appStore.ts`

---

## Additional Notes

- Fast configuration is now the source of truth in Supabase
- Local AsyncStorage only stores devotionals (same for all users)
- Each user's fast data is completely isolated
- Fast data is automatically loaded on every login
- All fast modifications (date changes, item updates) save to Supabase

---

## Summary of Changes

**New Files:**
- ✅ `add-fast-config-columns.sql` - Database migration
- ✅ `src/api/fast-service.ts` - Supabase service for fast configuration
- ✅ `SUPABASE_FAST_CONFIG_SETUP.md` - This guide

**Modified Files:**
- ✅ `src/state/appStore.ts` - Integrated Supabase for fast configuration

**Database Changes:**
- ✅ Added 6 columns to `fasts` table
- ✅ Added 1 column to `fasting_items` table
- ✅ Added indexes for performance

---

## Need Help?

If you encounter any issues:
1. Check the Supabase logs in your dashboard
2. Check the React Native console for error messages
3. Verify the migration ran successfully
4. Test with a fresh user account
