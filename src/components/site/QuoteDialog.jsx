import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PLATFORMS } from "@/lib/constants";

const EMPTY = { name: "", email: "", company: "", platform: "", objective: "", budget: "", details: "" };

export default function QuoteDialog({ open, onOpenChange, presetPlatform }) {
  const [form, setForm] = useState(EMPTY);
  const [sent, setSent] = useState(false);

  const submit = useMutation({
    mutationFn: () =>
      base44.entities.QuoteRequest.create({
        ...form,
        platform: form.platform || presetPlatform || "",
      }),
    onSuccess: () => {
      setSent(true);
      setForm(EMPTY);
    },
    onError: (error) => toast.error(error.message || "Envoi impossible."),
  });

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        onOpenChange(value);
        if (!value) setSent(false);
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-normal">Demander un devis</DialogTitle>
          <DialogDescription>
            L'administration étudie votre projet et revient vers vous avec une proposition claire. Aucun paiement en ligne :
            les modalités sont communiquées séparément.
          </DialogDescription>
        </DialogHeader>

        {sent ? (
          <div className="rounded-2xl bg-secondary/70 p-5 text-center">
            <p className="font-display text-lg">Demande envoyée</p>
            <p className="mt-1.5 text-[13px] text-muted-foreground">
              Merci. L'administration vous répondra à l'adresse indiquée.
            </p>
            <Button className="mt-4 rounded-full" onClick={() => onOpenChange(false)}>
              Fermer
            </Button>
          </div>
        ) : (
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              submit.mutate();
            }}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="quote-name">Nom</Label>
                <Input id="quote-name" required value={form.name} onChange={update("name")} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="quote-email">E-mail</Label>
                <Input id="quote-email" type="email" required value={form.email} onChange={update("email")} className="mt-1.5" />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="quote-company">Entreprise / projet</Label>
                <Input id="quote-company" value={form.company} onChange={update("company")} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="quote-platform">Plateforme</Label>
                <select
                  id="quote-platform"
                  value={form.platform || presetPlatform || ""}
                  onChange={update("platform")}
                  className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm"
                >
                  <option value="">À définir</option>
                  {PLATFORMS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <Label htmlFor="quote-objective">Objectif</Label>
              <Input id="quote-objective" value={form.objective} onChange={update("objective")} className="mt-1.5" placeholder="Faire découvrir une chaîne, lancer une application…" />
            </div>
            <div>
              <Label htmlFor="quote-budget">Budget envisagé (facultatif)</Label>
              <Input id="quote-budget" value={form.budget} onChange={update("budget")} className="mt-1.5" placeholder="À discuter" />
            </div>
            <div>
              <Label htmlFor="quote-details">Votre projet</Label>
              <Textarea id="quote-details" required value={form.details} onChange={update("details")} className="mt-1.5" rows={4} />
            </div>
            <p className="text-[11.5px] leading-relaxed text-muted-foreground">
              Aucun résultat précis n'est garanti : les campagnes respectent les règles des plateformes et ne reposent
              jamais sur de faux abonnés ou de faux avis.
            </p>
            <Button type="submit" className="w-full rounded-full" disabled={submit.isPending}>
              {submit.isPending ? "Envoi…" : "Envoyer ma demande"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}