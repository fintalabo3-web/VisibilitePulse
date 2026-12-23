-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223145301
-- Original name: page_view_input_constraints

ALTER TABLE public.page_view
  ADD CONSTRAINT page_view_path_format_check
    CHECK (path ~ '^/[^?#[:cntrl:]]{0,119}$'),
  ADD CONSTRAINT page_view_day_format_check
    CHECK (day ~ '^\\d{4}-\\d{2}-\\d{2}$'),
  ADD CONSTRAINT page_view_count_unit_check
    CHECK (count = 1);
