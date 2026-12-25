import { Link, useRouterState } from "@tanstack/react-router";
import { ClipboardCheck, Compass, House, MessageCircle, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

export default function BottomNav() {
  const { t } = useI18n();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const items = [
    { to: "/", icon: House, label: t("nav.home"), exact: true },
    { to: "/explorer", icon: Compass, label: t("nav.explore") },
    { to: "/missions", icon: ClipboardCheck, label: t("nav.missions") },
    { to: "/tableau-de-bord/messages", icon: MessageCircle, label: t("nav.messages") },
    { to: "/tableau-de-bord", icon: UserRound, label: t("nav.profile") },
  ];

  return (
    <nav
      className="fixed inset-x-3 z-40 rounded-[1.35rem] border border-border/70 bg-card/95 shadow-[0_10px_40px_-12px_rgba(23,37,84,0.22)] backdrop-blur-xl md:hidden"
      style={{ bottom: "8px", paddingBottom: "max(10px, calc(env(safe-area-inset-bottom, 0px) - 8px))" }}
    >
      <div className="flex items-stretch justify-around px-1 pt-1.5">
        {items.map(({ to, icon: Icon, label, exact }) => {
          const active = exact ? pathname === to : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-1.5 transition-colors",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon className={cn("h-[21px] w-[21px]", active && "stroke-[2.2]")} />
              <span className="max-w-full truncate text-[10px] font-medium leading-tight">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}