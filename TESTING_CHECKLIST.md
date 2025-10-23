# Testing Checklist for SEEK App

## ✅ Features Working in Current Environment (Expo Go / Vibecode)

### Authentication
- [x] Email/password registration
- [x] Email/password login
- [x] Logout functionality
- [x] Password reset form (sends email)
- [ ] Google OAuth (requires native build)
- [ ] Email verification links (requires native build)
- [ ] Password reset links opening app (requires native build)

### User Profile
- [x] Profile editing (first name, last name)
- [x] Profile image upload to Supabase Storage
- [x] Profile image display
- [x] Invalid local image cleanup

### Fast Setup Flow
- [x] Welcome screen
- [x] Journey choice (Walker, Trekker, Hiker)
- [x] Protocol choice (Preset vs Custom)
- [x] Area selection (Food, Financial, Focus)
- [x] Preset protocol selection
- [x] Custom fast setup
- [x] Fast summary
- [x] Setup completion saves to Supabase
- [x] No setup loop for completed users

### Home Screen
- [x] Streak display
- [x] Current week calculation
- [x] Fast progress display
- [x] Fasting items for current week
- [x] Quick navigation to devotionals
- [x] Profile drawer access
- [x] Logout clears data and navigates properly

### Devotionals
- [x] Daily devotional display
- [x] Devotional content rendering
- [x] Scripture display
- [x] Journal prompt
- [x] Navigation to journal from devotional
- [x] Devotionals load from Supabase (with fallback to mock data)
- [x] Current day calculation based on fast start date

### Journal
- [x] Create devotional journal entries
- [x] Create general journal entries
- [x] Edit journal entries
- [x] Delete journal entries
- [x] Journal entries sync with Supabase
- [x] Journal entries persist locally

### My Journey Screen
- [x] Fast progress display
- [x] Week-by-week breakdown
- [x] Fasting items by category
- [x] Devotional completion tracking
- [x] Calendar view of fast progress
- [x] Edit fast configuration

### Resources
- [x] Resource categories
- [x] Resource cards display
- [x] Resource detail view
- [x] Save/unsave resources
- [x] Saved resources sync with Supabase
- [x] Resource filtering by category

### Prayer Calls
- [x] Live call display
- [x] Archived calls
- [x] Call details
- [x] Join call functionality

### Streak System
- [x] Login streak tracking
- [x] Streak animation on daily login
- [x] Longest streak tracking
- [x] Consecutive days calculation
- [x] Streak data syncs with Supabase
- [x] Login dates stored in Supabase

### Data Persistence
- [x] User data loads from Supabase on login
- [x] Fast configuration saves to Supabase
- [x] Journal entries save to Supabase
- [x] Saved resources save to Supabase
- [x] Streak data saves to Supabase
- [x] Profile data saves to Supabase
- [x] Data persists across app restarts
- [x] Loading states with timeouts
- [x] No infinite loading screens

### Settings
- [x] Profile edit navigation
- [x] Notification settings (UI ready)
- [x] Data viewer for debugging
- [x] Logout functionality

### UI/UX
- [x] Dark theme implementation
- [x] Safe area handling
- [x] Keyboard dismissal on scroll
- [x] Loading indicators
- [x] Error states with user-friendly messages
- [x] Modal dialogs instead of alerts
- [x] Smooth animations
- [x] Tab navigation
- [x] Stack navigation
- [x] Gesture handling

---

## 🔨 Known Issues (Require Native Build to Fix)

### OAuth & Deep Linking
- [ ] **Google OAuth crashes/quits app** - Requires native build with custom URL scheme
- [ ] **Email verification links don't open app** - Requires native build
- [ ] **Password reset links don't open app** - Requires native build
- [ ] **Apple Sign In** - Not implemented yet, will require native build
- [ ] **Facebook OAuth** - Implemented but requires native build

**Status:** Code is correct. This is an Expo Go limitation. See `OAUTH_AND_DEEP_LINKING_GUIDE.md` for details.

---

## 📋 Testing Procedures

### Test Registration Flow
1. Open app
2. Tap "Sign Up"
3. Enter email, password, first name, last name
4. Tap "Sign Up"
5. Check that you're logged in (but not verified)
6. Check email for verification link
7. Note: Email link won't open app in Expo Go (expected)

### Test Login Flow
1. Open app
2. Enter email and password
3. Tap "Sign In"
4. Verify app loads user data
5. Verify no setup loop if setup already completed
6. Verify streak animation shows on new day login

### Test Logout Flow
1. Navigate to profile (top right on home screen)
2. Scroll down and tap "Logout"
3. Verify app immediately navigates to login screen
4. Verify no flash of home screen
5. Verify no errors in console

### Test Fast Setup
1. Create new account or reset fast config in database
2. Complete welcome screen
3. Choose journey type
4. Select areas to fast
5. Configure fasting items
6. Complete setup
7. Verify redirected to home screen
8. Verify setup not shown on next login

