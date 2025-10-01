# 🚀 Supabase Quick Start - SEEK App

## ✅ What's Been Set Up

- ✅ Supabase JS Client installed
- ✅ URL Polyfill installed
- ✅ Client configured at `/src/api/supabase.ts`
- ✅ Helper service at `/src/api/supabase-service.ts`
- ✅ `.env` file updated with placeholders

## 🔑 Next: Add Your Credentials

1. **Go to Supabase Dashboard** → https://supabase.com
2. **Get your credentials:**
   - Project Settings → API
   - Copy "Project URL" and "anon public" key
3. **Update `.env` file:**
   ```env
   EXPO_PUBLIC_SUPABASE_URL=your_url_here
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_key_here
   ```
4. **Restart Expo server** (CTRL+C then restart)

## 📊 Set Up Database Tables

Copy the SQL from `SUPABASE_SETUP.md` and run it in:
**Supabase Dashboard → SQL Editor → New Query**

Tables to create:
- `users` - User profiles
- `fasts` - Fast tracking
- `fasting_items` - Items being fasted from
- `login_dates` - Daily login tracking
- `streaks` - Streak counts
- `journal_entries` - User reflections
- `saved_resources` - Saved articles/guides/recipes

## 🧪 Test Your Connection

```typescript
import { supabase } from '@/api/supabase';

// Test in any component
const testConnection = async () => {
  const { data, error } = await supabase.from('users').select('count');
  console.log(error ? '❌ Failed' : '✅ Connected!');
};
```

## 📱 Common Operations

### Get Current User
```typescript
import { getCurrentUser } from '@/api/supabase';
const user = await getCurrentUser();
```

### Save Journal Entry
```typescript
import { addJournalEntry } from '@/api/supabase-service';

const { data, error } = await addJournalEntry({
  devotionalDay: 1,
  content: "My reflection...",
  isGeneral: false,
});
```

### Get All Entries
```typescript
import { getJournalEntries } from '@/api/supabase-service';
const { data, error } = await getJournalEntries();
```

### Save/Unsave Resource
```typescript
import { saveResource, unsaveResource } from '@/api/supabase-service';

// Save
await saveResource({
  id: "1",
  title: "Resource Title",
  category: "Article",
  description: "...",
  imageUrl: "https://...",
  savedAt: new Date().toISOString(),
});

// Unsave
await unsaveResource("1");
```

### Update Streak
```typescript
import { updateStreak } from '@/api/supabase-service';

await updateStreak(5, 10, '2025-10-01');
```

## 🔄 Migrating from Zustand to Supabase

Instead of storing everything locally, you can:

1. **Keep Zustand for UI state** (current selections, modals open/closed)
2. **Use Supabase for persistent data** (journal entries, resources, streaks)
3. **Sync on app start** - Fetch data from Supabase when app loads
4. **Save immediately** - Write to Supabase whenever user creates/updates data

Example:
```typescript
// In your store action
const addJournalEntry = async (entry) => {
  // Save to Supabase
  const { data, error } = await supabaseService.addJournalEntry(entry);
  
  if (!error) {
    // Update local state
    set((state) => ({
      journalEntries: [...state.journalEntries, data],
    }));
  }
};
```

## 🆘 Troubleshooting

**"Missing environment variables"**
→ Check `.env` file and restart Expo

**"Failed to fetch"**
→ Check internet connection and Supabase URL

**"Row not found"**
→ Make sure you ran all SQL schema commands

**"Policy violation"**
→ Ensure user is authenticated before accessing data

## 📚 Full Documentation

See `SUPABASE_SETUP.md` for:
- Complete database schema
- All SQL commands
- Detailed usage examples
- Authentication flows
- Real-time subscriptions
- Security best practices

---

**Need help?** Check `SUPABASE_SETUP.md` for detailed instructions!
