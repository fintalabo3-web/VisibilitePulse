import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import OfferForm from "@/components/admin/OfferForm";
import { platformLabel } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { logAction } from "@/lib/admin-log";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/admin/offres")({
  component: AdminOffers,
});

const QUOTE_STATUS = {
  nouveau: { label: "Nouveau", tone: "bg-secondary text-secondary-foreground" },
  en_cours: { label: "En cours", tone: "bg-primary/10 text-primary" },
  traite: { label: "Traité", tone: "bg-signal/10 text-signal" },
};

function AdminOffers() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [notes, setNotes] = useState({});

  const { data: offers, isLoading } = useQuery({
    queryKey: ["admin-offers"],
    queryFn: () => base44.entities.ProfessionalOffer.list({ sort: "order", limit: 100 }),
  });

  const { data: quotes } = useQuery({
    queryKey: ["admin-quotes"],
    queryFn: () => base44.entities.QuoteRequest.list({ sort: "-created_date", limit: 100 }),
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-offers"] });
    queryClient.invalidateQueries({ queryKey: ["admin-quotes"] });
    queryClient.invalidateQueries({ queryKey: ["offers"] });
  };

  const removeOffer = async (offer) => {
    await base44.entities.ProfessionalOffer.delete(offer.id);
    await logAction(user?.full_name || user?.email, "Offre supprimée", "offre", offer.title);
    toast.success("Offre supprimée.");
    refresh();
  };

  const updateQuote = async (quote, status, note) => {
    try {
      await base44.entities.QuoteRequest.update(quote.id, { status, admin_note: note ?? quote.admin_note ?? "" });
      await logAction(user?.full_name || user?.email, "Devis mis à jour", "devis", quote.name, status);
      toast.success("Devis mis à jour.");
      refresh();
    } catch (error) {
      toast.error(error.message || "Action impossible.");
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Visibilité professionnelle</p>
          <h1 className="mt-2 font-display text-3xl font-normal">Offres et devis</h1>
        </div>
        <Button
          className="rounded-full"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus className="mr-1.5 h-4 w-4" /> Nouvelle offre
        </Button>
      </div>

      <div className="mt-5 space-y-2">
        {isLoading ? (
          [0, 1].map((index) => <Skeleton key={index} className="h-24 rounded-2xl" />)
        ) : (offers?.items || []).length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-card/50 p-5 text-[13px] text-muted-foreground">
            Aucune offre créée. Ajoutez une première offre par plateforme.
          </p>
        ) : (
          (offers?.items || []).map((offer) => (
            <article key={offer.id} className="card-soft flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="font-display text-[16px] font-normal">{offer.title}</p>
                <p className="text-[11.5px] text-muted-foreground">
                  {platformLabel(offer.platform)} · {offer.price_label || "Sur devis"} · {offer.status === "publiee" ? "Publiée" : "Brouillon"}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full"
                  onClick={() => {
                    setEditing(offer);
                    setOpen(true);
                  }}
                >
                  Modifier
                </Button>
                <Button size="sm" variant="ghost" className="rounded-full text-[#A3352A]" onClick={() => removeOffer(offer)}>
                  Supprimer
                </Button>
              </div>
            </article>
          ))
        )}
      </div>

      <section className="mt-10">
        <h2 className="font-display text-xl font-normal">Demandes de devis</h2>
        <div className="mt-3 space-y-2">
          {(quotes?.items || []).length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">
              Aucune demande de devis.
            </p>
          ) : (
            (quotes?.items || []).map((quote) => {
              const status = QUOTE_STATUS[quote.status] || QUOTE_STATUS.nouveau;
              return (
                <article key={quote.id} className="card-soft p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-[16px] font-normal">
                        {quote.name} {quote.company ? `· ${quote.company}` : ""}
                      </p>
                      <p className="text-[11.5px] text-muted-foreground">
                        {quote.email} · {platformLabel(quote.platform)} · {formatDate(quote.created_date)}
                      </p>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${status.tone}`}>{status.label}</span>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-[12.5px] leading-relaxed text-foreground/80">{quote.details}</p>
                  {quote.budget && <p className="mt-1 text-[11.5px] text-muted-foreground">Budget : {quote.budget}</p>}
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                    <Textarea
                      rows={1}
                      value={notes[quote.id] ?? quote.admin_note ?? ""}
                      onChange={(event) => setNotes((prev) => ({ ...prev, [quote.id]: event.target.value }))}
                      placeholder="Note interne"
                      className="min-h-[38px] flex-1 text-[12.5px]"
                    />
                    <div className="flex gap-2">
                      <select
                        value={quote.status}
                        onChange={(event) => updateQuote(quote, event.target.value, notes[quote.id])}
                        className="h-9 rounded-full border border-input bg-card px-3 text-[12px]"
                        aria-label="Statut du devis"
                      >
                        <option value="nouveau">Nouveau</option>
                        <option value="en_cours">En cours</option>
                        <option value="traite">Traité</option>
                      </select>
                      <Button size="sm" variant="outline" className="rounded-full" onClick={() => updateQuote(quote, quote.status, notes[quote.id])}>
                        Enregistrer
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      {open && <OfferForm open={open} onOpenChange={setOpen} offer={editing} onSaved={refresh} />}
    </div>
  );
}