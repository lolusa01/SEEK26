# 🔧 Google OAuth Troubleshooting Guide

## Issue: App Crashes When Trying to Sign In with Google

### What We've Done

1. **Enhanced Error Handling** - Added comprehensive error catching and logging throughout the Google OAuth flow
2. **Added Error Modal** - Users now see a detailed error message instead of the app just crashing
3. **Improved Logging** - Added console logs at every step to help debug the issue

### Most Common Causes of This Issue

#### 1. **Supabase Google OAuth Not Configured**
**Problem:** Google OAuth credentials not set up in Supabase  
**Solution:**
- Go to [Supabase Dashboard](https://supabase.com/dashboard/project/shnnvfvxltmameujbnam)
- Navigate to Authentication → Providers
- Find "Google" and enable it
- Add your Google Client ID and Client Secret
- See `GOOGLE_OAUTH_SETUP.md` for detailed instructions

#### 2. **Redirect URI Mismatch**
**Problem:** The redirect URI in Google Cloud Console doesn't match Supabase  
**Solution:**
- Go to [Google Cloud Console](https://console.cloud.google.com/)
- Navigate to APIs & Services → Credentials
- Edit your OAuth 2.0 Client ID
- Ensure Authorized redirect URIs includes EXACTLY:
  ```
  https://shnnvfvxltmameujbnam.supabase.co/auth/v1/callback
  ```
- No trailing slash, no extra spaces

#### 3. **Google+ API Not Enabled**
**Problem:** Required Google+ API is disabled  
**Solution:**
- Go to [Google Cloud Console](https://console.cloud.google.com/)
- Navigate to APIs & Services → Library
- Search for "Google+ API"
- Click "Enable"

#### 4. **OAuth Consent Screen Not Configured**
**Problem:** OAuth consent screen is missing required information  
**Solution:**
- Go to Google Cloud Console → APIs & Services → OAuth consent screen
- Fill in all required fields:
  - App name: SEEK
  - User support email
  - Developer contact email
  - Authorized domains: `supabase.co`
- Add required scopes: `userinfo.email`, `userinfo.profile`, `openid`

#### 5. **Site URL Not Set in Supabase**
**Problem:** Supabase doesn't know where to redirect back to  
**Solution:**
- Go to Supabase Dashboard → Settings → General
- Find "Site URL" field
- Set to: `seekapp://`
- Click "Save"

### How to Debug

Now that we've added better error handling, when the user clicks "Continue with Google", they will:

1. See console logs showing each step (check browser console or React Native logs)
2. If an error occurs, see a detailed error modal with:
   - The specific error message
   - Troubleshooting tips
   - Option to close and try again

### What to Check in Console

When testing Google OAuth, look for these console messages:

```
✅ "Starting Google OAuth flow..."
✅ "Redirect URL: seekapp://auth/callback"
✅ "Opening OAuth URL in browser..."
✅ "OAuth success, parsing URL..."
✅ "Setting session with tokens..."
✅ "Google OAuth login successful!"
```

If you see an error at any step, the console will show:
```
❌ "OAuth initialization error: [error message]"
❌ "WebBrowser error: [error message]"
❌ "Google OAuth error: [error message]"
```

### Testing Checklist

Before having the user try again:

- [ ] Google OAuth is enabled in Supabase
- [ ] Google Client ID and Secret are added to Supabase
- [ ] Redirect URI is correctly set in Google Cloud Console
- [ ] Google+ API is enabled
- [ ] OAuth consent screen is configured
- [ ] Site URL is set to `seekapp://` in Supabase
- [ ] User has internet connection
- [ ] User's email is added as test user (if app is in testing mode)

### Alternative Solution

If Google OAuth continues to fail, users can:
1. Use email/password registration instead
2. Register with email, then link Google account later (future feature)
3. Use Apple Sign In (if on iOS device)

### Configuration Status

**App Configuration:**
- URL Scheme: `seekapp://` ✅
- Supabase URL: `https://shnnvfvxltmameujbnam.supabase.co` ✅
- Package Name: `com.seekapp.seek` ✅

**Required Supabase Configuration:**
- Google OAuth Provider: ❓ (needs verification)
- Google Client ID: ❓ (needs verification)
- Google Client Secret: ❓ (needs verification)
- Site URL: ❓ (needs to be set to `seekapp://`)

**Required Google Cloud Configuration:**
- Project Created: ❓ (needs verification)
- Google+ API Enabled: ❓ (needs verification)
- OAuth Consent Screen: ❓ (needs verification)
- OAuth Client ID Created: ❓ (needs verification)
- Redirect URI Set: ❓ (needs verification)

### Next Steps

1. **Check Console Logs** - Have the user try Google login again and check what error appears in the console
2. **Read Error Modal** - The new error modal will show exactly what went wrong
3. **Verify Configuration** - Go through the checklist above and ensure everything is configured
4. **Follow Setup Guide** - If not configured, follow `GOOGLE_OAUTH_SETUP.md` step by step
5. **Test Again** - After configuration, test with the user again

### Contact Information

If issues persist after following this guide:
- Check Supabase Dashboard → Logs for server-side errors
- Check app console logs for client-side errors
- Verify all URLs and credentials match exactly
- Consider temporarily enabling more detailed Supabase logs

---

## Quick Fix Commands

To quickly check if Google OAuth is configured in Supabase, you can:

1. Go to: https://supabase.com/dashboard/project/shnnvfvxltmameujbnam/auth/providers
2. Look for Google in the list
3. Check if it shows "Configured" with a green checkmark

---

**Last Updated:** January 2026  
**App Version:** 1.0.0  
**Supabase Project:** shnnvfvxltmameujbnam
