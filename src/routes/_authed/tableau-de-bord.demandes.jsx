import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/site/PageHeader";
import RequestForm from "@/components/dashboard/RequestForm";
import { REQUEST_STATUS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/lib/AuthContext";
import { useMyProfile } from "@/lib/useMyProfile";

export const Route = createFileRoute("/_authed/tableau-de-bord/demandes")({
  component: MyRequestsPage,
});

function MyRequestsPage() {
  const { user } = useAuth();
  const { data: profile } = useMyProfile();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);

  const { data: requests, isLoading } = useQuery({
    queryKey: ["my-requests", user?.id],
    enabled: Boolean(user?.id),
    queryFn: () => base44.entities.SupportRequest.filter({ created_by_id: user.id }, { sort: "-created_date", limit: 100 }),
  });

  const { data: received } = useQuery({
    queryKey: ["supports-received", user?.id],
    enabled: Boolean(user?.id),
    queryFn: () => base44.entities.SupportAction.filter({ owner_id: user.id }, { sort: "-created_date", limit: 50 }),
  });

  const { data: given } = useQuery({
    queryKey: ["supports-given", user?.id],
    enabled: Boolean(user?.id),
    queryFn: () => base44.entities.SupportAction.filter({ created_by_id: user.id }, { sort: "-created_date", limit: 50 }),
  });

  const myRequests = requests?.items || [];
  const receivedItems = received?.items || [];
  const givenItems = given?.items || [];

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["my-requests", user.id] });
    queryClient.invalidateQueries({ queryKey: ["supports-received", user.id] });
  };

  const toggleStatus = async (request) => {
    try {
      await base44.entities.SupportRequest.update(request.id, {
        status: request.status === "active" ? "cloturee" : "active",
      });
      toast.success(request.status === "active" ? "Demande clôturée." : "Demande réactivée.");
      refresh();
    } catch (error) {
      toast.error(error.message || "Modification impossible.");
    }
  };

  const remove = async (request) => {
    try {
      await base44.entities.SupportRequest.delete(request.id);
      toast.success("Demande supprimée.");
      refresh();
    } catch (error) {
      toast.error(error.message || "Suppression impossible.");
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Mes demandes" title="Demandes et soutiens" description="Gérez vos publications et suivez les soutiens reçus.">
        <Button asChild className="rounded-full">
          <Link to="/demandes/nouvelle">
            <Plus className="mr-1.5 h-4 w-4" /> Nouvelle demande
          </Link>
        </Button>
      </PageHeader>

      <section className="mt-6 space-y-2">
        {isLoading ? (
          [0, 1].map((index) => <Skeleton key={index} className="h-20 rounded-2xl" />)
        ) : myRequests.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-card/50 p-5 text-[13px] text-muted-foreground">
            Vous n'avez pas encore publié de demande.
          </p>
        ) : (
          myRequests.map((request) => {
            const status = REQUEST_STATUS[request.status] || REQUEST_STATUS.active;
            return (
              <article key={request.id} className="card-soft p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      to="/demandes/$requestId"
                      params={{ requestId: request.id }}
                      className="font-display text-[16px] font-normal hover:text-primary"
                    >
                      {request.title}
                    </Link>
                    <p className="mt-1 text-[11.5px] text-muted-foreground">
                      {formatDate(request.created_date)} · {request.participants_count || 0}/{request.participants_wanted || 1} participants
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${status.tone}`}>{status.label}</span>
                    <Button variant="outline" size="sm" className="rounded-full" onClick={() => setEditing(request)}>
                      Modifier
                    </Button>
                    <Button variant="ghost" size="sm" className="rounded-full" onClick={() => toggleStatus(request)}>
                      {request.status === "active" ? "Clôturer" : "Réactiver"}
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Supprimer">
                          <Trash2 className="h-4 w-4 text-muted-foreground" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Supprimer cette demande ?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Les soutiens associés resteront visibles dans votre historique. Cette action est définitive.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Annuler</AlertDialogCancel>
                          <AlertDialogAction onClick={() => remove(request)}>Supprimer</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl font-normal">Soutiens reçus</h2>
        <div className="mt-3 space-y-2">
          {receivedItems.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">
              Aucun soutien reçu pour le moment.
            </p>
          ) : (
            receivedItems.map((item) => (
              <div key={item.id} className="rounded-2xl border border-border/70 bg-card p-4">
                <p className="text-[13px] font-medium">{item.helper_name} soutient « {item.request_title} »</p>
                {item.message && <p className="mt-1 text-[12px] text-muted-foreground">{item.message}</p>}
              </div>
            ))
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl font-normal">Soutiens apportés</h2>
        <div className="mt-3 space-y-2">
          {givenItems.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">
              Vous n'avez pas encore soutenu de demande.
            </p>
          ) : (
            givenItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-2xl border border-border/70 bg-card p-4">
                <p className="text-[13px]">{item.request_title}</p>
                <Link to="/explorer" className="text-[12px] font-medium text-primary">
                  Explorer
                </Link>
              </div>
            ))
          )}
        </div>
      </section>

      <Dialog open={Boolean(editing)} onOpenChange={(value) => !value && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-normal">Modifier ma demande</DialogTitle>
          </DialogHeader>
          {editing && <RequestForm request={editing} profile={profile} onDone={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}