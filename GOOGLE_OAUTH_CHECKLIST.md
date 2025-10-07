# ✅ Google OAuth Quick Checklist

Use this checklist while setting up Google OAuth for your SEEK app.

---

## 🎯 Google Cloud Console

### Create Project
- [ ] Go to https://console.cloud.google.com/
- [ ] Click "New Project"
- [ ] Name: `SEEK App`
- [ ] Click "Create"
- [ ] Select the new project

### Enable APIs
- [ ] Go to "APIs & Services" → "Library"
- [ ] Search "Google+ API"
- [ ] Click "Enable"

### OAuth Consent Screen
- [ ] Go to "OAuth consent screen"
- [ ] Select "External"
- [ ] Fill in:
  - [ ] App name: `SEEK`
  - [ ] User support email: (your email)
  - [ ] Authorized domains: `supabase.co`
  - [ ] Developer contact: (your email)
- [ ] Add Scopes:
  - [ ] `userinfo.email`
  - [ ] `userinfo.profile`
  - [ ] `openid`
- [ ] Save

### Create Credentials
- [ ] Go to "Credentials"
- [ ] Click "+ Create Credentials" → "OAuth client ID"
- [ ] Application type: **Web application**
- [ ] Name: `SEEK App - Supabase`
- [ ] Authorized redirect URIs: 
  ```
  https://shnnvfvxltmameujbnam.supabase.co/auth/v1/callback
  ```
- [ ] Click "Create"
- [ ] **SAVE THESE:**
  - [ ] Client ID: `_________________________.apps.googleusercontent.com`
  - [ ] Client Secret: `GOCSPX-_________________________`

---

## 🗄️ Supabase Dashboard

- [ ] Go to https://supabase.com/dashboard
- [ ] Select project `shnnvfvxltmameujbnam`

### Configure Google Provider
- [ ] Go to "Authentication" → "Providers"
- [ ] Find "Google"
- [ ] Toggle **ON**
- [ ] Paste **Client ID** from Google
- [ ] Paste **Client Secret** from Google
- [ ] Click "Save"

### Set Site URL
- [ ] Go to "Settings" → "General"
- [ ] Find "Site URL"
- [ ] Set to: `seekapp://`
- [ ] Click "Save"

### Verify Database (Important!)
- [ ] Go to "SQL Editor"
- [ ] Run this query to check if users table exists:
  ```sql
  SELECT * FROM users LIMIT 1;
  ```
- [ ] If error, run `supabase-setup.sql` file
- [ ] Verify last_name column exists:
  ```sql
  SELECT column_name FROM information_schema.columns 
  WHERE table_name = 'users';
  ```
- [ ] If missing, run `FIX-LASTNAME-COLUMN.sql`

---

## 📱 Test in App

- [ ] Open SEEK app in Expo Go
- [ ] Go to Login screen
- [ ] Tap "Continue with Google"
- [ ] Browser opens
- [ ] Sign in with Google account
- [ ] Grant permissions
- [ ] Redirect back to app
- [ ] ✅ Successfully logged in!

---

## 🐛 If Something Goes Wrong

**Error: "redirect_uri_mismatch"**
- [ ] Verify redirect URI in Google Console matches exactly:
  `https://shnnvfvxltmameujbnam.supabase.co/auth/v1/callback`

**Error: "Access blocked"**
- [ ] Complete OAuth consent screen
- [ ] Add yourself as test user

**Error: "Authentication cancelled"**
- [ ] Check Supabase Site URL is `seekapp://`
- [ ] Verify app.json has `"scheme": "seekapp"`

**Error: User can't be created in database**
- [ ] Run `supabase-setup.sql` in SQL Editor
- [ ] Check RLS policies allow INSERT on users table

---

## 📋 Your Configuration Summary

**App Details:**
- Package: `com.seekapp.seek`
- URL Scheme: `seekapp://`

**Supabase:**
- Project: `shnnvfvxltmameujbnam`
- URL: `https://shnnvfvxltmameujbnam.supabase.co`
- Callback: `https://shnnvfvxltmameujbnam.supabase.co/auth/v1/callback`

**Files:**
- Setup SQL: `/home/user/workspace/supabase-setup.sql`
- Fix SQL: `/home/user/workspace/FIX-LASTNAME-COLUMN.sql`
- Full Guide: `/home/user/workspace/GOOGLE_OAUTH_SETUP.md`

---

✅ **All done? Test it now!**
