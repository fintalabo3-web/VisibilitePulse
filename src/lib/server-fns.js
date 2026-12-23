import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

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

const publicProfile = (p) => ({
  id: p.id,
  user_id: p.created_by_id,
  slug: p.slug,
  display_name: p.display_name,
  profile_type: p.profile_type,
  company_name: p.company_name || "",
  headline: p.headline || "",
  bio: p.bio || "",
  about: p.about || "",
  avatar_url: p.avatar_url || "",
  cover_url: p.cover_url || "",
  country: p.show_location === false ? "" : p.country || "",
  city: p.show_location === false ? "" : p.city || "",
  activity_type: p.activity_type || "",
  links: Array.isArray(p.links) ? p.links : [],
  contact_email: p.show_email ? p.contact_email || "" : "",
  accept_messages: p.accept_messages !== false,
  verified: !!p.verified,
  trust_points: p.trust_points || 0,
  completed_missions: p.completed_missions || 0,
  given_supports: p.given_supports || 0,
});

export const getPublicProfile = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const rows = asArray(await base44.entities.Profile.filter({ slug: data.slug }, { limit: 1 }));
    const profile = rows[0];
    if (!profile || profile.status !== "actif") return null;
    const requests = asArray(
      await base44.entities.SupportRequest.filter(
        { created_by_id: profile.created_by_id, status: "active" },
        { sort: "-created_date", limit: 6 },
      ),
    );
    return { profile: publicProfile(profile), requests };
  });

export const listPublicMembers = createServerFn({ method: "GET" })
  .validator(z.object({ query: z.string().max(80).optional() }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const rows = asArray(await base44.entities.Profile.filter({ status: "actif" }, { sort: "-created_date", limit: 120 }));
    const q = (data.query || "").toLowerCase().trim();
    const filtered = q
      ? rows.filter((p) =>
          `${p.display_name || ""} ${p.company_name || ""} ${p.headline || ""} ${p.country || ""} ${p.city || ""}`
            .toLowerCase()
            .includes(q),
        )
      : rows;
    return filtered.slice(0, 48).map(publicProfile);
  });

export const trackVisit = createServerFn({ method: "POST" })
  .validator(z.object({ path: z.string().min(1).max(120) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const day = new Date().toISOString().slice(0, 10);
    const existing = asArray(await base44.entities.PageView.filter({ path: data.path, day }, { limit: 1 }))[0];
    if (existing) {
      await base44.entities.PageView.update(existing.id, { count: (existing.count || 0) + 1 });
    } else {
      await base44.entities.PageView.create({ path: data.path, day, count: 1 });
    }
    return { ok: true };
  });

export const toggleIdeaVote = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ ideaId: z.string().min(1).max(60) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const idea = await base44.entities.Idea.get(data.ideaId);
    const votes = Array.isArray(idea.votes) ? idea.votes : [];
    const voted = votes.includes(context.user.id);
    const next = voted ? votes.filter((id) => id !== context.user.id) : [...votes, context.user.id];
    await base44.entities.Idea.update(idea.id, { votes: next });
    return { votes: next.length, voted: !voted };
  });

export const supportRequest = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      requestId: z.string().min(1).max(60),
      message: z.string().max(600).optional(),
      mode: z.string().max(40).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const user = context.user;
    const request = await base44.entities.SupportRequest.get(data.requestId);
    if (!request || request.status !== "active") throw new Error("Cette demande n'est plus active.");
    if (request.created_by_id === user.id) throw new Error("Vous ne pouvez pas soutenir votre propre demande.");

    const existing = asArray(
      await base44.entities.SupportAction.filter({ request_id: request.id, created_by_id: user.id }, { limit: 1 }),
    )[0];
    if (existing) return { already: true };

    const profile = await myProfile(base44, user.id);
    const name = profile?.display_name || user.full_name || "Un membre";

    await base44.entities.SupportAction.create({
      request_id: request.id,
      request_title: request.title,
      owner_id: request.created_by_id,
      helper_name: name,
      helper_slug: profile?.slug || "",
      message: data.message || "",
      mode: data.mode || request.participation_mode || "gratuit",
    });

    await base44.entities.SupportRequest.update(request.id, {
      participants_count: (request.participants_count || 0) + 1,
    });

    if (profile) {
      const points = (profile.trust_points || 0) + 2;
      await base44.entities.Profile.update(profile.id, {
        given_supports: (profile.given_supports || 0) + 1,
        trust_points: points,
      });
    }

    await notify(base44, {
      user_id: request.created_by_id,
      type: "soutien",
      title: "Nouveau soutien reçu",
      body: `${name} a soutenu « ${request.title} ».`,
      link: `/demandes/${request.id}`,
    });

    return { ok: true };
  });

