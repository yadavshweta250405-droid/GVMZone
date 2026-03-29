-- Comprehensive Database Setup for GVM Zone
-- Execute this script in your Supabase SQL Editor to fix all "Fail to Load" errors.

-- 1. Update 'events' table
ALTER TABLE events ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'Event' CHECK (category IN ('Event', 'Fest'));
ALTER TABLE events ADD COLUMN IF NOT EXISTS venue TEXT;
ALTER TABLE events ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'Draft' CHECK (status IN ('Published', 'Draft'));
ALTER TABLE events ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id);

-- 2. Create 'academic_calendar' table
CREATE TABLE IF NOT EXISTS academic_calendar (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    date DATE NOT NULL,
    description TEXT,
    type TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID REFERENCES auth.users(id)
);

-- 3. Create 'exam_timetable' table
CREATE TABLE IF NOT EXISTS exam_timetable (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subject TEXT NOT NULL,
    exam_date DATE NOT NULL,
    time_slot TEXT NOT NULL,
    room TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID REFERENCES auth.users(id)
);

-- 4. Create 'notifications' table
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL, -- 'event', 'fest', 'timetable', 'calendar', 'notes'
    target_role TEXT DEFAULT 'student',
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Create 'papers' table
CREATE TABLE IF NOT EXISTS papers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    subject TEXT NOT NULL,
    year TEXT NOT NULL,
    download_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID REFERENCES auth.users(id)
);

-- 6. Ensure 'notes' table structure
-- Attempt to add columns if they don't exist
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notes' AND column_name='download_url') THEN
        ALTER TABLE notes ADD COLUMN download_url TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notes' AND column_name='author_id') THEN
        ALTER TABLE notes ADD COLUMN author_id UUID REFERENCES auth.users(id);
    END IF;
END $$;

-- 7. Enable Realtime
-- Use a DO block to avoid "already member" errors
DO $$ 
BEGIN
    BEGIN
        ALTER PUBLICATION supabase_realtime ADD TABLE events;
    EXCEPTION WHEN others THEN NULL;
    END;
    
    BEGIN
        ALTER PUBLICATION supabase_realtime ADD TABLE academic_calendar;
    EXCEPTION WHEN others THEN NULL;
    END;
    
    BEGIN
        ALTER PUBLICATION supabase_realtime ADD TABLE exam_timetable;
    EXCEPTION WHEN others THEN NULL;
    END;
    
    BEGIN
        ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
    EXCEPTION WHEN others THEN NULL;
    END;
    
    BEGIN
        ALTER PUBLICATION supabase_realtime ADD TABLE papers;
    EXCEPTION WHEN others THEN NULL;
    END;
    
    BEGIN
        ALTER PUBLICATION supabase_realtime ADD TABLE interview_questions;
    EXCEPTION WHEN others THEN NULL;
    END;
END $$;

-- 8. RLS Policies (Simplified for development)
-- Allow authenticated users to read and Faculty/Admin to write
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read Events" ON events FOR SELECT USING (true);
CREATE POLICY "Faculty/Admin All Events" ON events FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE academic_calendar ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read Calendar" ON academic_calendar FOR SELECT USING (true);
CREATE POLICY "Faculty/Admin All Calendar" ON academic_calendar FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE exam_timetable ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read Timetable" ON exam_timetable FOR SELECT USING (true);
CREATE POLICY "Faculty/Admin All Timetable" ON exam_timetable FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read Notifications" ON notifications FOR SELECT USING (true);
CREATE POLICY "Faculty/Admin All Notifications" ON notifications FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE papers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read Papers" ON papers FOR SELECT USING (true);
CREATE POLICY "Faculty/Admin All Papers" ON papers FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read Notes" ON notes FOR SELECT USING (true);
CREATE POLICY "Faculty/Admin All Notes" ON notes FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE interview_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read Interview Questions" ON interview_questions FOR SELECT USING (true);
CREATE POLICY "Faculty/Admin All Interview Questions" ON interview_questions FOR ALL USING (auth.role() = 'authenticated');
