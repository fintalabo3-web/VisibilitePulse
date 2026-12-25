import { createServerFn } from "@tanstack/react-start";
import { supabase } from "@/lib/supabase";

const EMPTY_STATS = {
  members: 0,
  activeMembers: 0,
  requests: 0,
  missions: 0,
  completedMissions: 0,
  countries: 0,
  visits: 0,
  ideas: 0,
  categories: 4,
};

export const getPublicStats = createServerFn({ method: "GET" }).handler(async () => {
  if (!supabase) return EMPTY_STATS;

  const { data, error } = await supabase.rpc("vp_public_stats");
  if (error) {
    console.error("Unable to load public statistics:", error.message);
    return EMPTY_STATS;
  }

  return { ...EMPTY_STATS, ...(data ?? {}) };
});
