-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223131632
-- Original name: secure_visibilitepulse_rls_policies


create or replace function public.is_vp_admin()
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
revoke all on function public.is_vp_admin() from public;
grant execute on function public.is_vp_admin() to anon, authenticated;

-- Public read-only content
create policy "public_read_published_announcements" on public.announcement
for select to anon, authenticated using (published = true);
create policy "public_read_published_faq" on public.faq_item
for select to anon, authenticated using (published = true);
create policy "public_read_open_missions" on public.mission
for select to anon, authenticated using (status in ('ouverte','en_cours'));
create policy "public_read_active_support_requests" on public.support_request
for select to anon, authenticated using (status = 'active');
create policy "public_read_published_offers" on public.professional_offer
for select to anon, authenticated using (status = 'publiee');

-- User-owned records: members can only access their own private data.
create policy "profile_owner_all" on public.profile
for all to authenticated
using (created_by_id = auth.uid() or public.is_vp_admin())
with check (created_by_id = auth.uid() or public.is_vp_admin());

create policy "support_request_owner_all" on public.support_request
for all to authenticated
using (created_by_id = auth.uid() or public.is_vp_admin())
with check (created_by_id = auth.uid() or public.is_vp_admin());

create policy "mission_owner_all" on public.mission
for all to authenticated
using (created_by_id = auth.uid() or public.is_vp_admin())
with check (created_by_id = auth.uid() or public.is_vp_admin());

create policy "support_action_participants_read" on public.support_action
for select to authenticated
using (created_by_id = auth.uid() or owner_id = auth.uid()::text or public.is_vp_admin());
create policy "support_action_member_create" on public.support_action
for insert to authenticated
with check (created_by_id = auth.uid());
create policy "support_action_admin_all" on public.support_action
for all to authenticated using (public.is_vp_admin()) with check (public.is_vp_admin());

create policy "mission_assignment_participant_or_owner" on public.mission_assignment
for select to authenticated
using (created_by_id = auth.uid() or mission_owner_id = auth.uid()::text or public.is_vp_admin());
create policy "mission_assignment_member_create" on public.mission_assignment
for insert to authenticated with check (created_by_id = auth.uid());
create policy "mission_assignment_member_update" on public.mission_assignment
for update to authenticated using (created_by_id = auth.uid() or public.is_vp_admin())
with check (created_by_id = auth.uid() or public.is_vp_admin());

create policy "notification_owner_read_update" on public.notification
for select to authenticated using (user_id = auth.uid()::text or public.is_vp_admin());
create policy "notification_owner_update" on public.notification
for update to authenticated using (user_id = auth.uid()::text or public.is_vp_admin())
with check (user_id = auth.uid()::text or public.is_vp_admin());

create policy "conversation_participants_all" on public.conversation
for all to authenticated
using (user_a_id = auth.uid()::text or user_b_id = auth.uid()::text or public.is_vp_admin())
with check (user_a_id = auth.uid()::text or user_b_id = auth.uid()::text or public.is_vp_admin());

create policy "message_participants_read" on public.message
for select to authenticated
using (sender_id = auth.uid()::text or user_a_id = auth.uid()::text or user_b_id = auth.uid()::text or public.is_vp_admin());
create policy "message_sender_create" on public.message
for insert to authenticated
with check (sender_id = auth.uid()::text and (user_a_id = auth.uid()::text or user_b_id = auth.uid()::text));
create policy "message_participants_update" on public.message
for update to authenticated
using (user_a_id = auth.uid()::text or user_b_id = auth.uid()::text or public.is_vp_admin())
with check (user_a_id = auth.uid()::text or user_b_id = auth.uid()::text or public.is_vp_admin());

create policy "idea_public_read" on public.idea
for select to anon, authenticated using (status <> 'refusee' or public.is_vp_admin());
create policy "idea_member_create" on public.idea
for insert to authenticated with check (created_by_id = auth.uid());
create policy "idea_owner_update" on public.idea
for update to authenticated using (created_by_id = auth.uid() or public.is_vp_admin())
with check (created_by_id = auth.uid() or public.is_vp_admin());

create policy "report_creator_read" on public.report
for select to authenticated using (created_by_id = auth.uid() or public.is_vp_admin());
create policy "report_member_create" on public.report
for insert to authenticated with check (created_by_id = auth.uid());

create policy "contact_message_public_create" on public.contact_message
for insert to anon, authenticated with check (true);
create policy "quote_request_public_create" on public.quote_request
for insert to anon, authenticated with check (true);

create policy "site_setting_public_read" on public.site_setting
for select to anon, authenticated using (true);

create policy "page_view_public_insert" on public.page_view
for insert to anon, authenticated with check (true);

-- Admin access to operational and moderation data.
do $$
declare t text;
begin
  foreach t in array array[
    'activity_log','announcement','contact_message','conversation','faq_item',
    'idea','message','mission','mission_assignment','notification','page_view',
    'professional_offer','profile','quote_request','report','site_setting',
    'support_action','support_request','user_roles'
  ] loop
    execute format('create policy %I on public.%I for all to authenticated using (public.is_vp_admin()) with check (public.is_vp_admin())',
      'vp_admin_all_' || t, t);
  end loop;
end $$;

-- No browser-side role escalation.
create policy "user_roles_read_self" on public.user_roles
for select to authenticated using (user_id = auth.uid());

