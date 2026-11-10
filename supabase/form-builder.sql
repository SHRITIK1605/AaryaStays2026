-- Optional structure for a later private Supabase project.
-- This app stores check-in forms and guest documents on the server
-- (data/builder) because the connected Supabase project only has a
-- publishable key and the existing tables allow public writes.
-- Do not put guest identity documents in a publicly readable table.

create table if not exists public.builder_forms (
  id text primary key,
  org_id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.builder_forms enable row level security;

revoke all on public.builder_forms from anon, authenticated;
