-- Remplace la vue publique SECURITY DEFINER par une RPC privee a projection limitee.
-- L'application appelle maintenant vp_public_support_requests ; aucune lecture directe
-- de la table support_request n'est accordee au role anon.
ALTER VIEW public.public_support_requests SET (security_invoker = true);
REVOKE ALL PRIVILEGES ON TABLE public.public_support_requests FROM anon, authenticated;

CREATE OR REPLACE FUNCTION private.vp_public_support_requests(
  p_owner_id uuid DEFAULT NULL,
  p_request_id uuid DEFAULT NULL
)
RETURNS TABLE(
  id uuid,created_by_id uuid,created_date timestamptz,title text,description text,
  category text,platform text,support_type text,link text,image_url text,
  participation_mode text,reciprocity_note text,participants_wanted numeric,
  participants_count numeric,valid_until text,author_name text,author_slug text,author_avatar text
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT r.id,r.created_by_id,r.created_date,r.title,r.description,r.category,r.platform,
    r.support_type,r.link,r.image_url,r.participation_mode,r.reciprocity_note,
    r.participants_wanted,r.participants_count,r.valid_until,r.author_name,r.author_slug,r.author_avatar
  FROM public.support_request r
  WHERE r.status='active'
    AND (p_owner_id IS NULL OR r.created_by_id=p_owner_id)
    AND (p_request_id IS NULL OR r.id=p_request_id)
  ORDER BY r.created_date DESC
  LIMIT CASE WHEN p_request_id IS NOT NULL THEN 1 ELSE 120 END
$$;

CREATE OR REPLACE FUNCTION public.vp_public_support_requests(
  p_owner_id uuid DEFAULT NULL,
  p_request_id uuid DEFAULT NULL
)
RETURNS TABLE(
  id uuid,created_by_id uuid,created_date timestamptz,title text,description text,
  category text,platform text,support_type text,link text,image_url text,
  participation_mode text,reciprocity_note text,participants_wanted numeric,
  participants_count numeric,valid_until text,author_name text,author_slug text,author_avatar text
)
LANGUAGE sql STABLE SET search_path = ''
AS $$ SELECT * FROM private.vp_public_support_requests(p_owner_id,p_request_id) $$;

GRANT USAGE ON SCHEMA private TO anon, authenticated;
GRANT EXECUTE ON FUNCTION private.vp_public_support_requests(uuid,uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.vp_public_support_requests(uuid,uuid) TO anon, authenticated;
