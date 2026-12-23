import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { supabase } from "@/lib/supabase";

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
  .validator(z.object({ ideaId: z.string().uuid() }))
  .handler(async ({ data }) => {
    if (!supabase) throw new Error("Supabase n'est pas configuré.");
    const { data: result, error } = await supabase.rpc("vp_toggle_idea_vote", { p_idea_id: data.ideaId });
    if (error) throw error;
    return result;
  });

export const supportRequest = createServerFn({ method: "POST" })
  .validator(z.object({ requestId: z.string().uuid(), message: z.string().max(600).optional(), mode: z.string().max(40).optional() }))
  .handler(async ({ data }) => {
    if (!supabase) throw new Error("Supabase n'est pas configuré.");
    const { data: result, error } = await supabase.rpc("vp_support_request", {
      p_request_id: data.requestId, p_message: data.message || "", p_mode: data.mode || null,
    });
    if (error) throw error;
    return result;
  });

export const acceptMission = createServerFn({ method: "POST" })
  .validator(z.object({ missionId: z.string().uuid() }))
  .handler(async ({ data }) => {
    if (!supabase) throw new Error("Supabase n'est pas configuré.");
    const { data: result, error } = await supabase.rpc("vp_accept_mission", { p_mission_id: data.missionId });
    if (error) throw error;
    return result;
  });

export const submitProof = createServerFn({ method: "POST" })
  .validator(z.object({ assignmentId: z.string().uuid(), proofText: z.string().max(1500).optional(), proofUrl: z.string().max(500).optional() }))
  .handler(async ({ data }) => {
    if (!supabase) throw new Error("Supabase n'est pas configuré.");
    const { data: result, error } = await supabase.rpc("vp_submit_proof", {
      p_assignment_id: data.assignmentId, p_proof_text: data.proofText || "", p_proof_url: data.proofUrl || "",
    });
    if (error) throw error;
    return result;
  });

export const startConversation = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      targetUserId: z.string().min(1).max(60),
      subject: z.string().max(140).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const user = context.user;
    if (data.targetUserId === user.id) throw new Error("Vous ne pouvez pas vous écrire à vous-même.");

    const targetProfile = asArray(
      await base44.entities.Profile.filter({ created_by_id: data.targetUserId }, { limit: 1 }),
    )[0];
    if (targetProfile && targetProfile.accept_messages === false) {
      throw new Error("Ce membre n'accepte pas les messages pour le moment.");
    }

    const direct = asArray(
      await base44.entities.Conversation.filter(
        { user_a_id: user.id, user_b_id: data.targetUserId },
        { limit: 1 },
      ),
    )[0];
    const reverse = asArray(
      await base44.entities.Conversation.filter(
        { user_a_id: data.targetUserId, user_b_id: user.id },
        { limit: 1 },
      ),
    )[0];
    const existing = direct || reverse;
    if (existing) return { conversationId: existing.id };

    const mine = await myProfile(base44, user.id);
    const conversation = await base44.entities.Conversation.create({
      user_a_id: user.id,
      user_b_id: data.targetUserId,
      user_a_name: mine?.display_name || user.full_name || "Membre",
      user_b_name: targetProfile?.display_name || "Membre",
      subject: data.subject || "Prise de contact",
      last_message: "",
      last_message_at: new Date().toISOString(),
    });

    return { conversationId: conversation.id };
  });

export const sendMessage = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ conversationId: z.string().min(1).max(60), body: z.string().min(1).max(3000) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const user = context.user;
    const conversation = await base44.entities.Conversation.get(data.conversationId);
    if (!conversation || ![conversation.user_a_id, conversation.user_b_id].includes(user.id)) {
      throw new Error("Conversation introuvable.");
    }

    const profile = await myProfile(base44, user.id);
    const name = profile?.display_name || user.full_name || "Membre";
    const otherId = conversation.user_a_id === user.id ? conversation.user_b_id : conversation.user_a_id;

    const message = await base44.entities.Message.create({
      conversation_id: conversation.id,
      user_a_id: conversation.user_a_id,
      user_b_id: conversation.user_b_id,
      sender_id: user.id,
      sender_name: name,
      body: data.body,
    });

    await base44.entities.Conversation.update(conversation.id, {
      last_message: data.body.slice(0, 120),
      last_message_at: new Date().toISOString(),
    });

    await notify(base44, {
      user_id: otherId,
      type: "message",
      title: "Nouveau message",
      body: `${name} : ${data.body.slice(0, 90)}`,
      link: `/tableau-de-bord/messages/${conversation.id}`,
    });

    return { id: message.id };
  });

export const submitReport = createServerFn({ method: "POST" })
  .validator(z.object({
    targetType: z.enum(["demande", "profil", "mission", "message", "idee"]),
    targetId: z.string().max(60).optional(), targetLabel: z.string().max(160).optional(),
    reason: z.enum(["spam", "contenu_inapproprie", "faux_compte", "lien_suspect", "harcelement", "autre"]),
    details: z.string().max(1000).optional(),
  }))
  .handler(async ({ data }) => {
    if (!supabase) throw new Error("Supabase n'est pas configuré.");
    const { data: result, error } = await supabase.rpc("vp_submit_report", {
      p_target_type: data.targetType, p_target_id: data.targetId || "", p_target_label: data.targetLabel || "",
      p_reason: data.reason, p_details: data.details || "",
    });
    if (error) throw error;
    return result;
  });

export const requestAccountDeletion = createServerFn({ method: "POST" })
  .handler(async () => {
    if (!supabase) throw new Error("Supabase n'est pas configuré.");
    const { data: result, error } = await supabase.rpc("vp_request_account_deletion");
    if (error) throw error;
    return result;
  });
