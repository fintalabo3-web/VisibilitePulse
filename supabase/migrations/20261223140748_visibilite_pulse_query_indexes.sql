-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223140748
-- Original name: visibilite_pulse_query_indexes


create index if not exists idx_activity_log_created_by_id on public.activity_log(created_by_id);
create index if not exists idx_announcement_created_by_id on public.announcement(created_by_id);
create index if not exists idx_contact_message_created_by_id on public.contact_message(created_by_id);
create index if not exists idx_conversation_created_by_id on public.conversation(created_by_id);
create index if not exists idx_faq_item_created_by_id on public.faq_item(created_by_id);
create index if not exists idx_idea_created_by_id on public.idea(created_by_id);
create index if not exists idx_message_created_by_id on public.message(created_by_id);
create index if not exists idx_mission_created_by_id on public.mission(created_by_id);
create index if not exists idx_mission_assignment_created_by_id on public.mission_assignment(created_by_id);
create index if not exists idx_notification_created_by_id on public.notification(created_by_id);
create index if not exists idx_page_view_created_by_id on public.page_view(created_by_id);
create index if not exists idx_professional_offer_created_by_id on public.professional_offer(created_by_id);
create index if not exists idx_quote_request_created_by_id on public.quote_request(created_by_id);
create index if not exists idx_report_created_by_id on public.report(created_by_id);
create index if not exists idx_site_setting_created_by_id on public.site_setting(created_by_id);
create index if not exists idx_support_action_created_by_id on public.support_action(created_by_id);
create index if not exists idx_support_request_created_by_id on public.support_request(created_by_id);
create index if not exists idx_conversation_user_a_id on public.conversation(user_a_id);
create index if not exists idx_conversation_user_b_id on public.conversation(user_b_id);
create index if not exists idx_message_conversation_id on public.message(conversation_id);
create index if not exists idx_message_sender_id on public.message(sender_id);
create index if not exists idx_notification_user_id_created_date on public.notification(user_id,created_date desc);
create index if not exists idx_mission_assignment_mission_id on public.mission_assignment(mission_id);
create index if not exists idx_support_action_request_id on public.support_action(request_id);

