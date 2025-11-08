# Fix Google OAuth Redirect Issue

## The Problem

When you click "Sign in with Google", it shows:
> "Continue to: shnnvfvxltmameujbnam.supabase.co"

And then either gets stuck or shows "can't connect to server".

---

## ✅ CRITICAL FIX: Configure Supabase Redirect URL

### STEP 1: Add Redirect URL in Supabase Dashboard

This is the **MOST IMPORTANT** step:

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project (shnnvfvxltmameujbnam)
3. Go to **Authentication** → **URL Configuration** (in the left sidebar)
4. Scroll to **Redirect URLs** section
5. Add this URL:
   ```
   seekapp://auth/callback
   ```
6. Click **Save** or **Add URL**

**⚠️ Without this step, OAuth will NOT work!**

---

### STEP 2: Verify Google Cloud Console Setup

1. Go to https://console.cloud.google.com
2. Select your project
3. Go to **APIs & Services** → **Credentials**
4. Click on your OAuth 2.0 Client ID (for iOS or Web)
5. Under **Authorized redirect URIs**, make sure you have:
   ```
   https://shnnvfvxltmameujbnam.supabase.co/auth/v1/callback
   ```
   
   (This is your Supabase callback URL - it should already be there)

---

## What I Changed in the Code

**File: `src/api/auth-service.ts`**

### Google OAuth
Changed from:
```typescript
const redirectUrl = Linking.createURL("auth/callback");
```

To:
```typescript
const redirectUrl = "seekapp://auth/callback";
```

### Facebook OAuth (same fix)
Changed from:
```typescript
const redirectUrl = Linking.createURL("/");
```

To:
```typescript
const redirectUrl = "seekapp://auth/callback";
```

---

## How OAuth Flow Works

```
1. User clicks "Sign in with Google"
      ↓
2. Safari opens Google login page
      ↓
3. User authenticates with Google
      ↓
4. Google redirects to: https://shnnvfvxltmameujbnam.supabase.co/auth/v1/callback
      ↓
5. Supabase processes authentication
      ↓
6. Supabase redirects to: seekapp://auth/callback
      ↓
7. iOS opens your app with the deep link
      ↓
8. App extracts tokens and logs user in! ✅
```

---

## Testing Steps

1. ✅ **Add redirect URL in Supabase** (step 1 above - CRITICAL!)
2. **Restart your app completely** (kill and reopen)
3. Click "Sign in with Google"
4. You'll see: "Continue to: shnnvfvxltmameujbnam.supabase.co" ← **This is CORRECT!**
5. Click Continue
6. Sign in with Google
7. App should automatically open and log you in! 🎉

---

## Important Notes

### "Continue to supabase.co" is NORMAL ✅
Don't worry about seeing the Supabase URL in the browser prompt. This is the expected OAuth flow:
- Google → Supabase (processes auth) → Your App

### Why it wasn't working before:
- The redirect URL `seekapp://auth/callback` wasn't registered in Supabase
- Supabase didn't know where to send users after authentication
- It defaulted to localhost, which doesn't work on physical devices

---

## Troubleshooting

### ❌ "Invalid redirect URL" error
**Problem:** You haven't added `seekapp://auth/callback` to Supabase
**Fix:** Go back to Step 1 and add the redirect URL

### ❌ Gets stuck on Google screen
**Problem:** Google Cloud Console doesn't have the Supabase callback
**Fix:** Add `https://shnnvfvxltmameujbnam.supabase.co/auth/v1/callback` to Google Console

### ❌ Shows localhost error
**Problem:** Old code still cached
**Fix:** 
- Kill the app completely
- Restart Metro bundler
- Reopen app

### ✅ Auth works but no profile in database
**Problem:** Database trigger not installed
**Fix:** Run `supabase-setup-fixed.sql` script

---

## Complete Checklist

- [ ] Added `seekapp://auth/callback` to Supabase → Authentication → URL Configuration
- [ ] Clicked Save in Supabase
- [ ] Verified Google Cloud Console has Supabase callback URL
- [ ] Killed and restarted the app
- [ ] Tested Google sign-in
- [ ] User appears in both auth.users AND public.users tables

---

## Why This Message Appears

When you click "Continue with Google", Safari shows:
> "Continue to: shnnvfvxltmameujbnam.supabase.co"

**This is iOS's security feature** - it's telling you where the authentication will happen. This is:
- ✅ Expected behavior
- ✅ Secure
- ✅ Required for OAuth to work

After clicking "Continue", Google handles the auth, then redirects back to your app via the deep link.

---

After completing Step 1 (adding the redirect URL in Supabase), everything should work! 🚀

