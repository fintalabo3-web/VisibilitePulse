-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223131644
-- Original name: tighten_admin_helper_permissions


revoke execute on function public.is_vp_admin() from anon;
drop policy if exists "idea_public_read" on public.idea;
create policy "idea_public_read" on public.idea
for select to anon, authenticated using (status <> 'refusee');

