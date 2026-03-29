-- ==============================================================================
-- GVM ZONE - Phase 3 Notification System SQL
-- Run this in the Supabase SQL Editor
-- ==============================================================================

-- 1. Create Notifications Table
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL, -- 'event', 'fest', 'timetable', 'calendar', 'general'
    target_role TEXT DEFAULT 'all' CHECK (target_role IN ('all', 'student', 'faculty', 'admin')),
    created_at BIGINT DEFAULT EXTRACT(EPOCH FROM NOW())::BIGINT * 1000
);

-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read relevant notifications" ON public.notifications;
DROP POLICY IF EXISTS "Faculty/Admin can create notifications" ON public.notifications;

-- Policy: Users can read notifications targeted at them or 'all'
CREATE POLICY "Anyone can read relevant notifications" 
    ON public.notifications FOR SELECT 
    USING (true); -- For simplicity, let everyone read for now, filtering can be done in app

-- Policy: Only Faculty and Admin can create notifications
CREATE POLICY "Faculty/Admin can create notifications" 
    ON public.notifications FOR INSERT 
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE users.auth_id = auth.uid() 
            AND (users.role = 'faculty' OR users.role = 'admin')
        )
    );

-- 2. Enable Realtime for Notifications
-- Ensure this table is added to the supabase_realtime publication
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND schemaname = 'public' 
    AND tablename = 'notifications'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
  END IF;
END $$;
