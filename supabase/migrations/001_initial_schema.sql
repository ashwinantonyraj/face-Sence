-- =============================================================================
-- FaceSense Database Architecture — Migration 001
-- File: supabase/migrations/001_initial_schema.sql
--
-- Safe & idempotent:
-- - Contains NO destructive DROP TABLE commands.
-- - Uses CREATE TABLE IF NOT EXISTS, CREATE INDEX IF NOT EXISTS, and guarded
--   policy/publication checks so it can be run safely in a new Supabase project.
-- - Privacy-by-design: stores ONLY user-authorized numerical measurements.
--   Raw camera frames and images are NOT stored in the database.
-- =============================================================================

-- Enable pgcrypto for gen_random_uuid() (usually enabled by default in Supabase)
create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. TABLE: profiles
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. TABLE: analysis_sessions
-- -----------------------------------------------------------------------------
create table if not exists public.analysis_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  session_name text not null default 'Facial Analysis Session',
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  status text not null default 'in_progress'
    check (status in ('in_progress', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 3. TABLE: analysis_results
-- -----------------------------------------------------------------------------
create table if not exists public.analysis_results (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.analysis_sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  landmark_count integer not null default 0 check (landmark_count >= 0),
  face_width double precision,
  face_height double precision,
  face_ratio double precision,
  symmetry_measurement double precision,
  left_eye_distance double precision,
  right_eye_distance double precision,
  nose_width double precision,
  mouth_width double precision,
  head_rotation_x double precision,
  head_rotation_y double precision,
  head_rotation_z double precision,
  expression_coefficients jsonb not null default '{}'::jsonb,
  colour_statistics jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 4. TABLE: activity_logs
-- -----------------------------------------------------------------------------
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  activity_type text not null,
  description text not null default '',
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 5. PERFORMANCE INDEXES
-- -----------------------------------------------------------------------------
create index if not exists idx_profiles_created_at
  on public.profiles (created_at desc);

create index if not exists idx_analysis_sessions_user_id
  on public.analysis_sessions (user_id);
create index if not exists idx_analysis_sessions_started_at
  on public.analysis_sessions (started_at desc);
create index if not exists idx_analysis_sessions_created_at
  on public.analysis_sessions (created_at desc);
create index if not exists idx_analysis_sessions_user_created
  on public.analysis_sessions (user_id, created_at desc);

create index if not exists idx_analysis_results_session_id
  on public.analysis_results (session_id);
create index if not exists idx_analysis_results_user_id
  on public.analysis_results (user_id);
create index if not exists idx_analysis_results_created_at
  on public.analysis_results (created_at desc);

create index if not exists idx_activity_logs_user_id
  on public.activity_logs (user_id);
create index if not exists idx_activity_logs_created_at
  on public.activity_logs (created_at desc);
create index if not exists idx_activity_logs_user_created
  on public.activity_logs (user_id, created_at desc);

-- -----------------------------------------------------------------------------
-- 6. TRIGGERS: updated_at + automatic profile creation (no duplicates)
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgname = 'trg_profiles_updated_at'
      and tgrelid = 'public.profiles'::regclass
  ) then
    create trigger trg_profiles_updated_at
      before update on public.profiles
      for each row execute function public.set_updated_at();
  end if;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, ''),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgname = 'on_auth_user_created'
      and tgrelid = 'auth.users'::regclass
  ) then
    create trigger on_auth_user_created
      after insert on auth.users
      for each row execute function public.handle_new_user();
  end if;
end;
$$;

-- -----------------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY (RLS) — STRICT OWNER-ONLY ACCESS
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.analysis_sessions enable row level security;
alter table public.analysis_results enable row level security;
alter table public.activity_logs enable row level security;

-- profiles policies
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles' and policyname = 'profiles_select_own'
  ) then
    create policy "profiles_select_own"
      on public.profiles for select
      to authenticated
      using (auth.uid() = id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles' and policyname = 'profiles_update_own'
  ) then
    create policy "profiles_update_own"
      on public.profiles for update
      to authenticated
      using (auth.uid() = id)
      with check (auth.uid() = id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles' and policyname = 'profiles_insert_own'
  ) then
    create policy "profiles_insert_own"
      on public.profiles for insert
      to authenticated
      with check (auth.uid() = id);
  end if;
end;
$$;

-- analysis_sessions policies
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'analysis_sessions' and policyname = 'sessions_select_own'
  ) then
    create policy "sessions_select_own"
      on public.analysis_sessions for select
      to authenticated
      using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'analysis_sessions' and policyname = 'sessions_insert_own'
  ) then
    create policy "sessions_insert_own"
      on public.analysis_sessions for insert
      to authenticated
      with check (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'analysis_sessions' and policyname = 'sessions_update_own'
  ) then
    create policy "sessions_update_own"
      on public.analysis_sessions for update
      to authenticated
      using (auth.uid() = user_id)
      with check (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'analysis_sessions' and policyname = 'sessions_delete_own'
  ) then
    create policy "sessions_delete_own"
      on public.analysis_sessions for delete
      to authenticated
      using (auth.uid() = user_id);
  end if;
end;
$$;

-- analysis_results policies (also verifies session belongs to the same user!)
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'analysis_results' and policyname = 'results_select_own'
  ) then
    create policy "results_select_own"
      on public.analysis_results for select
      to authenticated
      using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'analysis_results' and policyname = 'results_insert_own'
  ) then
    create policy "results_insert_own"
      on public.analysis_results for insert
      to authenticated
      with check (
        auth.uid() = user_id
        and exists (
          select 1 from public.analysis_sessions s
          where s.id = session_id and s.user_id = auth.uid()
        )
      );
  end if;
end;
$$;

-- activity_logs policies
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'activity_logs' and policyname = 'logs_select_own'
  ) then
    create policy "logs_select_own"
      on public.activity_logs for select
      to authenticated
      using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'activity_logs' and policyname = 'logs_insert_own'
  ) then
    create policy "logs_insert_own"
      on public.activity_logs for insert
      to authenticated
      with check (auth.uid() = user_id);
  end if;
end;
$$;

-- -----------------------------------------------------------------------------
-- 8. SUPABASE REALTIME PUBLICATION
--    Realtime automatically enforces the RLS policies above for authenticated users.
-- -----------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'analysis_sessions'
  ) then
    alter publication supabase_realtime add table public.analysis_sessions;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'analysis_results'
  ) then
    alter publication supabase_realtime add table public.analysis_results;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'activity_logs'
  ) then
    alter publication supabase_realtime add table public.activity_logs;
  end if;
end;
$$;
