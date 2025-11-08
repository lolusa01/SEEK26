# 🔍 Quick Data Access Guide

## How to View Your App Data

### **Method 1: In-App Data Viewer** ⭐ (EASIEST)

1. Open the SEEK app
2. Tap profile icon → **Settings**
3. Scroll to bottom → Tap **"View App Data"**
4. Browse tabs to see all your data:
   - **User**: Profile info (name, image)
   - **Streaks**: Login streaks and dates
   - **Fast**: Journey progress and fasting items
   - **Devotionals**: All devotional content
   - **Journal**: All journal entries
   - **Saved**: Saved resources

**Features:**
- ✅ View all data in organized tabs
- ✅ See raw AsyncStorage JSON
- ✅ Clear all data with one tap
- ✅ No technical knowledge needed

---

## Data File Locations

| Data Type | File | Line Numbers |
|-----------|------|--------------|
| **User Profile** | `/src/state/appStore.ts` | 233-236 |
| **Streaks** | `/src/state/appStore.ts` | 238-241 |
| **Fast Data** | `/src/state/appStore.ts` | 244-248 |
| **Fasting Items** | `/src/state/appStore.ts` | 199-214 |
| **Devotionals** | `/src/state/appStore.ts` | 93-151 |
| **Journal Entries** | `/src/state/appStore.ts` | 155-196 |
| **Resources** | `/src/screens/HomeScreen.tsx` | 40-100 |

---

## Quick Actions

### **Clear All Data**
```javascript
// Method 1: Use Data Viewer screen
Settings → View App Data → Tap trash icon

// Method 2: Run clear script
node clear-storage.js

// Method 3: Code
import AsyncStorage from '@react-native-async-storage/async-storage';
await AsyncStorage.clear();
```

### **Change Fast Duration**
Edit line 246 in `/src/state/appStore.ts`:
```typescript
fastDuration: 30,  // Change to 40, 60, etc.
```

### **Change Current Streak**
Edit line 238 in `/src/state/appStore.ts`:
```typescript
currentStreak: 4,  // Change to any number
```

### **Add More Devotionals**
Edit `generateMockDevotionals()` function starting at line 93 in `/src/state/appStore.ts`

### **Add More Resources**
Edit `mockResources` array in `/src/screens/HomeScreen.tsx` starting at line 40

---

## Need More Help?

See the full guide: `/home/user/workspace/DATA_STORAGE_GUIDE.md`
