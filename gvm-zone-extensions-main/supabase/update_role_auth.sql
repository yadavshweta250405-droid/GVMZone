-- ============================================================
-- GVM ZONE — Role-Specific Auth Schema Update
-- Run this in Supabase SQL Editor
-- ============================================================

-- 1. Add new columns to public.users
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS phone_number TEXT,
ADD COLUMN IF NOT EXISTS department TEXT,
ADD COLUMN IF NOT EXISTS roll_number TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS course TEXT,
ADD COLUMN IF NOT EXISTS semester TEXT,
ADD COLUMN IF NOT EXISTS faculty_id TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS specialization TEXT,
ADD COLUMN IF NOT EXISTS admin_id TEXT UNIQUE;

-- 2. Update the handle_new_user() function to handle new metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (
    auth_id, 
    email, 
    name, 
    role,
    phone_number,
    department,
    roll_number,
    course,
    semester,
    faculty_id,
    specialization,
    admin_id
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'student'),
    NEW.raw_user_meta_data->>'phone_number',
    NEW.raw_user_meta_data->>'department',
    NEW.raw_user_meta_data->>'roll_number',
    NEW.raw_user_meta_data->>'course',
    NEW.raw_user_meta_data->>'semester',
    NEW.raw_user_meta_data->>'faculty_id',
    NEW.raw_user_meta_data->>'specialization',
    NEW.raw_user_meta_data->>'admin_id'
  )
  ON CONFLICT (auth_id) DO UPDATE SET
    name = EXCLUDED.name,
    role = EXCLUDED.role,
    phone_number = EXCLUDED.phone_number,
    department = EXCLUDED.department,
    roll_number = EXCLUDED.roll_number,
    course = EXCLUDED.course,
    semester = EXCLUDED.semester,
    faculty_id = EXCLUDED.faculty_id,
    specialization = EXCLUDED.specialization,
    admin_id = EXCLUDED.admin_id;
    
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
