-- Create resources table and populate with initial content
-- Run this in Supabase SQL Editor

-- Create resources table
CREATE TABLE IF NOT EXISTS public.resources (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  resource_id text UNIQUE NOT NULL, -- For app reference (e.g., "1", "2")
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('Guide', 'Article', 'Media', 'Recipe')),
  description text NOT NULL,
  image_url text NOT NULL,
  content text NOT NULL,
  media_embed_url text,
  duration text, -- For media items (e.g., "12:45")
  published boolean NOT NULL DEFAULT true,
  featured boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;

-- Anyone can read published resources
CREATE POLICY "Anyone can view published resources"
ON public.resources FOR SELECT
TO public
USING (published = true);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_resources_published ON public.resources(published);
CREATE INDEX IF NOT EXISTS idx_resources_category ON public.resources(category);
CREATE INDEX IF NOT EXISTS idx_resources_featured ON public.resources(featured);
CREATE INDEX IF NOT EXISTS idx_resources_order ON public.resources(display_order);

-- Insert initial resources
INSERT INTO public.resources (resource_id, title, category, description, image_url, content, media_embed_url, duration, featured, display_order) VALUES
('1', 'The Spiritual Discipline of Fasting', 'Article', 'Understanding the biblical foundations and practical applications of fasting in modern life.', 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=400&h=300&fit=crop', 'Fasting is more than just abstaining from food. It is a spiritual discipline that has been practiced for thousands of years by people seeking to draw closer to God.

In the Bible, fasting is often accompanied by prayer and is used as a way to humble oneself before God, seek His will, and demonstrate dependence on Him rather than on physical sustenance.

When we fast, we create space in our lives—both physically and spiritually—for God to work. We remove distractions and appetites that can crowd out our awareness of His presence.

Modern fasting can take many forms: from traditional food fasts to fasting from technology, entertainment, or other comforts that have become dependencies in our lives.

The key is not the specific thing we give up, but the posture of our heart as we do so. Are we seeking God? Are we making room for Him to speak? Are we acknowledging our need for Him above all else?

As you continue your SEEK journey, remember that fasting is not about earning God''s favor—it''s about positioning yourself to receive what He is already offering: His presence, His wisdom, and His peace.', NULL, NULL, true, 1),

('2', 'Prayer and Meditation Guide', 'Guide', 'A comprehensive guide to deepening your prayer life and developing a meditation practice.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop', 'STEP 1: Find Your Sacred Space
Identify a quiet place where you can pray without interruption. This could be a corner of your room, a favorite chair, or even a spot outdoors.

STEP 2: Set a Regular Time
Consistency is key. Whether it''s morning, midday, or evening, establishing a routine helps make prayer a natural part of your day.

STEP 3: Start with Gratitude
Begin by thanking God for His blessings. Gratitude shifts our perspective and opens our hearts to His presence.

STEP 4: Confession and Honesty
Bring your struggles, failures, and fears to God. He already knows them—confession is for our benefit, not His.

STEP 5: Intercession
Pray for others—family, friends, community, and even those who have hurt you.

STEP 6: Listen
Prayer is not just talking—it''s listening. Spend time in silence, allowing God to speak to your heart.

STEP 7: Meditate on Scripture
Choose a verse or passage and slowly read it multiple times. Ask God what He wants to reveal to you through His Word.

Remember: There is no ''perfect'' way to pray. God desires your authentic heart more than your perfect words.', NULL, NULL, true, 2),

('3', 'Breaking Free from Distractions', 'Media', 'Learn practical strategies to minimize distractions and create space for spiritual growth.', 'https://images.unsplash.com/photo-1544273677-4c35a72e0d2a?w=400&h=300&fit=crop', 'In today''s hyper-connected world, distractions are everywhere. Our phones buzz with notifications, our minds race with to-do lists, and we rarely experience true stillness.

This video explores practical strategies for creating margin in your life and protecting your attention for what matters most.

Watch the video above to learn how to identify your biggest distractions and develop habits that lead to a more focused, intentional life.', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '12:45', true, 3),

('4', 'Healthy Fasting Smoothie Bowl', 'Recipe', 'A nutrient-dense breakfast to break your fast gently and nourish your body.', 'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=400&h=300&fit=crop', 'INGREDIENTS:
- 1 frozen banana
- 1 cup frozen mixed berries
- 1/2 cup almond milk
- 1 tbsp almond butter
- 1 tsp honey
- Handful of spinach (optional)

TOPPINGS:
- Fresh berries
- Sliced almonds
- Chia seeds
- Coconut flakes
- Granola

INSTRUCTIONS:
1. Add frozen banana, berries, almond milk, almond butter, honey, and spinach to a blender.
2. Blend on high until smooth and creamy. The consistency should be thick like soft-serve ice cream.
3. Pour into a bowl.
4. Arrange your favorite toppings on top.
5. Enjoy immediately!

WHY THIS RECIPE:
When breaking a fast, it''s important to ease back into eating with gentle, nutrient-rich foods. This smoothie bowl provides natural sugars, fiber, healthy fats, and protein to energize your body without overwhelming your digestive system.

The combination of fruits provides quick energy, while the almond butter offers sustained fuel. The toppings add texture and additional nutrients to start your day right.', NULL, NULL, false, 4),

('5', 'Gratitude: Transforming Your Perspective', 'Media', 'A conversation about cultivating gratitude and how it changes the way we see the world.', 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=400&h=300&fit=crop', 'Gratitude is more than just saying ''thank you.'' It''s a fundamental shift in how we see our lives and circumstances.

In this podcast episode, we explore:
- Why gratitude is scientifically proven to improve mental health
- How gratitude transforms our relationship with God
- Practical ways to cultivate a grateful heart
- The difference between toxic positivity and genuine gratitude

Listen to the full episode above.', 'https://www.youtube.com/embed/dQw4w9WgXcQ', '28:30', false, 5),

('6', 'Simple Quinoa and Vegetable Bowl', 'Recipe', 'A light, nourishing meal perfect for your fasting season.', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 'INGREDIENTS:
- 1 cup quinoa
- 2 cups vegetable broth
- 1 cup roasted chickpeas
- 1 cup cherry tomatoes, halved
- 1 cucumber, diced
- 1/4 red onion, thinly sliced
- 1 avocado, sliced
- 2 cups mixed greens
- Lemon tahini dressing

DRESSING:
- 3 tbsp tahini
- 2 tbsp lemon juice
- 1 clove garlic, minced
- Water to thin
- Salt and pepper to taste

INSTRUCTIONS:
1. Cook quinoa in vegetable broth according to package directions. Let cool.
2. Roast chickpeas with olive oil, salt, and paprika at 400°F for 20 minutes.
3. Prepare all vegetables and arrange in a bowl over mixed greens.
4. Top with quinoa and roasted chickpeas.
5. Whisk together dressing ingredients until smooth.
6. Drizzle dressing over bowl and enjoy!

NUTRITION BENEFITS:
This bowl is packed with plant-based protein, fiber, and healthy fats. It''s filling without being heavy, making it ideal for maintaining energy during your fast.', NULL, NULL, false, 6);

COMMENT ON TABLE public.resources IS 'Educational resources, guides, articles, media, and recipes for SEEK users';
