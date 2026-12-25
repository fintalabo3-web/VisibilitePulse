-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223145323
-- Original name: correct_page_view_day_constraint

ALTER TABLE public.page_view
  DROP CONSTRAINT page_view_day_format_check,
  ADD CONSTRAINT page_view_day_format_check
    CHECK (day ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$');
