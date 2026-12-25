-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223140658
-- Original name: visibilite_pulse_messaging_rpc


create or replace function private.vp_start_conversation(p_target_user_id uuid,p_subject text default 'Prise de contact')
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_uid uuid:=auth.uid(); a public.profile%rowtype; b public.profile%rowtype; c public.conversation%rowtype;
begin
 if v_uid is null then raise exception 'Authentification requise'; end if;
 if p_target_user_id is null or p_target_user_id=v_uid then raise exception 'Destinataire invalide'; end if;
 select * into a from public.profile where created_by_id=v_uid and status='actif';
 select * into b from public.profile where created_by_id=p_target_user_id and status='actif';
 if not found or b.id is null then raise exception 'Membre introuvable'; end if;
 if coalesce(b.accept_messages,true)=false then raise exception 'Ce membre n''accepte pas les messages'; end if;
 select * into c from public.conversation where (user_a_id=v_uid::text and user_b_id=p_target_user_id::text) or (user_a_id=p_target_user_id::text and user_b_id=v_uid::text) limit 1;
 if found then return jsonb_build_object('conversationId',c.id,'existing',true); end if;
 insert into public.conversation(created_by_id,user_a_id,user_b_id,user_a_name,user_b_name,subject,last_message,last_message_at)
 values(v_uid,v_uid::text,p_target_user_id::text,coalesce(a.display_name,'Membre'),coalesce(b.display_name,'Membre'),left(coalesce(nullif(p_subject,''),'Prise de contact'),140),'',now()::text)
 returning * into c;
 return jsonb_build_object('conversationId',c.id,'existing',false);
end $$;

create or replace function private.vp_send_message(p_conversation_id uuid,p_body text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_uid uuid:=auth.uid(); c public.conversation%rowtype; p public.profile%rowtype; v_other text; m public.message%rowtype;
begin
 if v_uid is null then raise exception 'Authentification requise'; end if;
 if length(trim(coalesce(p_body,'')))=0 or length(p_body)>3000 then raise exception 'Message invalide'; end if;
 select * into c from public.conversation where id=p_conversation_id for update;
 if not found or v_uid::text not in (c.user_a_id,c.user_b_id) then raise exception 'Conversation introuvable'; end if;
 v_other:=case when c.user_a_id=v_uid::text then c.user_b_id else c.user_a_id end;
 select * into p from public.profile where created_by_id=v_uid;
 insert into public.message(created_by_id,conversation_id,user_a_id,user_b_id,sender_id,sender_name,body,read_by_recipient)
 values(v_uid,c.id::text,c.user_a_id,c.user_b_id,v_uid::text,coalesce(p.display_name,'Membre'),trim(p_body),false) returning * into m;
 update public.conversation set last_message=left(trim(p_body),120),last_message_at=now()::text,updated_date=now() where id=c.id;
 insert into public.notification(user_id,type,title,body,link)
 values(v_other,'message','Nouveau message',coalesce(p.display_name,'Un membre')||' : '||left(trim(p_body),90),'/tableau-de-bord/messages/'||c.id::text);
 return jsonb_build_object('id',m.id);
end $$;

create or replace function private.vp_mark_conversation_read(p_conversation_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_uid uuid:=auth.uid();
begin
 if v_uid is null then raise exception 'Authentification requise'; end if;
 update public.message set read_by_recipient=true,updated_date=now()
 where conversation_id=p_conversation_id::text and sender_id<>v_uid::text
 and (v_uid::text in (user_a_id,user_b_id));
 return jsonb_build_object('ok',true);
end $$;

create or replace function public.vp_start_conversation(p_target_user_id uuid,p_subject text default 'Prise de contact')
returns jsonb language sql security invoker set search_path='' as $$ select private.vp_start_conversation(p_target_user_id,p_subject) $$;
create or replace function public.vp_send_message(p_conversation_id uuid,p_body text)
returns jsonb language sql security invoker set search_path='' as $$ select private.vp_send_message(p_conversation_id,p_body) $$;
create or replace function public.vp_mark_conversation_read(p_conversation_id uuid)
returns jsonb language sql security invoker set search_path='' as $$ select private.vp_mark_conversation_read(p_conversation_id) $$;
revoke all on function private.vp_start_conversation(uuid,text),private.vp_send_message(uuid,text),private.vp_mark_conversation_read(uuid) from public,anon;
grant execute on function private.vp_start_conversation(uuid,text),private.vp_send_message(uuid,text),private.vp_mark_conversation_read(uuid) to authenticated;
revoke all on function public.vp_start_conversation(uuid,text),public.vp_send_message(uuid,text),public.vp_mark_conversation_read(uuid) from public,anon;
grant execute on function public.vp_start_conversation(uuid,text),public.vp_send_message(uuid,text),public.vp_mark_conversation_read(uuid) to authenticated;

