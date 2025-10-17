-- ============================================
-- DEVOTIONALS TABLE MIGRATION
-- ============================================

-- Create devotionals table (shared by all users)
CREATE TABLE IF NOT EXISTS public.devotionals (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  day integer UNIQUE NOT NULL,
  date date NOT NULL,
  theme text NOT NULL,
  scripture text NOT NULL,
  content text NOT NULL,
  journal_prompt text NOT NULL,
  background_image text,
  audio_url text,
  video_url text,
  is_published boolean NOT NULL DEFAULT true,
  publish_date date,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create index for fast day lookups
CREATE INDEX IF NOT EXISTS idx_devotionals_day ON public.devotionals(day);
CREATE INDEX IF NOT EXISTS idx_devotionals_published ON public.devotionals(is_published);

-- Enable RLS (but allow all authenticated users to read)
ALTER TABLE public.devotionals ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read devotionals
CREATE POLICY "Anyone can view published devotionals"
  ON public.devotionals FOR SELECT
  USING (is_published = true);

-- Only admins/service role can insert/update/delete (for CMS)
CREATE POLICY "Service role can manage devotionals"
  ON public.devotionals FOR ALL
  USING (auth.role() = 'service_role');

-- ============================================
-- SEED DATA: Insert your 6 existing devotionals
-- ============================================

INSERT INTO public.devotionals (day, date, theme, scripture, content, journal_prompt, background_image) VALUES
(1, CURRENT_DATE - INTERVAL '5 days', 'Begin with Faith', 
  'Matthew 17:20 - If you have faith as small as a mustard seed, you can say to this mountain, Move from here to there, and it will move. Nothing will be impossible for you.',
  'Welcome to your SEEK journey. Today marks the beginning of a transformative 30-day experience where we fast not just from physical things, but from distractions that keep us from drawing closer to God.

Fasting is an ancient spiritual discipline that creates space in our hearts and minds for God to work. As we begin this journey together, remember that every small step of faith matters.

Today, we fast with intention - not just giving up something, but making room for something greater. Let this be a time of seeking God''s presence, wisdom, and direction for your life.

May your faith grow stronger with each passing day of this journey.',
  'What are you hoping to discover about yourself and your relationship with God during these 30 days? Write about your intentions and prayers for this SEEK journey.',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop'),

(2, CURRENT_DATE - INTERVAL '4 days', 'The Power of Stillness',
  'Psalm 46:10 - Be still, and know that I am God; I will be exalted among the nations, I will be exalted in the earth.',
  'In our fast-paced world, stillness has become a rare commodity. We fill every moment with noise, activity, and distraction. But God invites us to something different - to be still and know Him.

Stillness is not empty passivity. It is the active choice to quiet our minds and hearts before God. In the silence, we create space to hear His voice, to feel His presence, and to understand His will for our lives.

As you continue your fast today, practice moments of intentional stillness. Step away from the noise. Turn off the distractions. Sit quietly and simply be present with God.

In the stillness, you will discover a peace that surpasses understanding and a connection to the divine that transforms everything.',
  'When was the last time you experienced true stillness before God? What makes it difficult for you to be still? What would it look like to incorporate more stillness into your daily life?',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop'),

(3, CURRENT_DATE - INTERVAL '3 days', 'Embracing Gratitude',
  '1 Thessalonians 5:16-18 - Rejoice always, pray continually, give thanks in all circumstances; for this is God''s will for you in Christ Jesus.',
  'Gratitude is more than just saying thank you. It is a posture of the heart that recognizes every good gift comes from above. When we cultivate gratitude, we shift our focus from what we lack to the abundance we have been given.

During this fast, as you set aside certain comforts and habits, you may become more aware of what you truly need versus what you simply want. This awareness can deepen your gratitude for the essentials - breath, life, relationships, and God''s unfailing love.

Today, practice gratitude intentionally. Thank God for the obvious blessings, but also for the challenges that strengthen you and the trials that draw you closer to Him.

A grateful heart is a magnet for God''s presence and peace.',
  'List 10 things you are grateful for today. How has fasting helped you see blessings you might have overlooked? How can you make gratitude a daily practice?',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop'),

(4, CURRENT_DATE - INTERVAL '2 days', 'Surrendering Control',
  'Proverbs 3:5-6 - Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.',
  'Control is an illusion we desperately cling to. We plan, strategize, and try to manage every detail of our lives, believing we can secure our own future. But God calls us to something radical - complete surrender.

Surrender does not mean giving up or being passive. It means actively trusting that God''s plans are better than our own. It means laying down our need to control outcomes and instead walking in faith, step by step.

Your fast is a practice in surrender. Every time you resist something you want, you are declaring that God is enough. You are choosing to trust Him over your own desires.

What areas of your life are you still holding tightly? Today, practice opening your hands and releasing control to the One who holds all things together.',
  'What areas of your life do you struggle to surrender to God? Why is it hard to let go of control? What would change if you fully trusted God with every aspect of your life?',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop'),

(5, CURRENT_DATE - INTERVAL '1 day', 'Living in Purpose',
  'Jeremiah 29:11 - For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.',
  'You were not created by accident. Every breath you take has purpose. Every talent you possess was given for a reason. God has a unique plan for your life - one that only you can fulfill.

But discovering and walking in that purpose requires clarity, and clarity requires space. When our lives are cluttered with distractions and noise, we cannot hear the still, small voice of God guiding us toward our calling.

This fast is creating that space. As you remove unnecessary things, you make room for what truly matters. You begin to see more clearly who you are meant to be and what you are meant to do.

Today, ask God to reveal His purpose for your life. Listen carefully. Write down what you sense. Then take one step in that direction.',
  'What do you believe God has called you to do? What gifts and passions has He placed in your heart? What is one step you can take today to move toward living in greater purpose?',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop'),

(6, CURRENT_DATE, 'Strength in Community',
  'Ecclesiastes 4:9-10 - Two are better than one, because they have a good return for their labor: If either of them falls down, one can help the other up. But pity anyone who falls and has no one to help them up.',
  'We were never meant to walk this journey alone. God designed us for community, for connection, for relationship. When we try to go it alone, we miss out on the strength, encouragement, and wisdom that comes from doing life together.

Your fast is more powerful when shared with others. When you gather with fellow seekers, you multiply the impact of your prayers and deepen your commitment. You inspire each other to keep going when the journey gets difficult.

Community is not just about having people around you. It is about authentic relationship - being known, being vulnerable, being supported, and supporting others in return.

Today, reach out to someone in your community. Share what God is teaching you. Ask how you can pray for them. Let them into your journey.',
  'Who is walking alongside you in this SEEK journey? How has community strengthened your faith? Who can you reach out to today to encourage and support?',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop');

-- ============================================
-- VERIFICATION
-- ============================================

DO $$
DECLARE
  devotional_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO devotional_count FROM public.devotionals;
  
  RAISE NOTICE '========================================';
  RAISE NOTICE '✅ Devotionals table created!';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Total devotionals: %', devotional_count;
  RAISE NOTICE '========================================';
END $$;
