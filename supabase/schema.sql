-- =============================================================================
-- MY LITTLE ARCHIVE — Phase 1 Database Schema & Security Policies (Supabase)
-- Run this script in the Supabase SQL Editor (https://supabase.com/dashboard)
-- =============================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Shared updated_at trigger
-- -----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 2. Table: journals (01. My Journal)
-- -----------------------------------------------------------------------------
create table if not exists public.journals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  title text not null default '',
  content text not null default '',
  prompt text,
  entry_date date not null default current_date,
  tags text[] not null default '{}',
  media jsonb not null default '[]'::jsonb,
  -- media item shape: { "id": string, "path": string, "url": string, "type": "image" | "video", "caption"?: string }
  is_draft boolean not null default false,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_journals_user_date
  on public.journals (user_id, entry_date desc, created_at desc);

create index if not exists idx_journals_tags
  on public.journals using gin (tags);

drop trigger if exists set_journals_updated_at on public.journals;
create trigger set_journals_updated_at
  before update on public.journals
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 3. Table: memories (02. Memories — future-proofed for Phase 3 Memory Map)
-- -----------------------------------------------------------------------------
create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  caption text not null default '',
  story text not null default '',
  memory_date date not null default current_date,
  photos jsonb not null default '[]'::jsonb,
  -- photos item shape: { "id": string, "path": string, "url": string, "caption"?: string }
  people text[] not null default '{}',
  location_name text,
  latitude double precision,
  longitude double precision,
  is_featured boolean not null default false,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_memories_user_date
  on public.memories (user_id, memory_date desc, created_at desc);

create index if not exists idx_memories_geo
  on public.memories (user_id, latitude, longitude)
  where latitude is not null and longitude is not null;

drop trigger if exists set_memories_updated_at on public.memories;
create trigger set_memories_updated_at
  before update on public.memories
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Table: years (03. My Years — Annual Yearbook)
-- -----------------------------------------------------------------------------
create table if not exists public.years (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  year integer not null check (year >= 1900 and year <= 2150),
  three_words text[] not null default array['', '', ''],
  reflections jsonb not null default '{
    "biggest_achievements": "",
    "best_memories": "",
    "hardest_challenges": "",
    "how_i_changed": "",
    "lessons_learned": ""
  }'::jsonb,
  people_who_mattered text[] not null default '{}',
  letter_to_past_self text not null default '',
  curated_memory_ids uuid[] not null default '{}',
  direct_photos jsonb not null default '[]'::jsonb,
  -- direct_photos item shape: { "id": string, "path": string, "url": string, "caption"?: string }
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  unique (user_id, year)
);

create index if not exists idx_years_user_year
  on public.years (user_id, year desc);

drop trigger if exists set_years_updated_at on public.years;
create trigger set_years_updated_at
  before update on public.years
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 5. Row Level Security (RLS) — Strict Private Owner Isolation
-- -----------------------------------------------------------------------------
alter table public.journals enable row level security;
alter table public.memories enable row level security;
alter table public.years enable row level security;

-- journals policies
drop policy if exists "journals_select_own" on public.journals;
create policy "journals_select_own"
  on public.journals for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "journals_insert_own" on public.journals;
create policy "journals_insert_own"
  on public.journals for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "journals_update_own" on public.journals;
create policy "journals_update_own"
  on public.journals for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "journals_delete_own" on public.journals;
create policy "journals_delete_own"
  on public.journals for delete
  to authenticated
  using (auth.uid() = user_id);

-- memories policies
drop policy if exists "memories_select_own" on public.memories;
create policy "memories_select_own"
  on public.memories for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "memories_insert_own" on public.memories;
create policy "memories_insert_own"
  on public.memories for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "memories_update_own" on public.memories;
create policy "memories_update_own"
  on public.memories for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "memories_delete_own" on public.memories;
create policy "memories_delete_own"
  on public.memories for delete
  to authenticated
  using (auth.uid() = user_id);

-- years policies
drop policy if exists "years_select_own" on public.years;
create policy "years_select_own"
  on public.years for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "years_insert_own" on public.years;
create policy "years_insert_own"
  on public.years for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "years_update_own" on public.years;
create policy "years_update_own"
  on public.years for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "years_delete_own" on public.years;
create policy "years_delete_own"
  on public.years for delete
  to authenticated
  using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 6. Private Storage Bucket: archive-media
-- Every uploaded object MUST live under `<auth.uid()>/...`
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'archive-media',
  'archive-media',
  false,
  52428800, -- 50 MB max per file
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/avif',
    'video/mp4',
    'video/webm',
    'video/quicktime'
  ]
)
on conflict (id) do update
set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "archive_media_select_own" on storage.objects;
create policy "archive_media_select_own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'archive-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "archive_media_insert_own" on storage.objects;
create policy "archive_media_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'archive-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "archive_media_update_own" on storage.objects;
create policy "archive_media_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'archive-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'archive-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "archive_media_delete_own" on storage.objects;
create policy "archive_media_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'archive-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
