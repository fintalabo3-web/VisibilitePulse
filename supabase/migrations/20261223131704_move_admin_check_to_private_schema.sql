-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223131704
-- Original name: move_admin_check_to_private_schema


create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.is_vp_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles ur
    where ur.user_id = auth.uid() and ur.role = 'admin'
  );
$$;
revoke all on function private.is_vp_admin() from public, anon;
grant execute on function private.is_vp_admin() to authenticated;

create or replace function public.is_vp_admin()
returns boolean
language sql
stable
security invoker
set search_path = public, private
as $$
  select private.is_vp_admin();
$$;
revoke all on function public.is_vp_admin() from public, anon;
grant execute on function public.is_vp_admin() to authenticated;

