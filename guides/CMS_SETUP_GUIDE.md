# Content Management System (CMS) Setup Guide for SEEK App

## Overview
This guide shows you how to set up and use a Content Management System for your devotionals, allowing you to update content without releasing app updates.

---

## ✅ What Was Implemented

### 1. **Supabase Database Table** (`devotionals`)
- Stores all devotional content
- Supports text, images, audio, and video
- Publishing and scheduling features
- Row Level Security (RLS) enabled

### 2. **Devotionals Service** (`src/api/devotionals-service.ts`)
- `fetchDevotionals()` - Load all devotionals
- `fetchDevotionalByDay()` - Load specific day
- `fetchCurrentDayDevotional()` - Load today's devotional
- `getDevotionalsCount()` - Get total count

### 3. **App Store Integration** (`src/state/appStore.ts`)
- `loadDevotionals()` - Loads devotionals from Supabase
- Auto-loads on user login
- Fallback to mock data if database is empty
- Updated `DevotionalData` interface to support audio/video

---

## 🚀 Quick Start: Using Supabase Table Editor as CMS

This is the **easiest way** to manage your devotionals - no coding required!

### Step 1: Create the Devotionals Table

1. Go to your **Supabase Dashboard**
2. Navigate to **SQL Editor**
3. Click **+ New Query**
4. Copy/paste the SQL from `create-devotionals-table.sql`
5. Click **Run**
6. Verify you see: ✅ Devotionals table created!

### Step 2: Access Your CMS

1. In Supabase Dashboard, click **Table Editor** (left sidebar)
2. Find and click the **devotionals** table
3. You'll see 6 devotionals already loaded

**Congratulations! You now have a working CMS!** 🎉

---

## 📝 Managing Devotionals

### Add a New Devotional

1. In Table Editor, click **Insert** → **Insert row**
2. Fill in the fields:

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| `day` | integer | ✅ Yes | Day number (1-30) | `7` |
| `date` | date | ✅ Yes | Release date | `2025-10-24` |
| `theme` | text | ✅ Yes | Devotional title | `"Walking in Grace"` |
| `scripture` | text | ✅ Yes | Bible verse | `"John 3:16 - For God so loved..."` |
| `content` | text | ✅ Yes | Full devotional text | Multi-paragraph reflection |
| `journal_prompt` | text | ✅ Yes | Reflection question | `"How has grace..."` |
| `background_image` | text | No | Image URL | `https://...` |
| `audio_url` | text | No | Audio file URL | `https://...` |
| `video_url` | text | No | YouTube/Vimeo URL | `https://...` |
| `is_published` | boolean | ✅ Yes | Published? | `true` |
| `publish_date` | date | No | Schedule date | `2025-11-01` |

3. Click **Save**

### Edit an Existing Devotional

1. In Table Editor, find the devotional
2. Click on the row to expand it
3. Click **Edit** next to any field
4. Make your changes
5. Click **Save**

### Delete a Devotional

1. Find the devotional in Table Editor
2. Click the **...** menu on the right
3. Select **Delete row**
4. Confirm deletion

### Unpublish a Devotional

1. Find the devotional
2. Uncheck the `is_published` field
3. Save - it will no longer appear in the app

---

## 🎨 Adding Rich Media

### Adding Images

**Option 1: Use Existing URLs**
- Find an image on Unsplash, Pexels, or your own hosting
- Copy the direct image URL
- Paste into `background_image` field

**Option 2: Upload to Supabase Storage**
1. Go to **Storage** in Supabase
2. Create a bucket called `devotional-images`
3. Make it public: Settings → Public bucket ✓
4. Upload your images
5. Copy the public URL
6. Paste into `background_image` field

### Adding Audio

1. Upload audio file to Supabase Storage or hosting service
2. Get the public URL
3. Paste into `audio_url` field
4. The app will display an audio player automatically

### Adding Video

1. Upload video to YouTube or Vimeo
2. Get the embed URL (not the regular URL)
   - YouTube: `https://www.youtube.com/embed/VIDEO_ID`
   - Vimeo: `https://player.vimeo.com/video/VIDEO_ID`
3. Paste into `video_url` field
4. The app will embed the video player

---

## 📅 Scheduling Devotionals

You can schedule devotionals to automatically publish on specific dates.

### Set Up Scheduled Publishing

1. Create your devotional
2. Set `is_published` to `false`
3. Set `publish_date` to the future date you want
4. Save

### Create a Cron Job to Auto-Publish

Run this SQL in your Supabase SQL Editor:

