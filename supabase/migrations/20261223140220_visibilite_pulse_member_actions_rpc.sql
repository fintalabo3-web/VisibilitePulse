-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223140220
-- Original name: visibilite_pulse_member_actions_rpc


create or replace function public.vp_toggle_idea_vote(p_idea_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_votes jsonb; v_has boolean;
begin
 if v_uid is null then raise exception 'Authentification requise'; end if;
 select coalesce(votes,'[]'::jsonb) into v_votes from public.idea where id=p_idea_id and status <> 'refusee' for update;
 if not found then raise exception 'Idée introuvable'; end if;
 v_has := v_votes ? v_uid::text;
 if v_has then v_votes := v_votes - v_uid::text; else v_votes := v_votes || jsonb_build_array(v_uid::text); end if;
 update public.idea set votes=v_votes, updated_date=now() where id=p_idea_id;
 return jsonb_build_object('votes',jsonb_array_length(v_votes),'voted',not v_has);
end $$;

create or replace function public.vp_support_request(p_request_id uuid,p_message text default '',p_mode text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_uid uuid:=auth.uid(); r public.support_request%rowtype; p public.profile%rowtype; v_exists boolean;
begin
 if v_uid is null then raise exception 'Authentification requise'; end if;
 select * into r from public.support_request where id=p_request_id and status='active' for update;
 if not found then raise exception 'Cette demande n''est plus active'; end if;
 if r.created_by_id=v_uid then raise exception 'Vous ne pouvez pas soutenir votre propre demande'; end if;
 select exists(select 1 from public.support_action where request_id=p_request_id::text and created_by_id=v_uid) into v_exists;
 if v_exists then return jsonb_build_object('already',true); end if;
 select * into p from public.profile where created_by_id=v_uid;
 insert into public.support_action(created_by_id,request_id,request_title,owner_id,helper_name,helper_slug,message,mode)
 values(v_uid,p_request_id::text,r.title,r.created_by_id::text,coalesce(p.display_name,'Un membre'),coalesce(p.slug,''),coalesce(p_message,''),coalesce(p_mode,r.participation_mode,'gratuit'));
 update public.support_request set participants_count=coalesce(participants_count,0)+1,updated_date=now() where id=p_request_id;
 if found then update public.profile set given_supports=coalesce(given_supports,0)+1,trust_points=coalesce(trust_points,0)+2 where created_by_id=v_uid; end if;
 insert into public.notification(user_id,type,title,body,link) values(r.created_by_id::text,'soutien','Nouveau soutien reçu',coalesce(p.display_name,'Un membre')||' a soutenu « '||r.title||' ».','/demandes/'||p_request_id::text);
 return jsonb_build_object('ok',true);
end $$;

create or replace function public.vp_accept_mission(p_mission_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_uid uuid:=auth.uid(); m public.mission%rowtype; p public.profile%rowtype; a public.mission_assignment%rowtype; n numeric;
begin
 if v_uid is null then raise exception 'Authentification requise'; end if;
 select * into m from public.mission where id=p_mission_id for update;
 if not found or m.status in ('fermee','terminee') then raise exception 'Mission indisponible'; end if;
 if m.created_by_id=v_uid then raise exception 'Vous ne pouvez pas accepter votre propre mission'; end if;
 select * into a from public.mission_assignment where mission_id=p_mission_id::text and created_by_id=v_uid limit 1;
 if found then return jsonb_build_object('assignmentId',a.id,'already',true); end if;
 select * into p from public.profile where created_by_id=v_uid;
 insert into public.mission_assignment(created_by_id,mission_id,mission_title,mission_owner_id,user_name,user_slug,status)
 values(v_uid,p_mission_id::text,m.title,m.created_by_id::text,coalesce(p.display_name,'Un membre'),coalesce(p.slug,''),'acceptee') returning * into a;
 n:=coalesce(m.participants_count,0)+1;
 update public.mission set participants_count=n,status=case when n>=coalesce(participants_wanted,1) then 'en_cours' else status end,updated_date=now() where id=p_mission_id;
 insert into public.notification(user_id,type,title,body,link) values(m.created_by_id::text,'mission','Mission acceptée',coalesce(p.display_name,'Un membre')||' participe à « '||m.title||' ».','/missions/'||p_mission_id::text);
 return jsonb_build_object('assignmentId',a.id);
end $$;

create or replace function public.vp_submit_proof(p_assignment_id uuid,p_proof_text text default '',p_proof_url text default '')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_uid uuid:=auth.uid(); a public.mission_assignment%rowtype;
begin
 if v_uid is null then raise exception 'Authentification requise'; end if;
 update public.mission_assignment set status='soumise',proof_text=coalesce(p_proof_text,''),proof_url=coalesce(p_proof_url,''),submitted_at=now()::text,updated_date=now()
 where id=p_assignment_id and created_by_id=v_uid and status<>'validee' returning * into a;
 if not found then raise exception 'Participation introuvable ou déjà validée'; end if;
 return jsonb_build_object('ok',true);
end $$;

create or replace function public.vp_submit_report(p_target_type text,p_target_id text,p_target_label text,p_reason text,p_details text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_uid uuid:=auth.uid(); p public.profile%rowtype;
begin
 if v_uid is null then raise exception 'Authentification requise'; end if;
 select * into p from public.profile where created_by_id=v_uid;
 insert into public.report(created_by_id,target_type,target_id,target_label,reason,details,reporter_name,status)
 values(v_uid,p_target_type,coalesce(p_target_id,''),coalesce(p_target_label,''),p_reason,coalesce(p_details,''),coalesce(p.display_name,'Membre'),'nouveau');
 return jsonb_build_object('ok',true);
end $$;

create or replace function public.vp_request_account_deletion()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_uid uuid:=auth.uid();
begin
 if v_uid is null then raise exception 'Authentification requise'; end if;
 update public.profile set status='suppression_demandee',updated_date=now() where created_by_id=v_uid;
 return jsonb_build_object('ok',true);
end $$;

revoke all on function public.vp_toggle_idea_vote(uuid) from public, anon;
revoke all on function public.vp_support_request(uuid,text,text) from public, anon;
revoke all on function public.vp_accept_mission(uuid) from public, anon;
revoke all on function public.vp_submit_proof(uuid,text,text) from public, anon;
revoke all on function public.vp_submit_report(text,text,text,text,text) from public, anon;
revoke all on function public.vp_request_account_deletion() from public, anon;
grant execute on function public.vp_toggle_idea_vote(uuid),public.vp_support_request(uuid,text,text),public.vp_accept_mission(uuid),public.vp_submit_proof(uuid,text,text),public.vp_submit_report(text,text,text,text,text),public.vp_request_account_deletion() to authenticated;

