import { base44 } from "@/api/base44Client";

export async function logAction(actorName, action, targetType, targetLabel, details = "") {
  try {
    await base44.entities.ActivityLog.create({
      actor_name: actorName || "Administration",
      action,
      target_type: targetType || "",
      target_label: targetLabel || "",
      details,
    });
  } catch {
    // journaling must never block the admin action
  }
}