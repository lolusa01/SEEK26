# Downloads Feature Setup Guide

## Overview
This guide explains how to set up downloadable content in your SEEK app using Supabase Storage and the resources table.

## What's Been Implemented

### 1. Database Changes
- ✅ Added `download_url`, `file_type`, and `file_size` columns to resources table
- ✅ Updated category constraint to include "Downloads"
- ✅ Created SQL migration script: `update-resources-for-downloads.sql`

### 2. API Updates
- ✅ Added `fetchAllResources()` function to retrieve resources from database
- ✅ Added `fetchResourcesByCategory()` function for filtered queries
- ✅ Updated TypeScript interfaces to support Downloads category
- ✅ Location: `src/api/resources-service.ts`

### 3. UI Updates
- ✅ ResourcesScreen now fetches from database (falls back to mock data if empty)
- ✅ Added "Downloads" category filter
- ✅ Added download button for resources with `downloadUrl`
- ✅ Implemented file download with native share sheet
- ✅ Added loading and error states
- ✅ Location: `src/screens/ResourcesScreen.tsx`

---

## Setup Instructions

### Step 1: Run Database Migration

1. Open your Supabase Dashboard: https://supabase.com/dashboard
2. Navigate to your project
3. Go to **SQL Editor**
4. Copy and paste the contents of `update-resources-for-downloads.sql`
5. Click **Run**

This will:
- Add the necessary columns to your `resources` table
- Update the category constraint
- Create indexes for better performance

### Step 2: Set Up Supabase Storage

#### Create a Storage Bucket

1. In Supabase Dashboard, go to **Storage**
2. Click **New bucket**
3. Name it: `downloads` (or any name you prefer)
4. Set it to **Public** (so users can download without authentication)
5. Click **Create bucket**

#### Configure Bucket Policies

The bucket should automatically have a policy to allow public reads. Verify by:
1. Click on the `downloads` bucket
2. Go to **Policies** tab
3. Ensure there's a policy like: "Anyone can read files in downloads bucket"

If not, create one:
```sql
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'downloads');
```

### Step 3: Upload Files to Storage

#### Option A: Manual Upload via Dashboard

1. Go to **Storage** → **downloads** bucket
2. Click **Upload files**
3. Select your files (images, PDFs, etc.)
4. They'll be available at: `https://YOUR_PROJECT.supabase.co/storage/v1/object/public/downloads/FILENAME`

#### Option B: Programmatic Upload (Advanced)

```typescript
import { supabase } from './api/supabase';

// Upload a file
const { data, error } = await supabase.storage
  .from('downloads')
  .upload('prayer-wallpaper.jpg', file, {
    contentType: 'image/jpeg',
    cacheControl: '3600',
    upsert: false
  });

// Get public URL
const { data: { publicUrl } } = supabase.storage
  .from('downloads')
  .getPublicUrl('prayer-wallpaper.jpg');
```

### Step 4: Add Resources to Database

#### Example 1: Downloadable Wallpaper

```sql
INSERT INTO public.resources (
  resource_id,
  title,
  category,
  description,
  image_url,
  content,
  download_url,
  file_type,
  file_size,
  featured,
  display_order
) VALUES (
  '10',
  'Daily Prayer Wallpaper',
  'Downloads',
  'Beautiful wallpaper for your phone with daily prayer reminders.',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&h=300&fit=crop',
  'Download this beautiful wallpaper to keep your daily prayers top of mind.

This high-resolution image features an inspiring landscape with scripture text overlay, perfect for your phone''s lock screen or home screen.

To use: Tap the download button below, save the image to your device, then set it as your wallpaper in your phone settings.',
  'https://YOUR_PROJECT.supabase.co/storage/v1/object/public/downloads/prayer-wallpaper.jpg',
  'image/jpeg',
  1024000,
  true,
  10
);
```

#### Example 2: Downloadable PDF Guide

```sql
INSERT INTO public.resources (
  resource_id,
  title,
  category,
  description,
  image_url,
  content,
  download_url,
  file_type,
  file_size,
  featured,
  display_order
) VALUES (
  '11',
  'Fasting Journal Template',
  'Downloads',
  'A printable journal template to track your fasting journey.',
  'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&h=300&fit=crop',
  'Download this comprehensive fasting journal template to help you document your spiritual journey.

Includes:
- Daily reflection prompts
- Prayer tracking
- Gratitude sections
- Scripture meditation space

Print it out or use it digitally to enhance your fasting experience.',
  'https://YOUR_PROJECT.supabase.co/storage/v1/object/public/downloads/fasting-journal.pdf',
  'application/pdf',
  512000,
  true,
  11
);
```

#### Example 3: Devotional Graphics Pack

