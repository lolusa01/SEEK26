# Prayer App

A spiritual companion app with daily devotionals, prayer calls, and journaling features.

## Recent Updates

### Prayer Call Screen - Connected to Supabase
- **Date**: Current session
- **Changes**:
  - Removed all mock/placeholder data from PrayerCallScreen
  - Connected to `prayer_calls_simple` Supabase table
  - Updated `prayer-service.ts` API to fetch from the simplified table structure
  - Added loading states and empty state handling
  - Updated header background image to: `https://shnnvfvxltmameujbnam.supabase.co/storage/v1/object/public/Media%20Resources/AdobeStock_479495905.jpeg`

### Database Structure
The app uses the `prayer_calls_simple` table with the following fields:
- `id`: Unique identifier
- `title`: Prayer call title
- `audio_url`: URL to the audio recording
- `duration`: Length of the recording (e.g., "15:32")
- `call_date`: Date of the prayer call
- `day`: Day number in the devotional series (optional)
- `section`: Either 'archive' or 'dedicated'
- `created_at`: Timestamp

### API Functions
- `fetchArchivedPrayerCalls()`: Fetches all archived prayer calls from the archive section
- `fetchFeaturedPrayers()`: Fetches dedicated prayers from the dedicated section

## Features

### Prayer Calls
- Archive of past prayer calls with audio playback
- Pagination for browsing through prayer calls
- Dedicated prayers section for specific topics
- Full audio player with seek controls
- Sort by newest/oldest

### Audio Player
- Play/pause controls
- 15-second skip forward/backward
- Progress bar with time display
- Modal interface for focused listening

## Tech Stack
- React Native with Expo SDK 53
- TypeScript
- Supabase for backend
- Nativewind (TailwindCSS) for styling
- Expo AV for audio playback
