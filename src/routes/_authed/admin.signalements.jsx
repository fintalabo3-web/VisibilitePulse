import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/format";
import { logAction } from "@/lib/admin-log";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/admin/signalements")({
  component: AdminReports,
});

const REASONS = {
  spam: "Spam",
  contenu_inapproprie: "Contenu inapproprié",
  faux_compte: "Faux compte",
  lien_suspect: "Lien suspect",
  harcelement: "Harcèlement",
  autre: "Autre",
};

const STATUS = {
  nouveau: { label: "Nouveau", tone: "bg-secondary text-secondary-foreground" },
  traite: { label: "Traité", tone: "bg-signal/10 text-signal" },
  rejete: { label: "Rejeté", tone: "bg-secondary text-muted-foreground" },
};

function AdminReports() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-reports"],
    queryFn: () => base44.entities.Report.list({ sort: "-created_date", limit: 100 }),
  });

  const setStatus = async (report, status) => {
    try {
      await base44.entities.Report.update(report.id, { status });
      await logAction(user?.full_name || user?.email, "Signalement traité", report.target_type, report.target_label, status);
      toast.success("Signalement mis à jour.");
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    } catch (error) {
      toast.error(error.message || "Action impossible.");
    }
  };

  const reports = data?.items || [];

  return (
    <div>
      <p className="eyebrow">Signalements</p>
      <h1 className="mt-2 font-display text-3xl font-normal">Modération</h1>

      <div className="mt-5 space-y-2">
        {isLoading ? (
          [0, 1].map((index) => <Skeleton key={index} className="h-24 rounded-2xl" />)
        ) : reports.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-card/50 p-5 text-[13px] text-muted-foreground">
            Aucun signalement.
          </p>
        ) : (
          reports.map((report) => {
            const status = STATUS[report.status] || STATUS.nouveau;
            return (
              <article key={report.id} className="card-soft p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-[16px] font-normal">
                      {REASONS[report.reason] || report.reason} · {report.target_label || report.target_type}
                    </p>
                    <p className="text-[11.5px] text-muted-foreground">
                      Signalé par {report.reporter_name || "un membre"} · {formatDateTime(report.created_date)}
                    </p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${status.tone}`}>{status.label}</span>
                </div>
                {report.details && <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/80">{report.details}</p>}
                <div className="mt-3 flex gap-2">
                  <Button size="sm" className="rounded-full" onClick={() => setStatus(report, "traite")}>
                    Marquer traité
                  </Button>
                  <Button size="sm" variant="outline" className="rounded-full" onClick={() => setStatus(report, "rejete")}>
                    Rejeter
                  </Button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}