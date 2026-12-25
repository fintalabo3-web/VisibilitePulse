-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223141109
-- Original name: add_public_stats_rpc

create or replace function private.vp_public_stats()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'members', (select count(*) from public.profile where status = 'actif'),
    'activeMembers', (select count(*) from public.profile where status = 'actif' and updated_date >= now() - interval '30 days'),
    'requests', (select count(*) from public.support_request where status = 'active'),
    'missions', (select count(*) from public.mission where status = 'ouverte'),
    'completedMissions', (select count(*) from public.mission_assignment where status = 'validee'),
    'countries', (select count(distinct country) from public.profile where status = 'actif' and nullif(trim(country), '') is not null),
    'visits', (select coalesce(sum(count), 0) from public.page_view),
    'ideas', (select count(*) from public.idea where status is distinct from 'refusee'),
    'categories', 4
  );
$$;
revoke all on function private.vp_public_stats() from public, anon, authenticated;
grant usage on schema private to anon, authenticated;
grant execute on function private.vp_public_stats() to anon, authenticated;
create or replace function public.vp_public_stats()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select private.vp_public_stats();
$$;
revoke all on function public.vp_public_stats() from public;
grant execute on function public.vp_public_stats() to anon, authenticated;
