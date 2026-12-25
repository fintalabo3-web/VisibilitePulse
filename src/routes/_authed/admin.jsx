import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  FileText,
  Flag,
  HandHeart,
  LayoutDashboard,
  ScrollText,
  Settings2,
  ClipboardCheck,
  Users,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/site/EmptyState";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/admin")({
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "Vue d'ensemble", icon: LayoutDashboard, exact: true },
  { to: "/admin/membres", label: "Membres", icon: Users },
  { to: "/admin/demandes", label: "Demandes", icon: HandHeart },
  { to: "/admin/missions", label: "Missions & preuves", icon: ClipboardCheck },
  { to: "/admin/offres", label: "Offres & devis", icon: FileText },
  { to: "/admin/contenus", label: "Contenus", icon: Settings2 },
  { to: "/admin/signalements", label: "Signalements", icon: Flag },
  { to: "/admin/journaux", label: "Journaux", icon: ScrollText },
];

function AdminLayout() {
  const { user, isLoadingAuth } = useAuth();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  if (isLoadingAuth) {
    return (
      <div className="container-page py-16">
        <Skeleton className="h-40 rounded-3xl" />
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Accès réservé à l'administration"
          description="Cet espace est réservé aux comptes administrateurs. Si vous pensez qu'il s'agit d'une erreur, contactez l'administration."
        >
          <Button asChild className="rounded-full">
            <Link to="/tableau-de-bord">Retour à mon espace</Link>
          </Button>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="flex flex-col gap-8 lg:flex-row lg:gap-10">
        <aside className="lg:w-60 lg:shrink-0">
          <p className="eyebrow">Administration</p>
          <p className="mt-1 font-display text-xl font-normal">Pilotage</p>
          <nav className="mt-4 hidden flex-col gap-1 lg:flex">
            {NAV.map(({ to, label, icon: Icon, exact }) => {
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
          <div className="-mx-5 mt-2 flex gap-2 overflow-x-auto px-5 pb-1 lg:hidden">
            {NAV.map(({ to, label, icon: Icon, exact }) => {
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
          <p className="mt-6 hidden rounded-2xl border border-border/70 bg-card/60 p-3 text-[11px] leading-relaxed text-muted-foreground lg:block">
            Les rôles staff (modérateur, missions, campagnes) organisent le travail. Seuls les comptes avec le rôle admin
            peuvent agir sur les données.
          </p>
        </aside>
        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}