import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export const supabaseUserMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    if (!supabase) return next();
    const { data: { session } } = await supabase.auth.getSession();
    return next({ headers: session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {} });
  })
  .server(async ({ next }) => {
    const request = getRequest();
    const authorization = request.headers.get("authorization");
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key || !authorization?.startsWith("Bearer ")) {
      throw Object.assign(new Error("Authentification requise."), { status: 401 });
    }
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { headers: { Authorization: authorization } },
    });
    const { data: { user }, error } = await client.auth.getUser();
    if (error || !user) throw Object.assign(new Error("Session invalide."), { status: 401 });
    return next({ context: { supabaseUserClient: client, supabaseUser: user } });
  });
