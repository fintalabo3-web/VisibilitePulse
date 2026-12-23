import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ASSIGNMENT_STATUS, MISSION_STATUS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { logAction } from "@/lib/admin-log";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/admin/missions")({
  component: AdminMissions,
});

function AdminMissions() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState({});

  const { data: assignments, isLoading } = useQuery({
    queryKey: ["admin-assignments"],
    queryFn: () => base44.entities.MissionAssignment.filter({}, { sort: "-created_date", limit: 200 }),
  });

  const { data: missions } = useQuery({
    queryKey: ["admin-missions"],
    queryFn: () => base44.entities.Mission.list({ sort: "-created_date", limit: 100 }),
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-assignments"] });
    queryClient.invalidateQueries({ queryKey: ["admin-missions"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
  };

  const decide = async (assignment, status) => {
    try {
      await base44.entities.MissionAssignment.update(assignment.id, {
        status,
        admin_note: notes[assignment.id] || "",
      });

      if (status === "validee") {
        const profiles = await base44.entities.Profile.filter({ created_by_id: assignment.created_by_id }, { limit: 1 });
        const profile = profiles.items?.[0];
        if (profile) {
          await base44.entities.Profile.update(profile.id, {
            completed_missions: (profile.completed_missions || 0) + 1,
            trust_points: (profile.trust_points || 0) + 10,
          });
        }
      }

      await base44.entities.Notification.create({
        user_id: assignment.created_by_id,
        type: "mission",
        title: status === "validee" ? "Mission validée" : "Preuve refusée",
        body:
          status === "validee"
            ? `Votre participation à « ${assignment.mission_title} » est validée.`
            : `Votre preuve pour « ${assignment.mission_title} » n'a pas été retenue.${notes[assignment.id] ? ` ${notes[assignment.id]}` : ""}`,
        link: "/tableau-de-bord/missions",
      });

      await logAction(user?.full_name || user?.email, status === "validee" ? "Preuve validée" : "Preuve refusée", "mission", assignment.mission_title);
      toast.success(status === "validee" ? "Preuve validée." : "Preuve refusée.");
      refresh();
    } catch (error) {
      toast.error(error.message || "Action impossible.");
    }
  };

  const setMissionStatus = async (mission, status) => {
    try {
      await base44.entities.Mission.update(mission.id, { status });
      await logAction(user?.full_name || user?.email, "Statut de mission modifié", "mission", mission.title, status);
      toast.success("Mission mise à jour.");
      refresh();
    } catch (error) {
      toast.error(error.message || "Action impossible.");
    }
  };

  const items = assignments?.items || [];
  const missionItems = missions?.items || [];
  const pending = items.filter((item) => item.status === "soumise");

  return (
    <div>
      <p className="eyebrow">Missions</p>
      <h1 className="mt-2 font-display text-3xl font-normal">Missions et preuves</h1>

      <section className="mt-6">
        <h2 className="font-display text-xl font-normal">Preuves à vérifier ({pending.length})</h2>
        <div className="mt-3 space-y-2">
          {isLoading ? (
            [0, 1].map((index) => <Skeleton key={index} className="h-28 rounded-2xl" />)
          ) : pending.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">
              Aucune preuve en attente.
            </p>
          ) : (
            pending.map((assignment) => (
              <article key={assignment.id} className="card-soft p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-[16px] font-normal">{assignment.mission_title}</p>
                    <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                      {assignment.user_name} · envoyée le {formatDate(assignment.submitted_at || assignment.created_date)}
                    </p>
                  </div>
                  <Link to="/missions/$missionId" params={{ missionId: assignment.mission_id }} className="text-[11.5px] font-medium text-primary hover:underline">
                    Voir la mission
                  </Link>
                </div>
                {assignment.proof_text && (
                  <p className="mt-3 whitespace-pre-line rounded-xl bg-secondary/70 p-3 text-[12.5px] text-foreground/80">
                    {assignment.proof_text}
                  </p>
                )}
                {assignment.proof_url && (
                  <a
                    href={assignment.proof_url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-medium text-primary hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Ouvrir la preuve
                  </a>
                )}
                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Input
                    value={notes[assignment.id] || ""}
                    onChange={(event) => setNotes((prev) => ({ ...prev, [assignment.id]: event.target.value }))}
                    placeholder="Note pour le membre (facultatif)"
                    className="h-9 flex-1 text-[12.5px]"
                  />
                  <div className="flex gap-2">
                    <Button size="sm" className="rounded-full" onClick={() => decide(assignment, "validee")}>
                      Valider
                    </Button>
                    <Button size="sm" variant="outline" className="rounded-full" onClick={() => decide(assignment, "refusee")}>
                      Refuser
                    </Button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl font-normal">Toutes les participations</h2>
        <div className="mt-3 space-y-2">
          {items.filter((item) => item.status !== "soumise").length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">
              Aucune participation traitée.
            </p>
          ) : (
            items
              .filter((item) => item.status !== "soumise")
              .slice(0, 30)
              .map((assignment) => {
                const status = ASSIGNMENT_STATUS[assignment.status] || ASSIGNMENT_STATUS.acceptee;
                return (
                  <div key={assignment.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 bg-card p-4">
                    <div>
                      <p className="text-[13px] font-medium">{assignment.mission_title}</p>
                      <p className="text-[11.5px] text-muted-foreground">{assignment.user_name}</p>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${status.tone}`}>{status.label}</span>
                  </div>
                );
              })
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl font-normal">Missions publiées</h2>
        <div className="mt-3 space-y-2">
          {missionItems.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">
              Aucune mission publiée.
            </p>
          ) : (
            missionItems.map((mission) => {
              const status = MISSION_STATUS[mission.status] || MISSION_STATUS.ouverte;
              return (
                <div key={mission.id} className="card-soft flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <Link to="/missions/$missionId" params={{ missionId: mission.id }} className="text-[13.5px] font-medium hover:text-primary">
                      {mission.title}
                    </Link>
                    <p className="text-[11.5px] text-muted-foreground">
                      {mission.author_name} · {mission.participants_count || 0}/{mission.participants_wanted || 1} participants
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${status.tone}`}>{status.label}</span>
                    <select
                      value={mission.status}
                      onChange={(event) => setMissionStatus(mission, event.target.value)}
                      className="h-9 rounded-full border border-input bg-card px-3 text-[12px]"
                      aria-label="Statut de la mission"
                    >
                      {Object.entries(MISSION_STATUS).map(([value, meta]) => (
                        <option key={value} value={value}>
                          {meta.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}