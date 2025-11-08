# Load Timeout Debugging Guide

## Current Status

User is experiencing "Load timeout" errors when signing in, even with a 60-second timeout.

## What We've Done

### 1. **Optimized Data Loading**
- ✅ Load data in parallel instead of sequential
- ✅ Individual 5-second timeouts for each API call
- ✅ Journal entries load in background (non-blocking)
- ✅ Devotionals load with 3-second timeout
- ✅ Increased main timeout to 60 seconds

### 2. **Added Detailed Logging**
- ✅ Step-by-step timing (`Date.now() - startTime`)
- ✅ Individual API call success/failure
- ✅ Total load time tracking

## Next Steps to Debug

### Check Console Logs

When the timeout occurs, look for these logs in the console:

```
=== START loadUserData ===
📍 Step 1: Getting auth user...
Auth user ID: abc123 (50ms)
📍 Step 2: Fetching all data in parallel...
📍 Step 3: Critical data fetched (2500ms)
- Profile: ✅
- Streak: ✅
- Login dates: 5
- Saved resources: 0
- Fast config: ✅
Total load time: 3000ms
=== END loadUserData (3000ms total) ===
```

**If you DON'T see "END loadUserData"**, the function is hanging.

### Common Causes & Solutions

#### 1. **Supabase Connection Issue**

**Symptoms:**
- Timeout occurs consistently
- No "END loadUserData" log
- May see "Error fetching [resource]" logs

**Solutions:**
```bash
# Check if Supabase is accessible
curl https://shnnvfvxltmameujbnam.supabase.co/rest/v1/

# Check network
ping supabase.co
```

**Fix:** 
- Check your internet connection
- Check if Supabase is experiencing outages
- Verify Supabase URL and API key are correct

#### 2. **Database Query Hanging**

**Symptoms:**
- Sees "Fetching all data in parallel..."
- Never reaches "Critical data fetched"
- One specific resource always fails

**Solutions:**
- Check Supabase dashboard for slow queries
- Check if RLS policies are misconfigured (causing table scans)
- Check if indexes exist on queried columns

**Fix:**
```sql
-- Add indexes for common queries
CREATE INDEX IF NOT EXISTS idx_journal_entries_user_created 
ON journal_entries(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_login_dates_user 
ON login_dates(user_id, login_date DESC);

CREATE INDEX IF NOT EXISTS idx_saved_resources_user 
ON saved_resources(user_id, saved_at DESC);
```

#### 3. **Memory/Performance Issue**

**Symptoms:**
- Timeout happens on slow devices
- Works on some devices, not others
- Console shows progress but then hangs

**Solutions:**
- Reduce amount of data loaded initially
- Clear app cache
- Restart device

**Fix:**
- Already implemented (background loading for journal)
- Can reduce saved resources load further if needed

#### 4. **React Native Bundle Issue**

**Symptoms:**
- Random timeouts
- Works after app restart
- Inconsistent behavior

**Solution:**
```bash
# Clear Metro cache
npx expo start -c

# Or
watchman watch-del-all && rm -rf node_modules && npm install
```

## Immediate Debugging Steps

### Step 1: Check What's Timing Out

Add this to your login process to see exact timing:

**In console, you should see:**
```
=== START loadUserData ===
📍 Step 1: Getting auth user... (should be <100ms)
Auth user ID: ... (XYZms)
📍 Step 2: Fetching all data in parallel... (should be <5000ms)
📍 Step 3: Critical data fetched (XYZms)
```

**If Step 1 takes > 5 seconds:** Auth issue (Supabase connection)  
**If Step 2 takes > 10 seconds:** API calls timing out  
**If Step 3 never appears:** Database query hanging  

### Step 2: Test Individual API Calls

Create a test screen to call each API individually:

```typescript
// Test screen
const testProfile = async () => {
  const start = Date.now();
  const profile = await UserService.fetchUserProfile();
  console.log(`Profile loaded in ${Date.now() - start}ms`, profile);
};

const testStreak = async () => {
  const start = Date.now();
  const streak = await UserService.fetchStreakData();
  console.log(`Streak loaded in ${Date.now() - start}ms`, streak);
};

// Call each one individually and see which is slow
```

### Step 3: Check Supabase Dashboard

1. Go to Supabase Dashboard
2. Navigate to "Reports" → "Query Performance"
3. Look for slow queries (> 1 second)
4. Check if any queries are timing out

