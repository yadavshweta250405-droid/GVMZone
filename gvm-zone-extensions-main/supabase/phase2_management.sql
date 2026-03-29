-- ==============================================================================
-- GVM ZONE - Phase 2 Dashboard Management SQL
-- Run this in the Supabase SQL Editor
-- ==============================================================================

-- 1. Upgrade Events Table
-- Add category column to distinguish between general Events and College Fests
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='events' AND column_name='category') THEN
        ALTER TABLE public.events ADD COLUMN category TEXT DEFAULT 'Event' CHECK (category IN ('Event', 'Fest'));
    END IF;
END $$;

-- 2. Create Academic Calendar Table
CREATE TABLE IF NOT EXISTS public.academic_calendar (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    date TEXT NOT NULL, -- YYYY-MM-DD
    description TEXT,
    type TEXT DEFAULT 'Academic' CHECK (type IN ('Academic', 'Holiday', 'Exam')),
    created_by UUID REFERENCES public.users(auth_id) ON DELETE CASCADE,
    created_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000
);

-- Enable RLS for Academic Calendar
ALTER TABLE public.academic_calendar ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read calendar" ON public.academic_calendar;
DROP POLICY IF EXISTS "Faculty/Admin can manage calendar" ON public.academic_calendar;

CREATE POLICY "Anyone can read calendar" ON public.academic_calendar FOR SELECT USING (true);

CREATE POLICY "Faculty/Admin can manage calendar" ON public.academic_calendar FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE users.auth_id = auth.uid() 
        AND (users.role = 'faculty' OR users.role = 'admin')
    )
);

-- 3. Update Exam Timetable RLS
-- Ensure Faculty and Admin can manage it
DROP POLICY IF EXISTS "Authenticated can manage timetable" ON public.exam_timetable;
CREATE POLICY "Faculty/Admin can manage timetable" ON public.exam_timetable FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE users.auth_id = auth.uid() 
        AND (users.role = 'faculty' OR users.role = 'admin')
    )
);
