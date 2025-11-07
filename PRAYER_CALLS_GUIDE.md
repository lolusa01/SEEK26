# Prayer Calls - How to Add Recordings

## Overview

The Prayer screen displays two types of recordings:
1. **Prayer Call Archive** - Daily prayer call recordings displayed in a 3-column grid
2. **Dedicated Prayers** - Featured prayers shown in a separate section at the bottom

## Database Setup

You have two options for the database table:

### Option 1: Simplified Table (Recommended)
Use `create-prayer-calls-simple.sql` - Contains only the fields actually used by the screen:
- ✅ Smaller, simpler table
- ✅ Only includes fields shown on screen
- ✅ Easier to manage
- ❌ Less flexible for future features

### Option 2: Full Table
Use `create-prayer-calls-table.sql` - Contains additional fields for future use:
- ✅ Includes fields for live call info (Zoom URL, phone number, etc.)
- ✅ Supports video recordings, transcripts, notes
- ✅ More flexible for future features
- ❌ More fields to manage (but they're optional)

**Both options will work perfectly with the current screen.** The extra fields in Option 2 are simply ignored by the screen right now.

## Fields Used by the Screen

The screen displays these fields from the database:

| Database Column | Display Location | Example Value |
|----------------|------------------|---------------|
| `title` | Prayer card title | "Strength in Community" |
| `call_date` | Prayer card date | "2025-01-07" |
| `duration` | Prayer card duration | "15:32" |
| `audio_url` | Audio player | "https://..." |
| `is_archived` | Filter (must be true) | true |
| `featured` | Section placement | false = Archive, true = Dedicated |
| `published` | Visibility | true = visible, false = hidden |

Optional fields (not shown yet, but available):
- `description` - Could show in player modal
- `topics` - Could show as tags

## How to Add a New Prayer Recording

### Step 1: Upload Your Audio File

Upload your audio file to a public hosting service. Options:

1. **Supabase Storage** (Recommended for Vibecode)
   - Go to Supabase Dashboard → Storage
   - Create a bucket called "prayer-recordings" (make it public)
   - Upload your audio file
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
  is_archived,
  audio_url,
  duration,
  published,
  featured
) VALUES (
  'Your Prayer Title Here',           -- Title shown on card
  '2025-01-07',                        -- Date of the call
  true,                                -- Must be true to show in archive
  'https://your-audio-url.mp3',       -- URL to your audio file
  '15:32',                             -- Duration in MM:SS format
  true,                                -- true = visible, false = hidden
  false                                -- false = archive, true = dedicated section
);
```

#### For Dedicated Prayers (appears in bottom section):
```sql
INSERT INTO public.prayer_calls (
  title,
  call_date,
  is_archived,
  audio_url,
  duration,
  published,
  featured
) VALUES (
  'Prayer for Breakthrough',           -- Title shown
  CURRENT_DATE,                        -- Use current date for featured prayers
  true,                                -- Must be true
  'https://your-audio-url.mp3',       -- URL to your audio file
  '10:45',                             -- Duration in MM:SS format
  true,                                -- true = visible
  true                                 -- true = shows in "Dedicated Prayers" section
);
```

### Step 3: Verify

1. Open the Vibecode app
2. Go to the Prayer tab
3. Your recording should appear:
   - **Archive prayers** → In the 3-column grid sorted by date (newest first)
   - **Featured prayers** → In the "Dedicated Prayers" section at the bottom

## Managing Recordings

### Hide a Recording
```sql
UPDATE public.prayer_calls
SET published = false
WHERE id = 'your-prayer-id';
```

### Update Audio URL
```sql
UPDATE public.prayer_calls
SET audio_url = 'https://new-url.mp3'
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
SET featured = true
WHERE id = 'your-prayer-id';
```

## Display Rules

The screen will only show prayers that meet these criteria:

### For Prayer Call Archive:
- ✅ `published = true`
- ✅ `is_archived = true`
- ✅ `audio_url` is not null
- ✅ `featured = false` (or null)
- Sorted by `call_date` DESC (newest first)

### For Dedicated Prayers:
- ✅ `published = true`
- ✅ `featured = true`
- ✅ `audio_url` is not null
- Sorted by `call_date` DESC

## Current Behavior

The screen is now set up to:
1. **Load from database first** - Fetches recordings from Supabase
2. **Fall back to mock data** - If database is empty or errors, shows hardcoded example prayers
3. **Auto-refresh** - Loads fresh data each time user opens the Prayer tab

## Example: Adding Today's Prayer Call

```sql
-- Replace with your actual audio URL and duration
INSERT INTO public.prayer_calls (
  title,
  call_date,
  is_archived,
  audio_url,
  duration,
  published
) VALUES (
  'Daily Prayer Call - ' || CURRENT_DATE::text,
  CURRENT_DATE,
  true,
  'https://yourbucket.supabase.co/storage/v1/object/public/prayer-recordings/2025-01-07.mp3',
  '45:30',
  true
);
```

## Troubleshooting

### Prayers not showing up?
1. Check if `published = true`
2. Check if `audio_url` is set
3. Check if `is_archived = true`
4. Check Supabase RLS policies allow public read access
5. Check app logs in `expo.log` for errors

### Audio won't play?
1. Verify the audio URL is publicly accessible
2. Try opening the URL in a browser
3. Make sure the file is in a supported format (MP3, M4A, WAV)
4. Check if CORS is enabled on your storage bucket

## Quick Reference: Which Table to Use?

**Use the simplified table (`create-prayer-calls-simple.sql`) if:**
- You only need to show prayer recordings
- You don't need to track live call info
- You want simpler database management

**Use the full table (`create-prayer-calls-table.sql`) if:**
- You might add live call features later
- You want to store notes, transcripts, or video recordings
- You want maximum flexibility

Both work with the current screen - the extra fields are simply optional!
