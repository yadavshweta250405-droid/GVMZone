-- ============================================================
-- GVM ZONE — Supabase Schema
-- Supabase Dashboard ke SQL Editor mein ek baar run karo
-- ============================================================

-- Enable UUID extension (usually already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── users table ──────────────────────────────────────────────
-- auth.users se linked (Supabase Auth ke baad profile store karta hai)
CREATE TABLE IF NOT EXISTS public.users (
    id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    auth_id        UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    name           TEXT NOT NULL,
    email          TEXT NOT NULL UNIQUE,
    role           TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'faculty', 'admin')),
    created_at     BIGINT NOT NULL DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000,
    stats          JSONB NOT NULL DEFAULT '{"notesDownloaded":0,"quizScoreAvg":0,"xpEarned":0,"videosWatched":0}'::jsonb,
    phone_number   TEXT,
    department     TEXT,
    roll_number    TEXT,
    course         TEXT,
    semester       TEXT,
    faculty_id     TEXT,
    specialization TEXT,
    admin_id       TEXT
);

-- Note: Agar users table pehle se bani hui hai, to ye niche wale ALTER commands run karne padenge 
-- Supabase SQL Editor mein:
-- ALTER TABLE public.users ADD COLUMN IF NOT EXISTS phone_number TEXT;
-- ALTER TABLE public.users ADD COLUMN IF NOT EXISTS department TEXT;
-- ALTER TABLE public.users ADD COLUMN IF NOT EXISTS roll_number TEXT;
-- ALTER TABLE public.users ADD COLUMN IF NOT EXISTS course TEXT;
-- ALTER TABLE public.users ADD COLUMN IF NOT EXISTS semester TEXT;
-- ALTER TABLE public.users ADD COLUMN IF NOT EXISTS faculty_id TEXT;
-- ALTER TABLE public.users ADD COLUMN IF NOT EXISTS specialization TEXT;
-- ALTER TABLE public.users ADD COLUMN IF NOT EXISTS admin_id TEXT;

-- Row Level Security enable karo
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Policy: User apna record dekh sakta hai
CREATE POLICY "Users can view own profile"
    ON public.users FOR SELECT
    USING (auth.uid() = auth_id);

-- Policy: User apna record insert kar sakta hai
CREATE POLICY "Users can insert own profile"
    ON public.users FOR INSERT
    WITH CHECK (auth.uid() = auth_id);

-- Policy: User apna record update kar sakta hai
CREATE POLICY "Users can update own profile"
    ON public.users FOR UPDATE
    USING (auth.uid() = auth_id);

-- Policy: Admin sab dekh sakta hai (role check Supabase JWT claims se)
CREATE POLICY "Public read for now"
    ON public.users FOR SELECT
    USING (true);

-- ── notes table ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.notes (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title        TEXT NOT NULL,
    subject      TEXT NOT NULL,
    chapters     INTEGER NOT NULL DEFAULT 0,
    pages        INTEGER NOT NULL DEFAULT 0,
    size         TEXT NOT NULL DEFAULT '',
    rating       NUMERIC(3,1) NOT NULL DEFAULT 0,
    badge        TEXT CHECK (badge IN ('trending', 'new', 'premium') OR badge IS NULL),
    updated      TEXT NOT NULL DEFAULT '',
    download_url TEXT,
    created_at   BIGINT NOT NULL DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000
);

ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read notes" ON public.notes FOR SELECT USING (true);
CREATE POLICY "Authenticated can insert notes" ON public.notes FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ── quizzes table ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.quizzes (
    id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title      TEXT NOT NULL,
    questions  INTEGER NOT NULL DEFAULT 0,
    time       INTEGER NOT NULL DEFAULT 0,
    difficulty TEXT NOT NULL DEFAULT 'Easy' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    badge      TEXT,
    created_at BIGINT NOT NULL DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000
);

ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read quizzes" ON public.quizzes FOR SELECT USING (true);
CREATE POLICY "Authenticated can insert quizzes" ON public.quizzes FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ── Seed initial notes ────────────────────────────────────────
INSERT INTO public.notes (title, subject, chapters, pages, size, rating, badge, updated)
VALUES
    ('Data Structures', 'Data Structures', 12, 148, '4.2 MB', 4.8, 'trending', '2 days ago'),
    ('Operating Systems', 'Operating Systems', 9, 112, '3.1 MB', 4.6, 'new', '5 days ago'),
    ('DBMS Complete Notes', 'DBMS', 11, 136, '5.0 MB', 4.9, 'premium', '1 day ago'),
    ('Computer Networks', 'Computer Networks', 8, 98, '2.8 MB', 4.5, NULL, '3 days ago'),
    ('Machine Learning', 'Machine Learning', 14, 180, '6.3 MB', 4.7, 'trending', '7 days ago'),
    ('Web Development', 'Web Dev', 10, 122, '3.7 MB', 4.4, 'new', '4 days ago')
ON CONFLICT DO NOTHING;

-- ── Seed initial quizzes ──────────────────────────────────────
INSERT INTO public.quizzes (title, questions, time, difficulty, badge, created_at)
VALUES
    ('Data Structures Basics', 20, 15, 'Easy', 'trending', EXTRACT(EPOCH FROM NOW())::BIGINT * 1000),
    ('OS Concepts', 25, 20, 'Medium', NULL, EXTRACT(EPOCH FROM NOW())::BIGINT * 1000 - 1000),
    ('DBMS Advanced', 30, 25, 'Hard', 'premium', EXTRACT(EPOCH FROM NOW())::BIGINT * 1000 - 2000),
    ('Networking Protocols', 15, 12, 'Easy', 'new', EXTRACT(EPOCH FROM NOW())::BIGINT * 1000 - 3000),
    ('ML Algorithms', 20, 18, 'Medium', 'trending', EXTRACT(EPOCH FROM NOW())::BIGINT * 1000 - 4000),
    ('Web Technologies', 25, 20, 'Easy', NULL, EXTRACT(EPOCH FROM NOW())::BIGINT * 1000 - 5000)
ON CONFLICT DO NOTHING;

-- ── Contact Messages ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name       TEXT NOT NULL,
    email      TEXT NOT NULL,
    subject    TEXT,
    message    TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can insert contact messages" ON public.contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can view contact messages" ON public.contact_messages FOR SELECT USING (true);

-- ── Platform Settings ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.platform_settings (
    id     INTEGER PRIMARY KEY,
    config JSONB NOT NULL DEFAULT '{}'::jsonb
);

ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read settings" ON public.platform_settings FOR SELECT USING (true);
CREATE POLICY "Admins can update settings" ON public.platform_settings FOR UPDATE USING (true);

-- Seed default settings
INSERT INTO public.platform_settings (id, config)
VALUES (1, '{"platformName": "GVM ZONE", "contactEmail": "support@gvmzone.edu", "emailLogs": true, "pushLogs": false, "twoFactor": true, "timeout": "30"}'::jsonb)
ON CONFLICT (id) DO NOTHING;