### Test Profile Image Upload
1. Navigate to profile
2. Tap profile image
3. Select image from library
4. Verify upload progress
5. Verify image displays after upload
6. Verify image URL is a Supabase Storage URL (starts with http)
7. Reload app and verify image persists

### Test Journal Functionality
1. Navigate to devotional
2. Tap journal icon
3. Write journal entry
4. Save entry
5. Verify entry appears in My Journey
6. Edit entry
7. Verify changes save
8. Delete entry
9. Verify entry removed

### Test Data Persistence
1. Complete fast setup
2. Create journal entries
3. Save resources
4. Build up login streak
5. Close app completely
6. Reopen app
7. Verify all data persists
8. Verify no infinite loading screens

### Test Loading States
1. Log out
2. Log in with new account
3. Monitor console for step-by-step loading
4. Verify loading completes within 20 seconds
5. Verify app doesn't hang
6. Verify graceful fallbacks on errors

---

## 🚀 Pre-Launch Checklist

### Before Creating Native Build
- [ ] All features tested in Expo Go (except OAuth)
- [ ] No console errors during normal usage
- [ ] All data persistence working
- [ ] Profile images uploading correctly
- [ ] Journal syncing with Supabase
- [ ] Streak tracking accurate
- [ ] No setup loops
- [ ] Logout works properly

### Supabase Configuration
- [ ] Google OAuth credentials added to Supabase
- [ ] Redirect URLs configured (`seekapp://auth/callback`, `seekapp://reset-password`)
- [ ] Email templates customized
- [ ] Row Level Security policies enabled
- [ ] Storage bucket `profile-images` created with public access
- [ ] RLS policies on storage bucket configured
- [ ] Database triggers active for user profile creation
- [ ] SMTP configured (or using Supabase default)

### Before Production Launch
- [ ] Development build tested with OAuth
- [ ] Email verification links tested
- [ ] Password reset links tested
- [ ] All deep links tested
- [ ] App icon and splash screen configured
- [ ] App store assets prepared
- [ ] Privacy policy URL added
- [ ] Terms of service URL added
- [ ] App store descriptions written
- [ ] Screenshots taken for app stores
- [ ] TestFlight/Play Store internal testing completed

### Content Management
- [ ] Devotionals populated in Supabase (currently using mock data)
- [ ] Resources table populated (optional - currently hardcoded)
- [ ] Prayer calls table populated (optional - currently hardcoded)
- [ ] CMS admin access configured (if building admin panel)

---

## 📊 Current Status Summary

**Development Progress:** ~95% Complete

**What's Working:**
- ✅ Core authentication (email/password)
- ✅ Fast setup and configuration
- ✅ Devotionals and journal
- ✅ User profiles with image upload
- ✅ Streak tracking
- ✅ Data persistence with Supabase
- ✅ All main app features

**What Needs Native Build:**
- ⏳ Google OAuth (code complete, needs native build)
- ⏳ Email verification links (code complete, needs native build)
- ⏳ Password reset links (code complete, needs native build)

**Next Steps:**
1. Continue testing all working features in Expo Go
2. When ready for OAuth testing, create development build
3. Test OAuth in development build
4. Create production build for TestFlight/Play Store
5. Final testing before launch

---

## 🆘 Troubleshooting

### App Won't Load User Data
- Check Supabase connection
- Verify userId is set
- Check console for step-by-step loading logs
- Verify database has user profile entry

### Setup Loop Issue
- Verify `hasCompletedSetup` is true in Supabase
- Check console for setup check logs
- Clear app storage and try fresh login

### Profile Image Not Displaying
- Verify image URL starts with `http`
- Check Supabase Storage bucket is public
- Verify RLS policies on storage bucket
- Check upload was successful (not 0 bytes)

### Streak Not Updating
- Check that user is authenticated
- Verify Supabase streak_data table exists
- Check console for streak update errors
- Verify login dates are being recorded

### Journal Entries Not Saving
- Verify user is authenticated
- Check Supabase journal_entries table exists
- Verify RLS policies allow user to insert/update
- Check console for save errors

### OAuth Crashes
- This is expected in Expo Go
- See `OAUTH_AND_DEEP_LINKING_GUIDE.md`
- Create development build to test OAuth

---

## 📱 Device Testing Recommendations

### Minimum Test Coverage
- [ ] iPhone (latest iOS)
- [ ] iPhone (iOS - 1 version)
- [ ] Android flagship (latest Android)
- [ ] Android mid-range (Android - 2 versions)

### Screen Sizes
- [ ] Small phone (iPhone SE, small Android)
- [ ] Standard phone (iPhone 15, Pixel)
- [ ] Large phone (iPhone 15 Pro Max, large Android)
- [ ] Tablet (iPad, Android tablet) - if supporting tablets

### Network Conditions
- [ ] WiFi
- [ ] 4G/5G
- [ ] Slow 3G
- [ ] Offline mode (should show cached data)

---

**Last Updated:** October 23, 2025
**App Version:** 1.0.0
**Expo SDK:** 53
**React Native:** 0.79.2
