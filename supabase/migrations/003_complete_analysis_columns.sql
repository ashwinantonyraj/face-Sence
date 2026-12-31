-- =============================================================================
-- FaceSense AI — Migration 003 (Complete Analysis Columns)
-- File: supabase/migrations/003_complete_analysis_columns.sql
--
-- Safe, additive, idempotent migration.
-- Run AFTER 001_initial_schema.sql and 002_personal_report_upgrade.sql.
-- Contains NO DROP TABLE / TRUNCATE / DELETE statements.
-- =============================================================================

alter table public.analysis_results
  add column if not exists face_shape text;

alter table public.analysis_results
  add column if not exists facial_landmarks jsonb not null default '{}'::jsonb;

alter table public.analysis_results
  add column if not exists facial_measurements jsonb not null default '{}'::jsonb;

alter table public.analysis_results
  add column if not exists skin_observations jsonb not null default '{}'::jsonb;

alter table public.analysis_results
  add column if not exists colour_analysis jsonb not null default '{}'::jsonb;

alter table public.analysis_results
  add column if not exists hairstyle_recommendations jsonb not null default '[]'::jsonb;

alter table public.analysis_results
  add column if not exists fashion_recommendations jsonb not null default '[]'::jsonb;

alter table public.analysis_results
  add column if not exists glasses_recommendations jsonb not null default '{}'::jsonb;

alter table public.analysis_results
  add column if not exists confidence_information jsonb not null default '{}'::jsonb;

-- Allow authenticated owners to delete their own analysis_results rows as well
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'analysis_results'
      and policyname = 'results_delete_own'
  ) then
    create policy "results_delete_own"
      on public.analysis_results for delete
      to authenticated
      using (auth.uid() = user_id);
  end if;
end;
$$;

-- Helpful index for filtering history by face_shape
create index if not exists idx_analysis_results_face_shape
  on public.analysis_results (face_shape);
