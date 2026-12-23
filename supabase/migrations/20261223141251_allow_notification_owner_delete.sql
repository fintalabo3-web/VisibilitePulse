-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223141251
-- Original name: allow_notification_owner_delete

drop policy if exists notification_owner_delete on public.notification;
create policy notification_owner_delete on public.notification
for delete to authenticated
using (user_id = (select auth.uid())::text or public.is_vp_admin());
