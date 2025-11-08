# 🔐 Google OAuth Setup Guide for SEEK App

## Complete Step-by-Step Instructions

This guide will help you set up Google Sign In for your SEEK app using Expo and Supabase.

---

## ✅ Prerequisites

- ✅ Expo app configured (already done!)
- ✅ Supabase project created (already done!)
- ✅ Google Cloud account

---

## 📋 Setup Steps

### **Step 1: Create Google Cloud Project**

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click **"Select a project"** → **"New Project"**
3. Enter project details:
   - **Project Name:** `SEEK App`
   - Click **"Create"**
4. Wait for project creation (takes a few seconds)
5. Select your new project from the dropdown

---

### **Step 2: Enable Google+ API** (Required)

1. In your Google Cloud project, go to **"APIs & Services"** → **"Library"**
2. Search for **"Google+ API"** (or "Google Plus API")
3. Click on it
4. Click **"Enable"**

---

### **Step 3: Configure OAuth Consent Screen**

1. Go to **"APIs & Services"** → **"OAuth consent screen"**
2. Select **"External"** (unless you have a Google Workspace)
3. Click **"Create"**

**Fill in required fields:**

| Field | Value |
|-------|-------|
| **App name** | `SEEK` |
| **User support email** | Your email |
| **App logo** | (Optional - upload later) |
| **Authorized domains** | `supabase.co` |
| **Developer contact email** | Your email |

4. Click **"Save and Continue"**

**Scopes Section:**
- Click **"Add or Remove Scopes"**
- Select these scopes:
  - `userinfo.email`
  - `userinfo.profile`
  - `openid`
- Click **"Update"** → **"Save and Continue"**

**Test Users Section:**
- Add your test email addresses (optional for development)
- Click **"Save and Continue"**

**Summary:**
- Review and click **"Back to Dashboard"**

---

### **Step 4: Create OAuth 2.0 Credentials**

1. Go to **"APIs & Services"** → **"Credentials"**
2. Click **"+ Create Credentials"** → **"OAuth client ID"**

#### **4a. Create Web Application Client** (For Supabase)

**Configure:**
- **Application type:** Web application
- **Name:** `SEEK App - Supabase`
- **Authorized JavaScript origins:** (Leave empty)
- **Authorized redirect URIs:** Add this URL:
  ```
  https://shnnvfvxltmameujbnam.supabase.co/auth/v1/callback
  ```

3. Click **"Create"**
4. **IMPORTANT:** Copy and save these credentials:
   - ✅ **Client ID** (looks like: `xxxxx.apps.googleusercontent.com`)
   - ✅ **Client Secret** (looks like: `GOCSPX-xxxxx`)

---

### **Step 5: Configure Supabase**

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project: `shnnvfvxltmameujbnam`
3. Go to **Authentication** → **Providers** (left sidebar)
4. Find **Google** in the list
5. Click to expand Google settings

**Configure Google Provider:**

| Field | Value |
|-------|-------|
| **Enabled** | ✅ Toggle ON |
| **Client ID** | Paste your Google Client ID |
| **Client Secret** | Paste your Google Client Secret |
| **Authorized Client IDs** | (Leave empty for now) |
| **Skip nonce check** | ❌ Leave unchecked |

6. Click **"Save"**

---

### **Step 6: Update Your Supabase Site URL**

Still in Supabase Dashboard:

1. Go to **Settings** → **General**
2. Find **Site URL** section
3. Set to your app's URL scheme:
   ```
   seekapp://
   ```
4. Click **"Save"**

---

### **Step 7: Test Google OAuth** 🎉

Your Google OAuth is now configured! Test it:

1. **Open your SEEK app** in Expo Go
2. Go to **Login screen**
3. Tap **"Continue with Google"**
4. A browser should open with Google sign-in
5. Select your Google account
6. Grant permissions
7. Browser redirects back to app
8. You should be logged in! ✅

---

## 🔍 Verification Checklist

Before testing, verify:

- ✅ Google+ API is enabled
- ✅ OAuth consent screen is configured
- ✅ Web application OAuth client is created
- ✅ Redirect URI matches Supabase exactly
- ✅ Google credentials added to Supabase
- ✅ Google provider is enabled in Supabase
- ✅ Supabase Site URL is set to `seekapp://`

---

## 🐛 Troubleshooting

### **Error: "redirect_uri_mismatch"**

**Problem:** The redirect URI doesn't match

**Solution:**
1. Check Google Cloud Console → Credentials
2. Verify redirect URI is exactly:
   ```
   https://shnnvfvxltmameujbnam.supabase.co/auth/v1/callback
   ```
3. No trailing slashes, must be exact match

---

### **Error: "Access blocked: This app's request is invalid"**

**Problem:** OAuth consent screen not configured

**Solution:**
1. Complete OAuth consent screen setup (Step 3)
2. Add test users if app is in "Testing" mode
3. Publish app for production (when ready)

---

### **Error: "Authentication was cancelled or failed"**

**Problem:** Browser redirect didn't complete

**Solution:**
1. Check Supabase Site URL is set correctly
2. Verify app.json scheme is `seekapp`
3. Make sure WebBrowser session completes

---

### **Error: User logs in but no profile created**

**Problem:** Database doesn't have users table or RLS policies

**Solution:**
1. Run `supabase-setup.sql` in Supabase SQL Editor
2. Verify `users` table exists
3. Check RLS policies allow INSERT

---

## 📱 Current Configuration

Your app is already configured with:

✅ **App Package:** `com.seekapp.seek`  
✅ **iOS Bundle ID:** `com.seekapp.seek`  
✅ **URL Scheme:** `seekapp://`  
✅ **Supabase URL:** `https://shnnvfvxltmameujbnam.supabase.co`  
✅ **Auth Function:** Ready in `src/api/auth-service.ts`  

---

## 🎯 Quick Reference

**Your Supabase Redirect URI:**
```
https://shnnvfvxltmameujbnam.supabase.co/auth/v1/callback
```

**Your App URL Scheme:**
```
seekapp://
```

**Google Cloud Console:**
```
https://console.cloud.google.com/
```

**Supabase Dashboard:**
```
https://supabase.com/dashboard/project/shnnvfvxltmameujbnam
```

---

## 🚀 What Happens When User Clicks "Continue with Google"

1. User taps button in your app
2. App calls `signInWithGoogle()` function
3. Supabase generates OAuth URL
4. App opens browser with Google sign-in page
5. User selects Google account and grants permissions
6. Google redirects to Supabase callback URL
7. Supabase processes authentication
8. Browser redirects back to app via `seekapp://`
9. App extracts tokens and creates session
10. User profile is created in database
11. User is logged in! ✅

---

## ✅ Next Steps After Setup

Once Google OAuth is working:

1. **Test with multiple accounts**
2. **Add error handling for edge cases**
3. **Consider adding Apple Sign In** (when ready)
4. **Publish OAuth consent screen** (for production)

---

## 📞 Need Help?

If you run into issues:
1. Check the troubleshooting section above
2. Verify all configuration matches exactly
3. Check Supabase logs: Dashboard → Logs
4. Check browser console for errors

---

**Ready to start? Begin with Step 1!** 🎉
