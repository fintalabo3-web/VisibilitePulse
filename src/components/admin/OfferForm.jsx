import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PLATFORMS } from "@/lib/constants";

const EMPTY = {
  title: "",
  platform: "instagram",
  description: "",
  offer_type: "personnalise",
  price_label: "Sur devis",
  duration: "",
  participants: "",
  features: "",
  status: "publiee",
};

export default function OfferForm({ open, onOpenChange, offer, onSaved }) {
  const [form, setForm] = useState(() => ({
    ...EMPTY,
    ...(offer || {}),
    features: Array.isArray(offer?.features) ? offer.features.join("\n") : offer?.features || "",
  }));
  const [saving, setSaving] = useState(false);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const field = (key) => (event) => set(key, event.target.value);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        features: form.features
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
      };
      if (offer) await base44.entities.ProfessionalOffer.update(offer.id, payload);
      else await base44.entities.ProfessionalOffer.create(payload);
      toast.success("Offre enregistrée.");
      onSaved?.();
      onOpenChange(false);
    } catch (error) {
      toast.error(error.message || "Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-normal">{offer ? "Modifier l'offre" : "Nouvelle offre"}</DialogTitle>
        </DialogHeader>
        <form className="space-y-3" onSubmit={submit}>
          <div>
            <Label htmlFor="offer-title">Titre</Label>
            <Input id="offer-title" required value={form.title} onChange={field("title")} className="mt-1.5" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="offer-platform">Plateforme</Label>
              <select id="offer-platform" value={form.platform} onChange={field("platform")} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm">
                {PLATFORMS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="offer-type">Type</Label>
              <select id="offer-type" value={form.offer_type} onChange={field("offer_type")} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm">
                <option value="gratuit">Gratuit</option>
                <option value="payant">Payant</option>
                <option value="personnalise">Sur devis</option>
              </select>
            </div>
          </div>
          <div>
            <Label htmlFor="offer-description">Description</Label>
            <Textarea id="offer-description" required rows={3} value={form.description} onChange={field("description")} className="mt-1.5" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="offer-price">Prix affiché</Label>
              <Input id="offer-price" value={form.price_label} onChange={field("price_label")} className="mt-1.5" placeholder="Sur devis" />
            </div>
            <div>
              <Label htmlFor="offer-duration">Durée</Label>
              <Input id="offer-duration" value={form.duration} onChange={field("duration")} className="mt-1.5" placeholder="2 semaines" />
            </div>
          </div>
          <div>
            <Label htmlFor="offer-participants">Volume / participants</Label>
            <Input id="offer-participants" value={form.participants} onChange={field("participants")} className="mt-1.5" placeholder="10 à 20 participants" />
          </div>
          <div>
            <Label htmlFor="offer-features">Prestations (une par ligne)</Label>
            <Textarea id="offer-features" rows={4} value={form.features} onChange={field("features")} className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="offer-status">Statut</Label>
            <select id="offer-status" value={form.status} onChange={field("status")} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm">
              <option value="publiee">Publiée</option>
              <option value="brouillon">Brouillon</option>
            </select>
          </div>
          <p className="text-[11.5px] leading-relaxed text-muted-foreground">
            Aucun paiement en ligne. Les prix affichés servent de référence et ne garantissent aucun résultat.
          </p>
          <Button type="submit" className="w-full rounded-full" disabled={saving}>
            {saving ? "Enregistrement…" : "Enregistrer l'offre"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}