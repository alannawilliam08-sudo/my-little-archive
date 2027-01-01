-- =============================================================================
-- MY LITTLE ARCHIVE — Phase 2: Self-Discovery Additive Schema Migration
-- Safe to run on top of Phase 1 (supabase/schema.sql) — does NOT drop any tables.
-- =============================================================================

-- Ensure shared updated_at trigger function exists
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
-- 1. Table: vision_items (04. Dream Board — Annual Vision Board)
-- -----------------------------------------------------------------------------
create table if not exists public.vision_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  year integer not null check (year >= 1900 and year <= 2150),
  type text not null check (type in ('image', 'quote', 'goal')),
  title text,
  content text not null default '',
  image_url text,
  image_path text,
  deadline date,
  is_realized boolean not null default false,
  realized_note text,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_vision_items_user_year
  on public.vision_items (user_id, year desc, created_at desc);

-- -----------------------------------------------------------------------------
-- 2. Table: letters (05. Letters to Myself — Time-Capsule Letters)
-- -----------------------------------------------------------------------------
create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  title text not null default '',
  recipient_type text not null check (
    recipient_type in ('future_self', 'past_self', 'birthday', 'goal_achieved', 'year_end')
  ),
  content text not null default '',
  written_date date not null default current_date,
  unlock_date date not null default current_date,
  is_opened boolean not null default false,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_letters_user_unlock
  on public.letters (user_id, unlock_date desc, written_date desc);

-- Server/Database-enforced time-lock view:
-- Masks `content` to NULL whenever `recipient_type <> 'past_self'` and `unlock_date > current_date`.
-- Uses security_invoker = true so underlying RLS policies on public.letters always apply.
create or replace view public.letters_safe
with (security_invoker = true)
as
select
  id,
  user_id,
  title,
  recipient_type,
  case
    when recipient_type = 'past_self' or unlock_date <= current_date then content
    else null
  end as content,
  written_date,
  unlock_date,
  is_opened,
  (recipient_type <> 'past_self' and unlock_date > current_date) as is_locked,
  created_at
from public.letters;

grant select on public.letters_safe to authenticated;

-- -----------------------------------------------------------------------------
-- 3. Table: about_snapshots (06. About Me — Self-Discovery & Annual Snapshots)
-- -----------------------------------------------------------------------------
create table if not exists public.about_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  year integer check (year is null or (year >= 1900 and year <= 2150)),
  -- year IS NULL represents the live "Current" active self-discovery profile
  personality_values text not null default '',
  interests_hobbies text not null default '',
  beliefs text not null default '',
  want_to_learn text not null default '',
  strengths_weaknesses text not null default '',
  changing_perspectives text not null default '',
  updated_at timestamptz not null default timezone('utc'::text, now())
);

-- One active current profile (year is null) per user
create unique index if not exists idx_about_snapshots_user_current
  on public.about_snapshots (user_id)
  where year is null;

-- One frozen annual snapshot per (user, year)
create unique index if not exists idx_about_snapshots_user_year
  on public.about_snapshots (user_id, year)
  where year is not null;

drop trigger if exists set_about_snapshots_updated_at on public.about_snapshots;
create trigger set_about_snapshots_updated_at
  before update on public.about_snapshots
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Row Level Security (RLS) — Strict Private Owner Isolation
-- -----------------------------------------------------------------------------
alter table public.vision_items enable row level security;
alter table public.letters enable row level security;
alter table public.about_snapshots enable row level security;

-- vision_items policies
drop policy if exists "vision_items_select_own" on public.vision_items;
create policy "vision_items_select_own"
  on public.vision_items for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "vision_items_insert_own" on public.vision_items;
create policy "vision_items_insert_own"
  on public.vision_items for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "vision_items_update_own" on public.vision_items;
create policy "vision_items_update_own"
  on public.vision_items for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "vision_items_delete_own" on public.vision_items;
create policy "vision_items_delete_own"
  on public.vision_items for delete
  to authenticated
  using (auth.uid() = user_id);

-- letters policies
drop policy if exists "letters_select_own" on public.letters;
create policy "letters_select_own"
  on public.letters for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "letters_insert_own" on public.letters;
create policy "letters_insert_own"
  on public.letters for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "letters_update_own" on public.letters;
create policy "letters_update_own"
  on public.letters for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "letters_delete_own" on public.letters;
create policy "letters_delete_own"
  on public.letters for delete
  to authenticated
  using (auth.uid() = user_id);

-- about_snapshots policies
drop policy if exists "about_snapshots_select_own" on public.about_snapshots;
create policy "about_snapshots_select_own"
  on public.about_snapshots for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "about_snapshots_insert_own" on public.about_snapshots;
create policy "about_snapshots_insert_own"
  on public.about_snapshots for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "about_snapshots_update_own" on public.about_snapshots;
create policy "about_snapshots_update_own"
  on public.about_snapshots for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "about_snapshots_delete_own" on public.about_snapshots;
create policy "about_snapshots_delete_own"
  on public.about_snapshots for delete
  to authenticated
  using (auth.uid() = user_id);
