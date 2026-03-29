-- ==============================================================================
-- GVM ZONE - Phase 2 Supabase Schema Migration
-- Run this entire script in the Supabase SQL Editor to create the necessary 
-- tables for the remaining dashboard features (Forum, Tracking, Gamification)
-- ==============================================================================

-- 1. Forum Tables (DiscussionForum)
CREATE TABLE IF NOT EXISTS public.forum_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  author_id UUID REFERENCES auth.users(id),
  likes INT DEFAULT 0,
  created_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000
);

CREATE TABLE IF NOT EXISTS public.forum_replies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID REFERENCES public.forum_posts(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  author_id UUID REFERENCES auth.users(id),
  created_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000
);

-- Enable RLS for Forum
ALTER TABLE public.forum_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read forum posts" ON public.forum_posts FOR SELECT USING (true);
CREATE POLICY "Authenticated users can manage their forum posts" ON public.forum_posts FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE public.forum_replies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read forum replies" ON public.forum_replies FOR SELECT USING (true);
CREATE POLICY "Authenticated can manage replies" ON public.forum_replies FOR ALL USING (auth.role() = 'authenticated');


-- 2. User Tracking & Gamification Tables (Many-to-Many) 
--    Used for MyQuizzes, SavedNotes, RegisteredEvents, Analytics
CREATE TABLE IF NOT EXISTS public.user_quizzes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE,
  quiz_title TEXT NOT NULL, -- Storing title directly for easier querying in history
  score INT NOT NULL,
  total INT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('passed', 'failed')),
  created_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000
);

CREATE TABLE IF NOT EXISTS public.user_saved_notes (
  user_id UUID REFERENCES auth.users(id),
  note_id UUID REFERENCES public.notes(id) ON DELETE CASCADE,
  created_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000,
  PRIMARY KEY (user_id, note_id)
);

CREATE TABLE IF NOT EXISTS public.user_registered_events (
  user_id UUID REFERENCES auth.users(id),
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'Confirmed',
  created_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000,
  PRIMARY KEY (user_id, event_id)
);

-- Enable RLS for Tracking Tables
ALTER TABLE public.user_quizzes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own quiz history" ON public.user_quizzes FOR ALL USING (auth.uid() = user_id);

ALTER TABLE public.user_saved_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own saved notes" ON public.user_saved_notes FOR ALL USING (auth.uid() = user_id);

ALTER TABLE public.user_registered_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own registered events" ON public.user_registered_events FOR ALL USING (auth.uid() = user_id);


-- 3. Settings & Timetable (Admin & Student)
CREATE TABLE IF NOT EXISTS public.platform_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS public.exam_timetable (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject TEXT NOT NULL,
  exam_date TEXT NOT NULL, -- Storing as YYYY-MM-DD for easy calendar parsing
  time_slot TEXT NOT NULL,
  room TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000
);

-- Enable RLS for Settings & Timetable
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read settings" ON public.platform_settings FOR SELECT USING (true);
CREATE POLICY "Authenticated can manage settings" ON public.platform_settings FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE public.exam_timetable ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read timetable" ON public.exam_timetable FOR SELECT USING (true);
CREATE POLICY "Authenticated can manage timetable" ON public.exam_timetable FOR ALL USING (auth.role() = 'authenticated');
