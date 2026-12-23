-- VisibilitePulse: durcissement des demandes, idees, missions et profils publics.
-- Migration complementaire aux 19 migrations initiales deja appliquees sur le projet.
-- Aucun compte ni aucune donnee utilisateur n'est cree ou modifie.

REVOKE TRUNCATE, REFERENCES, TRIGGER ON ALL TABLES IN SCHEMA public FROM anon, authenticated;

-- Demandes : lecture publique exclusivement par la vue filtre active.
ALTER VIEW public.public_support_requests SET (security_invoker = false);
REVOKE SELECT ON TABLE public.support_request FROM anon;
GRANT SELECT ON TABLE public.support_request TO authenticated;

CREATE OR REPLACE FUNCTION private.vp_guard_support_request_owner_update()
RETURNS trigger LANGUAGE plpgsql SET search_path = ''
AS $$
BEGIN
  IF public.is_vp_admin() THEN RETURN NEW; END IF;
  IF NEW.participants_count IS DISTINCT FROM OLD.participants_count
     OR NEW.created_by_id IS DISTINCT FROM OLD.created_by_id THEN
    RAISE EXCEPTION 'Les compteurs et le propriétaire sont protégés.' USING ERRCODE = '42501';
  END IF;
  IF NEW.status IS DISTINCT FROM OLD.status
     AND NOT ((OLD.status = 'active' AND NEW.status = 'cloturee')
       OR (OLD.status = 'cloturee' AND NEW.status = 'active')) THEN
    RAISE EXCEPTION 'Seul le propriétaire peut clôturer ou réactiver sa propre demande ; la modération reste réservée à l’administration.'
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS vp_guard_support_request_owner_update ON public.support_request;
CREATE TRIGGER vp_guard_support_request_owner_update
BEFORE UPDATE ON public.support_request
FOR EACH ROW EXECUTE FUNCTION private.vp_guard_support_request_owner_update();

-- Idees : le statut et la reponse sont reserves a la moderation.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.idea FROM anon;
GRANT SELECT ON TABLE public.idea TO anon;
DROP POLICY IF EXISTS idea_public_read ON public.idea;
CREATE POLICY idea_public_read ON public.idea FOR SELECT TO anon, authenticated USING (status <> 'refusee');
DROP POLICY IF EXISTS idea_owner_update ON public.idea;

CREATE OR REPLACE FUNCTION private.vp_guard_idea_moderation()
RETURNS trigger LANGUAGE plpgsql SET search_path = ''
AS $$
BEGIN
  IF public.is_vp_admin() THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.status := 'nouvelle';
    NEW.admin_note := NULL;
    RETURN NEW;
  END IF;
  IF NEW.status IS DISTINCT FROM OLD.status
     OR NEW.admin_note IS DISTINCT FROM OLD.admin_note
     OR NEW.created_by_id IS DISTINCT FROM OLD.created_by_id THEN
    RAISE EXCEPTION 'Le statut et la réponse sont réservés à la modération.' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS vp_guard_idea_moderation ON public.idea;
CREATE TRIGGER vp_guard_idea_moderation
BEFORE INSERT OR UPDATE ON public.idea
FOR EACH ROW EXECUTE FUNCTION private.vp_guard_idea_moderation();

-- Contenus publics en lecture seule ; formulaires publics en insertion seulement.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.announcement, public.faq_item FROM anon;
GRANT SELECT ON TABLE public.announcement, public.faq_item TO anon;
REVOKE SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.contact_message, public.quote_request FROM anon;
GRANT INSERT ON TABLE public.contact_message, public.quote_request TO anon;
REVOKE ALL PRIVILEGES ON TABLE public.report, public.support_action FROM anon;

-- Missions : unicite par membre, aucune modification directe des participations.
CREATE UNIQUE INDEX IF NOT EXISTS mission_assignment_one_per_member
ON public.mission_assignment (mission_id, created_by_id);
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE public.mission_assignment FROM authenticated;
DROP POLICY IF EXISTS mission_assignment_member_create ON public.mission_assignment;
DROP POLICY IF EXISTS mission_assignment_member_update ON public.mission_assignment;

