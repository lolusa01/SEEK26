# Content Management System Migration Guide

This guide walks you through migrating your hardcoded content to Supabase for easy content management without app updates.

## 📋 Overview

We're moving three types of content to Supabase:
1. **Devotionals** - Daily spiritual content
2. **Resources** - Articles, guides, media, recipes
3. **Prayer Calls** - Live call info and archived recordings

## 🚀 Step 1: Run SQL Migration Scripts

### In Supabase Dashboard → SQL Editor:

1. **Populate Devotionals**
   - Open `populate-devotionals.sql`
   - Copy and paste into SQL Editor
   - Click "Run"
   - ✅ Confirms: 6 devotionals inserted

2. **Create Resources Table**
   - Open `create-resources-table.sql`
   - Copy and paste into SQL Editor
   - Click "Run"
   - ✅ Confirms: Table created, 6 resources inserted

3. **Create Prayer Calls Table**
   - Open `create-prayer-calls-table.sql`
   - Copy and paste into SQL Editor
   - Click "Run"
   - ✅ Confirms: Table created, 2 prayer calls inserted

## 📦 What Each Table Provides

### Devotionals Table
```sql
Fields: day, date, theme, scripture, content, journal_prompt, 
        background_image, audio_url, video_url
```

**Benefits:**
- Update devotional content anytime
- Schedule future devotionals
- Add audio/video content
- Fix typos without app update
- Support multiple languages (future)

**Management:**
```sql
-- Add new devotional
INSERT INTO devotionals (day, date, theme, scripture, content, journal_prompt)
VALUES (7, '2025-01-30', 'Your Theme', 'Scripture...', 'Content...', 'Prompt...');

-- Update existing devotional
UPDATE devotionals 
SET content = 'Updated content...'
WHERE day = 1;

-- Schedule future devotional
INSERT INTO devotionals (day, date, theme, ...)
VALUES (30, '2025-02-23', ...);
```

### Resources Table
```sql
Fields: resource_id, title, category, description, image_url, content,
        media_embed_url, duration, published, featured, display_order
```

**Benefits:**
- Add/edit/remove resources dynamically
- Feature specific resources
- Unpublish outdated content
- Control display order
- Analytics on popular resources (future)

**Management:**
```sql
-- Add new resource
INSERT INTO resources (resource_id, title, category, description, image_url, content, published, display_order)
VALUES ('7', 'New Article', 'Article', 'Description...', 'https://...', 'Content...', true, 7);

-- Feature a resource
UPDATE resources 
SET featured = true 
WHERE resource_id = '1';

-- Unpublish a resource
UPDATE resources 
SET published = false 
WHERE resource_id = '3';

-- Reorder resources
UPDATE resources SET display_order = 1 WHERE resource_id = '2';
UPDATE resources SET display_order = 2 WHERE resource_id = '1';
```

### Prayer Calls Table
```sql
Fields: title, description, call_date, call_time, zoom_url, phone_number,
        meeting_id, is_archived, recording_url, audio_url, transcript_url,
        notes, duration, participant_count, topics
```

**Benefits:**
- Update call links without app update
- Store archived recordings
- Track participation
- Searchable by topics
- Add transcripts for accessibility

**Management:**
```sql
-- Update current call info
UPDATE prayer_calls 
SET zoom_url = 'https://new-link.com', phone_number = '+1234567890'
WHERE is_archived = false AND featured = true;

-- Archive a past call with recording
UPDATE prayer_calls
SET is_archived = true,
    recording_url = 'https://storage.com/recording.mp4',
    audio_url = 'https://storage.com/audio.mp3',
    duration = '48:30',
    participant_count = 52,
    topics = ARRAY['Healing', 'Faith', 'Breakthrough'],
    notes = 'Summary of the call...'
WHERE call_date = '2025-01-23';

-- Add new upcoming call
INSERT INTO prayer_calls (title, description, call_date, call_time, zoom_url, phone_number, meeting_id)
VALUES ('Special Prayer Night', 'Monthly extended prayer session', '2025-02-01', '19:00:00', 'https://...', '+1...', '123456');
```

## 🎯 Next Steps: Update App Code

The devotionals already load from Supabase, but resources and prayer calls need code updates.

### Resources Service (Already partially implemented)
The `resources-service.ts` exists but needs to be used in HomeScreen.

### Prayer Calls Service (Needs creation)
Create `src/api/prayer-calls-service.ts`:

