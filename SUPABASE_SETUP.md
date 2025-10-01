# Supabase Integration Guide for SEEK App

## ✅ Installation Complete!

The following packages have been installed:
- `@supabase/supabase-js` (v2.58.0)
- `react-native-url-polyfill` (v3.0.0)

Supabase client is configured at: `/src/api/supabase.ts`

---

## 🔧 Step-by-Step Setup

### 1. Add Your Credentials

Open your `.env` file and replace the placeholder values:

```env
EXPO_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Where to find these:**
1. Go to your Supabase project dashboard
2. Click Settings (gear icon) → API
3. Copy "Project URL" → paste as `EXPO_PUBLIC_SUPABASE_URL`
4. Copy "anon public" key → paste as `EXPO_PUBLIC_SUPABASE_ANON_KEY`

**⚠️ IMPORTANT:** After updating `.env`, restart your Expo development server!

---

## 📊 Recommended Database Schema

Here's a suggested database structure for the SEEK app. Copy and paste these SQL commands in your Supabase SQL Editor:

### Users Table
```sql
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Users table (extends Supabase auth.users)
create table public.users (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  first_name text,
  profile_image_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS (Row Level Security)
alter table public.users enable row level security;

-- Users can read their own data
create policy "Users can view their own profile"
  on public.users for select
  using (auth.uid() = id);

-- Users can update their own data
create policy "Users can update their own profile"
  on public.users for update
  using (auth.uid() = id);
```

### Fast Tracking Table
```sql
-- Fast tracking table
create table public.fasts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  start_date date not null,
  duration integer not null default 30,
  current_week integer not null default 1,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.fasts enable row level security;

create policy "Users can view their own fasts"
  on public.fasts for select
  using (auth.uid() = user_id);

create policy "Users can insert their own fasts"
  on public.fasts for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own fasts"
  on public.fasts for update
  using (auth.uid() = user_id);
```

### Fasting Items Table
```sql
-- Fasting items table
create table public.fasting_items (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  fast_id uuid references public.fasts(id) on delete cascade not null,
  name text not null,
  category text not null check (category in ('Food', 'Finances', 'Focus')),
  week integer not null,
  icon text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.fasting_items enable row level security;

create policy "Users can view their own fasting items"
  on public.fasting_items for select
  using (auth.uid() = user_id);

create policy "Users can insert their own fasting items"
  on public.fasting_items for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own fasting items"
  on public.fasting_items for update
  using (auth.uid() = user_id);

create policy "Users can delete their own fasting items"
  on public.fasting_items for delete
  using (auth.uid() = user_id);
```

### Login Dates / Streaks Table
```sql
-- Login dates table for streak tracking
create table public.login_dates (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  login_date date not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, login_date)
);

alter table public.login_dates enable row level security;

create policy "Users can view their own login dates"
  on public.login_dates for select
  using (auth.uid() = user_id);

create policy "Users can insert their own login dates"
  on public.login_dates for insert
  with check (auth.uid() = user_id);
```

### Journal Entries Table
```sql
-- Journal entries table
create table public.journal_entries (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  devotional_day integer,
  title text,
  content text not null,
  is_general boolean not null default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.journal_entries enable row level security;

create policy "Users can view their own journal entries"
  on public.journal_entries for select
  using (auth.uid() = user_id);

create policy "Users can insert their own journal entries"
  on public.journal_entries for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own journal entries"
  on public.journal_entries for update
  using (auth.uid() = user_id);

create policy "Users can delete their own journal entries"
  on public.journal_entries for delete
  using (auth.uid() = user_id);
```

### Saved Resources Table
```sql
-- Saved resources table
create table public.saved_resources (
  id text primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  title text not null,
  category text not null check (category in ('Guide', 'Article', 'Media', 'Recipe')),
  description text not null,
  image_url text not null,
  saved_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, id)
);

alter table public.saved_resources enable row level security;

create policy "Users can view their own saved resources"
  on public.saved_resources for select
  using (auth.uid() = user_id);

create policy "Users can insert their own saved resources"
  on public.saved_resources for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own saved resources"
  on public.saved_resources for delete
  using (auth.uid() = user_id);
```

### Streaks Table
```sql
-- Streaks table
create table public.streaks (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade unique not null,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  last_login_date date not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.streaks enable row level security;

create policy "Users can view their own streaks"
  on public.streaks for select
  using (auth.uid() = user_id);

create policy "Users can update their own streaks"
  on public.streaks for update
  using (auth.uid() = user_id);

create policy "Users can insert their own streaks"
  on public.streaks for insert
  with check (auth.uid() = user_id);
```

---

## 🔌 Usage Examples

### Import Supabase Client

```typescript
import { supabase, getCurrentUser, isAuthenticated } from '@/api/supabase';
```

### Authentication

#### Sign Up with Email
```typescript
const signUp = async (email: string, password: string, firstName: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        first_name: firstName,
      },
    },
  });
  
  if (error) {
    console.error('Sign up error:', error.message);
    return { error };
  }
  
  return { data };
};
```

#### Sign In with Email
```typescript
const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  
  if (error) {
    console.error('Sign in error:', error.message);
    return { error };
  }
  
  return { data };
};
```

#### Sign Out
```typescript
import { signOut } from '@/api/supabase';

