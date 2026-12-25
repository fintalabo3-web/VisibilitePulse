-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223145759
-- Original name: restrict_page_view_writes_to_server

drop policy if exists page_view_public_insert on public.page_view;
revoke insert on public.page_view from anon, authenticated;

