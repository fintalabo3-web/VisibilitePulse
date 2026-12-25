import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, CalendarClock, CheckCircle2, ExternalLink, Users } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import EmptyState from "@/components/site/EmptyState";
import ReportDialog from "@/components/site/ReportDialog";
import { ASSIGNMENT_STATUS, MISSION_STATUS, categoryByValue, platformLabel } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/lib/AuthContext";
import { acceptMission, submitProof } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/missions/$missionId")({
  head: () => ({ meta: [{ title: "Mission — VisibilitéPulse" }] }),
  component: MissionDetailPage,
});

function MissionDetailPage() {
  const { missionId } = Route.useParams();
  const { user, isAuthenticated, navigateToLogin } = useAuth();
  const accept = useServerFn(acceptMission);
  const sendProof = useServerFn(submitProof);
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [proofText, setProofText] = useState("");
  const [proofUrl, setProofUrl] = useState("");

  const { data: mission, isLoading, isError } = useQuery({
    queryKey: ["mission", missionId],
    queryFn: async () => { const { data, error } = await supabase.from("mission").select("*").eq("id", missionId).maybeSingle(); if (error) throw error; return data; },
    retry: false,
  });

  const { data: assignments } = useQuery({
    queryKey: ["my-assignment", missionId, user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => { const { data, error } = await supabase.from("mission_assignment").select("*").eq("mission_id", missionId).eq("created_by_id", user.id).maybeSingle(); if (error) throw error; return data; },
  });

  const assignment = assignments || null;

  const handleAccept = async () => {
    if (!isAuthenticated) return navigateToLogin();
    setBusy(true);
    try {
      await accept({ data: { missionId } });
      toast.success("Mission acceptée. Réalisez l'action puis soumettez votre preuve.");
      queryClient.invalidateQueries({ queryKey: ["my-assignment", missionId] });
      queryClient.invalidateQueries({ queryKey: ["mission", missionId] });
    } catch (error) {
      toast.error(error.message || "Impossible d'accepter cette mission.");
    } finally {
      setBusy(false);
    }
  };

  const handleProof = async () => {
    if (!assignment) return;
    setBusy(true);
    try {
      await sendProof({ data: { assignmentId: assignment.id, proofText, proofUrl } });
      toast.success("Preuve envoyée. L'administration va la vérifier.");
      setProofText("");
      setProofUrl("");
      queryClient.invalidateQueries({ queryKey: ["my-assignment", missionId] });
    } catch (error) {
      toast.error(error.message || "Envoi impossible.");
    } finally {
      setBusy(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container-page py-12">
        <Skeleton className="h-64 rounded-3xl" />
      </div>
    );
  }

  if (isError || !mission) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Mission introuvable" description="Cette mission a peut-être été fermée ou retirée.">
          <Button asChild className="rounded-full">
            <Link to="/missions">Retour aux missions</Link>
          </Button>
        </EmptyState>
      </div>
    );
  }

  const category = categoryByValue(mission.category);
  const status = MISSION_STATUS[mission.status] || MISSION_STATUS.ouverte;
  const assignmentStatus = assignment ? ASSIGNMENT_STATUS[assignment.status] : null;
  const isOwner = user?.id === mission.created_by_id;

  return (
    <div className="container-page py-10">
      <Link to="/missions" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Toutes les missions
      </Link>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <article className="card-soft p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${category?.tone || "bg-secondary text-primary"}`}>
              {category?.fr || "Mission"}
            </span>
            <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-foreground/70">
              {platformLabel(mission.platform)}
            </span>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${status.tone}`}>{status.label}</span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-normal leading-[1.12] tracking-tight text-balance sm:text-4xl">
            {mission.title}
          </h1>

          <p className="mt-6 whitespace-pre-line text-[14.5px] leading-[1.8] text-foreground/85">{mission.description}</p>

          {mission.conditions && (
            <div className="mt-6 rounded-2xl bg-secondary/70 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Conditions de participation</p>
              <p className="mt-1.5 whitespace-pre-line text-[13.5px] leading-relaxed text-foreground/80">{mission.conditions}</p>
            </div>
          )}

          <dl className="mt-6 grid gap-4 border-t border-border/70 pt-5 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">Validation</dt>
              <dd className="mt-1 text-[13.5px] font-medium">
                {mission.validation_mode === "automatique" ? "Automatique" : "Vérifiée par l'administration"}
                {mission.proof_required ? " · preuve demandée" : ""}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">Participants</dt>
              <dd className="mt-1 inline-flex items-center gap-1.5 text-[13.5px] font-medium">
                <Users className="h-4 w-4 text-muted-foreground" /> {mission.participants_count || 0} /{" "}
                {mission.participants_wanted || 1}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">Contrepartie</dt>
              <dd className="mt-1 text-[13.5px] font-medium">
                {mission.is_paid ? mission.budget_note || "Mission rémunérée" : "Mission gratuite, sans rémunération"}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">Échéance</dt>
              <dd className="mt-1 inline-flex items-center gap-1.5 text-[13.5px] font-medium">
                <CalendarClock className="h-4 w-4 text-muted-foreground" />{" "}
                {mission.deadline ? formatDate(mission.deadline) : "Sans date limite"}
              </dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {!isOwner && !assignment && mission.status === "ouverte" && (
              <Button onClick={handleAccept} disabled={busy} className="rounded-full" size="lg">
                {busy ? "Enregistrement…" : "Accepter cette mission"}
              </Button>
            )}
            {isOwner && (
              <Button asChild variant="outline" className="rounded-full">
                <Link to="/tableau-de-bord/missions">Suivre les participations</Link>
              </Button>
            )}
            <ReportDialog targetType="mission" targetId={mission.id} targetLabel={mission.title} />
          </div>
        </article>

        <aside className="space-y-4">
          <div className="card-soft p-6">
            <p className="eyebrow">Proposée par</p>
            <p className="mt-2 font-display text-[17px]">{mission.author_name || "Membre"}</p>
            {mission.author_slug && (
              <Link
                to="/membres/$slug"
                params={{ slug: mission.author_slug }}
                className="mt-1 inline-block text-[12.5px] font-medium text-primary hover:underline"
              >
                Voir le profil public
              </Link>
            )}
          </div>

          {assignment && (
            <div className="card-soft p-6">
              <div className="flex items-center justify-between">
                <p className="eyebrow">Votre participation</p>
                {assignmentStatus && (
                  <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${assignmentStatus.tone}`}>
                    {assignmentStatus.label}
                  </span>
                )}
              </div>

              {assignment.admin_note && (
                <p className="mt-3 rounded-xl bg-secondary/70 p-3 text-[12.5px] text-foreground/80">
                  {assignment.admin_note}
                </p>
              )}

              {["acceptee", "refusee"].includes(assignment.status) && (
                <div className="mt-4 space-y-3">
                  <div>
                    <Label htmlFor="proof-text">Votre preuve</Label>
                    <Textarea
                      id="proof-text"
                      value={proofText}
                      onChange={(event) => setProofText(event.target.value)}
                      className="mt-1.5"
                      placeholder="Décrivez l'action réalisée (lien, capture, identifiant…)."
                      maxLength={1500}
                    />
                  </div>
                  <div>
                    <Label htmlFor="proof-url">Lien de la preuve (facultatif)</Label>
                    <Input
                      id="proof-url"
                      value={proofUrl}
                      onChange={(event) => setProofUrl(event.target.value)}
                      className="mt-1.5"
                      placeholder="https://"
                    />
                  </div>
                  <Button onClick={handleProof} disabled={busy} className="w-full rounded-full">
                    {busy ? "Envoi…" : "Soumettre ma preuve"}
                  </Button>
                </div>
              )}

              {assignment.status === "soumise" && (
                <p className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> Preuve envoyée, en attente de validation.
                </p>
              )}

              {assignment.proof_url && assignment.status !== "acceptee" && (
                <a
                  href={assignment.proof_url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-primary hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Voir la preuve envoyée
                </a>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}