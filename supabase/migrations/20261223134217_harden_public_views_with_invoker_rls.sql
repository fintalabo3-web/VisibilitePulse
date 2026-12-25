-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223134217
-- Original name: harden_public_views_with_invoker_rls

drop view if exists public.public_profiles;
drop view if exists public.public_support_requests;

create policy "public_read_active_profiles_safe_columns"
on public.profile for select to anon, authenticated
using (status = 'actif');

create policy "public_read_active_support_requests_safe_columns"
on public.support_request for select to anon, authenticated
using (status = 'active');

revoke select on public.profile from anon, authenticated;
grant select (
  id, created_by_id, created_date, slug, display_name, profile_type,
  company_name, headline, bio, about, avatar_url, cover_url,
  activity_type, links, accept_messages, verified, trust_points,
  completed_missions, given_supports, status
) on public.profile to anon, authenticated;

revoke select on public.support_request from anon, authenticated;
grant select (
  id, created_by_id, created_date, title, description, category, platform,
  support_type, link, image_url, participation_mode, reciprocity_note,
  participants_wanted, participants_count, valid_until, author_name,
  author_slug, author_avatar, status
) on public.support_request to anon, authenticated;

create or replace view public.public_profiles
with (security_invoker = true)
as
select
  id, created_by_id as user_id, slug, display_name, profile_type,
  coalesce(company_name, '') as company_name,
  coalesce(headline, '') as headline,
  coalesce(bio, '') as bio,
  coalesce(about, '') as about,
  coalesce(avatar_url, '') as avatar_url,
  coalesce(cover_url, '') as cover_url,
  ''::text as country,
  ''::text as city,
  coalesce(activity_type, '') as activity_type,
  case when jsonb_typeof(links) = 'array' then links else '[]'::jsonb end as links,
  ''::text as contact_email,
  coalesce(accept_messages, true) as accept_messages,
  coalesce(verified, false) as verified,
  coalesce(trust_points, 0) as trust_points,
  coalesce(completed_missions, 0) as completed_missions,
  coalesce(given_supports, 0) as given_supports
from public.profile
where status = 'actif';

create or replace view public.public_support_requests
with (security_invoker = true)
as
select
  id, created_by_id, created_date, title, description, category, platform,
  support_type, link, image_url, participation_mode, reciprocity_note,
  participants_wanted, participants_count, valid_until, author_name,
  author_slug, author_avatar
from public.support_request
where status = 'active';

grant select on public.public_profiles to anon, authenticated;
grant select on public.public_support_requests to anon, authenticated;
