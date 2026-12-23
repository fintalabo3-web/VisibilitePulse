import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  ClipboardCheck,
  LayoutDashboard,
  MessageCircle,
  Settings,
  UserRound,
  HandHeart,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const DASHBOARD_NAV = [
  { to: "/tableau-de-bord", label: "Vue d'ensemble", icon: LayoutDashboard, exact: true },
  { to: "/tableau-de-bord/profil", label: "Mon profil", icon: UserRound },
  { to: "/tableau-de-bord/demandes", label: "Mes demandes", icon: HandHeart },
  { to: "/tableau-de-bord/missions", label: "Mes missions", icon: ClipboardCheck },
  { to: "/tableau-de-bord/messages", label: "Messages", icon: MessageCircle },
  { to: "/tableau-de-bord/notifications", label: "Notifications", icon: Bell },
  { to: "/tableau-de-bord/parametres", label: "Paramètres", icon: Settings },
];

export default function DashboardNav() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <>
      <nav className="hidden w-56 shrink-0 flex-col gap-1 lg:flex">
        {DASHBOARD_NAV.map(({ to, label, icon: Icon, exact }) => {
          const active = exact ? pathname === to : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors",
                active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" /> {label}
            </Link>
          );
        })}
      </nav>

      <div className="-mx-5 mb-6 flex gap-2 overflow-x-auto px-5 pb-1 lg:hidden">
        {DASHBOARD_NAV.map(({ to, label, icon: Icon, exact }) => {
          const active = exact ? pathname === to : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-medium",
                active ? "border-primary bg-primary text-primary-foreground" : "border-border/80 bg-card text-muted-foreground",
              )}
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </Link>
          );
        })}
      </div>
    </>
  );
}