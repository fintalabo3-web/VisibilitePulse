import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { supabaseUserMiddleware } from "@/lib/supabase-user-middleware";

const asArray = (result) => (Array.isArray(result) ? result : result?.items || []);

async function myProfile(base44, userId) {
  const rows = asArray(await base44.entities.Profile.filter({ created_by_id: userId }, { limit: 1 }));
  return rows[0] || null;
}

async function notify(base44, payload) {
  try {
    await base44.entities.Notification.create(payload);
  } catch {
    // a missing notification must never break the member action
  }
}

async function notifyAdmins(base44, payload) {
  try {
    const admins = asArray(await base44.entities.User.list());
    await Promise.all(admins.filter((u) => u.role === "admin").map((u) => notify(base44, { ...payload, user_id: u.id })));
  } catch {
    // ignore
  }
}

export const getPublicProfile = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().min(1).max(80) }))
  .handler(async ({ data }) => {
    if (!supabase) throw new Error("Supabase n'est pas configuré.");
    const { data: profile, error } = await supabase
      .from("public_profiles")
      .select("*")
      .eq("slug", data.slug)
      .maybeSingle();
    if (error) throw error;
    if (!profile) return null;
    const { data: requests, error: requestsError } = await supabase
      .from("public_support_requests")
      .select("*")
      .eq("created_by_id", profile.user_id)
      .order("created_date", { ascending: false })
      .limit(6);
    if (requestsError) throw requestsError;
    return { profile, requests: requests || [] };
  });

export const listPublicMembers = createServerFn({ method: "GET" })
  .validator(z.object({ query: z.string().max(80).optional() }))
  .handler(async ({ data }) => {
    if (!supabase) throw new Error("Supabase n'est pas configuré.");
    const { data: rows, error } = await supabase
      .from("public_profiles")
      .select("*")
      .limit(120);
    if (error) throw error;
    const q = (data.query || "").toLowerCase().trim();
    const filtered = q
      ? (rows || []).filter((p) =>
          `${p.display_name || ""} ${p.company_name || ""} ${p.headline || ""} ${p.country || ""} ${p.city || ""}`
            .toLowerCase()
            .includes(q),
        )
      : (rows || []);
    return filtered.slice(0, 48);
  });

export const trackVisit = createServerFn({ method: "POST" })
  .validator(z.object({ path: z.string().min(1).max(120) }))
  .handler(async ({ data }) => {
    if (!supabase) return { ok: false };
    const day = new Date().toISOString().slice(0, 10);
    const { error } = await supabase.from("page_view").insert({
      path: data.path,
      day,
      count: 1,
    });
    if (error) throw error;
    return { ok: true };
  });

export const toggleIdeaVote = createServerFn({ method: "POST" })
  .middleware([supabaseUserMiddleware])
  .validator(z.object({ ideaId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabaseUserClient.rpc("vp_toggle_idea_vote", { p_idea_id: data.ideaId });
    if (error) throw error;
    return result;
  });

export const supportRequest = createServerFn({ method: "POST" })
  .middleware([supabaseUserMiddleware])
  .validator(z.object({ requestId: z.string().uuid(), message: z.string().max(600).optional(), mode: z.string().max(40).optional() }))
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabaseUserClient.rpc("vp_support_request", {
      p_request_id: data.requestId, p_message: data.message || "", p_mode: data.mode || null,
    });
    if (error) throw error;
    return result;
  });

export const acceptMission = createServerFn({ method: "POST" })
  .middleware([supabaseUserMiddleware])
  .validator(z.object({ missionId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabaseUserClient.rpc("vp_accept_mission", { p_mission_id: data.missionId });
    if (error) throw error;
    return result;
  });

export const submitProof = createServerFn({ method: "POST" })
  .middleware([supabaseUserMiddleware])
  .validator(z.object({ assignmentId: z.string().uuid(), proofText: z.string().max(1500).optional(), proofUrl: z.string().max(500).optional() }))
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabaseUserClient.rpc("vp_submit_proof", {
      p_assignment_id: data.assignmentId, p_proof_text: data.proofText || "", p_proof_url: data.proofUrl || "",
    });
    if (error) throw error;
    return result;
  });

export const startConversation = createServerFn({ method: "POST" })
  .middleware([supabaseUserMiddleware])
  .validator(z.object({ targetUserId: z.string().uuid(), subject: z.string().max(140).optional() }))
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabaseUserClient.rpc("vp_start_conversation", {
      p_target_user_id: data.targetUserId, p_subject: data.subject || "Prise de contact",
    });
    if (error) throw error;
    return result;
  });

export const sendMessage = createServerFn({ method: "POST" })
  .middleware([supabaseUserMiddleware])
  .validator(z.object({ conversationId: z.string().uuid(), body: z.string().min(1).max(3000) }))
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabaseUserClient.rpc("vp_send_message", {
      p_conversation_id: data.conversationId, p_body: data.body,
    });
    if (error) throw error;
    return result;
  });

export const markConversationRead = createServerFn({ method: "POST" })
  .middleware([supabaseUserMiddleware])
  .validator(z.object({ conversationId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabaseUserClient.rpc("vp_mark_conversation_read", {
      p_conversation_id: data.conversationId,
    });
    if (error) throw error;
    return result;
  });

export const submitReport = createServerFn({ method: "POST" })
  .middleware([supabaseUserMiddleware])
  .validator(z.object({
    targetType: z.enum(["demande", "profil", "mission", "message", "idee"]),
    targetId: z.string().max(60).optional(), targetLabel: z.string().max(160).optional(),
    reason: z.enum(["spam", "contenu_inapproprie", "faux_compte", "lien_suspect", "harcelement", "autre"]),
    details: z.string().max(1000).optional(),
  }))
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabaseUserClient.rpc("vp_submit_report", {
      p_target_type: data.targetType, p_target_id: data.targetId || "", p_target_label: data.targetLabel || "",
      p_reason: data.reason, p_details: data.details || "",
    });
    if (error) throw error;
    return result;
  });

export const requestAccountDeletion = createServerFn({ method: "POST" })
  .middleware([supabaseUserMiddleware])
  .handler(async ({ context }) => {
    const { data: result, error } = await context.supabaseUserClient.rpc("vp_request_account_deletion");
    if (error) throw error;
    return result;
  });