```sql
-- Create a function to auto-publish devotionals
CREATE OR REPLACE FUNCTION publish_scheduled_devotionals()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE public.devotionals
  SET is_published = true
  WHERE is_published = false
    AND publish_date IS NOT NULL
    AND publish_date <= CURRENT_DATE;
END;
$$;

-- Create a cron job to run daily at midnight
SELECT cron.schedule(
  'publish-devotionals',
  '0 0 * * *', -- Every day at midnight UTC
  $$SELECT publish_scheduled_devotionals()$$
);
```

---

## 🔍 Viewing What Users See

### Check Current Devotional

Run this query in SQL Editor:

```sql
SELECT day, theme, is_published
FROM devotionals
WHERE is_published = true
ORDER BY day;
```

### Test a Specific Day

```sql
SELECT *
FROM devotionals
WHERE day = 7 AND is_published = true;
```

---

## 📊 CMS Best Practices

### 1. **Backup Before Bulk Changes**
```sql
-- Export all devotionals
SELECT * FROM devotionals;
-- Copy the results to a spreadsheet
```

### 2. **Use Drafts**
- Create devotionals with `is_published = false`
- Review with your team
- Publish when ready

### 3. **Consistent Formatting**
Use a template for scripture field:
```
Book Chapter:Verse - Text here
```
Example:
```
Psalm 23:1 - The Lord is my shepherd, I lack nothing.
```

### 4. **Image Guidelines**
- Resolution: At least 800x800px
- Format: JPG or PNG
- Size: Keep under 500KB for fast loading
- Theme: Match the devotional topic

### 5. **Test on Real Device**
After adding/editing:
1. Save changes
2. Force refresh app (pull down on devotional screen)
3. Check formatting looks correct
4. Verify images/media load properly

---

## 🎯 Advanced: Building a Custom Admin Panel

If you want a prettier, more user-friendly interface (optional), I can help you build a Next.js admin panel with:

✅ Rich text editor for formatting
✅ Drag-and-drop image upload
✅ Preview before publishing
✅ Bulk import from CSV
✅ Analytics (views, completions)
✅ User role management

**Estimated time to build**: 2-3 hours
**Cost**: Free (deploy on Vercel)

Let me know if you'd like this!

---

## 🛠️ Troubleshooting

### Devotionals Not Showing in App

**Check 1: Are they published?**
```sql
SELECT day, theme, is_published FROM devotionals ORDER BY day;
```
- Make sure `is_published = true`

**Check 2: App connected to Supabase?**
- Check console logs in React Native
- Look for: "Loading devotionals from Supabase..."

**Check 3: RLS policies correct?**
```sql
-- Check policies
SELECT * FROM pg_policies WHERE tablename = 'devotionals';
```

**Fix**: Re-run the create-devotionals-table.sql script

### Images Not Loading

**Check 1: Is the URL public?**
- Try opening the URL in a browser
- Should load without authentication

**Check 2: Is it a direct image URL?**
- Should end in `.jpg`, `.png`, or `.webp`
- Not a webpage URL

**Check 3: HTTPS?**
- Must use `https://` not `http://`

### Can't Edit Devotionals

**Issue**: Permission denied

**Fix**: You need to be authenticated as service_role
1. Go to Settings → API
2. Copy your `service_role` key (not anon key)
3. Use SQL Editor (it uses service_role automatically)

---

## 📱 How It Works in the App

### On App Launch:
1. User logs in
2. `loadUserData()` is called
3. `loadDevotionals()` fetches from Supabase
4. Devotionals populate in app
5. Current day devotional is determined

### Fallback System:
- If Supabase is unreachable → Uses cached local devotionals
- If no devotionals in database → Uses mock data
- Ensures app never crashes from missing content

### Update Frequency:
- Devotionals loaded once per login
- Users can force refresh by pulling down on devotional screen
- Consider adding auto-refresh every 24 hours

---

## ✅ Migration Checklist

- [ ] Run `create-devotionals-table.sql` in Supabase
- [ ] Verify 6 devotionals seeded
- [ ] Test viewing devotionals in Table Editor
- [ ] Test adding a new devotional (day 7)
- [ ] Force refresh app and verify day 7 appears
- [ ] Test editing an existing devotional
- [ ] Test unpublishing (set is_published = false)
- [ ] Verify unpublished devotional doesn't appear in app
- [ ] Add team members to Supabase project for CMS access
- [ ] Document your content workflow

---

## 🎓 Training Your Team

### For Content Editors:
1. Give them Supabase access (invite to project)
2. Show them Table Editor
3. Walk through adding one devotional together
4. Share this guide

### For Administrators:
1. SQL Editor access for advanced queries
2. Storage access for uploading media
3. Understanding of RLS policies

---

## 📞 Support

If you need help:
1. Check the SQL logs in Supabase dashboard
2. Check React Native console logs
3. Test queries in SQL Editor
4. Verify RLS policies are active

Happy content management! 🚀
