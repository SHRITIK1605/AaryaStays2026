-- Run once in the Supabase SQL editor.
-- The publishable key cannot create tables or storage buckets.

create table if not exists public.properties (
  slug text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.properties enable row level security;

drop policy if exists "public read properties" on public.properties;
drop policy if exists "public write properties" on public.properties;

create policy "public read properties"
  on public.properties for select
  using (true);

create policy "public write properties"
  on public.properties for all
  using (true)
  with check (true);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.properties to anon, authenticated;

insert into storage.buckets (id, name, public)
values ('property-media', 'property-media', true)
on conflict (id) do update set public = true;

drop policy if exists "public read property media" on storage.objects;
drop policy if exists "public write property media" on storage.objects;

create policy "public read property media"
  on storage.objects for select
  using (bucket_id = 'property-media');

create policy "public write property media"
  on storage.objects for all
  using (bucket_id = 'property-media')
  with check (bucket_id = 'property-media');
