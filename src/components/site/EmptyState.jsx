import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export default function EmptyState({ icon: Icon = Sparkles, title, description, children, className }) {
  return (
    <div className={cn("flex flex-col items-center rounded-3xl border border-dashed border-border bg-card/50 px-6 py-14 text-center", className)}>
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-4 font-display text-xl font-normal">{title}</p>
      {description && <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{description}</p>}
      {children && <div className="mt-6 flex flex-wrap items-center justify-center gap-2">{children}</div>}
    </div>
  );
}