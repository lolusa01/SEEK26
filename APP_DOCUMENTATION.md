# SEEK App - Documentation

## Overview
SEEK is a spiritual fasting and devotional companion app built with React Native (Expo), featuring journaling, resource management, streak tracking, and Supabase integration.

## Recent Changes

### New Features (Updated: 2025-11-05)
- **Devotionals Screen:**
  - Added "Download the Full Devotional" button at the bottom
  - Links to full devotional PDF: https://alfred-street-baptist-church-com.paperturn-view.com/?pid=ODg8859510&v=4.1
  - Location: `src/screens/DevotionalScreen.tsx:182-194`

- **Resources Screen - Downloads Feature:**
  - Added new "Downloads" category for downloadable content (images, PDFs, etc.)
  - Database-first approach: Resources now load from Supabase with fallback to mock data
  - File download functionality with native share sheet integration
  - Updated category colors and icons to include Downloads (green with download icon)
  - Download button appears for resources with `downloadUrl`
  - Loading states and error handling implemented
  - Location: `src/screens/ResourcesScreen.tsx`
  - API updated: `src/api/resources-service.ts`
  - Type updated in: `src/state/appStore.ts:63`
  - Setup guide: `DOWNLOADS_SETUP_GUIDE.md`
  - Database migration: `update-resources-for-downloads.sql`

- **Devotional Modal:**
  - Added visible scroll bars to the second screen (content page)
  - Improved scrolling visibility for devotional content
  - Location: `src/components/DevotionalModal.tsx:168-171`

### Journal Entry Character Limits (Updated: 2025-11-05)
- **Content character limit:** Reduced from 50,000 to **10,000 characters**
- **Title character limit:** 200 characters (unchanged)
- **Visual feedback:**
  - Live character counter displayed below text input
  - Counter turns yellow when approaching 90% of limit (9,000+ characters)
  - Counter turns red when over limit (10,000+ characters)
  - All text turns red when over limit
  - Shows "X over limit" message when exceeded
  - Save button is disabled when over character limit

### Implementation Details
- Character limit validation is enforced in both:
  - Backend: `src/api/journal-service.ts` (lines 99, 163)
  - Frontend: `src/screens/JournalScreen.tsx` (visual feedback and save prevention)

## Key Features

### 1. Journal System
- Devotional reflections (linked to specific devotional days)
- General/personal reflections
- Character limits:
  - Content: 10,000 characters max
  - Title: 200 characters max
- Real-time character counting with visual feedback
- WYSIWYG formatting (Bold, Italic)
- Cursor-based pagination for performance

### 2. Fasting Tracking
- Multiple journey types
- Custom fasting items
- Weekly progression tracking
- Fast configuration management

### 3. Resources
- Database-driven content management via Supabase
- Save/unsave resources
- Categories: Guide, Article, Media, Recipe, Downloads
- Image support
- **Downloads Feature:**
  - Upload files to Supabase Storage
  - Users can download images, PDFs, and other files
  - Native share sheet integration
  - Haptic feedback for downloads
  - File type and size tracking
  - Public bucket storage for easy access
  - See `DOWNLOADS_SETUP_GUIDE.md` for setup instructions

### 4. Streak System
- Daily login tracking
- Current streak calculation
- Longest streak records

### 5. Authentication
- Supabase Auth integration
- Row Level Security (RLS) policies
- AsyncStorage for session persistence

## Database Configuration

### Connection Pooling
- Using Supabase's PgBouncer with transaction pooling
- Connection happens automatically through Supabase JS client
- No manual pooled connection configuration needed for the app

### Supabase Tables
- `users` - User profiles
- `journal_entries` - Journal content (10,000 char limit)
- `fasts` - Fast configurations
- `fasting_items` - Items being fasted from
- `saved_resources` - Saved content
- `streaks` - Streak tracking
- `login_dates` - Daily login records

## File Structure

### API Services
- `src/api/supabase.ts` - Supabase client configuration
- `src/api/journal-service.ts` - Journal CRUD operations
- `src/api/fast-service.ts` - Fast management
- `src/api/resources-service.ts` - Resource operations
- `src/api/supabase-service.ts` - Generic Supabase operations
- `src/api/user-service.ts` - User profile management

### Screens
- `src/screens/JournalScreen.tsx` - Journal entry editor with character limits
- `src/screens/CustomJournalingSelection.tsx` - Journal type selection

## Environment Variables
```
EXPO_PUBLIC_SUPABASE_URL=https://shnnvfvxltmameujbnam.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

## Security Features
- Input validation on all user-generated content
- Character limits prevent database overflow
- RLS policies ensure users only access their own data
- SQL injection protection via Supabase client

## Performance Optimizations
- Cursor-based pagination for journal entries
- Transaction pooling via PgBouncer
- AsyncStorage for local session caching
- Dedicated IPv4 address for Supabase connection

## Future Considerations
- Rate limiting: Recommended 100 writes/minute per user
  - Journal operations: 50/minute (INSERT + UPDATE)
  - Resource saves: 30/minute (INSERT only)
  - Fast updates: 20/minute (UPDATE only)
- Implement sliding window rate limiting at service layer

## Development Notes
- Use `bun` for package management (not npm/yarn)
- All code is TypeScript
- Styling uses Nativewind (TailwindCSS for React Native)
- Expo SDK 53 with React Native 0.76.7
- Development server runs automatically on port 8081
