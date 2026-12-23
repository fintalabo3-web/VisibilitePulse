import { createServerFn } from "@tanstack/react-start";

const safe = async (fn, fallback) => {
  try {
    return await fn();
  } catch {
    return fallback;
  }
};

export const getPublicStats = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const base44 = context.getBase44().asServiceRole;
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();

  const [members, active, requests, missions, completed, countries, views, ideas] = await Promise.all([
    safe(() => base44.entities.Profile.count({ status: "actif" }), 0),
    safe(() => base44.entities.Profile.count({ status: "actif", updated_date: { $gte: since } }), 0),
    safe(() => base44.entities.SupportRequest.count({ status: "active" }), 0),
    safe(() => base44.entities.Mission.count({ status: "ouverte" }), 0),
    safe(() => base44.entities.MissionAssignment.count({ status: "validee" }), 0),
    safe(async () => {
      const result = await base44.entities.Profile.list({ distinct: "country" });
      const values = Array.isArray(result) ? result : result?.items || [];
      return values.filter(Boolean).length;
    }, 0),
    safe(async () => {
      const result = await base44.entities.PageView.aggregate({ sum: ["count"] });
      return result?.rows?.[0]?.sum_count || 0;
    }, 0),
    safe(() => base44.entities.Idea.count({}), 0),
  ]);

  return {
    members: members || 0,
    activeMembers: active || 0,
    requests: requests || 0,
    missions: missions || 0,
    completedMissions: completed || 0,
    countries: countries || 0,
    visits: views || 0,
    ideas: ideas || 0,
    categories: 4,
  };
});