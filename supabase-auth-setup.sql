-- Run this in Supabase Dashboard > SQL Editor.
-- Adds ownership metadata for advertisements created by signed-in users.
ALTER TABLE public.ads
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS ads_user_id_idx ON public.ads(user_id);

-- IMPORTANT: Review your existing Row Level Security policies before changing them.
-- The app's sign-up/login uses Supabase Auth (email + password).
-- In Supabase Dashboard > Authentication > URL Configuration, add your deployed
-- website URL to Site URL / Redirect URLs. Enable email confirmation if desired.
-- Do not put a service_role key in the frontend .env file.