### Step 4: Check Network

**In the app:**
```typescript
// Add to loadUserData before any API calls
const testConnection = async () => {
  try {
    const start = Date.now();
    const { error } = await supabase.from('users').select('count').limit(1);
    console.log(`Supabase connection test: ${Date.now() - start}ms`, error ? 'FAILED' : 'SUCCESS');
  } catch (err) {
    console.error('Supabase connection failed:', err);
  }
};

await testConnection();
```

## Temporary Workarounds

### Option 1: Skip Timeout (Not Recommended)

Remove the timeout entirely and let it load as long as it takes:

```typescript
// In AppNavigator.tsx
await loadUserData(); // No timeout
```

**Pros:** Won't show error  
**Cons:** App may hang indefinitely

### Option 2: Show App Immediately with Defaults

Don't wait for data at all:

```typescript
// In AppNavigator.tsx
setIsAuthenticated(true);
setIsLoadingUserData(false);

// Load data in background
loadUserData().catch(err => console.error(err));
```

**Pros:** App appears instantly  
**Cons:** Data may be missing initially

### Option 3: Use Cached Data

Load from cache immediately, then sync with server:

```typescript
// Use persisted data from Zustand immediately
// Then refresh in background
```

**Pros:** Fast initial load  
**Cons:** May show stale data briefly

## Recommended Solution

Based on the error, I recommend:

### 1. **Add Connection Test**

Test Supabase connectivity before loading data:

```typescript
const testSupabaseConnection = async () => {
  try {
    console.log("Testing Supabase connection...");
    const start = Date.now();
    
    // Simple ping query
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    const duration = Date.now() - start;
    console.log(`Supabase connection: ${duration}ms - ${error ? 'FAILED' : 'OK'}`);
    
    if (duration > 5000) {
      console.warn("⚠️ Supabase connection is very slow (>5s)");
    }
    
    return !error;
  } catch (err) {
    console.error("Supabase connection test failed:", err);
    return false;
  }
};
```

### 2. **Graceful Degradation**

If connection test fails or is slow, show app with defaults:

```typescript
const isConnected = await testSupabaseConnection();

if (!isConnected || isSlowConnection) {
  // Show app with cached data
  console.log("Using cached data due to connection issues");
  setIsLoadingUserData(false);
  
  // Try loading in background
  loadUserData().catch(err => console.error(err));
} else {
  // Normal load
  await loadUserData();
}
```

### 3. **Better Error Messages**

Show user-friendly error messages:

```typescript
if (error.message.includes('timeout')) {
  showErrorModal({
    title: "Slow Connection",
    message: "Loading is taking longer than expected. Continue anyway?",
    actions: [
      { text: "Wait", onPress: () => retryLoad() },
      { text: "Continue", onPress: () => showAppWithDefaults() }
    ]
  });
}
```

## Database Optimization Checklist

- [ ] Add indexes on frequently queried columns
- [ ] Check RLS policies aren't causing table scans
- [ ] Verify no N+1 query problems
- [ ] Check for missing foreign key indexes
- [ ] Verify Supabase plan has sufficient resources

## Network Optimization Checklist

- [ ] Check if Supabase region is close to user
- [ ] Verify API key is correct
- [ ] Check if firewall/VPN blocking Supabase
- [ ] Test on different network (WiFi vs cellular)
- [ ] Check Supabase status page for outages

## What to Share for Help

If issue persists, share:

1. **Console logs** (especially timing logs)
2. **Which step hangs** (Step 1, 2, or 3?)
3. **Supabase query performance** (from dashboard)
4. **Network conditions** (WiFi/cellular, speed)
5. **Device info** (iOS/Android, version)

## Next Actions

1. **Try logging in again** and watch console for timing logs
2. **Note which step hangs** or if no END log appears  
3. **Check Supabase dashboard** for slow queries
4. **Test network connection** to Supabase
5. **Try the connection test** code above

---

**Current Timeout Settings:**
- Main timeout: 60 seconds
- Individual API calls: 5 seconds each
- Devotionals: 3 seconds
- Profile retry: 3 seconds

**With 5 API calls at 5s each = max 25s** for data loading, which should be well within 60s timeout.

If still timing out at 60s, likely a Supabase connection or network issue, not code issue.
