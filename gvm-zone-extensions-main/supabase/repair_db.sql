-- Repair script for GVM Zone Database
-- Run this in the Supabase SQL Editor to ensure all tables and policies are correctly set up.

-- 0. Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Ensure 'events' table structure (Fests and regular Events)
CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    date DATE NOT NULL,
    venue TEXT,
    description TEXT,
    status TEXT DEFAULT 'Published',
    category TEXT DEFAULT 'Event',
    created_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID REFERENCES auth.users(id)
);

-- Reset RLS for events
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public Read Events" ON events;
DROP POLICY IF EXISTS "Faculty/Admin All Events" ON events;
CREATE POLICY "Public Read Events" ON events FOR SELECT USING (true);
CREATE POLICY "Faculty/Admin All Events" ON events FOR ALL USING (auth.role() = 'authenticated');

-- 2. academic_calendar
CREATE TABLE IF NOT EXISTS academic_calendar (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    date DATE NOT NULL,
    description TEXT,
    type TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID REFERENCES auth.users(id)
);

DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='academic_calendar' AND column_name='created_by') THEN
        ALTER TABLE academic_calendar ADD COLUMN created_by UUID REFERENCES auth.users(id);
    END IF;
END $$;

ALTER TABLE academic_calendar ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public Read Calendar" ON academic_calendar;
DROP POLICY IF EXISTS "Faculty/Admin All Calendar" ON academic_calendar;
CREATE POLICY "Public Read Calendar" ON academic_calendar FOR SELECT USING (true);
CREATE POLICY "Faculty/Admin All Calendar" ON academic_calendar FOR ALL USING (auth.role() = 'authenticated');

-- 3. exam_timetable
CREATE TABLE IF NOT EXISTS exam_timetable (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subject TEXT NOT NULL,
    exam_date DATE NOT NULL,
    time_slot TEXT NOT NULL,
    room TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID REFERENCES auth.users(id)
);

ALTER TABLE exam_timetable ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public Read Timetable" ON exam_timetable;
DROP POLICY IF EXISTS "Faculty/Admin All Timetable" ON exam_timetable;
CREATE POLICY "Public Read Timetable" ON exam_timetable FOR SELECT USING (true);
CREATE POLICY "Faculty/Admin All Timetable" ON exam_timetable FOR ALL USING (auth.role() = 'authenticated');

-- 4. interview_questions
CREATE TABLE IF NOT EXISTS interview_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category TEXT NOT NULL,
    question TEXT NOT NULL,
    author_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000
);

ALTER TABLE interview_questions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public Read Interview Questions" ON interview_questions;
DROP POLICY IF EXISTS "Faculty/Admin All Interview Questions" ON interview_questions;
CREATE POLICY "Public Read Interview Questions" ON interview_questions FOR SELECT USING (true);
CREATE POLICY "Faculty/Admin All Interview Questions" ON interview_questions FOR ALL USING (auth.role() = 'authenticated');

-- 5. activity_log
CREATE TABLE IF NOT EXISTS activity_log (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    user_name TEXT,
    action TEXT NOT NULL,
    details TEXT,
    target_role TEXT DEFAULT 'all',
    created_at BIGINT DEFAULT extract(epoch from now()) * 1000
);

ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read access for all users" ON activity_log;
CREATE POLICY "Enable read access for all users" ON activity_log FOR SELECT USING (true);
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON activity_log;
CREATE POLICY "Enable insert for authenticated users" ON activity_log FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- 6. notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public Read Notifications" ON notifications;
CREATE POLICY "Public Read Notifications" ON notifications FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admin All Notifications" ON notifications;
CREATE POLICY "Admin All Notifications" ON notifications FOR ALL USING (auth.role() = 'authenticated');

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='is_read') THEN
        ALTER TABLE notifications ADD COLUMN is_read BOOLEAN DEFAULT false;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='link') THEN
        ALTER TABLE notifications ADD COLUMN link TEXT;
    END IF;
END $$;

-- 7. study_planner
CREATE TABLE IF NOT EXISTS study_planner (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    task_text TEXT NOT NULL,
    is_completed BOOLEAN DEFAULT false,
    created_at BIGINT DEFAULT extract(epoch from now()) * 1000
);

ALTER TABLE study_planner ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage own tasks" ON study_planner;
CREATE POLICY "Users can manage own tasks" ON study_planner FOR ALL USING (auth.uid() = user_id);

-- 8. user_registered_events
CREATE TABLE IF NOT EXISTS user_registered_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'Registered',
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(user_id, event_id)
);

ALTER TABLE user_registered_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage own registrations" ON user_registered_events;
CREATE POLICY "Users can manage own registrations" ON user_registered_events FOR ALL USING (auth.uid() = user_id);

-- 9. notes table
CREATE TABLE IF NOT EXISTS notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    subject TEXT,
    description TEXT,
    chapters INTEGER DEFAULT 0,
    pages INTEGER DEFAULT 0,
    size TEXT,
    rating DECIMAL DEFAULT 0,
    badge TEXT,
    updated TEXT,
    download_url TEXT,
    author_id UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Add description column if missing (fixes the reported error)
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notes' AND column_name='description') THEN
        ALTER TABLE notes ADD COLUMN description TEXT;
    END IF;
END $$;

ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public Read Notes" ON notes;
DROP POLICY IF EXISTS "Faculty Manage Own Notes" ON notes;
CREATE POLICY "Public Read Notes" ON notes FOR SELECT USING (true);
CREATE POLICY "Faculty Manage Own Notes" ON notes FOR ALL USING (auth.role() = 'authenticated');

-- 10. quizzes table
CREATE TABLE IF NOT EXISTS quizzes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    category TEXT,
    questions INTEGER DEFAULT 0,
    time INTEGER DEFAULT 15,
    difficulty TEXT DEFAULT 'Medium',
    badge TEXT,
    author_id UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public Read Quizzes" ON quizzes;
DROP POLICY IF EXISTS "Faculty Manage Own Quizzes" ON quizzes;
CREATE POLICY "Public Read Quizzes" ON quizzes FOR SELECT USING (true);
CREATE POLICY "Faculty Manage Own Quizzes" ON quizzes FOR ALL USING (auth.role() = 'authenticated');

-- 11. quiz_questions table
CREATE TABLE IF NOT EXISTS quiz_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    options JSONB,
    correct_answer INTEGER,
    created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public Read Questions" ON quiz_questions;
DROP POLICY IF EXISTS "Faculty Manage Questions" ON quiz_questions;
CREATE POLICY "Public Read Questions" ON quiz_questions FOR SELECT USING (true);
CREATE POLICY "Faculty Manage Questions" ON quiz_questions FOR ALL USING (auth.role() = 'authenticated');

-- 12. Realtime Enablement
DO $$ 
BEGIN
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE events; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE academic_calendar; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE exam_timetable; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE interview_questions; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE notifications; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE study_planner; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE user_registered_events; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE notes; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE quizzes; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE quiz_questions; EXCEPTION WHEN others THEN NULL; END;
END $$;
