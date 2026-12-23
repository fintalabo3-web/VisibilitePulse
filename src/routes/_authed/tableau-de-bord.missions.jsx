import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/site/PageHeader";
import { ASSIGNMENT_STATUS, MISSION_STATUS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/tableau-de-bord/missions")({
  component: MyMissionsPage,
});

function MyMissionsPage() {
  const { user } = useAuth();

  const { data: assignments, isLoading } = useQuery({
    queryKey: ["my-assignments", user?.id],
    enabled: Boolean(user?.id),
    queryFn: () => base44.entities.MissionAssignment.filter({ created_by_id: user.id }, { sort: "-created_date", limit: 100 }),
  });

  const { data: missions } = useQuery({
    queryKey: ["my-missions", user?.id],
    enabled: Boolean(user?.id),
    queryFn: () => base44.entities.Mission.filter({ created_by_id: user.id }, { sort: "-created_date", limit: 100 }),
  });

  const myAssignments = assignments?.items || [];
  const myMissions = missions?.items || [];

  return (
    <div>
      <PageHeader eyebrow="Mes missions" title="Participations et missions proposées" description="Suivez l'avancement de vos participations et les missions que vous avez publiées.">
        <Button asChild className="rounded-full">
          <Link to="/missions/nouvelle">
            <Plus className="mr-1.5 h-4 w-4" /> Proposer une mission
          </Link>
        </Button>
      </PageHeader>

      <section className="mt-6">
        <h2 className="font-display text-xl font-normal">Missions acceptées</h2>
        <div className="mt-3 space-y-2">
          {isLoading ? (
            [0, 1].map((index) => <Skeleton key={index} className="h-20 rounded-2xl" />)
          ) : myAssignments.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card/50 p-5 text-[13px] text-muted-foreground">
              Aucune mission acceptée.{" "}
              <Link to="/missions" className="font-medium text-primary">
                Voir les missions disponibles
              </Link>
              .
            </p>
          ) : (
            myAssignments.map((assignment) => {
              const status = ASSIGNMENT_STATUS[assignment.status] || ASSIGNMENT_STATUS.acceptee;
              return (
                <Link
                  key={assignment.id}
                  to="/missions/$missionId"
                  params={{ missionId: assignment.mission_id }}
                  className="card-soft flex flex-wrap items-center justify-between gap-3 p-4 transition hover:border-primary/25"
                >
                  <div>
                    <p className="font-display text-[16px] font-normal">{assignment.mission_title}</p>
                    <p className="mt-1 text-[11.5px] text-muted-foreground">
                      Acceptée le {formatDate(assignment.created_date)}
                      {assignment.submitted_at ? ` · Preuve envoyée le ${formatDate(assignment.submitted_at)}` : ""}
                    </p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${status.tone}`}>{status.label}</span>
                </Link>
              );
            })
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl font-normal">Mes missions publiées</h2>
        <div className="mt-3 space-y-2">
          {myMissions.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">
              Vous n'avez publié aucune mission.
            </p>
          ) : (
            myMissions.map((mission) => {
              const status = MISSION_STATUS[mission.status] || MISSION_STATUS.ouverte;
              return (
                <Link
                  key={mission.id}
                  to="/missions/$missionId"
                  params={{ missionId: mission.id }}
                  className="card-soft flex flex-wrap items-center justify-between gap-3 p-4 transition hover:border-primary/25"
                >
                  <div>
                    <p className="font-display text-[16px] font-normal">{mission.title}</p>
                    <p className="mt-1 text-[11.5px] text-muted-foreground">
                      {mission.participants_count || 0}/{mission.participants_wanted || 1} participants
                    </p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${status.tone}`}>{status.label}</span>
                </Link>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}