CREATE OR REPLACE FUNCTION private.vp_accept_mission(p_mission_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  m public.mission%rowtype;
  p public.profile%rowtype;
  a public.mission_assignment%rowtype;
  v_count integer;
  v_limit integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Authentification requise'; END IF;
  SELECT * INTO m FROM public.mission WHERE id=p_mission_id FOR UPDATE;
  IF NOT FOUND OR COALESCE(m.status,'') NOT IN ('ouverte','en_cours') THEN RAISE EXCEPTION 'Mission indisponible'; END IF;
  IF m.created_by_id=v_uid THEN RAISE EXCEPTION 'Vous ne pouvez pas accepter votre propre mission'; END IF;
  SELECT * INTO a FROM public.mission_assignment WHERE mission_id=p_mission_id::text AND created_by_id=v_uid;
  IF FOUND THEN RETURN jsonb_build_object('assignmentId',a.id,'already',true); END IF;
  v_limit:=GREATEST(1,COALESCE(m.participants_wanted,1)::integer);
  SELECT count(*)::integer INTO v_count FROM public.mission_assignment
   WHERE mission_id=p_mission_id::text AND status IN ('acceptee','soumise','validee');
  IF v_count>=v_limit THEN RAISE EXCEPTION 'Cette mission a atteint son nombre maximal de participants'; END IF;
  SELECT * INTO p FROM public.profile WHERE created_by_id=v_uid AND status='actif';
  IF NOT FOUND THEN RAISE EXCEPTION 'Profil membre actif introuvable'; END IF;
  INSERT INTO public.mission_assignment(created_by_id,mission_id,mission_title,mission_owner_id,user_name,user_slug,status)
  VALUES(v_uid,p_mission_id::text,m.title,m.created_by_id::text,COALESCE(p.display_name,'Un membre'),COALESCE(p.slug,''),'acceptee')
  ON CONFLICT (mission_id,created_by_id) DO NOTHING RETURNING * INTO a;
  IF NOT FOUND THEN
    SELECT * INTO a FROM public.mission_assignment WHERE mission_id=p_mission_id::text AND created_by_id=v_uid;
    RETURN jsonb_build_object('assignmentId',a.id,'already',true);
  END IF;
  v_count:=v_count+1;
  UPDATE public.mission SET participants_count=v_count,status=CASE WHEN v_count>=v_limit THEN 'en_cours' ELSE 'ouverte' END,updated_date=now()
   WHERE id=p_mission_id;
  INSERT INTO public.notification(user_id,type,title,body,link)
  VALUES(m.created_by_id::text,'mission','Mission acceptée',COALESCE(p.display_name,'Un membre')||' participe à « '||m.title||' ».','/missions/'||p_mission_id::text);
  RETURN jsonb_build_object('assignmentId',a.id,'participantsCount',v_count);
END
$$;

CREATE OR REPLACE FUNCTION private.vp_submit_proof(p_assignment_id uuid,p_proof_text text DEFAULT '',p_proof_url text DEFAULT '')
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  a public.mission_assignment%rowtype;
  v_text text := trim(COALESCE(p_proof_text,''));
  v_url text := trim(COALESCE(p_proof_url,''));
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Authentification requise'; END IF;
  IF length(v_text)>5000 THEN RAISE EXCEPTION 'La description de la preuve est trop longue'; END IF;
  IF length(v_url)>2048 OR (v_url<>'' AND v_url !~* '^https?://[^[:space:]/?#]+([/?#][^[:space:]]*)?$') THEN
    RAISE EXCEPTION 'Le lien de preuve doit être une adresse HTTP ou HTTPS valide';
  END IF;
  IF v_text='' AND v_url='' THEN RAISE EXCEPTION 'Ajoutez une description ou un lien de preuve'; END IF;
  UPDATE public.mission_assignment SET status='soumise',proof_text=v_text,proof_url=NULLIF(v_url,''),
    submitted_at=now()::text,updated_date=now()
   WHERE id=p_assignment_id AND created_by_id=v_uid AND status IN ('acceptee','refusee') RETURNING * INTO a;
  IF NOT FOUND THEN RAISE EXCEPTION 'Participation introuvable ou preuve déjà en attente/validée'; END IF;
  RETURN jsonb_build_object('ok',true);
END
$$;

CREATE OR REPLACE FUNCTION private.vp_review_mission_assignment(p_assignment_id uuid,p_status text,p_admin_note text DEFAULT '')
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
 v_uid uuid:=auth.uid();
 a public.mission_assignment%rowtype;
 v_note text:=trim(COALESCE(p_admin_note,''));
BEGIN
 IF v_uid IS NULL OR NOT private.is_vp_admin() THEN RAISE EXCEPTION 'Autorisation administrateur requise'; END IF;
 IF p_status IS NULL OR p_status NOT IN ('validee','refusee') THEN RAISE EXCEPTION 'Décision invalide'; END IF;
 IF length(v_note)>1000 THEN RAISE EXCEPTION 'La note administrative est trop longue'; END IF;
 SELECT * INTO a FROM public.mission_assignment WHERE id=p_assignment_id FOR UPDATE;
 IF NOT FOUND OR a.status<>'soumise' THEN RAISE EXCEPTION 'Cette preuve a déjà été traitée ou est introuvable'; END IF;
 UPDATE public.mission_assignment SET status=p_status,admin_note=NULLIF(v_note,''),updated_date=now() WHERE id=p_assignment_id;
 IF p_status='validee' THEN
  UPDATE public.profile SET completed_missions=COALESCE(completed_missions,0)+1,
   trust_points=COALESCE(trust_points,0)+10,updated_date=now() WHERE created_by_id=a.created_by_id;
 END IF;
 INSERT INTO public.notification(user_id,type,title,body,link)
 VALUES(a.created_by_id::text,'mission',CASE WHEN p_status='validee' THEN 'Mission validée' ELSE 'Preuve refusée' END,
  CASE WHEN p_status='validee' THEN 'Votre participation à « '||COALESCE(a.mission_title,'la mission')||' » est validée.'
  ELSE 'Votre preuve pour « '||COALESCE(a.mission_title,'la mission')||' » n''a pas été retenue.'||
   CASE WHEN v_note<>'' THEN ' '||v_note ELSE '' END END,'/tableau-de-bord/missions');
 RETURN jsonb_build_object('ok',true,'status',p_status);
END
$$;

CREATE OR REPLACE FUNCTION public.vp_review_mission_assignment(p_assignment_id uuid,p_status text,p_admin_note text DEFAULT '')
RETURNS jsonb LANGUAGE sql SET search_path = ''
AS $$ SELECT private.vp_review_mission_assignment(p_assignment_id,p_status,p_admin_note) $$;

REVOKE ALL ON FUNCTION private.vp_accept_mission(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.vp_submit_proof(uuid,text,text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.vp_review_mission_assignment(uuid,text,text) FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated;
GRANT EXECUTE ON FUNCTION private.vp_accept_mission(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION private.vp_submit_proof(uuid,text,text) TO authenticated;
GRANT EXECUTE ON FUNCTION private.vp_review_mission_assignment(uuid,text,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.vp_review_mission_assignment(uuid,text,text) TO authenticated;

-- Profils publics : RPC privee filtre les champs selon les preferences de confidentialite.
CREATE OR REPLACE FUNCTION private.vp_public_profiles(p_slug text DEFAULT NULL,p_query text DEFAULT NULL)
RETURNS TABLE(id uuid,user_id uuid,slug text,display_name text,profile_type text,company_name text,
 headline text,bio text,about text,avatar_url text,cover_url text,country text,city text,activity_type text,
 links jsonb,contact_email text,accept_messages boolean,verified boolean,trust_points numeric,
 completed_missions numeric,given_supports numeric)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
 SELECT p.id,p.created_by_id,p.slug,p.display_name,p.profile_type,COALESCE(p.company_name,''),
  COALESCE(p.headline,''),COALESCE(p.bio,''),COALESCE(p.about,''),COALESCE(p.avatar_url,''),COALESCE(p.cover_url,''),
  CASE WHEN COALESCE(p.show_location,false) THEN COALESCE(p.country,'') ELSE '' END,
  CASE WHEN COALESCE(p.show_location,false) THEN COALESCE(p.city,'') ELSE '' END,
  COALESCE(p.activity_type,''),CASE WHEN jsonb_typeof(p.links)='array' THEN p.links ELSE '[]'::jsonb END,
  CASE WHEN COALESCE(p.show_email,false) THEN COALESCE(p.contact_email,'') ELSE '' END,
  COALESCE(p.accept_messages,true),COALESCE(p.verified,false),COALESCE(p.trust_points,0),
  COALESCE(p.completed_missions,0),COALESCE(p.given_supports,0)
 FROM public.profile p WHERE p.status='actif'
  AND (p_slug IS NULL OR p.slug=p_slug)
  AND (NULLIF(trim(COALESCE(p_query,'')),'') IS NULL OR p.display_name ILIKE '%'||trim(p_query)||'%'
   OR COALESCE(p.company_name,'') ILIKE '%'||trim(p_query)||'%' OR COALESCE(p.headline,'') ILIKE '%'||trim(p_query)||'%')
 ORDER BY p.created_date DESC LIMIT CASE WHEN p_slug IS NOT NULL THEN 1 ELSE 120 END
$$;

CREATE OR REPLACE FUNCTION public.vp_public_profiles(p_slug text DEFAULT NULL,p_query text DEFAULT NULL)
RETURNS TABLE(id uuid,user_id uuid,slug text,display_name text,profile_type text,company_name text,
 headline text,bio text,about text,avatar_url text,cover_url text,country text,city text,activity_type text,
 links jsonb,contact_email text,accept_messages boolean,verified boolean,trust_points numeric,
 completed_missions numeric,given_supports numeric)
LANGUAGE sql STABLE SET search_path = ''
AS $$ SELECT * FROM private.vp_public_profiles(p_slug,p_query) $$;

GRANT USAGE ON SCHEMA private TO anon, authenticated;
GRANT EXECUTE ON FUNCTION private.vp_public_profiles(text,text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.vp_public_profiles(text,text) TO anon, authenticated;
DROP POLICY IF EXISTS public_read_active_support_requests_safe_columns ON public.support_request;
