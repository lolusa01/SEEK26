# Preset Protocol Implementation - Updated

## Overview
Updated the preset fasting protocol to display the correct items for each week with proper hourglass indicators for time-limited restrictions. Items are displayed cumulatively (continue showing after their introduction week), and hourglass icons only appear during the week when time limits apply.

## Updated Preset Protocol Structure

### Food Category

**Week 1:**
- Caffeine ☕
- Sugar 🍦
- Alcohol 🍺

**Week 2:**
- Dairy 💧
- Red Meat 🥩
- Fried Foods 🍟

**Week 3:**
- Meat 🥩
- Processed Foods 🍕
- White Bread 🥖
- Pasta 🍝

**Week 4:**
- No new food items (continue existing restrictions)

### Financial Category

**Week 1:**
- Food Deliveries 🚲

**Week 2:**
- Credit Card 💳
- Dining Out 🏪

**Week 3:**
- Shopping 🛒

**Week 4:**
- Saving 💰

### Focus Category

**Week 1:**
- Gaming 🎮 ⏳ (with time limit)
- Social Media 📱 ⏳ (with time limit)

**Week 2:**
- Gaming 🎮 (no time limit - full restriction)
- Social Media 📱 (no time limit - full restriction)

**Week 3:**
- Digital Entertainment 📺
- Talking 💬 ⏳ (with time limit)

**Week 4:**
- Talking 💬 (no time limit - full restriction)

## Action Items by Week

### Week 1 - Financial
- **Review/obtain your credit score and credit report**

### Week 2 - Financial
- **Create a budget**

### Week 3 - Food
- **Start Daniel Fast:** Limit food to whole grains, fruits, vegetables, nuts, beans/legumes, 100% fruit and vegetable juices, caffeine free teas and sparkling or still water

### Week 4 - Food & Financial & Focus
- **7am-7pm Liquid fast:** Include vegetable broth, 100% fruit and vegetable juices, caffeine free teas and sparkling or still water
- **Commit to Tithing**
- **Create a plan to eliminate unnecessary debt**
- **No distractions**

## Implementation Details

### 1. Updated `presetProtocolItems` in `fastingIcons.ts`

```typescript
export const presetProtocolItems = {
  food: {
    week1: [
      { name: 'Caffeine', icon: 'cafe-outline' },
      { name: 'Sugar', icon: 'ice-cream-outline' },
      { name: 'Alcohol', icon: 'beer-outline' },
    ],
    week2: [
      { name: 'Dairy', icon: 'water-outline' },
      { name: 'Red Meat', icon: 'restaurant-outline' },
      { name: 'Fried Foods', icon: 'fast-food-outline' },
    ],
    week3: [
      { name: 'Meat', icon: 'nutrition-outline' },
      { name: 'Processed Foods', icon: 'pizza-outline' },
      { name: 'White Bread', icon: 'basket-outline' },
      { name: 'Pasta', icon: 'restaurant-outline' },
    ],
    week4: [], // No new items
  },
  financial: {
    week1: [
      { name: 'Food Deliveries', icon: 'bicycle-outline' },
    ],
    week2: [
      { name: 'Credit Card', icon: 'card-outline' },
      { name: 'Dining Out', icon: 'storefront-outline' },
    ],
    week3: [
      { name: 'Shopping', icon: 'cart-outline' },
    ],
    week4: [
      { name: 'Saving', icon: 'wallet-outline' },
    ],
  },
  focus: {
    week1: [
      { name: 'Gaming', icon: 'game-controller-outline', hasTimeLimit: true },
      { name: 'Social Media', icon: 'logo-instagram', hasTimeLimit: true },
    ],
    week2: [
      { name: 'Gaming', icon: 'game-controller-outline' },
      { name: 'Social Media', icon: 'logo-instagram' },
    ],
    week3: [
      { name: 'Digital Entertainment', icon: 'tv-outline' },
      { name: 'Talking', icon: 'chatbubbles-outline', hasTimeLimit: true },
    ],
    week4: [
      { name: 'Talking', icon: 'chatbubbles-outline' },
    ],
  },
};
```

### 2. Updated `getCumulativePresetItems()` Function

The function now properly handles:
- **Cumulative display**: Items introduced in earlier weeks continue to show in later weeks
- **Hourglass logic**: Only shows hourglass icon during the week when time limit applies
- **Deduplication**: Uses a Map to track unique items by name

```typescript
export const getCumulativePresetItems = (
  category: 'food' | 'financial' | 'focus',
  currentWeek: number,
  selectedAreas: string[]
): PresetItem[] => {
  if (!selectedAreas.includes(category)) return [];
  
  const categoryItems = presetProtocolItems[category];
  const seenItems = new Map<string, PresetItem>();
  
  // Collect all items from week 1 up to current week
  for (let week = 1; week <= currentWeek && week <= 4; week++) {
    const weekKey = `week${week}` as keyof typeof categoryItems;
    const weekItems = categoryItems[weekKey] as PresetItem[];
    
    if (weekItems && weekItems.length > 0) {
      weekItems.forEach(item => {
        const existingItem = seenItems.get(item.name);
        
        if (existingItem) {
          // Item already exists - update hasTimeLimit status
          if (week === currentWeek && item.hasTimeLimit === true) {
            seenItems.set(item.name, { ...item, hasTimeLimit: true });
          } else if (item.hasTimeLimit === undefined || item.hasTimeLimit === false) {
            // Full restriction week - no hourglass
            seenItems.set(item.name, { ...item, hasTimeLimit: false });
          }
        } else {
          // New item - only show hourglass if current week has time limit
          const showHourglass = week === currentWeek && item.hasTimeLimit === true;
          seenItems.set(item.name, { ...item, hasTimeLimit: showHourglass });
        }
      });
    }
  }
  
  return Array.from(seenItems.values());
};
```

