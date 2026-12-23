import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/")({ component: AdminOverview });

async function countRows(table, status) {
  let query = supabase.from(table).select("id", { count: "exact", head: true });
  if (status !== undefined) query = query.eq("status", status);
  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}

function AdminOverview() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [members, requests, missions, proofs, reports, quotes, messages, ideas] = await Promise.all([
        countRows("profile"), countRows("support_request", "active"), countRows("mission", "ouverte"),
        countRows("mission_assignment", "soumise"), countRows("report", "nouveau"),
        countRows("quote_request", "nouveau"), countRows("contact_message", "nouveau"), countRows("idea", "nouvelle"),
      ]);
      return { members, requests, missions, proofs, reports, quotes, messages, ideas };
    },
  });
  const { data: logs = [] } = useQuery({
    queryKey: ["activity-logs"],
    queryFn: async () => {
      const { data, error } = await supabase.from("activity_log").select("*").order("created_date", { ascending: false }).limit(8);
      if (error) throw error;
      return data ?? [];
    },
  });
  const tiles = [
    { label: "Membres", value: stats?.members, to: "/admin/membres" },
    { label: "Demandes actives", value: stats?.requests, to: "/admin/demandes" },
    { label: "Missions ouvertes", value: stats?.missions, to: "/admin/missions" },
    { label: "Preuves à vérifier", value: stats?.proofs, to: "/admin/missions", highlight: true },
    { label: "Signalements nouveaux", value: stats?.reports, to: "/admin/signalements", highlight: true },
    { label: "Devis à traiter", value: stats?.quotes, to: "/admin/offres", highlight: true },
    { label: "Messages de contact", value: stats?.messages, to: "/admin/contenus" },
    { label: "Idées à étudier", value: stats?.ideas, to: "/admin/contenus" },
  ];
  return (
    <div>
      <p className="eyebrow">Vue d'ensemble</p>
      <h1 className="mt-2 font-display text-3xl font-normal leading-tight">Pilotage de la plateforme</h1>
      <p className="mt-2 text-[14px] text-muted-foreground">Modération, missions, campagnes et communication officielle.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => <Link key={tile.label} to={tile.to} className={`card-soft p-4 transition hover:border-primary/25 ${tile.highlight && tile.value > 0 ? "border-signal/40" : ""}`}>
          <div className="font-display text-2xl font-normal tabular-nums">{isLoading ? <Skeleton className="h-7 w-10" /> : (tile.value ?? 0)}</div>
          <p className="mt-1 text-[11.5px] leading-tight text-muted-foreground">{tile.label}</p>
        </Link>)}
      </div>
      <section className="mt-10">
        <h2 className="font-display text-xl font-normal">Dernières actions administratives</h2>
        <div className="mt-3 space-y-2">
          {logs.length === 0 ? <p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">Aucune action enregistrée pour le moment.</p>
            : logs.map((log) => <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 bg-card p-4">
              <div><p className="text-[13px] font-medium">{log.action}</p><p className="text-[11.5px] text-muted-foreground">{log.actor_name} · {log.target_label || log.target_type}</p></div>
              <span className="text-[11px] text-muted-foreground">{formatDateTime(log.created_date)}</span>
            </div>)}
        </div>
      </section>
    </div>
  );
}
