import { supabase } from "@/lib/supabase";

export async function logAction(actorName, action, targetType, targetLabel, details = "") {
  if (!supabase) return;
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return;

    const { error } = await supabase.from("activity_log").insert({
      created_by_id: user.id,
      actor_name: actorName || "Administration",
      action,
      target_type: targetType || "",
      target_label: targetLabel || "",
      details,
    });

    if (error) console.error("Unable to record admin activity:", error.message);
  } catch (error) {
    // Journaling must never block an administrative action.
    console.error("Unable to record admin activity:", error?.message || error);
  }
}
