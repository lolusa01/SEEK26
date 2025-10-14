// Icon mappings for fasting items
// Maps item names to Ionicons icon names

export const fastingItemIcons: { [key: string]: string } = {
  // Food items
  'caffeine': 'cafe-outline',
  'sugar': 'ice-cream-outline',
  'alcohol': 'beer-outline',
  'dairy': 'water-outline',
  'red meat': 'restaurant-outline',
  'fried foods': 'fast-food-outline',
  'fish': 'fish-outline',
  'chicken': 'egg-outline',
  'pork': 'restaurant-outline',
  'meat': 'nutrition-outline',
  'processed foods': 'pizza-outline',
  'white bread': 'basket-outline',
  'potatoes': 'leaf-outline',
  'pasta': 'restaurant-outline',
  'dining out': 'storefront-outline',
  'food deliveries': 'bicycle-outline',
  
  // Financial items
  'credit card': 'card-outline',
  'shopping': 'cart-outline',
  'online shopping': 'laptop-outline',
  'in-person shopping': 'storefront-outline',
  'saving': 'wallet-outline',
  
  // Focus items
  'gaming': 'game-controller-outline',
  'social media': 'logo-instagram',
  'digital entertainment': 'tv-outline',
  'technology': 'laptop-outline',
  'talking': 'chatbubbles-outline',
  'texting': 'chatbox-ellipses-outline',
  'cell phone': 'phone-portrait-outline',
};

// Preset protocol items by week and category
export interface PresetItem {
  name: string;
  icon: string;
  hasTimeLimit?: boolean; // Show hourglass if true
}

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
      { name: 'Fish', icon: 'fish-outline' },
      { name: 'Chicken', icon: 'egg-outline' },
      { name: 'Pork', icon: 'restaurant-outline' },
      { name: 'Processed Foods', icon: 'pizza-outline' },
    ],
    week4: [
      { name: 'White Bread', icon: 'basket-outline' },
      { name: 'Potatoes', icon: 'leaf-outline' },
      { name: 'Pasta', icon: 'restaurant-outline' },
    ],
  },
  financial: {
    week1: [
      { name: 'Food Deliveries', icon: 'bicycle-outline' },
      { name: 'Dining Out', icon: 'storefront-outline' },
    ],
    week2: [
      { name: 'Credit Card', icon: 'card-outline' },
      { name: 'Online Shopping', icon: 'laptop-outline' },
    ],
    week3: [
      { name: 'In-Person Shopping', icon: 'storefront-outline' },
    ],
    week4: [
      { name: 'Non-Essential Spending', icon: 'wallet-outline' },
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
      { name: 'Digital Entertainment', icon: 'tv-outline' },
    ],
    week3: [
      { name: 'Technology', icon: 'laptop-outline', hasTimeLimit: true },
      { name: 'Texting', icon: 'chatbox-ellipses-outline', hasTimeLimit: true },
    ],
    week4: [
      { name: 'Technology', icon: 'laptop-outline' },
      { name: 'Talking', icon: 'chatbubbles-outline' },
      { name: 'Cell Phone', icon: 'phone-portrait-outline' },
    ],
  },
};

// Action items by week
export interface ActionItem {
  text: string;
  icon: string;
  category: 'food' | 'financial' | 'focus';
}

export const presetActionItems: { [key: string]: ActionItem[] } = {
  week1: [
    {
      text: 'Review/obtain your credit score and credit report',
      icon: 'document-text-outline',
      category: 'financial',
    },
  ],
  week2: [
    {
      text: 'Create a budget',
      icon: 'calculator-outline',
      category: 'financial',
    },
  ],
  week3: [
    {
      text: 'Start Daniel Fast: Limit food to whole grains, fruits, vegetables, nuts, beans/legumes, 100% fruit and vegetable juices, caffeine free teas and sparkling or still water',
      icon: 'leaf-outline',
      category: 'food',
    },
  ],
  week4: [
    {
      text: '7am-7pm Liquid fast to include vegetable broth, 100% fruit and vegetable juices, caffeine free teas and sparkling or still water',
      icon: 'time-outline',
      category: 'food',
    },
    {
      text: 'Commit to Tithing',
      icon: 'heart-outline',
      category: 'financial',
    },
    {
      text: 'Create a plan to eliminate unnecessary debt',
      icon: 'documents-outline',
      category: 'financial',
    },
    {
      text: 'No distractions - A week of silence',
      icon: 'mic-off-outline',
      category: 'focus',
    },
  ],
};

// Helper function to get all items up to current week for cumulative display
export const getCumulativePresetItems = (
  category: 'food' | 'financial' | 'focus',
  currentWeek: number,
  selectedAreas: string[]
): PresetItem[] => {
  if (!selectedAreas.includes(category)) return [];
  
  const items: PresetItem[] = [];
  const categoryItems = presetProtocolItems[category];
  
  for (let week = 1; week <= currentWeek && week <= 4; week++) {
    const weekKey = `week${week}` as keyof typeof categoryItems;
    const weekItems = categoryItems[weekKey];
    if (weekItems && weekItems.length > 0) {
      items.push(...weekItems);
    }
  }
  
  return items;
};

// Helper function to get action items for current week
export const getActionItemsForWeek = (
  currentWeek: number,
  selectedAreas: string[]
): ActionItem[] => {
  const weekKey = `week${currentWeek}`;
  const allItems = presetActionItems[weekKey] || [];
  
  // Filter action items by selected areas
  return allItems.filter(item => selectedAreas.includes(item.category));
};
