import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/journaux")({
  component: AdminLogs,
});

function AdminLogs() {
  const { data, isLoading } = useQuery({
    queryKey: ["activity-logs"],
    queryFn: () => base44.entities.ActivityLog.list({ sort: "-created_date", limit: 200 }),
  });

  const logs = data?.items || [];

  return (
    <div>
      <p className="eyebrow">Journaux</p>
      <h1 className="mt-2 font-display text-3xl font-normal">Actions administratives</h1>
      <p className="mt-2 text-[13.5px] text-muted-foreground">
        Chaque décision de modération, validation de preuve et changement de rôle est enregistrée.
      </p>

      <div className="mt-5 space-y-2">
        {isLoading ? (
          [0, 1, 2].map((index) => <Skeleton key={index} className="h-16 rounded-2xl" />)
        ) : logs.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-card/50 p-5 text-[13px] text-muted-foreground">
            Aucune action enregistrée.
          </p>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 bg-card p-4">
              <div className="min-w-0">
                <p className="text-[13px] font-medium">{log.action}</p>
                <p className="text-[11.5px] text-muted-foreground">
                  {log.actor_name} · {log.target_label || log.target_type}
                  {log.details ? ` · ${log.details}` : ""}
                </p>
              </div>
              <span className="text-[11px] text-muted-foreground">{formatDateTime(log.created_date)}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}