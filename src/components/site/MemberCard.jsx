import { Link } from "@tanstack/react-router";
import { BadgeCheck, MapPin } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ACTIVITY_TYPES } from "@/lib/constants";
import { initials } from "@/lib/format";

export default function MemberCard({ member }) {
  const activity = ACTIVITY_TYPES.find((a) => a.value === member.activity_type)?.label;
  const score = Math.min(100, (member.completed_missions || 0) * 10 + (member.given_supports || 0) * 2);

  return (
    <Link
      to="/membres/$slug"
      params={{ slug: member.slug }}
      className="card-soft group flex flex-col p-5 transition duration-300 hover:-translate-y-0.5 hover:border-primary/25"
    >
      <div className="flex items-center gap-3">
        <Avatar className="h-12 w-12 border border-border/70">
          {member.avatar_url ? <AvatarImage src={member.avatar_url} alt={member.display_name} /> : null}
          <AvatarFallback className="bg-secondary text-sm font-semibold text-primary">
            {initials(member.display_name || "L")}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="flex items-center gap-1 truncate font-display text-[16px] font-normal">
            {member.display_name}
            {member.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-primary" />}
          </p>
          <p className="truncate text-[12px] text-muted-foreground">{member.company_name || activity || "Membre"}</p>
        </div>
      </div>

      <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
        {member.headline || member.bio || "Membre de la communauté VisibilitéPulse."}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
        {(member.city || member.country) && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3" /> {[member.city, member.country].filter(Boolean).join(", ")}
          </span>
        )}
        <span className="rounded-full bg-secondary px-2 py-0.5 font-medium text-foreground/70">
          Confiance {score}/100
        </span>
      </div>
    </Link>
  );
}