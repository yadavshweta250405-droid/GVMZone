-- ==============================================================================
-- GVM ZONE - Phase 4 Supabase Schema Migration
-- Run this script in the Supabase SQL Editor to create tables for the
-- Study Planner and Project Ideas modules.
-- ==============================================================================

-- 1. Study Planner Table
CREATE TABLE IF NOT EXISTS public.study_planner (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  task_text TEXT NOT NULL,
  is_completed BOOLEAN DEFAULT false,
  created_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000
);

-- Enable RLS for Study Planner
ALTER TABLE public.study_planner ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own planner tasks" 
  ON public.study_planner 
  FOR ALL 
  USING (auth.uid() = user_id);

-- 2. Project Ideas Table
CREATE TABLE IF NOT EXISTS public.project_ideas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category TEXT NOT NULL,
  idea_text TEXT NOT NULL,
  created_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000
);

-- Enable RLS for Project Ideas
ALTER TABLE public.project_ideas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read project ideas" 
  ON public.project_ideas 
  FOR SELECT 
  USING (true);
CREATE POLICY "Admin can insert project ideas" 
  ON public.project_ideas 
  FOR ALL 
  USING (auth.uid() IN (SELECT auth_id FROM public.users WHERE role = 'admin'));

-- 3. Seed initial Project Ideas
INSERT INTO public.project_ideas (category, idea_text) VALUES
  ('Web Development', 'AI-powered resume builder with skill matching'),
  ('Web Development', 'Collaborative code review platform with real-time annotations'),
  ('Web Development', 'Smart campus navigation web app with indoor mapping'),
  ('Web Development', 'Online exam proctoring system with face detection UI'),
  ('Machine Learning', 'Fake news detection using NLP sentiment analysis'),
  ('Machine Learning', 'Plant disease identification from leaf images'),
  ('Machine Learning', 'Student performance predictor with study patterns'),
  ('Machine Learning', 'Music mood classifier and playlist generator'),
  ('Mobile App', 'Campus event tracker with push notifications'),
  ('Mobile App', 'Study group finder with location-based matching'),
  ('Mobile App', 'AR-based campus tour guide for new students'),
  ('Mobile App', 'Mental health tracker with mood journal'),
  ('IoT', 'Smart classroom attendance using RFID sensors'),
  ('IoT', 'Automated plant watering system with soil monitoring'),
  ('IoT', 'Smart parking system with real-time availability'),
  ('IoT', 'Energy monitoring dashboard for campus buildings'),
  ('Blockchain', 'Decentralized certificate verification system'),
  ('Blockchain', 'Blockchain-based voting platform for elections'),
  ('Blockchain', 'Supply chain tracker for campus resources'),
  ('Blockchain', 'Digital identity management for students'),
  ('Data Science', 'Campus Wi-Fi usage pattern analysis'),
  ('Data Science', 'Library book recommendation engine'),
  ('Data Science', 'Student dropout prediction model'),
  ('Data Science', 'Social media sentiment analysis dashboard')
ON CONFLICT DO NOTHING;