```sql
INSERT INTO public.resources (
  resource_id,
  title,
  category,
  description,
  image_url,
  content,
  download_url,
  file_type,
  file_size,
  featured,
  display_order
) VALUES (
  '12',
  'SEEK Social Media Graphics',
  'Downloads',
  'Share your SEEK journey on social media with these graphics.',
  'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&h=300&fit=crop',
  'Download this collection of beautifully designed social media graphics.

Perfect for:
- Instagram stories
- Facebook posts
- Twitter shares
- Encouraging others to join the SEEK journey

Each graphic features inspiring scripture and visual designs that align with the SEEK brand.',
  'https://YOUR_PROJECT.supabase.co/storage/v1/object/public/downloads/social-graphics.zip',
  'application/zip',
  2048000,
  false,
  12
);
```

### Step 5: Replace Placeholder URL

In the SQL examples above, replace:
```
https://YOUR_PROJECT.supabase.co
```

With your actual Supabase project URL from your `.env` file (`EXPO_PUBLIC_SUPABASE_URL`)

---

## How It Works for Users

1. User opens the app and navigates to **Resources** screen
2. They see the new **Downloads** category in the filter
3. When they tap on a Downloads resource, they see:
   - A preview image
   - Description of what they're downloading
   - A green **Download File** button
4. When they tap **Download File**:
   - File downloads to device
   - Native share sheet appears
   - User can save to Photos (for images) or Files (for PDFs)
   - Haptic feedback confirms success

---

## File Types Supported

The download feature supports any file type, including:

- **Images**: JPG, PNG, HEIC
- **Documents**: PDF, DOCX, TXT
- **Archives**: ZIP
- **Others**: Any file you can upload to Supabase Storage

---

## Adding More Downloads

To add a new downloadable resource:

1. Upload the file to Supabase Storage (Step 3)
2. Get the public URL
3. Insert a new row in the `resources` table with:
   - `category = 'Downloads'`
   - `download_url` = the public URL from storage
   - `file_type` = MIME type (e.g., 'image/jpeg', 'application/pdf')
   - `file_size` = file size in bytes (optional)
4. The resource will immediately appear in the app

---

## Using the IMAGES Tab (Alternative Method)

If you want to use images you've uploaded via the Vibecode IMAGES tab:

1. Upload images through the Vibecode app's **IMAGES tab**
2. Note the file names
3. Copy the images to your Supabase Storage bucket
4. Reference them in your resources table

---

## Troubleshooting

### Downloads Not Showing
- ✅ Check that database migration was run successfully
- ✅ Verify resources have `category = 'Downloads'`
- ✅ Ensure `published = true` in the database
- ✅ Check Supabase connection in app

### Download Button Not Appearing
- ✅ Verify the resource has a `download_url` value
- ✅ Check that `category` is exactly "Downloads"

### Download Fails
- ✅ Verify the bucket is set to **Public**
- ✅ Check the URL is accessible in a browser
- ✅ Ensure storage policies allow public reads
- ✅ Check file still exists in bucket

### Can't Upload to Storage
- ✅ Check you have the correct permissions in Supabase
- ✅ Verify bucket exists and is public
- ✅ Check file size limits (default is 50MB)

---

## Security Considerations

### Public vs Private Files

**Current Setup (Public Bucket)**
- ✅ Best for: Wallpapers, promotional content, free resources
- ✅ Anyone with the URL can download
- ✅ No authentication required
- ✅ Faster downloads

**Alternative (Private Bucket)**
If you want to restrict downloads to authenticated users only:

1. Create a private bucket instead
2. Update storage policies to require authentication
3. Modify the download function to use signed URLs
4. This requires additional code changes

### File Size Limits

Consider setting reasonable limits:
- Images: 5MB max
- PDFs: 10MB max
- Zip files: 20MB max

Update Supabase bucket settings in **Storage** → **Settings** → **File size limit**

---

## Performance Tips

1. **Optimize Images**: Compress images before uploading to reduce download times
2. **Use CDN**: Supabase automatically uses a CDN for faster global delivery
3. **Cache Headers**: Files are cached with default settings (1 hour)
4. **Lazy Loading**: Resources are only loaded when the Resources screen is opened

---

## Database-First Approach

The app now uses a **database-first approach**:
- Resources are fetched from Supabase on app load
- Falls back to mock data if database is empty
- Easily manageable through Supabase dashboard
- No app updates needed to add new content

This means you can:
- ✅ Add new resources without deploying app updates
- ✅ Update content in real-time
- ✅ Track downloads (add analytics later)
- ✅ A/B test different content

---

## Next Steps

1. Run the database migration
2. Create the Supabase Storage bucket
3. Upload your first downloadable file
4. Insert it into the resources table
5. Test the download in your app
6. Add more content as needed!

---

## Questions?

If you need help:
1. Check the logs in the LOGS tab of the Vibecode app
2. Look for error messages in `expo.log` file
3. Verify your Supabase connection in the ENV tab
