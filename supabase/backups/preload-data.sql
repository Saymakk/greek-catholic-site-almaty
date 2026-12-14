-- Run after `supabase db reset`, immediately before `psql -f data.sql`.
-- Migrations insert the same rows that a cloud pg_dump restores via COPY, which
-- would otherwise fail with duplicate primary keys.

BEGIN;

-- 20260410120000_liturgical_extras_templates_kinds_author.sql
TRUNCATE TABLE public.liturgical_kind_i18n;

-- 20260404000000_init.sql (+ 20260415120000_external_liturgical_widget.sql)
TRUNCATE TABLE public.site_settings;

-- 20260404000000_init.sql (placeholder history pages)
TRUNCATE TABLE public.page_content;

COMMIT;

-- Do not DELETE/TRUNCATE storage.objects here: local Supabase enforces
-- storage.protect_delete() on DELETE. After a fresh `supabase db reset` the
-- table is empty anyway. If you re-import data.sql without reset, run
-- `supabase db reset` first, or clear objects via the Storage API.
