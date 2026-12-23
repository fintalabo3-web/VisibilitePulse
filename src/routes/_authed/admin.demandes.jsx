import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { REQUEST_STATUS, categoryByValue } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { logAction } from "@/lib/admin-log";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/admin/demandes")({
  component: AdminRequests,
});

const FILTERS = [
  { value: "", label: "Toutes" },
  { value: "active", label: "Actives" },
  { value: "cloturee", label: "Clôturées" },
  { value: "masquee", label: "Masquées" },
];

function AdminRequests() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-requests", filter],
    queryFn: () =>
      base44.entities.SupportRequest.filter(filter ? { status: filter } : {}, { sort: "-created_date", limit: 100 }),
  });

  const requests = data?.items || [];
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-requests"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    queryClient.invalidateQueries({ queryKey: ["requests"] });
  };

  const setStatus = async (request, status) => {
    try {
      await base44.entities.SupportRequest.update(request.id, { status });
      await logAction(user?.full_name || user?.email, status === "masquee" ? "Demande masquée" : "Demande rétablie", "demande", request.title);
      if (status === "masquee") {
        await base44.entities.Notification.create({
          user_id: request.created_by_id,
          type: "moderation",
          title: "Demande masquée",
          body: `Votre demande « ${request.title} » a été masquée par la modération.`,
          link: "/tableau-de-bord/demandes",
        });
      }
      toast.success("Statut mis à jour.");
      refresh();
    } catch (error) {
      toast.error(error.message || "Action impossible.");
    }
  };

  const remove = async (request) => {
    try {
      await base44.entities.SupportRequest.delete(request.id);
      await logAction(user?.full_name || user?.email, "Demande supprimée", "demande", request.title);
      toast.success("Demande supprimée.");
      refresh();
    } catch (error) {
      toast.error(error.message || "Suppression impossible.");
    }
  };

  return (
    <div>
      <p className="eyebrow">Demandes</p>
      <h1 className="mt-2 font-display text-3xl font-normal">Modération des demandes</h1>

      <div className="mt-5 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-[12.5px] font-medium",
              filter === item.value ? "border-primary bg-primary text-primary-foreground" : "border-border/80 bg-card text-muted-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-2">
        {isLoading ? (
          [0, 1, 2].map((index) => <Skeleton key={index} className="h-24 rounded-2xl" />)
        ) : requests.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-card/50 p-5 text-[13px] text-muted-foreground">
            Aucune demande dans cette vue.
          </p>
        ) : (
          requests.map((request) => {
            const status = REQUEST_STATUS[request.status] || REQUEST_STATUS.active;
            return (
              <article key={request.id} className="card-soft p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link to="/demandes/$requestId" params={{ requestId: request.id }} className="font-display text-[16px] font-normal hover:text-primary">
                      {request.title}
                    </Link>
                    <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                      {request.author_name || "Membre"} · {categoryByValue(request.category)?.fr} · {formatDate(request.created_date)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${status.tone}`}>{status.label}</span>
                    <Button size="sm" variant="outline" className="rounded-full" onClick={() => setStatus(request, request.status === "masquee" ? "active" : "masquee")}>
                      {request.status === "masquee" ? "Rétablir" : "Masquer"}
                    </Button>
                    <Button size="sm" variant="ghost" className="rounded-full text-[#A3352A]" onClick={() => remove(request)}>
                      Supprimer
                    </Button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}