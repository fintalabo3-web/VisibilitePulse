import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { categoryByValue, modeByValue, platformLabel } from "@/lib/constants";
import { initials } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function RequestCard({ request, sample = false, className }) {
  const { t } = useI18n();
  const category = categoryByValue(request.category);
  const mode = modeByValue(request.participation_mode);
  const Icon = category?.icon || Sparkles;

  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className={cn("inline-flex h-8 w-8 items-center justify-center rounded-xl", category?.tone || "bg-secondary text-primary")}>
            <Icon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12px] font-semibold text-foreground">{category?.fr || "Projet"}</p>
            <p className="truncate text-[11px] text-muted-foreground">{platformLabel(request.platform)}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {sample && (
            <Badge variant="outline" className="rounded-full border-dashed text-[10px] font-medium text-muted-foreground">
              {t("common.example")}
            </Badge>
          )}
          {mode && (
            <span className={cn("rounded-full border px-2 py-0.5 text-[10.5px] font-semibold", mode.tone)}>{mode.short}</span>
          )}
        </div>
      </div>

      <h3 className="mt-4 font-display text-[17.5px] font-normal leading-snug text-balance">{request.title}</h3>
      <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">{request.description}</p>

      <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-[10px] font-bold text-primary">
            {initials(request.author_name || "L")}
          </span>
          <span className="truncate text-[12px] font-medium text-foreground/80">{request.author_name}</span>
        </div>
        <span className="shrink-0 text-[11.5px] text-muted-foreground">
          {request.participants_wanted || 1} {t("common.participants")}
        </span>
      </div>
    </>
  );

  if (sample) {
    return <div className={cn("card-soft flex h-full flex-col p-5", className)}>{body}</div>;
  }

  return (
    <Link
      to="/demandes/$requestId"
      params={{ requestId: request.id }}
      className={cn("card-soft group flex h-full flex-col p-5 transition duration-300 hover:-translate-y-0.5 hover:border-primary/25", className)}
    >
      {body}
      <span className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-primary opacity-0 transition-opacity group-hover:opacity-100">
        Voir la demande <ArrowRight className="h-3 w-3" />
      </span>
    </Link>
  );
}