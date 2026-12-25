-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223134159
-- Original name: add_safe_public_read_views

create or replace view public.public_profiles
with (security_barrier = true)
as
select
  id, created_by_id as user_id, slug, display_name, profile_type,
  coalesce(company_name, '') as company_name,
  coalesce(headline, '') as headline,
  coalesce(bio, '') as bio,
  coalesce(about, '') as about,
  coalesce(avatar_url, '') as avatar_url,
  coalesce(cover_url, '') as cover_url,
  case when show_location is false then '' else coalesce(country, '') end as country,
  case when show_location is false then '' else coalesce(city, '') end as city,
  coalesce(activity_type, '') as activity_type,
  case when jsonb_typeof(links) = 'array' then links else '[]'::jsonb end as links,
  case when show_email is true then coalesce(contact_email, '') else '' end as contact_email,
  coalesce(accept_messages, true) as accept_messages,
  coalesce(verified, false) as verified,
  coalesce(trust_points, 0) as trust_points,
  coalesce(completed_missions, 0) as completed_missions,
  coalesce(given_supports, 0) as given_supports
from public.profile
where status = 'actif';

create or replace view public.public_support_requests
with (security_barrier = true)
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