### 3. MyJourneyScreen Display Logic

The screen already properly displays:
- All cumulative items from `getCumulativePresetItems()`
- Hourglass icon badge when `item.hasTimeLimit === true`
- Action items section for the current week

## Hourglass Icon Logic Examples

### Gaming Item Progression:

**Week 1:**
```
Gaming 🎮 ⏳
```
- Introduced with time limit
- Hourglass shown

**Week 2:**
```
Gaming 🎮
```
- Still displayed (cumulative)
- No hourglass (full restriction now)

**Week 3 & 4:**
```
Gaming 🎮
```
- Continues to display
- No hourglass

### Talking Item Progression:

**Week 1 & 2:**
```
(Not shown yet)
```

**Week 3:**
```
Talking 💬 ⏳
```
- Introduced with time limit
- Hourglass shown

**Week 4:**
```
Talking 💬
```
- Still displayed (cumulative)
- No hourglass (full restriction now)

## Display Behavior by Week

### Week 1 Display:
**Food:** Caffeine, Sugar, Alcohol (3 items)
**Financial:** Food Deliveries (1 item)
**Focus:** Gaming ⏳, Social Media ⏳ (2 items with hourglasses)
**Action Items:** Review credit score

### Week 2 Display:
**Food:** Caffeine, Sugar, Alcohol, Dairy, Red Meat, Fried Foods (6 items)
**Financial:** Food Deliveries, Credit Card, Dining Out (3 items)
**Focus:** Gaming, Social Media (2 items, NO hourglasses)
**Action Items:** Create a budget

### Week 3 Display:
**Food:** Caffeine, Sugar, Alcohol, Dairy, Red Meat, Fried Foods, Meat, Processed Foods, White Bread, Pasta (10 items)
**Financial:** Food Deliveries, Credit Card, Dining Out, Shopping (4 items)
**Focus:** Gaming, Social Media, Digital Entertainment, Talking ⏳ (4 items, only Talking has hourglass)
**Action Items:** Start Daniel Fast

### Week 4 Display:
**Food:** Caffeine, Sugar, Alcohol, Dairy, Red Meat, Fried Foods, Meat, Processed Foods, White Bread, Pasta (10 items - same as week 3)
**Financial:** Food Deliveries, Credit Card, Dining Out, Shopping, Saving (5 items)
**Focus:** Gaming, Social Media, Digital Entertainment, Talking (4 items, NO hourglasses)
**Action Items:** 7am-7pm Liquid fast, Commit to Tithing, Eliminate debt plan, No distractions

## Visual Design

### Item Card with Hourglass:
```
┌─────────────┐
│   🎮        │  ← Icon in colored circle
│   📌       │  ← Hourglass badge (top-right)
│             │
│   Gaming    │  ← Item name
└─────────────┘
```

### Hourglass Badge:
- Position: Absolute top-right (-top-1 -right-1)
- Size: 20x20 (w-5 h-5)
- Background: Lime yellow (#D1FF43)
- Icon: hourglass-outline (12px, black)
- Rounded full circle

## Files Modified

1. **`src/utils/fastingIcons.ts`**
   - Updated `presetProtocolItems` with correct items per week
   - Enhanced `getCumulativePresetItems()` with hourglass logic
   - Action items already correctly configured

2. **`src/state/appStore.ts`**
   - Updated `hikerFastingItems` mock data to match new structure
   - Ensures consistency across the app

3. **`src/screens/MyJourneyScreen.tsx`**
   - No changes needed - already displays hourglass correctly

## Testing Checklist

### Week 1 Testing:
- [ ] Food shows: Caffeine, Sugar, Alcohol
- [ ] Financial shows: Food Deliveries
- [ ] Focus shows: Gaming (with ⏳), Social Media (with ⏳)
- [ ] Action item: "Review/obtain credit score"

### Week 2 Testing:
- [ ] Food shows all Week 1 + Dairy, Red Meat, Fried Foods
- [ ] Financial shows all Week 1 + Credit Card, Dining Out
- [ ] Focus shows Gaming, Social Media (NO hourglasses)
- [ ] Action item: "Create a budget"

### Week 3 Testing:
- [ ] Food shows all previous + Meat, Processed Foods, White Bread, Pasta
- [ ] Financial shows all previous + Shopping
- [ ] Focus shows all previous + Digital Entertainment, Talking (with ⏳)
- [ ] Action item: "Start Daniel Fast"

### Week 4 Testing:
- [ ] Food shows same as Week 3 (10 items total)
- [ ] Financial shows all previous + Saving
- [ ] Focus shows all previous with Talking (NO hourglass)
- [ ] Action items: Liquid fast, Tithing, Debt plan, No distractions

## Key Improvements

1. ✅ **Accurate Item Lists**: Matches exact specifications for each week
2. ✅ **Cumulative Display**: Items persist after introduction
3. ✅ **Smart Hourglass Logic**: Only shows during time-limited weeks
4. ✅ **Proper Progression**: Gaming and Talking show time limit → full restriction flow
5. ✅ **Action Items**: All action items display at correct weeks
6. ✅ **Consistent Data**: Mock data and preset data aligned

## Notes

- **Week 4 Food**: No new restrictions added, maintains Week 3 items
- **Gaming Progression**: Time-limited in Week 1, full restriction from Week 2
- **Talking Progression**: Time-limited in Week 3, full restriction in Week 4
- **Action Items**: Multiple action items can display in same week (Week 4)
- **Category Colors**: Food (orange), Financial (yellow), Focus (blue)
