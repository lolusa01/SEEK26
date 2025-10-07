# 🔧 Fix: Google OAuth Localhost Error

## Problem
Getting "Safari can't open the page" with localhost URL after Google sign-in.

## Solution Applied

### ✅ Code Fix (Already Done)
I've updated `src/api/auth-service.ts` to use the correct redirect URL format:
- **Before:** `Linking.createURL("/")`  → Creates `http://localhost:19000/`
- **After:** `Linking.createURL("auth/callback")` → Creates `seekapp://auth/callback`

### 🔧 Supabase Configuration (You Need to Do This)

**Step 1: Update Redirect URLs in Supabase**

1. Go to [Supabase Dashboard](https://supabase.com/dashboard/project/shnnvfvxltmameujbnam)
2. Click **Authentication** → **URL Configuration** (left sidebar)
3. Find **Redirect URLs** section
4. Add these URLs (one per line):
   ```
   seekapp://*
   seekapp://auth/callback
   exp://192.168.*:8081
   exp://localhost:8081
   ```
5. Click **Save**

**Step 2: Verify Site URL**

Still in Supabase:
1. In the same **URL Configuration** page
2. Find **Site URL** field
3. Make sure it's set to:
   ```
   seekapp://
   ```
4. Click **Save**

---

## 🧪 Test Again

1. **Restart Expo Dev Server:**
   ```bash
   # Stop current server (Ctrl+C)
   # Then restart
   npm start
   ```

2. **Reload App in Expo Go:**
   - Shake device
   - Tap "Reload"

3. **Try Google Sign In:**
   - Tap "Continue with Google"
   - Sign in with Google
   - Should redirect back to app successfully! ✅

---

## 🔍 What Changed

### Before (Broken):
```
User → Google Sign In → Supabase → localhost:19000 ❌
                                    ↓
                                  Can't connect
```

### After (Fixed):
```
User → Google Sign In → Supabase → seekapp://auth/callback ✅
                                    ↓
                                  App opens!
```

---

## 🐛 If Still Not Working

### Check 1: App Scheme
Verify `app.json` has correct scheme:
```json
{
  "expo": {
    "scheme": "seekapp"
  }
}
```

### Check 2: Supabase Redirect URLs
Must include:
- `seekapp://*`
- `exp://192.168.*:8081` (for Expo Go)
- `exp://localhost:8081` (for Expo Go)

### Check 3: Google Console
Make sure Google OAuth redirect URI is still:
```
https://shnnvfvxltmameujbnam.supabase.co/auth/v1/callback
```

### Check 4: Clear Expo Cache
```bash
npx expo start -c
```

---

## ✅ Summary

**What I Fixed:**
- ✅ Changed redirect URL from `"/"` to `"auth/callback"`
- ✅ Added better error handling
- ✅ Added console logs for debugging
- ✅ Parse tokens from both hash (#) and query (?) parameters

**What You Need to Do:**
1. Update Supabase Redirect URLs (add `seekapp://*`)
2. Verify Site URL is `seekapp://`
3. Restart Expo server
4. Test Google Sign In again

---

**After these changes, Google OAuth should work perfectly!** 🎉
