-- Add the otp_codes table if it does not exist
create table if not exists public.otp_codes (
  id uuid default gen_random_uuid() primary key,
  email text not null,
  otp text not null,
  expires_at timestamp with time zone not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.otp_codes enable row level security;

-- Add a unique constraint to email so upsert works
alter table public.otp_codes add constraint otp_codes_email_key unique (email);

-- Allow anonymous access only. We will use the service_role key to manage OTPs.
-- Or just leave it restricted and rely entirely on service_role.
