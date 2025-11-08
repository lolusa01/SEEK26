# Prayer Calls - How to Add Recordings

## Overview

The Prayer screen displays two types of recordings:
1. **Prayer Call Archive** - Daily prayer call recordings displayed in a 3-column grid (section = 'archive')
2. **Dedicated Prayers** - Featured prayers shown in a separate section at the bottom (section = 'dedicated')

## Database Setup

Use `create-prayer-calls-simple.sql` - Contains the fields used by the screen:
- ✅ Clean, simple structure
- ✅ Easy section assignment with 'archive' or 'dedicated'
- ✅ Support for both audio and video recordings
- ✅ Only includes fields shown on screen

## Fields Used by the Screen

The screen displays these fields from the database:

| Database Column | Display Location | Example Value |
|----------------|------------------|---------------|
| `title` | Prayer card title | "Strength in Community" |
| `call_date` | Prayer card date | "2025-01-07" |
| `duration` | Prayer card duration | "15:32" |
| `audio_url` | Audio player | "https://..." |
| `video_url` | Video player (optional) | "https://..." |
| `section` | Determines placement | "archive" or "dedicated" |
| `is_archived` | Filter (must be true) | true |
| `published` | Visibility | true = visible, false = hidden |

Optional fields (not shown yet, but available):
- `description` - Could show in player modal
- `topics` - Could show as tags

## How to Add a New Prayer Recording

### Step 1: Upload Your Audio/Video File

Upload your files to a public hosting service. Options:

1. **Supabase Storage** (Recommended for Vibecode)
   - Go to Supabase Dashboard → Storage
   - Create a bucket called "prayer-recordings" (make it public)
   - Upload your audio/video file
   - Get the public URL

2. **Other Options**
   - AWS S3
   - Google Cloud Storage
   - Any CDN service

### Step 2: Add to Database

Go to Supabase → SQL Editor and run:

#### For Prayer Call Archive (appears in grid):
```sql
INSERT INTO public.prayer_calls (
  title,
  call_date,
  section,
  is_archived,
  audio_url,
  video_url,
  duration,
  published
) VALUES (
  'Your Prayer Title Here',           -- Title shown on card
  '2025-01-07',                        -- Date of the call
  'archive',                           -- 'archive' = shows in grid
  true,                                -- Must be true to show
  'https://your-audio-url.mp3',       -- URL to your audio file
  'https://your-video-url.mp4',       -- Optional video URL (or NULL)
  '15:32',                             -- Duration in MM:SS format
  true                                 -- true = visible, false = hidden
);
```

#### For Dedicated Prayers (appears in bottom section):
```sql
INSERT INTO public.prayer_calls (
  title,
  call_date,
  section,
  is_archived,
  audio_url,
  video_url,
  duration,
  published
) VALUES (
  'Prayer for Breakthrough',           -- Title shown
  CURRENT_DATE,                        -- Use current date for featured prayers
  'dedicated',                         -- 'dedicated' = shows in dedicated section
  true,                                -- Must be true
  'https://your-audio-url.mp3',       -- URL to your audio file
  'https://your-video-url.mp4',       -- Optional video URL (or NULL)
  '10:45',                             -- Duration in MM:SS format
  true                                 -- true = visible
);
```

### Step 3: Verify

1. Open the Vibecode app
2. Go to the Prayer tab
3. Your recording should appear:
   - **section = 'archive'** → In the 3-column grid sorted by date (newest first)
   - **section = 'dedicated'** → In the "Dedicated Prayers" section at the bottom

## Managing Recordings

### Hide a Recording
```sql
UPDATE public.prayer_calls
SET published = false
WHERE id = 'your-prayer-id';
```

### Update Audio/Video URL
```sql
UPDATE public.prayer_calls
SET
  audio_url = 'https://new-audio-url.mp3',
  video_url = 'https://new-video-url.mp4'
WHERE id = 'your-prayer-id';
```

### Delete a Recording
```sql
DELETE FROM public.prayer_calls
WHERE id = 'your-prayer-id';
```

### Move to Dedicated Prayers Section
```sql
UPDATE public.prayer_calls
SET section = 'dedicated'
WHERE id = 'your-prayer-id';
```

### Move to Archive Section
```sql
UPDATE public.prayer_calls
SET section = 'archive'
WHERE id = 'your-prayer-id';
```

## Display Rules

The screen will only show prayers that meet these criteria:

### For Prayer Call Archive:
- ✅ `published = true`
- ✅ `is_archived = true`
- ✅ `audio_url` is not null
- ✅ `section = 'archive'`
- Sorted by `call_date` DESC (newest first)

### For Dedicated Prayers:
- ✅ `published = true`
- ✅ `section = 'dedicated'`
- ✅ `audio_url` is not null
- Sorted by `call_date` DESC

## Video Support

You can now add video recordings in addition to audio:

### Audio Only (Current Default)
```sql
INSERT INTO public.prayer_calls (
  title, call_date, section, is_archived, audio_url, video_url, duration, published
) VALUES (
  'Prayer Title', CURRENT_DATE, 'archive', true,
  'https://audio.mp3',
  NULL,  -- No video
  '15:32', true
);
```

### Audio + Video
```sql
INSERT INTO public.prayer_calls (
  title, call_date, section, is_archived, audio_url, video_url, duration, published
) VALUES (
  'Prayer Title', CURRENT_DATE, 'archive', true,
  'https://audio.mp3',
  'https://video.mp4',  -- Add video
  '15:32', true
);
```

**Note:** The screen currently plays audio only. Video support can be added to the screen later.

## Current Behavior

The screen is set up to:
1. **Load from database first** - Fetches recordings from Supabase
2. **Fall back to mock data** - If database is empty or errors, shows hardcoded example prayers
3. **Auto-refresh** - Loads fresh data each time user opens the Prayer tab

## Example: Adding Today's Prayer Call

```sql
-- Replace with your actual audio URL and duration
INSERT INTO public.prayer_calls (
  title,
  call_date,
  section,
  is_archived,
  audio_url,
  video_url,
  duration,
  published
) VALUES (
  'Daily Prayer Call - ' || CURRENT_DATE::text,
  CURRENT_DATE,
  'archive',  -- Shows in main grid
  true,
  'https://yourbucket.supabase.co/storage/v1/object/public/prayer-recordings/2025-01-07.mp3',
  NULL,  -- No video for now
  '45:30',
  true
);
```

## Troubleshooting

### Prayers not showing up?
1. Check if `published = true`
2. Check if `audio_url` is set
3. Check if `is_archived = true`
4. Check if `section` is 'archive' or 'dedicated'
5. Check Supabase RLS policies allow public read access
6. Check app logs in `expo.log` for errors

### Audio/Video won't play?
1. Verify the URL is publicly accessible
2. Try opening the URL in a browser
3. Make sure the file is in a supported format:
   - Audio: MP3, M4A, WAV
   - Video: MP4, M4V
4. Check if CORS is enabled on your storage bucket

## Quick Reference: Section Assignment

| Section Value | Where It Appears | Use For |
|--------------|------------------|---------|
| `'archive'` | 3-column grid at top | Daily prayer calls |
| `'dedicated'` | List at bottom | Featured/themed prayers |

Both sections can have audio-only OR audio + video recordings!