export const acceptMission = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ missionId: z.string().min(1).max(60) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const user = context.user;
    const mission = await base44.entities.Mission.get(data.missionId);
    if (!mission) throw new Error("Mission introuvable.");
    if (["fermee", "terminee"].includes(mission.status)) throw new Error("Cette mission est fermée.");
    if (mission.created_by_id === user.id) throw new Error("Vous ne pouvez pas accepter votre propre mission.");

    const existing = asArray(
      await base44.entities.MissionAssignment.filter({ mission_id: mission.id, created_by_id: user.id }, { limit: 1 }),
    )[0];
    if (existing) return { assignmentId: existing.id, already: true };

    const profile = await myProfile(base44, user.id);
    const name = profile?.display_name || user.full_name || "Un membre";
    const assignment = await base44.entities.MissionAssignment.create({
      mission_id: mission.id,
      mission_title: mission.title,
      mission_owner_id: mission.created_by_id,
      user_name: name,
      user_slug: profile?.slug || "",
      status: "acceptee",
    });

    const count = (mission.participants_count || 0) + 1;
    await base44.entities.Mission.update(mission.id, {
      participants_count: count,
      status: count >= (mission.participants_wanted || 1) ? "en_cours" : mission.status,
    });

    await notify(base44, {
      user_id: mission.created_by_id,
      type: "mission",
      title: "Mission acceptée",
      body: `${name} participe à « ${mission.title} ».`,
      link: `/missions/${mission.id}`,
    });

    return { assignmentId: assignment.id };
  });

export const submitProof = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      assignmentId: z.string().min(1).max(60),
      proofText: z.string().max(1500).optional(),
      proofUrl: z.string().max(500).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const assignment = await base44.entities.MissionAssignment.get(data.assignmentId);
    if (!assignment || assignment.created_by_id !== context.user.id) throw new Error("Participation introuvable.");
    if (assignment.status === "validee") throw new Error("Cette mission est déjà validée.");

    await base44.entities.MissionAssignment.update(assignment.id, {
      status: "soumise",
      proof_text: data.proofText || "",
      proof_url: data.proofUrl || "",
      submitted_at: new Date().toISOString(),
    });

    await notifyAdmins(base44, {
      type: "mission",
      title: "Preuve à vérifier",
      body: `${assignment.user_name || "Un membre"} a soumis une preuve pour « ${assignment.mission_title} ».`,
      link: "/admin/missions",
    });

    return { ok: true };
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
  .middleware([requireUser])
  .validator(
    z.object({
      targetType: z.enum(["demande", "profil", "mission", "message", "idee"]),
      targetId: z.string().max(60).optional(),
      targetLabel: z.string().max(160).optional(),
      reason: z.enum(["spam", "contenu_inapproprie", "faux_compte", "lien_suspect", "harcelement", "autre"]),
      details: z.string().max(1000).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const profile = await myProfile(base44, context.user.id);
    await base44.entities.Report.create({
      target_type: data.targetType,
      target_id: data.targetId || "",
      target_label: data.targetLabel || "",
      reason: data.reason,
      details: data.details || "",
      reporter_name: profile?.display_name || context.user.full_name || "Membre",
      status: "nouveau",
    });
    await notifyAdmins(base44, {
      type: "moderation",
      title: "Nouveau signalement",
      body: `Signalement pour ${data.targetLabel || data.targetType}.`,
      link: "/admin/signalements",
    });
    return { ok: true };
  });

export const requestAccountDeletion = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44().asServiceRole;
    const profile = await myProfile(base44, context.user.id);
    if (profile) {
      await base44.entities.Profile.update(profile.id, { status: "suppression_demandee" });
    }
    await notifyAdmins(base44, {
      type: "systeme",
      title: "Suppression de compte demandée",
      body: `${profile?.display_name || context.user.email} demande la suppression de son compte.`,
      link: "/admin/membres",
    });
    return { ok: true };
  });