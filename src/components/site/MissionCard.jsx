import { Link } from "@tanstack/react-router";
import { CalendarClock, Sparkles, Users } from "lucide-react";
import { categoryByValue, MISSION_STATUS, platformLabel } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function MissionCard({ mission, className }) {
  const category = categoryByValue(mission.category);
  const Icon = category?.icon || Sparkles;
  const status = MISSION_STATUS[mission.status] || MISSION_STATUS.ouverte;
  const wanted = mission.participants_wanted || 1;
  const taken = mission.participants_count || 0;
  const percent = Math.min(100, Math.round((taken / wanted) * 100));

  return (
    <Link
      to="/missions/$missionId"
      params={{ missionId: mission.id }}
      className={cn("card-soft group flex h-full flex-col p-5 transition duration-300 hover:-translate-y-0.5 hover:border-primary/25", className)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={cn("inline-flex h-8 w-8 items-center justify-center rounded-xl", category?.tone || "bg-secondary text-primary")}>
            <Icon className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[12px] font-semibold">{category?.fr || "Mission"}</p>
            <p className="text-[11px] text-muted-foreground">{platformLabel(mission.platform)}</p>
          </div>
        </div>
        <span className={cn("rounded-full px-2 py-0.5 text-[10.5px] font-semibold", status.tone)}>{status.label}</span>
      </div>

      <h3 className="mt-4 font-display text-[17.5px] font-normal leading-snug text-balance">{mission.title}</h3>
      <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">{mission.description}</p>

      <div className="mt-auto pt-5">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full bg-primary/70" style={{ width: `${percent}%` }} />
        </div>
        <div className="mt-2.5 flex items-center justify-between text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" /> {taken}/{wanted} participants
          </span>
          {mission.deadline && (
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="h-3.5 w-3.5" /> {formatDate(mission.deadline)}
            </span>
          )}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3">
          <span className="text-[11.5px] font-medium text-foreground/80">{mission.is_paid ? "Mission rémunérée" : "Mission gratuite"}</span>
          <span className="text-[11.5px] font-semibold text-primary">Participer</span>
        </div>
      </div>
    </Link>
  );
}