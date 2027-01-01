-- =============================================================================
-- MY LITTLE ARCHIVE — Phase 3: Memory Experience Additive Schema Migration
-- Safe to run on top of Phase 1 (schema.sql) and Phase 2 (phase2_schema.sql).
-- Preserves all existing tables, triggers, indexes, and RLS policies.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Table: year_songs (Music of My Year inside 03. My Years)
-- -----------------------------------------------------------------------------
create table if not exists public.year_songs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  year integer not null check (year >= 1900 and year <= 2150),
  title text not null default '',
  artist text not null default '',
  note text,
  media_url text,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_year_songs_user_year
  on public.year_songs (user_id, year desc, created_at asc);

-- -----------------------------------------------------------------------------
-- 2. Table: favorites (Favorites Shelf inside 06. About Me)
-- -----------------------------------------------------------------------------
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  category text not null check (category in ('book', 'movie', 'quote')),
  title text not null default '',
  creator text,
  note text,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_favorites_user_category
  on public.favorites (user_id, category, created_at desc);

-- -----------------------------------------------------------------------------
-- 3. Table: bucket_list (Soft Bucket List inside 04. Dream Board)
-- -----------------------------------------------------------------------------
create table if not exists public.bucket_list (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  title text not null default '',
  category text,
  is_completed boolean not null default false,
  completed_date date,
  memory_note text,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_bucket_list_user_status
  on public.bucket_list (user_id, is_completed, created_at desc);

-- -----------------------------------------------------------------------------
-- 4. Row Level Security (RLS) — Strict Private Owner Isolation
-- -----------------------------------------------------------------------------
alter table public.year_songs enable row level security;
alter table public.favorites enable row level security;
alter table public.bucket_list enable row level security;

-- year_songs policies
drop policy if exists "year_songs_select_own" on public.year_songs;
create policy "year_songs_select_own"
  on public.year_songs for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "year_songs_insert_own" on public.year_songs;
create policy "year_songs_insert_own"
  on public.year_songs for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "year_songs_update_own" on public.year_songs;
create policy "year_songs_update_own"
  on public.year_songs for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "year_songs_delete_own" on public.year_songs;
create policy "year_songs_delete_own"
  on public.year_songs for delete
  to authenticated
  using (auth.uid() = user_id);

-- favorites policies
drop policy if exists "favorites_select_own" on public.favorites;
create policy "favorites_select_own"
  on public.favorites for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "favorites_insert_own" on public.favorites;
create policy "favorites_insert_own"
  on public.favorites for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "favorites_update_own" on public.favorites;
create policy "favorites_update_own"
  on public.favorites for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "favorites_delete_own" on public.favorites;
create policy "favorites_delete_own"
  on public.favorites for delete
  to authenticated
  using (auth.uid() = user_id);

-- bucket_list policies
drop policy if exists "bucket_list_select_own" on public.bucket_list;
create policy "bucket_list_select_own"
  on public.bucket_list for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "bucket_list_insert_own" on public.bucket_list;
create policy "bucket_list_insert_own"
  on public.bucket_list for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "bucket_list_update_own" on public.bucket_list;
create policy "bucket_list_update_own"
  on public.bucket_list for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "bucket_list_delete_own" on public.bucket_list;
create policy "bucket_list_delete_own"
  on public.bucket_list for delete
  to authenticated
  using (auth.uid() = user_id);
