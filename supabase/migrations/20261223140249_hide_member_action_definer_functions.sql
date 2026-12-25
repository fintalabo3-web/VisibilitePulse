-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223140249
-- Original name: hide_member_action_definer_functions


alter function public.vp_toggle_idea_vote(uuid) set schema private;
alter function public.vp_support_request(uuid,text,text) set schema private;
alter function public.vp_accept_mission(uuid) set schema private;
alter function public.vp_submit_proof(uuid,text,text) set schema private;
alter function public.vp_submit_report(text,text,text,text,text) set schema private;
alter function public.vp_request_account_deletion() set schema private;

create or replace function public.vp_toggle_idea_vote(p_idea_id uuid)
returns jsonb language sql security invoker set search_path='' as $$ select private.vp_toggle_idea_vote(p_idea_id) $$;
create or replace function public.vp_support_request(p_request_id uuid,p_message text default '',p_mode text default null)
returns jsonb language sql security invoker set search_path='' as $$ select private.vp_support_request(p_request_id,p_message,p_mode) $$;
create or replace function public.vp_accept_mission(p_mission_id uuid)
returns jsonb language sql security invoker set search_path='' as $$ select private.vp_accept_mission(p_mission_id) $$;
create or replace function public.vp_submit_proof(p_assignment_id uuid,p_proof_text text default '',p_proof_url text default '')
returns jsonb language sql security invoker set search_path='' as $$ select private.vp_submit_proof(p_assignment_id,p_proof_text,p_proof_url) $$;
create or replace function public.vp_submit_report(p_target_type text,p_target_id text,p_target_label text,p_reason text,p_details text)
returns jsonb language sql security invoker set search_path='' as $$ select private.vp_submit_report(p_target_type,p_target_id,p_target_label,p_reason,p_details) $$;
create or replace function public.vp_request_account_deletion()
returns jsonb language sql security invoker set search_path='' as $$ select private.vp_request_account_deletion() $$;

revoke all on function private.vp_toggle_idea_vote(uuid),private.vp_support_request(uuid,text,text),private.vp_accept_mission(uuid),private.vp_submit_proof(uuid,text,text),private.vp_submit_report(text,text,text,text,text),private.vp_request_account_deletion() from public,anon;
grant usage on schema private to authenticated;
grant execute on function private.vp_toggle_idea_vote(uuid),private.vp_support_request(uuid,text,text),private.vp_accept_mission(uuid),private.vp_submit_proof(uuid,text,text),private.vp_submit_report(text,text,text,text,text),private.vp_request_account_deletion() to authenticated;
revoke all on function public.vp_toggle_idea_vote(uuid),public.vp_support_request(uuid,text,text),public.vp_accept_mission(uuid),public.vp_submit_proof(uuid,text,text),public.vp_submit_report(text,text,text,text,text),public.vp_request_account_deletion() from public,anon;
grant execute on function public.vp_toggle_idea_vote(uuid),public.vp_support_request(uuid,text,text),public.vp_accept_mission(uuid),public.vp_submit_proof(uuid,text,text),public.vp_submit_report(text,text,text,text,text),public.vp_request_account_deletion() to authenticated;

