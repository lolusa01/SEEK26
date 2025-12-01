# Prayer App

A spiritual companion app with daily devotionals, prayer calls, and journaling features.

## Production Readiness Status

### ✅ Completed
- EAS Build configuration created (`eas.json`)
- Production environment variables configured
- **All console.log statements wrapped in __DEV__ checks** (Nov 15, 2025)
- **Sentry error tracking fully configured** (code + plugins activated) - Nov 15, 2025
- PostHog analytics configured
- TypeScript type safety verified
- **App.json metadata complete** (description, permissions, iOS infoPlist) - Nov 15, 2025
- **App assets created** (icon.png, adaptive-icon.png, notification-icon.png, splash.png)
- **Privacy Policy URL configured** (https://seek.alfredstreet.org/privacy-policy/) - Nov 17, 2025

### ⚠️ Required Before App Store Submission
1. **Google Play Service Account** (optional for auto-submission):
   - Create service account in Google Cloud Console
   - Download JSON key file
   - Place in root as `google-service-account.json`

### ⚠️ Optional Before Building
1. **Configure EAS Secrets for Production**:
   - API keys are configured to use EAS secrets for production builds
   - Run these commands to set your production secrets:
   ```bash
   eas secret:create --scope project --name VIBECODE_OPENAI_API_KEY --value "your-key-here"
   eas secret:create --scope project --name VIBECODE_ANTHROPIC_API_KEY --value "your-key-here"
   eas secret:create --scope project --name VIBECODE_GROK_API_KEY --value "your-key-here"
   eas secret:create --scope project --name VIBECODE_GOOGLE_API_KEY --value "your-key-here"
   eas secret:create --scope project --name VIBECODE_ELEVENLABS_API_KEY --value "your-key-here"
   eas secret:create --scope project --name SUPABASE_URL --value "your-url-here"
   eas secret:create --scope project --name SUPABASE_ANON_KEY --value "your-key-here"
   eas secret:create --scope project --name SENTRY_DSN --value "your-dsn-here"
   eas secret:create --scope project --name POSTHOG_API_KEY --value "your-key-here"
   eas secret:create --scope project --name POSTHOG_HOST --value "https://app.posthog.com"
   ```
   - Development builds will continue to use `.env` file
   - Production builds automatically pull from EAS secrets

2. **Test Push Notifications**:
   - Complete setup in `PUSH_NOTIFICATIONS_SETUP.md`
   - Ensure `push_tokens` table exists in Supabase

### 📱 Building for Testing

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Build preview APK for testing
eas build --platform android --profile preview
```

See `PRODUCTION_BUILD_GUIDE.md` for complete deployment instructions.

## Recent Updates

### November 24, 2025 - UIBackgroundModes Removed
- **Removed:** UIBackgroundModes configuration from iOS settings
- **Reason**: App does not support background audio playback
- **Implementation**:
  - Removed `"UIBackgroundModes": ["remote-notification"]` from `app.json` iOS infoPlist
  - Audio and video playback only works when app is in foreground
- **Files Modified**:
  - `app.json:35` - Removed UIBackgroundModes array
- **Impact**: Cleaner iOS configuration, app behavior unchanged as background audio was never implemented

### November 24, 2025 - Apple Sign In Removed from Auth Screens
- **Removed:** Apple Sign In buttons from Login and Register screens
- **Reason**: Temporarily removed to simplify authentication flow
- **Implementation**:
  - Apple authentication code commented out but preserved for future use
  - Import statements and handler functions kept as comments
  - Only Google Sign In button now visible on both screens
  - All Apple auth code can be easily restored by uncommenting
- **Files Modified**:
  - `src/screens/LoginScreen.tsx` - Commented out Apple auth imports, state, handler, and UI
  - `src/screens/RegisterScreen.tsx` - Commented out Apple auth imports, state, handler, and UI
  - `src/api/auth-service.ts` - Apple sign in function remains active for future use
- **Impact**: Users can only authenticate with email/password or Google. Apple Sign In can be re-enabled by uncommenting the preserved code.

### November 24, 2025 - Saved Resources Card Fix
- **Fixed:** Saved resources on My Journey screen now responsive and functional
- **Issue**: Resources saved from Supabase (with UUID IDs) weren't loading when tapped
- **Root Cause**: Code was trying to match Supabase resource IDs against hardcoded mock data
- **Solution**:
  - Updated `handleResourcePress()` to fetch full resource details directly from Supabase
  - Removed unused hardcoded `fullResourcesData` array
  - Added proper error handling for failed resource loads
- **Files Modified**:
  - `src/screens/MyJourneyScreen.tsx:383-423` - Async resource fetch from Supabase
  - `src/api/auth-service.ts:278-317` - Fixed Apple sign in return statements
- **Impact**: Tapping saved resources now properly displays the full resource modal with content from the database

### November 17, 2025 - Terms of Service and Privacy Policy Links
- **Added:** Clickable links to Terms of Service and Privacy Policy on Register screen
- **Implementation**:
  - Terms of Service links to: https://seek.alfredstreet.org/terms-of-service/
  - Privacy Policy links to: https://seek.alfredstreet.org/privacy-policy/
  - Uses React Native's Linking module to open URLs in browser
  - Text remains highlighted in brand color (#D1FF43)
- **Files Modified**:
  - `src/screens/RegisterScreen.tsx:13` - Added Linking import
  - `src/screens/RegisterScreen.tsx:149-155` - Added openTermsOfService and openPrivacyPolicy handlers
  - `src/screens/RegisterScreen.tsx:386-392` - Updated Terms & Privacy text with onPress handlers
- **Impact**: Users can now tap on "Terms of Service" and "Privacy Policy" text to view the full documents in their browser

### November 17, 2025 - Mobile Number Field in Edit Profile
- **Added:** Mobile number field to the Edit Profile screen
- **Implementation**:
  - Added mobile number TextInput field between Last Name and Email
  - Integrated with existing profile save functionality
  - Uses `updateUserInfo()` to save mobile number changes to database
  - Field is editable and optional
  - Updates local state after successful save
- **Files Modified**:
  - `src/screens/ProfileEditScreen.tsx:20` - Added updateUserInfo import
  - `src/screens/ProfileEditScreen.tsx:32` - Added mobileNumber state
  - `src/screens/ProfileEditScreen.tsx:70-77` - Updated hasChanges tracking
  - `src/screens/ProfileEditScreen.tsx:79-138` - Updated handleSave to include mobile number
  - `src/screens/ProfileEditScreen.tsx:414-430` - Added mobile number UI field
- **Impact**: Users can now view and edit their mobile number from the profile screen

### November 17, 2025 - Improved Picker UI in User Info Collection
- **Changed:** Replaced large inline pickers with compact modal pickers
- **Implementation**:
  - Country, State/Province, Gender, and Age Group fields now open modals when tapped
  - iOS: Bottom sheet modals with Cancel/Confirm buttons
  - Android: Centered dialog modals that auto-close on selection
  - Removed subtitle text "Help us personalize your SEEK experience"
  - Fields display selected value or placeholder text
  - Visual feedback with border color changes and chevron icons
- **Files Modified**:
  - `src/screens/UserInfoCollectionScreen.tsx` - Complete redesign with modal pickers
- **Impact**: Significantly reduced vertical space, eliminated scrolling issues, improved UX to match date picker pattern

### November 17, 2025 - User Information Collection in Fast Setup
- **Added:** New demographic information collection screen in fast setup flow
- **Implementation**:
  - Created `UserInfoCollectionScreen.tsx` with form fields for:
    - Mobile Number (optional) with SMS consent checkbox
    - Country* (dropdown with US, Canada, UK, Australia, NZ, Ireland, South Africa, Other)
    - State/Province* (dynamic dropdown based on selected country)
    - Gender* (Female, Male, Non-Binary, Prefer Not to Say)
    - Age Group* (18-35, 35-50, 51+)
  - Added country and state/province data constants for major English-speaking countries
  - Updated `users` table schema to include: `mobile_number`, `sms_consent`, `country`, `state_province`, `gender`, `age_group`
  - Created `updateUserInfo()` function in user-service.ts with validation
  - Updated UserProfile interface in appStore with new demographic fields
  - Updated loadUserData and fetchUserProfile to load new fields from Supabase
- **Navigation**: Screen appears between FastWelcome and FastJourneyChoice
- **Files Created**:
  - `src/screens/UserInfoCollectionScreen.tsx` - Demographic information collection screen
- **Files Modified**:
  - `src/api/user-service.ts:5-17` - Updated UserData interface with new fields
  - `src/api/user-service.ts:322-411` - Added updateUserInfo() function
  - `src/api/user-service.ts:184-196` - Updated fetchUserProfile() to return new fields
  - `src/state/appStore.ts:124-134` - Updated UserProfile interface
  - `src/state/appStore.ts:685-697` - Updated loadUserData() to load new fields
  - `src/navigation/AppNavigator.tsx:29` - Imported UserInfoCollectionScreen
  - `src/navigation/AppNavigator.tsx:226-232` - Added screen to main RootStack
  - `src/navigation/AppNavigator.tsx:862-866` - Added screen to setup flow RootStack
  - `src/screens/FastWelcomeScreen.tsx:16` - Updated navigation to UserInfoCollection
- **Impact**: Users now provide demographic information during fast setup, enabling better event coordination and analytics. SMS consent allows for text message updates about ASBC SEEK events.
- **Required**: Database migration needed to add new columns to users table

### November 17, 2025 - Hide Countdown for Completed Journeys
- **Fixed:** Countdown timer no longer displays for users who have completed their journey
- **Implementation**:
  - Added `hasFastCompleted()` helper function to check if journey end date has passed
  - Updated countdown display logic to hide both the "YOUR SEEK JOURNEY ENDS IN:" text and countdown timer when journey is complete
  - Users with completed journeys now see only their login calendar and streak stats in the header
- **Files Modified**:
  - `src/screens/HomeScreen.tsx:56-61` - Added `hasFastCompleted()` helper function
  - `src/screens/HomeScreen.tsx:355-373` - Updated conditional rendering to hide countdown for completed journeys
- **Impact**: Users with completed journeys see a cleaner profile without the "00:00:00:00" countdown display

### November 16, 2025 - Journey Completion Video & Countdown Improvements
- **Changed:** Journey completion video now autoplays when countdown reaches zero
- **Changed:** Countdown section is hidden after journey completion but reappears when starting a new journey
- **Implementation**:
  - Updated `FastCompletionVideo.tsx` to set `shouldPlay={true}` for automatic video playback
  - Modified `initializeFast()` in `appStore.ts` to reset `hasSeenCompletionVideo` flag when user starts a new journey
  - This ensures the celebration video plays again for each new journey completion
- **Files Modified**:
  - `src/components/FastCompletionVideo.tsx:70` - Changed `shouldPlay` from false to true
  - `src/state/appStore.ts:1107` - Added `hasSeenCompletionVideo: false` to reset flag on new journey
- **Impact**: Users get a seamless celebration experience with autoplay video at journey completion, and the countdown/video system properly resets for each new journey they start

### November 16, 2025 - EAS Secrets Configuration & Debug Cleanup
- **Changed:** Migrated API key management to EAS secrets for production builds
- **Changes**:
  - Created `app.config.js` to dynamically load environment variables based on build profile
  - Updated `eas.json` with production environment variable placeholders
  - Development builds continue using `.env` file for convenience
  - Production builds pull secrets from EAS (must be configured with `eas secret:create`)
  - Removed TODO comment and console.log from react-native patch file
  - Removed NSLog debug statement from iOS proxy code
  - Wrapped Sentry initialization error in `__DEV__` check
  - Removed Sentry Babel plugin from babel.config.js (not available in current version)
- **Files Modified**:
  - Created: `app.config.js` (replaces static app.json for dynamic config)
  - Modified: `eas.json` (added production env placeholders)
  - Modified: `patches/react-native@0.79.2.patch` (removed debug statements)
  - Modified: `index.ts` (wrapped Sentry error in __DEV__)
  - Modified: `babel.config.js` (removed Sentry Babel plugin)
- **Impact**: Production builds are now more secure with API keys stored as EAS secrets instead of being bundled in the app. Debug statements cleaned up for cleaner production logs.

### November 15, 2025 - Sentry Plugin Reactivation
- **Activated:** Sentry Expo and Babel plugins for complete error tracking
- **Changes**:
  - Added `@sentry/react-native/expo` plugin to app.json plugins array
  - Added `@sentry/react-native/babel` plugin to babel.config.js plugins array (before reanimated plugin)
  - Sourcemaps will now be automatically uploaded during builds
  - Enhanced debugging symbols for production error tracking
- **Files Modified**:
  - `app.json:81` - Added Sentry Expo plugin
  - `babel.config.js:9` - Added Sentry Babel plugin
- **Impact**: Complete Sentry integration with automatic sourcemap uploads. Production errors will now include full stack traces with original source code locations.

### November 15, 2025 - App Store Metadata Completed
- **Added:** Complete app store metadata to app.json for iOS and Android submission
- **Changes**:
  - App description: "SEEK is your spiritual companion for daily devotionals, prayer calls, and personal reflection..."
  - iOS infoPlist usage descriptions for all permissions:
    - NSPhotoLibraryUsageDescription (profile pictures)
    - NSCameraUsageDescription (profile pictures)
    - NSCalendarsUsageDescription (prayer reminders)
    - NSRemindersUsageDescription (devotional reminders)
  - Android permissions expanded: CAMERA, READ_MEDIA_IMAGES
  - Primary color defined: #D1FF43
  - Privacy field: "public"
  - iOS config: usesNonExemptEncryption = false (required for App Store Connect)
  - **Removed invalid JSON comments** - Sentry plugin hooks removed from app.json
- **Sentry Status**: Error tracking remains active in code (index.ts), but Expo plugin disabled in app.json. Errors still logged to Sentry, but sourcemaps won't be automatically uploaded.
- **Impact**: app.json is now valid JSON and contains all required metadata for app store submission.

### November 15, 2025 - Console.log Production Fix
- **Fixed:** All console.log/warn/error statements wrapped in `__DEV__` checks
- **Impact**: Production builds will no longer include debug logging, reducing bundle size and preventing potential information leakage
- **Files Modified**: 25 files across src/ directory (API services, screens, components, navigation, state management)
- **Method**: Automated script wrapped all standalone console statements with conditional __DEV__ checks
- **Result**: Zero TypeScript errors, app functionality preserved

### November 15, 2025 - Settings Screen Cleanup
- **Removed:** Developer section and "Test Sentry" button from Settings screen
- **Reason**: Preparing for production app store submission - developer testing features should not be visible to end users
- **Files Modified**:
  - `src/screens/SettingsScreen.tsx` - Removed Developer section, handleTestSentry function, and Sentry import
- **Impact**: Settings screen now only shows user-facing options (Account, About, and Logout sections). Cleaner interface for production.

### November 15, 2025 - Account Deletion Feature
- **Added:** Users can now delete their account from within the app
- **Implementation**:
  - Created `deleteUserAccount()` function in `supabase-service.ts` that removes all user data
  - Added "Danger Zone" section to Edit Profile screen with delete account button
  - Confirmation modal requires typing "DELETE" to prevent accidental deletions
  - Shows clear list of what data will be permanently deleted
  - Upon deletion, clears local app data and navigates to auth screen
- **Data Deleted**:
  - User profile and authentication account
  - All journal entries
  - Login streaks and history
  - Saved resources
  - Fast tracking data
- **Files Modified**:
  - `src/api/supabase-service.ts` - Added `deleteUserAccount()` function with comprehensive data cleanup
  - `src/screens/ProfileEditScreen.tsx` - Added delete account UI, confirmation modal, and handlers
- **Impact**: Users now have full control over their data and can permanently delete their account if desired. The feature includes multiple safeguards to prevent accidental deletion.

### November 15, 2025 - Profile Edit Screen Update
- **Removed:** Fast Start Date field from Edit Profile screen
- **Reason**: Fast start date should be managed through the dedicated Fast Setup flow, not in profile settings
- **Files Modified**:
  - `src/screens/ProfileEditScreen.tsx` - Removed Fast Start Date input field, state variables, and related change tracking logic
- **Impact**: Edit Profile screen now only manages user's name, email (read-only), profile photo, and password changes.

### November 15, 2025 - Fast Completion Video
- **Added:** Celebration video plays automatically when fast countdown reaches zero
- **Implementation**:
  - Created `FastCompletionVideo` component with fullscreen video player
  - Video plays the welcome video: `SEEK_App_Welcome.mp4`
  - Shows congratulations overlay text
  - Auto-closes when video finishes or user taps close button
  - Tap video to play/pause
- **One-time playback**: Video only plays once per fast using `hasSeenCompletionVideo` flag stored in app state
- **Files Created**:
  - `src/components/FastCompletionVideo.tsx` - Completion video modal component
- **Files Modified**:
  - `src/components/CountdownTimer.tsx` - Added `onComplete` callback that triggers when countdown reaches zero
  - `src/state/appStore.ts` - Added `hasSeenCompletionVideo` state and `markCompletionVideoAsSeen()` action
  - `src/screens/HomeScreen.tsx` - Integrated completion video with countdown timer
- **Impact**: Users receive a celebratory video experience when completing their fast, making the achievement feel special and rewarding.

### November 15, 2025 - Notification Settings Update
- **Changed:** Daily reminders configuration on Notifications screen
- **Updates**:
  - Replaced "Daily Devotional" reminder with "Join the Prayer Call - 7:00 AM ET"
  - Removed "Fast Day" reminder entirely
  - Kept "Evening Reflection - 8:00 PM" reminder (updated description)
- **Implementation Notes**:
  - Prayer Call reminder is set for 7AM local time with "ET" label to indicate the event is in Eastern Time
  - Users can add custom reminders if they need timezone-adjusted notifications
  - For true timezone conversion (e.g., 7AM ET = 4AM PT automatically), push notifications from a backend service would be required
- **Files Modified**:
  - `src/screens/NotificationSettingsScreen.tsx` - Updated state variables, handlers, and UI components
  - `src/utils/notifications.ts` - Added `schedulePrayerCallReminder()` function, removed old devotional/fast day functions, updated journal reminder message
- **Impact**: Notification settings now reflect the prayer call schedule. Users receive reminders for the daily 7AM ET prayer call and 8PM evening reflections.

### November 14, 2025 - Devotional Scripture Display Fix
- **Fixed:** Scripture displaying twice in the devotional header
- **Issue**: When scripture text didn't contain " - " separator, it was being displayed in both the verse text and reference text fields
- **Solution**: Added conditional rendering to check if scripture contains " - " before splitting
  - If scripture has " - ": splits and displays verse text and reference separately
  - If scripture doesn't have " - ": displays full scripture text once
- **Files Modified**:
  - `src/screens/DevotionalScreen.tsx:93-106` - Added conditional logic for scripture display
- **Impact**: Scripture now displays correctly without duplication

### November 14, 2025 - Journal Entry Pagination Navigation Update
- **Changed:** Reflections section navigation on My Journey screen
- **Update**: Replaced scroll-based lazy loading with chevron navigation similar to devotionals
- **Implementation**:
  - Displays 6 journal entries per page with client-side pagination
  - Chevron navigation buttons (back/forward) to browse through pages
  - Page indicator shows "1 / 3" or "1 / 3+" format (+ indicates more entries available)
  - Smart lazy loading: automatically fetches next batch when user reaches last page
  - Navigation controls appear when there are more than 6 entries OR more entries available to load
  - Maintains efficient loading: only fetches 6 entries at a time from database
- **Files Modified**:
  - `src/screens/MyJourneyScreen.tsx:141-143` - Re-added `journalHasMore`, `journalLoading`, `loadJournalEntries` from store
  - `src/screens/MyJourneyScreen.tsx:169-170` - Added `currentPage` and `entriesPerPage` state
  - `src/screens/MyJourneyScreen.tsx:183-197` - Added auto-load effect when reaching last page
  - `src/screens/MyJourneyScreen.tsx:320-328` - Added pagination and navigation logic
  - `src/screens/MyJourneyScreen.tsx:901-929` - Implemented chevron navigation controls
  - `src/state/appStore.ts:759` - Kept efficient 6-entry per batch loading
- **Performance**: Fast initial load (6 entries), seamless auto-loading as user navigates, no memory overhead from loading all entries upfront
- **Impact**: Users navigate through journal entries using familiar chevron controls, matching the devotionals UX pattern, with efficient background loading

### November 13, 2025 - Analytics Promise Handling Fix
- **Fixed:** "Network request failed" error appearing during user sign-out
- **Issue**: PostHog analytics methods (`identify()`, `track()`, `reset()`) were making async network calls but weren't being awaited, causing unhandled promise rejections when PostHog servers were unreachable
- **Root Cause**:
  - Analytics service methods were marked as synchronous but were calling async PostHog methods
  - Try-catch blocks were exiting before async operations completed, leaving promise rejections unhandled
  - Network failures to PostHog during sign-out/sign-in were surfacing as errors to users
- **Solution**:
  - Made `identify()`, `track()`, and `reset()` methods async and added `await` for PostHog calls
  - Updated `AppNavigator.tsx` to properly await analytics calls during authentication flows
  - All analytics operations now properly handle network failures without throwing unhandled promise rejections
- **Files Modified**:
  - `src/services/analytics.ts:10-38` - Made core methods async with proper await statements
  - `src/navigation/AppNavigator.tsx:551-596` - Added await for analytics calls during sign-in/sign-out
- **Impact**: Network errors from PostHog no longer appear in logs or crash the app. Sign-out and sign-in flows are completely silent when analytics fails.

### November 12, 2025 - Analytics Network Error Handling
- **Fixed:** Network request failed error during sign-out process
- **Issue**: PostHog analytics calls (`analytics.userSignedOut()`, `analytics.reset()`) were failing with "Network request failed" error when connectivity to PostHog servers was unavailable
- **Root Cause**: Analytics service methods had no error handling, causing unhandled promise rejections when network requests failed
- **Solution**:
  - Added try-catch blocks to all core analytics methods in `analytics.ts`:
    - `identify()` - User identification
    - `track()` - Event tracking
    - `reset()` - Session reset
  - Wrapped analytics calls in `AppNavigator.tsx` with try-catch blocks during sign-in and sign-out flows
  - Analytics errors now log warnings instead of throwing unhandled exceptions
- **Files Modified**:
  - `src/services/analytics.ts:10-38` - Added error handling to core analytics methods
  - `src/navigation/AppNavigator.tsx:551-596` - Added try-catch blocks around analytics calls during auth state changes
- **Impact**: App now handles analytics network failures gracefully without showing errors to users. Sign-out and sign-in flows work reliably even when PostHog is unreachable.

### November 11, 2025 - Fast Countdown Timezone Fix (CRITICAL)
- **Fixed:** Fast countdown showing incorrect time (e.g., "begins in 6 hours" when set to start today)
- **Issue**: When user selected start date as today (11/11), it was saved as tomorrow (11/12) in the database, causing countdown to show "will begin in X hours"
- **Root Causes**:
  1. `new Date(dateString)` interprets date strings as UTC midnight, causing timezone offset issues when reading dates
  2. **CRITICAL**: `date.toISOString().split('T')[0]` converts Date to UTC when SAVING, causing selected date to shift by 1 day. When US East Coast user selected Nov 11 at noon, it became Nov 12 in UTC
  3. Date comparison was comparing start date at midnight to current time (e.g., noon), showing countdown even when fast had started
- **Solution**:
  - Created `parseLocalDate()` helper function that parses dates in local timezone when READING from database
  - Created `formatDateToLocalString()` helper function that formats dates in local timezone when SAVING to database (replaces `toISOString()`)
  - Updated all date comparisons to compare dates at midnight (not including time of day)
  - When checking if fast has started: compare start date at 00:00 to today at 00:00
  - This ensures that if start date = today, the fast is considered to have already begun (at midnight)
  - Fixed in multiple files:
    - `src/components/PreFastCountdown.tsx` - Countdown timer calculations (reading)
    - `src/screens/MyJourneyScreen.tsx` - Fast status checks with hasFastStarted() helper
    - `src/screens/HomeScreen.tsx` - Journey countdown display with hasFastStarted() helper
    - `src/screens/FastSetupScreen.tsx` - Date saving (reading and writing)
    - `src/screens/FastProtocolChoiceScreen.tsx` - Date saving (writing)
    - `src/screens/CustomFastSetupScreen.tsx` - Date saving (writing)
    - `src/api/devotionals-service.ts` - Current day devotional calculation (reading)
- **IMPORTANT**: Users who already have a fast configured may have incorrect dates stored. They need to edit their fast start date and re-save to fix the stored value.
- **Impact**: When user sets fast start date to "today", it now correctly saves as today (not tomorrow), and the app immediately recognizes the fast has begun (at midnight) rather than showing a countdown. All date operations now use the user's local timezone, ensuring accurate behavior regardless of user location

### November 11, 2025 - Prayer Audio Player Fixes
- **Fixed:** Audio playback routing and close button positioning issues
- **Changes**:
  - Added audio session configuration with `Audio.setAudioModeAsync()` to ensure audio plays through device speakers (not just bluetooth)
  - Fixed close button positioning on audio player - changed from absolute to relative positioning with increased padding and tap area
  - Added `hitSlop` prop to close button for easier tapping
  - Increased button size and padding for better usability
- **Files Modified**:
  - `src/screens/PrayerCallScreen.tsx:43-57` - Added audio mode configuration
  - `src/screens/PrayerCallScreen.tsx:544-552` - Improved close button layout and tap area
- **Impact**: Audio now plays correctly through device speakers, and close button is reliably tappable on all devices

### November 10, 2025 - Login Streak Calculation Fix
- **Fixed:** Login streak showing incorrect values (1 instead of 3, or 0 when it should be 1)
  - **Issues**:
    1. User with 3 consecutive login days (Nov 8, 9, 10) was showing streak count of 1
    2. User logging in after a gap was showing streak of 0 instead of 1
    3. Streak animation was showing every time the app opened
  - **Root Causes**:
    1. The app was loading streak data directly from database without verifying it against actual login dates
    2. Race condition: `updateLoginStreak` was being called before `loadUserData` completed, causing it to read empty `lastLoginDate` and reset the streak to 1
    3. HomeScreen was calling `updateLoginStreak` on mount, creating additional race conditions
    4. Database inconsistency: `lastLoginDate` was set to today but today's date wasn't added to `login_dates` table
    5. `hasCheckedToday` flag was persisting across data loads, preventing streak checks from running
    6. Timezone issues in date calculations were causing incorrect streak counting
  - **Solution**:
    - Created `calculateStreakFromDates()` helper function to calculate current streak from login dates array
    - Modified `loadUserData()` to recalculate streak on every app load based on actual login dates
    - If calculated streak differs from database value, automatically updates Supabase with correct value
    - Added check in `loadUserData()` to add today's date to `login_dates` if it's missing but `lastLoginDate` is today
    - Fixed timezone issue in date calculations to use local timezone consistently
    - Fixed race condition in AppNavigator by waiting for `isLoadingUserData` to complete before checking streak
    - Added logic to reset `hasCheckedToday` flag when `lastLoginDate` changes
    - Removed redundant `updateLoginStreak` call from HomeScreen that was causing interference
    - Modified animation trigger to only show when user returns on a new day (not for first-time loads)
  - **Files Modified**:
    - `src/state/appStore.ts:35-70` - Added streak calculation helper function with timezone fix
    - `src/state/appStore.ts:505` - Added type annotation for Promise.all destructuring
    - `src/state/appStore.ts:598-604` - Added logic to fix inconsistent login_dates table
    - `src/state/appStore.ts:577-595` - Added streak recalculation and auto-correction logic in loadUserData
    - `src/navigation/AppNavigator.tsx:394` - Added lastSeenLoginDate state to track changes
    - `src/navigation/AppNavigator.tsx:405-412` - Added useEffect to reset hasCheckedToday when lastLoginDate changes
    - `src/navigation/AppNavigator.tsx:652-676` - Fixed race condition and animation trigger logic
    - `src/screens/HomeScreen.tsx:68-113` - Removed redundant updateLoginStreak call from useEffect
- **Impact**: Streak counts now accurately reflect consecutive login days. Database inconsistencies are automatically fixed on app load. Animation only shows for returning users on new days, not on every app load.

### November 9, 2025 - Android Build Fix
- **Fixed:** Resolved C++ naming conflict between `react-native-worklets` and `react-native-reanimated`
  - Added package resolution to force all worklets dependencies to use `react-native-worklets-core`
  - Updated `babel.config.js` to properly include `react-native-reanimated/plugin`
  - This fixes the `NativeWorkletsModuleSpecJSI` redefinition error during Android builds
- **Fixed:** Resolved Hermes runtime error (`_toString` property error)
  - Created separate PostHog service file to break circular dependency
  - Updated analytics service to import from dedicated PostHog file
  - Made Sentry initialization conditional to avoid runtime issues
- **Status:** App is now running without errors and ready for Android builds

### Test Data Cleanup
- **Date**: Current session
- **Changes**:
  - **Issue**: Test data in initial state was causing issues with new user onboarding and persisting incorrect values
  - **Removed**:
    - `generateTestLoginDates()` function - was creating fake login streak data
    - `generateMockJournalEntries()` function - journal entries should only come from Supabase
    - Test values from initial state:
      - `currentStreak: 4` → `0`
      - `longestStreak: 4` → `0`
      - `lastLoginDate: today` → `""`
      - `loginDates: [test data]` → `[]`
      - `fastStartDate: 6 days ago` → `""`
      - `fastingItems: [mock items]` → `[]`
      - `journalEntries: [mock entries]` → `[]`
  - **Kept** (Essential business logic):
    - `generateMockDevotionals()` - Used as fallback when Supabase devotionals fail to load
    - `hikerFastingItems` - Required preset items for Hiker/Journeyman progressive fast
    - `mockFastingItems` - Selection pool for Walker/Trekker custom protocols
  - **Files Modified**:
    - `src/state/appStore.ts:219-348` - Removed test data functions and cleaned initial state
- **Impact**: App now starts with clean state, all user data loaded exclusively from Supabase. This fixes issues with new users seeing stale test data and ensures consistent behavior across all users.

### Login Streak Fire Icon Fix
- **Date**: Current session
- **Changes**:
  - **Issue**: Fire icons not appearing for new user accounts on the login calendar
  - **Root Cause 1**: `addLoginDate()` in `user-service.ts` was using `.single()` which throws an error when no record exists, causing the function to exit early without inserting the date
  - **Root Cause 2**: `lastLoginDate` was defaulting to today's date for new users with no streak data, causing `updateLoginStreak()` to skip the update (thinking the user already logged in today)
  - **Root Cause 3**: Insufficient logging made it difficult to debug the streak update flow
  - **Solution**:
    - Changed `.single()` to `.maybeSingle()` in `addLoginDate()` function to properly handle the case when no existing record is found
    - Changed `lastLoginDate` default from `new Date().toISOString().split("T")[0]` to `""` (empty string) in `loadUserData()` for new users, ensuring `updateLoginStreak()` will run and create the first login date
    - Added comprehensive logging to `updateLoginStreak()` and `fetchLoginDates()` functions to track:
      - When functions are called
      - Current vs. last login dates
      - Data fetched from Supabase
      - Streak calculations
      - Supabase update results
      - Final state after updates
  - **Files Modified**:
    - `src/api/user-service.ts:310-389` - Fixed `addLoginDate()` to use `maybeSingle()`, added logging to `fetchLoginDates()` and `addLoginDate()`
    - `src/state/appStore.ts:588-610` - Fixed `lastLoginDate` default value and added logging
    - `src/state/appStore.ts:761-834` - Enhanced `updateLoginStreak()` with comprehensive logging
- **Impact**: Fire icons now properly appear in the login calendar for all users, including new accounts. New users will see their first fire icon on their first login.

### Timezone Date Calculation Fix
- **Date**: Current session
- **Changes**:
  - Fixed timezone offset bug causing dates to display one day earlier
  - **Issue**: When setting fast start date to 11/1, it displayed as 10/31
  - **Root Cause**: `new Date("2025-11-01")` interprets as UTC, causing timezone shift
  - **Solution**: Created `parseLocalDate()` helper to parse dates in local timezone
  - Updated `fastDayCalculations.ts` to use local timezone for all date operations
  - Updated `appStore.ts` login streak tracking to use local timezone
  - **Files Modified**:
    - `src/utils/fastDayCalculations.ts` - Added timezone-safe date parsing
    - `src/state/appStore.ts` - Fixed streak calculation to use local dates
- **Impact**: Fast start dates, streak tracking, and fire icons now display correctly

### Welcome & Prayer Video Player Improvements
- **Date**: Current session
- **Changes**:
  - **WelcomeVideoScreen** (First-time user experience):
    - Replaced WebView with expo-av Video component for better control
    - True fullscreen video display (edge-to-edge)
    - Auto-advance to next screen when video finishes
    - Swipe down gesture to skip video
    - Tap to play/pause functionality
    - Fixed skip button positioning with proper safe areas
    - Removed manual "Continue" button - now auto-advances
  - **PrayerCallScreen** video player:
    - True fullscreen video display with `presentationStyle="fullScreen"`
    - Fixed close button positioning with SafeAreaView edges
    - Close button now properly responsive on all screen sizes
    - Reduced prayer calls per page from 9 to 6
  - **PrayerCallScreen** audio player:
    - Fixed close button positioning - changed from absolute to relative positioning
    - Button now properly positioned at the top right with consistent spacing
    - Ensures button is always tappable on all device sizes and screen types
- **User Experience**: Seamless video playback with intuitive gesture controls

### Push Notifications System
- **Date**: Current session
- **Changes**:
  - **Local notifications** - Fully functional scheduled reminders:
    - Daily devotional reminders (8:00 AM)
    - Fast day reminders (7:00 AM)
    - Journal reminders (8:00 PM)
    - Custom user-defined reminders
  - **Remote push notifications** - Infrastructure ready:
    - Push token registration and storage
    - Created `pushNotifications.ts` service for token management
    - Enhanced `notifications.ts` to support Expo push tokens
    - Complete notification settings UI in `NotificationSettingsScreen`
  - **User controls**:
    - Toggle notifications on/off
    - Individual control for each reminder type
    - Add/edit/delete custom reminders
    - Permission handling for iOS and Android
- **Setup Required**:
  - Create `push_tokens` table in Supabase (SQL in PUSH_NOTIFICATIONS_SETUP.md)
  - For remote notifications: Build standalone app with EAS Build
- **Documentation**: See `PUSH_NOTIFICATIONS_SETUP.md` for complete setup guide

### PostHog Analytics Integration
- **Date**: Current session
- **Changes**:
  - Added `posthog-react-native` for product analytics and user behavior tracking
  - Configured PostHog initialization in `index.ts`
  - Created analytics service wrapper in `src/services/analytics.ts` with pre-built event tracking methods
  - Integrated user identification on sign in/out
  - Automatic tracking for:
    - User authentication (sign up, sign in, sign out)
    - Devotional views and completions
    - Prayer call playback
    - Journal entry creation, updates, and deletions
    - Resource views and downloads
    - Fast tracking (start, day completions)
    - Streak updates
    - Onboarding flow
- **Setup Required**: Add the following to your environment variables:
  - `EXPO_PUBLIC_POSTHOG_API_KEY`: Your PostHog project API key
  - `EXPO_PUBLIC_POSTHOG_HOST`: (Optional) Defaults to `https://app.posthog.com` for PostHog Cloud
- **Usage**: Import and use the analytics service: `import { analytics } from '../services/analytics'`

### Sentry Error Tracking Integration
- **Date**: Current session
- **Changes**:
  - Added `@sentry/react-native` for error tracking and performance monitoring
  - Configured Sentry initialization in `index.ts` with React Navigation integration
  - Added Sentry plugin to `app.json` for Expo integration
  - Created `SENTRY_SETUP.md` with detailed setup instructions
  - Errors are automatically captured and sent to Sentry (in production)
  - Performance monitoring enabled with 100% sample rate
  - Development mode: errors are NOT sent to Sentry unless explicitly enabled
- **Setup Required**: Add `EXPO_PUBLIC_SENTRY_DSN` to your environment variables (see SENTRY_SETUP.md)

### Fast Setup - Calendar Date Selection Fixed (FastProtocolChoiceScreen)
- **Date**: Current session
- **Changes**:
  - **Allow past dates**: Removed `minimumDate={new Date()}` restriction that was blocking past dates
  - **Fixed calendar closing issue**: On iOS, the date picker modal now stays open while scrolling, allowing users to tap the Confirm button
  - **Set proper date range**: Calendar allows dates from 10 years in the past to 10 years in the future
  - **Improved iOS UX**: Added temporary date state so users can scroll without committing changes until they tap Confirm
  - **Platform-specific handling**: Separated iOS modal with Confirm button from Android's native picker
  - Users can now join an in-progress fast by selecting a past start date
  - App automatically calculates which day of the fast they're on based on the selected date
- **Location**: This fix applies to the "Set my own start date" option in the FastProtocolChoiceScreen

### Devotional Enhancements - Author and Prayer Fields
- **Date**: Current session
- **Changes**:
  - Added `author` field to devotionals - displays under theme in smaller, unbolded text
  - Added `prayer` field to devotionals - displays between devotional content and journal prompt
  - **DevotionalModal**: Now has 4 pages instead of 3:
    - Page 1: Scripture verse and reference
    - Page 2: Theme, author, and devotional content
    - Page 3: Prayer text (if available)
    - Page 4: Journal prompt with "Add a Reflection" button
  - **DevotionalDetailScreen**: Prayer section appears between devotional content and reflection
  - Progress bar updated to show 4 dots for the modal flow

### Prayer Call Screen - Connected to Supabase with Fullscreen Video Player
- **Date**: Current session
- **Changes**:
  - Removed all mock/placeholder data from PrayerCallScreen
  - Connected to `prayer_calls_simple` Supabase table
  - Updated `prayer-service.ts` API to fetch from the simplified table structure
  - Added loading states and empty state handling
  - Updated header background image to: `https://shnnvfvxltmameujbnam.supabase.co/storage/v1/object/public/Media%20Resources/AdobeStock_479495905.jpeg`
  - **Fullscreen video player**: Videos now display fullscreen with ResizeMode.COVER for mobile-optimized viewing
  - **Compact overlay controls**: Video controls are overlaid at the bottom with smaller, minimal UI
  - **Autoplay enabled**: Both audio and video files automatically play when opened

### Database Structure
The app uses the `prayer_calls_simple` table with the following fields:
- `id`: Unique identifier
- `title`: Prayer call title
- `audio_url`: URL to the audio recording (optional)
- `video_url`: URL to the video recording (optional)
- `duration`: Length of the recording (e.g., "15:32")
- `call_date`: Date of the prayer call
- `day`: Day number in the devotional series (optional)
- `section`: Either 'archive' or 'dedicated'
- `created_at`: Timestamp

### Media Playback Logic
- **Priority**: Audio is preferred over video if both are available
- **Fallback**: If no audio URL exists, the app will use the video URL and display a video player
- **Player Type**:
  - Audio-only: Shows a headset icon with audio controls
  - Video: Shows a full video player with the same controls
- **Filtering**: Only prayer calls with at least one valid media URL (audio or video) are displayed
- **Validation**: Zoom URLs are detected and handled with appropriate warnings

### API Functions
- `fetchArchivedPrayerCalls()`: Fetches all archived prayer calls from the archive section
- `fetchFeaturedPrayers()`: Fetches dedicated prayers from the dedicated section

## Features

### Prayer Calls
- Archive of past prayer calls with audio/video playback
- Pagination for browsing through prayer calls
- Dedicated prayers section for specific topics
- Full media player with seek controls
- Sort by newest/oldest
- Automatic fallback from audio to video
- Visual video player when video content is available

### Media Player
- Play/pause controls with autoplay on open
- 15-second skip forward/backward
- Progress bar with time display
- Modal interface for focused listening/viewing
- Supports both audio and video formats
- **Video**: Fullscreen display with compact overlay controls at the bottom
- **Audio**: Traditional centered layout with larger controls and audio icon

## Tech Stack
- React Native with Expo SDK 53
- TypeScript
- Supabase for backend
- Nativewind (TailwindCSS) for styling
- Expo AV for audio/video playback with Video component
