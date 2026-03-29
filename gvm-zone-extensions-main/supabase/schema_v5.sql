-- Migration: Create platform_settings table
-- This table is designed to hold a single row (id=1) storing configuration JSON

CREATE TABLE IF NOT EXISTS public.platform_settings (
    id integer PRIMARY KEY DEFAULT 1,
    config jsonb NOT NULL DEFAULT '{}'::jsonb,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Ensure only one row can ever exist in this table using a check constraint
ALTER TABLE public.platform_settings 
ADD CONSTRAINT enforce_single_row CHECK (id = 1);

-- Enable RLS
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- Allow anyone (or just authenticated users) to read the settings
CREATE POLICY "Anyone can read platform settings"
    ON public.platform_settings FOR SELECT
    TO public
    USING (true);

-- Allow only admins to update the settings
-- (Assuming the user's role is stored in their JWT or the public.users table)
CREATE POLICY "Only admins can insert/update platform settings"
    ON public.platform_settings FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid() AND users.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid() AND users.role = 'admin'
        )
    );

-- Insert the default starting configuration if it doesn't already exist
INSERT INTO public.platform_settings (id, config)
VALUES (
    1, 
    '{"timeout": "30", "pushLogs": false, "twoFactor": true, "emailLogs": true, "contactEmail": "admin@gvm.edu", "platformName": "GVM ZONE"}'::jsonb
)
ON CONFLICT (id) DO NOTHING;
