-- Applied to the Supabase project as migration "aarya_properties_and_media".
-- Public pages read public.properties with the publishable key.
-- All writes go through security-definer functions that check a server-only
-- token (Vercel env PROPERTIES_WRITE_TOKEN); only its sha256 hash is stored here.

create table if not exists public.properties (
  slug text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.properties enable row level security;
drop policy if exists "public read properties" on public.properties;
create policy "public read properties" on public.properties for select to anon, authenticated using (true);
revoke insert, update, delete on public.properties from anon, authenticated;
grant select on public.properties to anon, authenticated;

create table if not exists public.property_media (
  id uuid primary key default gen_random_uuid(),
  content_type text not null,
  bytes bytea not null,
  created_at timestamptz not null default now()
);
alter table public.property_media enable row level security;
revoke all on public.property_media from anon, authenticated;

create schema if not exists admin_private;
revoke all on schema admin_private from public, anon, authenticated;
create table if not exists admin_private.write_tokens (
  token_hash text primary key,
  created_at timestamptz not null default now()
);

create or replace function admin_private.token_ok(p_token text)
returns boolean language sql stable security definer set search_path = ''
as $$
  select p_token is not null and length(p_token) >= 32 and exists (
    select 1 from admin_private.write_tokens
    where token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
  );
$$;
revoke all on function admin_private.token_ok(text) from public, anon, authenticated;

create or replace function public.admin_upsert_property(p_token text, p_slug text, p_data jsonb)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not admin_private.token_ok(p_token) then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_slug is null or p_slug !~ '^[a-z0-9-]{1,80}$' then raise exception 'bad slug'; end if;
  insert into public.properties (slug, data, updated_at) values (p_slug, p_data, now())
  on conflict (slug) do update set data = excluded.data, updated_at = now();
end;
$$;

create or replace function public.admin_delete_property(p_token text, p_slug text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not admin_private.token_ok(p_token) then raise exception 'not allowed' using errcode = '42501'; end if;
  delete from public.properties where slug = p_slug;
end;
$$;

create or replace function public.admin_add_media(p_token text, p_content_type text, p_base64 text)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare new_id uuid;
begin
  if not admin_private.token_ok(p_token) then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_content_type not in ('image/jpeg','image/png','image/webp') then raise exception 'bad type'; end if;
  if length(p_base64) > 8000000 then raise exception 'too large'; end if;
  insert into public.property_media (content_type, bytes) values (p_content_type, decode(p_base64, 'base64')) returning id into new_id;
  return new_id;
end;
$$;

create or replace function public.get_media(p_id uuid)
returns table (content_type text, b64 text) language sql stable security definer set search_path = ''
as $$
  select m.content_type, encode(m.bytes, 'base64') from public.property_media m where m.id = p_id;
$$;

revoke all on function public.admin_upsert_property(text, text, jsonb) from public;
revoke all on function public.admin_delete_property(text, text) from public;
revoke all on function public.admin_add_media(text, text, text) from public;
revoke all on function public.get_media(uuid) from public;
grant execute on function public.admin_upsert_property(text, text, jsonb) to anon, authenticated;
grant execute on function public.admin_delete_property(text, text) to anon, authenticated;
grant execute on function public.admin_add_media(text, text, text) to anon, authenticated;
grant execute on function public.get_media(uuid) to anon, authenticated;