const handleSignOut = async () => {
  const { error } = await signOut();
  if (error) {
    console.error('Sign out error:', error.message);
  }
};
```

### CRUD Operations

#### Insert Data
```typescript
// Save a journal entry
const saveJournalEntry = async (entry: JournalEntry) => {
  const user = await getCurrentUser();
  
  const { data, error } = await supabase
    .from('journal_entries')
    .insert({
      user_id: user?.id,
      devotional_day: entry.devotionalDay,
      title: entry.title,
      content: entry.content,
      is_general: entry.isGeneral,
    })
    .select()
    .single();
  
  if (error) {
    console.error('Error saving entry:', error.message);
    return { error };
  }
  
  return { data };
};
```

#### Read Data
```typescript
// Fetch all journal entries for current user
const fetchJournalEntries = async () => {
  const user = await getCurrentUser();
  
  const { data, error } = await supabase
    .from('journal_entries')
    .select('*')
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching entries:', error.message);
    return { error };
  }
  
  return { data };
};
```

#### Update Data
```typescript
// Update a journal entry
const updateJournalEntry = async (id: string, content: string, title?: string) => {
  const { data, error } = await supabase
    .from('journal_entries')
    .update({
      content,
      title,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('Error updating entry:', error.message);
    return { error };
  }
  
  return { data };
};
```

#### Delete Data
```typescript
// Delete a journal entry
const deleteJournalEntry = async (id: string) => {
  const { error } = await supabase
    .from('journal_entries')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting entry:', error.message);
    return { error };
  }
  
  return { error: null };
};
```

### Real-time Subscriptions

```typescript
// Listen to changes in saved resources
const subscribeToResources = () => {
  const channel = supabase
    .channel('saved_resources_changes')
    .on(
      'postgres_changes',
      {
        event: '*', // Listen to all events (INSERT, UPDATE, DELETE)
        schema: 'public',
        table: 'saved_resources',
      },
      (payload) => {
        console.log('Resource changed:', payload);
        // Update your UI here
      }
    )
    .subscribe();
  
  // Cleanup
  return () => {
    supabase.removeChannel(channel);
  };
};
```

---

## 🔐 Security Best Practices

1. **Row Level Security (RLS)** - Already enabled in the schema above. Users can only access their own data.

2. **Environment Variables** - Never commit your `.env` file to git. It's already in `.gitignore`.

3. **API Keys** - The `anon` key is safe to expose in your app. It's designed for client-side use.

4. **Service Role Key** - NEVER use the `service_role` key in your React Native app. Only use it for server-side operations.

---

## 🧪 Testing Your Connection

Create a test file to verify Supabase is working:

```typescript
// src/utils/testSupabase.ts
import { supabase } from '@/api/supabase';

export const testConnection = async () => {
  try {
    const { data, error } = await supabase.from('users').select('count');
    
    if (error) {
      console.error('❌ Supabase connection failed:', error.message);
      return false;
    }
    
    console.log('✅ Supabase connected successfully!');
    return true;
  } catch (err) {
    console.error('❌ Connection error:', err);
    return false;
  }
};
```

---

## 📱 Next Steps

1. **Add your credentials** to `.env` file
2. **Restart your Expo server** (important!)
3. **Run the SQL schema** in Supabase dashboard → SQL Editor
4. **Test the connection** using the test function above
5. **Start migrating** your Zustand store to use Supabase

---

## 🆘 Troubleshooting

### "Missing Supabase environment variables"
- Make sure you added credentials to `.env`
- Restart your Expo development server
- Check that variable names match exactly: `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`

### "Failed to fetch"
- Check your internet connection
- Verify your Supabase URL is correct
- Ensure your Supabase project is not paused (free tier projects pause after inactivity)

### RLS Policy Errors
- Make sure you're authenticated before trying to access data
- Check that policies are set up correctly in Supabase dashboard

---

## 📚 Additional Resources

- [Supabase Docs](https://supabase.com/docs)
- [Supabase React Native Guide](https://supabase.com/docs/guides/getting-started/tutorials/with-react-native)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Supabase Auth](https://supabase.com/docs/guides/auth)

---

**Ready to go! 🚀** Add your credentials and start building with Supabase!
