-- DELETE ALL USERS MIGRATION
-- CAUTION: This will permanently delete all users from both the authentication system
-- and the public users table.

-- First, delete all profiles from the public users table. 
-- (This might happen automatically if auth.users cascades, but it's safer to be explicit).
DELETE FROM public.users;

-- Second, delete all users from the Supabase built-in Auth schema.
-- Note: As a security measure, Supabase might restrict direct DELETE commands to `auth.users` 
-- from the SQL editor depending on your project settings. 
-- If this fails, you will need to delete them manually via the Supabase Dashboard UI 
-- (Authentication -> Users -> Select All -> Delete).

DELETE FROM auth.users;

-- Optional: Reset other tables that might depend on users if desired 
-- (e.g., quizzes, notes). Uncomment if you want a complete wipe.
-- DELETE FROM public.quizzes;
-- DELETE FROM public.notes;
-- DELETE FROM public.user_saved_notes;
-- DELETE FROM public.user_saved_quizzes;
-- DELETE FROM public.discussion_posts;
