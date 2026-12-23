import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Bell, HandHeart, Plus, Target, UserRound } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ASSIGNMENT_STATUS, REQUEST_STATUS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/lib/AuthContext";
import { useMyProfile } from "@/lib/useMyProfile";

export const Route = createFileRoute("/_authed/tableau-de-bord/")({
  component: DashboardHome,
});

function DashboardHome() {
  const { user } = useAuth();
  const { data: profile, isLoading: profileLoading } = useMyProfile();

  const { data: requests } = useQuery({
    queryKey: ["my-requests", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => { const { data, error } = await supabase.from("support_request").select("*").eq("created_by_id", user.id).order("created_date", { ascending: false }).limit(50); if (error) throw error; return data ?? []; },
  });

  const { data: assignments } = useQuery({
    queryKey: ["my-assignments", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => { const { data, error } = await supabase.from("mission_assignment").select("*").eq("created_by_id", user.id).order("created_date", { ascending: false }).limit(50); if (error) throw error; return data ?? []; },
  });

  const { data: notifications } = useQuery({
    queryKey: ["notifications", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => { const { data, error } = await supabase.from("notification").select("*").eq("user_id", user.id).order("created_date", { ascending: false }).limit(4); if (error) throw error; return data ?? []; },
  });

  const myRequests = requests || [];
  const myAssignments = assignments || [];
  const unread = myAssignments.filter((item) => item.status === "soumise").length;

  const tiles = [
    { label: "Demandes publiées", value: myRequests.length, icon: HandHeart, to: "/tableau-de-bord/demandes" },
    { label: "Missions acceptées", value: myAssignments.length, icon: Target, to: "/tableau-de-bord/missions" },
    { label: "Missions validées", value: myAssignments.filter((i) => i.status === "validee").length, icon: Target, to: "/tableau-de-bord/missions" },
    { label: "En attente de validation", value: unread, icon: Bell, to: "/tableau-de-bord/notifications" },
  ];

  return (
    <div>
      <p className="eyebrow">Tableau de bord</p>
      <h1 className="mt-2 font-display text-3xl font-normal leading-tight sm:text-4xl">
        Bonjour {profile?.display_name || user?.full_name || ""}
      </h1>
      <p className="mt-2 text-[14px] text-muted-foreground">
        Votre espace : profil, demandes, missions, messages et notifications.
      </p>

      {!profileLoading && !profile && (
        <div className="mt-6 flex flex-col gap-3 rounded-3xl border border-primary/20 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-[17px]">Créez votre profil public</p>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Sans profil, vos demandes et missions n'ont pas de vitrine à présenter aux autres membres.
            </p>
          </div>
          <Button asChild className="rounded-full">
            <Link to="/tableau-de-bord/profil">
              <UserRound className="mr-1.5 h-4 w-4" /> Compléter mon profil
            </Link>
          </Button>
        </div>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <Link key={tile.label} to={tile.to} className="card-soft p-5 transition hover:border-primary/25">
              <Icon className="h-4 w-4 text-primary" />
              <p className="mt-3 font-display text-2xl font-normal tabular-nums">{tile.value}</p>
              <p className="mt-0.5 text-[11.5px] text-muted-foreground">{tile.label}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild className="rounded-full">
          <Link to="/demandes/nouvelle">
            <Plus className="mr-1.5 h-4 w-4" /> Publier une demande
          </Link>
        </Button>
        <Button asChild variant="outline" className="rounded-full">
          <Link to="/missions/nouvelle">Proposer une mission</Link>
        </Button>
        <Button asChild variant="ghost" className="rounded-full">
          <Link to="/explorer">Explorer les demandes</Link>
        </Button>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-normal">Mes dernières demandes</h2>
            <Link to="/tableau-de-bord/demandes" className="inline-flex items-center gap-1 text-[12px] font-medium text-primary">
              Tout voir <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-3 space-y-2">
            {myRequests.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">
                Aucune demande publiée pour le moment.
              </p>
            ) : (
              myRequests.slice(0, 3).map((request) => {
                const status = REQUEST_STATUS[request.status] || REQUEST_STATUS.active;
                return (
                  <Link
                    key={request.id}
                    to="/demandes/$requestId"
                    params={{ requestId: request.id }}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card p-4 transition hover:border-primary/25"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-medium">{request.title}</p>
                      <p className="text-[11.5px] text-muted-foreground">
                        {request.participants_count || 0}/{request.participants_wanted || 1} participants ·{" "}
                        {formatDate(request.created_date)}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${status.tone}`}>{status.label}</span>
                  </Link>
                );
              })
            )}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-normal">Mes missions</h2>
            <Link to="/tableau-de-bord/missions" className="inline-flex items-center gap-1 text-[12px] font-medium text-primary">
              Tout voir <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-3 space-y-2">
            {myAssignments.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">
                Aucune mission acceptée pour le moment.
              </p>
            ) : (
              myAssignments.slice(0, 3).map((assignment) => {
                const status = ASSIGNMENT_STATUS[assignment.status] || ASSIGNMENT_STATUS.acceptee;
                return (
                  <Link
                    key={assignment.id}
                    to="/missions/$missionId"
                    params={{ missionId: assignment.mission_id }}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card p-4 transition hover:border-primary/25"
                  >
                    <p className="truncate text-[13.5px] font-medium">{assignment.mission_title}</p>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${status.tone}`}>{status.label}</span>
                  </Link>
                );
              })
            )}
          </div>
        </section>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-xl font-normal">Notifications récentes</h2>
        <div className="mt-3 space-y-2">
          {(notifications || []).length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">
              Aucune notification pour le moment.
            </p>
          ) : (
            (notifications || []).map((item) => (
              <Link
                key={item.id}
                to={item.link || "/tableau-de-bord/notifications"}
                className="block rounded-2xl border border-border/70 bg-card p-4 transition hover:border-primary/25"
              >
                <p className="text-[13px] font-medium">{item.title}</p>
                <p className="mt-0.5 line-clamp-2 text-[12px] text-muted-foreground">{item.body}</p>
              </Link>
            ))
          )}
        </div>
      </section>

      {profileLoading && <Skeleton className="mt-6 h-20 rounded-3xl" />}
    </div>
  );
}