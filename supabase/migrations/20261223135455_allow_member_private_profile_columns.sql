-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223135455
-- Original name: allow_member_private_profile_columns

GRANT SELECT ON TABLE public.profile TO authenticated; COMMENT ON TABLE public.profile IS 'Member profile data. Row-level security limits authenticated reads to the owner and administrators; anonymous users receive only explicitly granted safe columns and the public_profiles view.';
