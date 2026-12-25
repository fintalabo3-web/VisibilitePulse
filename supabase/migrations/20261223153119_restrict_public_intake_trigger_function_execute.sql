-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223153119
-- Original name: restrict_public_intake_trigger_function_execute

REVOKE ALL ON FUNCTION private.vp_guard_public_intake() FROM PUBLIC, anon, authenticated, service_role;
