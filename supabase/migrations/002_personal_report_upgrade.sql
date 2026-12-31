-- =============================================================================
-- FaceSense AI Upgrade — Migration 002
-- File: supabase/migrations/002_personal_report_upgrade.sql
--
-- Safe, additive, idempotent migration.
-- Extends public.analysis_results with JSONB columns for the unified
-- single-photo personal report (observations, colour palette, recommendations,
-- image quality & optional style preferences).
--
-- Privacy guarantee: NO uploaded face images or heatmaps are stored by default.
-- =============================================================================

alter table public.analysis_results
  add column if not exists report_payload jsonb not null default '{}'::jsonb;

alter table public.analysis_results
  add column if not exists image_quality jsonb not null default '{}'::jsonb;

alter table public.analysis_results
  add column if not exists preferences_snapshot jsonb not null default '{}'::jsonb;