```typescript
import { supabase } from "./supabase";

export interface PrayerCall {
  id: string;
  title: string;
  description?: string;
  callDate: string;
  callTime?: string;
  zoomUrl?: string;
  phoneNumber?: string;
  meetingId?: string;
  passcode?: string;
  isArchived: boolean;
  recordingUrl?: string;
  audioUrl?: string;
  transcriptUrl?: string;
  notes?: string;
  duration?: string;
  participantCount?: number;
  topics?: string[];
}

export const fetchCurrentPrayerCall = async (): Promise<PrayerCall | null> => {
  try {
    const { data, error } = await supabase
      .from('prayer_calls')
      .select('*')
      .eq('is_archived', false)
      .eq('published', true)
      .order('call_date', { ascending: false })
      .limit(1)
      .single();

    if (error) {
      console.error("Error fetching current prayer call:", error);
      return null;
    }

    return {
      id: data.id,
      title: data.title,
      description: data.description,
      callDate: data.call_date,
      callTime: data.call_time,
      zoomUrl: data.zoom_url,
      phoneNumber: data.phone_number,
      meetingId: data.meeting_id,
      passcode: data.passcode,
      isArchived: data.is_archived,
      recordingUrl: data.recording_url,
      audioUrl: data.audio_url,
      transcriptUrl: data.transcript_url,
      notes: data.notes,
      duration: data.duration,
      participantCount: data.participant_count,
      topics: data.topics,
    };
  } catch (error) {
    console.error("Error in fetchCurrentPrayerCall:", error);
    return null;
  }
};

export const fetchArchivedPrayerCalls = async (): Promise<PrayerCall[]> => {
  try {
    const { data, error } = await supabase
      .from('prayer_calls')
      .select('*')
      .eq('is_archived', true)
      .eq('published', true)
      .order('call_date', { ascending: false });

    if (error) {
      console.error("Error fetching archived prayer calls:", error);
      return [];
    }

    return data.map(call => ({
      id: call.id,
      title: call.title,
      description: call.description,
      callDate: call.call_date,
      callTime: call.call_time,
      zoomUrl: call.zoom_url,
      phoneNumber: call.phone_number,
      meetingId: call.meeting_id,
      passcode: call.passcode,
      isArchived: call.is_archived,
      recordingUrl: call.recording_url,
      audioUrl: call.audio_url,
      transcriptUrl: call.transcript_url,
      notes: call.notes,
      duration: call.duration,
      participantCount: call.participant_count,
      topics: call.topics,
    }));
  } catch (error) {
    console.error("Error in fetchArchivedPrayerCalls:", error);
    return [];
  }
};
```

## 📱 Benefits Summary

### Before (Hardcoded)
- ❌ App update required for content changes
- ❌ Can't fix typos quickly
- ❌ Can't schedule future content
- ❌ Can't A/B test content
- ❌ No analytics on content performance
- ❌ Long review/approval process

### After (Supabase CMS)
- ✅ Update content instantly
- ✅ Fix typos immediately
- ✅ Schedule future content
- ✅ Feature/unfeature content
- ✅ Track popular content (future)
- ✅ Quick content iterations

## 🔐 Security

All tables have Row Level Security (RLS) enabled:
- **Read**: Anyone can view published content (public-facing)
- **Write**: Only admin access through Supabase Dashboard
- **Unpublished**: Hidden from app users

## 📊 Content Management Workflow

1. **Create** content in Supabase Dashboard
2. **Preview** by setting `published = false`
3. **Publish** by setting `published = true`
4. **Feature** important items with `featured = true`
5. **Archive** old content by setting `published = false`
6. **Analytics** (future): Track views, saves, shares

## 🎓 Training Resources

### For Content Managers:
- Supabase Dashboard: https://supabase.com/dashboard
- SQL Basics: https://www.postgresql.org/docs/current/tutorial-sql.html
- Best Practices: See examples in migration scripts

### Common Tasks:
- **Add devotional**: Copy existing row, change day/date/content
- **Update resource**: Use UPDATE statement with WHERE clause
- **Archive prayer call**: Set is_archived = true, add recording URLs
- **Reorder content**: Update display_order values

## ⚠️ Important Notes

1. **Dates**: Use proper date format `'2025-01-30'`
2. **Arrays**: For topics use `ARRAY['Topic1', 'Topic2']`
3. **Text**: Escape single quotes with `''` (two quotes)
4. **Testing**: Test in dev environment first
5. **Backups**: Supabase auto-backups, but export important data

## 🚨 Rollback Plan

If something goes wrong:
```sql
-- Rollback devotionals
DELETE FROM devotionals WHERE day > 0;

-- Rollback resources
DROP TABLE IF EXISTS resources CASCADE;

-- Rollback prayer calls
DROP TABLE IF EXISTS prayer_calls CASCADE;
```

Then app will use hardcoded fallback data.

## ✅ Checklist

- [ ] Run populate-devotionals.sql
- [ ] Run create-resources-table.sql
- [ ] Run create-prayer-calls-table.sql
- [ ] Verify data in Supabase Dashboard
- [ ] Test app loads content correctly
- [ ] Update hardcoded URLs if needed
- [ ] Document content update process
- [ ] Train content managers

## 📞 Support

If you need help:
1. Check Supabase logs for errors
2. Verify RLS policies are correct
3. Test queries in SQL Editor first
4. Check app console logs for API errors
