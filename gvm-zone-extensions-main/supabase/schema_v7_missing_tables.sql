-- ==============================================================================
-- GVM ZONE - Phase 7 Supabase Schema Migration (Missing Tables)
-- SAFE TO RUN MULTIPLE TIMES — uses IF NOT EXISTS + DROP POLICY IF EXISTS
-- ==============================================================================

-- 1. Events Table
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  venue TEXT,
  description TEXT,
  status TEXT NOT NULL CHECK (status IN ('Published', 'Draft')),
  created_by UUID REFERENCES public.users(auth_id) ON DELETE CASCADE,
  created_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000
);

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can read events" ON public.events;
DROP POLICY IF EXISTS "Authenticated can manage events" ON public.events;
CREATE POLICY "Anyone can read events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Authenticated can manage events" ON public.events FOR ALL USING (auth.role() = 'authenticated');

-- 2. Papers Table
CREATE TABLE IF NOT EXISTS public.papers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  year TEXT NOT NULL,
  download_url TEXT,
  created_by UUID REFERENCES public.users(auth_id) ON DELETE CASCADE,
  created_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000
);

ALTER TABLE public.papers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can read papers" ON public.papers;
DROP POLICY IF EXISTS "Authenticated can manage papers" ON public.papers;
CREATE POLICY "Anyone can read papers" ON public.papers FOR SELECT USING (true);
CREATE POLICY "Authenticated can manage papers" ON public.papers FOR ALL USING (auth.role() = 'authenticated');

-- 3. Announcements Table
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Published', 'Draft')),
  created_by UUID REFERENCES public.users(auth_id) ON DELETE CASCADE,
  created_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000
);

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can read announcements" ON public.announcements;
DROP POLICY IF EXISTS "Admin can manage announcements" ON public.announcements;
CREATE POLICY "Anyone can read announcements" ON public.announcements FOR SELECT USING (true);
CREATE POLICY "Admin can manage announcements" ON public.announcements FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE users.auth_id = auth.uid() AND users.role = 'admin')
);

-- 4. Interview Questions Table
CREATE TABLE IF NOT EXISTS public.interview_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category TEXT NOT NULL,
  question TEXT NOT NULL,
  author_id UUID REFERENCES public.users(auth_id) ON DELETE CASCADE,
  created_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000
);

ALTER TABLE public.interview_questions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can read interview questions" ON public.interview_questions;
DROP POLICY IF EXISTS "Authenticated can manage interview questions" ON public.interview_questions;
CREATE POLICY "Anyone can read interview questions" ON public.interview_questions FOR SELECT USING (true);
CREATE POLICY "Authenticated can manage interview questions" ON public.interview_questions FOR ALL USING (auth.role() = 'authenticated');

-- 5. Add author_id to Notes & Quizzes (safe - uses IF NOT EXISTS)
ALTER TABLE public.notes ADD COLUMN IF NOT EXISTS author_id UUID REFERENCES public.users(auth_id) ON DELETE CASCADE;
ALTER TABLE public.quizzes ADD COLUMN IF NOT EXISTS author_id UUID REFERENCES public.users(auth_id) ON DELETE CASCADE;
ALTER TABLE public.quizzes ADD COLUMN IF NOT EXISTS category TEXT;

-- 6. Fix forum foreign keys to reference public.users
ALTER TABLE public.forum_posts DROP CONSTRAINT IF EXISTS forum_posts_author_id_fkey;
ALTER TABLE public.forum_posts ADD CONSTRAINT forum_posts_author_id_fkey FOREIGN KEY (author_id) REFERENCES public.users(auth_id) ON DELETE CASCADE;

ALTER TABLE public.forum_replies DROP CONSTRAINT IF EXISTS forum_replies_author_id_fkey;
ALTER TABLE public.forum_replies ADD CONSTRAINT forum_replies_author_id_fkey FOREIGN KEY (author_id) REFERENCES public.users(auth_id) ON DELETE CASCADE;

-- 7. Quiz Questions Table
CREATE TABLE IF NOT EXISTS public.quiz_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  options JSONB NOT NULL DEFAULT '[]',
  correct_answer INTEGER NOT NULL DEFAULT 0,
  created_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000
);

ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can read quiz_questions" ON public.quiz_questions;
DROP POLICY IF EXISTS "Authenticated can manage quiz_questions" ON public.quiz_questions;
CREATE POLICY "Anyone can read quiz_questions" ON public.quiz_questions FOR SELECT USING (true);
CREATE POLICY "Authenticated can manage quiz_questions" ON public.quiz_questions FOR ALL USING (auth.role() = 'authenticated');
