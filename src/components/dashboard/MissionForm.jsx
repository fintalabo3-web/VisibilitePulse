import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES, PLATFORMS } from "@/lib/constants";

export default function MissionForm({ profile }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "reseaux_sociaux",
    platform: "instagram",
    conditions: "",
    is_paid: false,
    budget_note: "",
    participants_wanted: 10,
    deadline: "",
    validation_mode: "manuelle",
    proof_required: true,
  });

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const field = (key) => (event) => set(key, event.target.value);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await base44.entities.Mission.create({
        ...form,
        participants_wanted: Number(form.participants_wanted) || 1,
        author_name: profile?.display_name || "",
        author_slug: profile?.slug || "",
        author_avatar: profile?.avatar_url || "",
        status: "ouverte",
        participants_count: 0,
      });
      toast.success("Mission publiée.");
      queryClient.invalidateQueries({ queryKey: ["missions"] });
      queryClient.invalidateQueries({ queryKey: ["my-missions"] });
      navigate({ to: "/tableau-de-bord/missions" });
    } catch (error) {
      toast.error(error.message || "Publication impossible.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <Label htmlFor="mission-title">Titre de la mission</Label>
        <Input id="mission-title" required maxLength={140} value={form.title} onChange={field("title")} className="mt-1.5" />
      </div>
      <div>
        <Label htmlFor="mission-description">Action attendue</Label>
        <Textarea id="mission-description" required rows={5} maxLength={2000} value={form.description} onChange={field("description")} className="mt-1.5" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="mission-category">Catégorie</Label>
          <select id="mission-category" value={form.category} onChange={field("category")} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm">
            {CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.fr}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="mission-platform">Plateforme</Label>
          <select id="mission-platform" value={form.platform} onChange={field("platform")} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm">
            {PLATFORMS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="mission-participants">Participants recherchés</Label>
          <Input id="mission-participants" type="number" min={1} max={500} value={form.participants_wanted} onChange={field("participants_wanted")} className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="mission-deadline">Échéance (facultatif)</Label>
          <Input id="mission-deadline" type="date" value={form.deadline} onChange={field("deadline")} className="mt-1.5" />
        </div>
      </div>
      <div>
        <Label htmlFor="mission-conditions">Conditions de participation</Label>
        <Textarea id="mission-conditions" rows={3} maxLength={800} value={form.conditions} onChange={field("conditions")} className="mt-1.5" />
      </div>
      <div className="space-y-3 rounded-2xl border border-border/70 bg-card p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[13.5px] font-medium">Mission rémunérée</p>
            <p className="text-[11.5px] text-muted-foreground">Aucun paiement en ligne : les modalités se règlent hors plateforme.</p>
          </div>
          <Switch checked={form.is_paid} onCheckedChange={(value) => set("is_paid", value)} />
        </div>
        {form.is_paid && (
          <Input value={form.budget_note} onChange={field("budget_note")} placeholder="Montant ou mention (ex. 15 € par participation)" />
        )}
        <div className="flex items-center justify-between gap-4 border-t border-border/60 pt-3">
          <div>
            <p className="text-[13.5px] font-medium">Preuve demandée</p>
            <p className="text-[11.5px] text-muted-foreground">Le membre décrit l'action réalisée (lien, capture).</p>
          </div>
          <Switch checked={form.proof_required} onCheckedChange={(value) => set("proof_required", value)} />
        </div>
        <div>
          <Label htmlFor="mission-validation">Mode de validation</Label>
          <select
            id="mission-validation"
            value={form.validation_mode}
            onChange={field("validation_mode")}
            className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm"
          >
            <option value="manuelle">Vérifiée par l'administration</option>
            <option value="automatique">Automatique</option>
          </select>
        </div>
      </div>
      <Button type="submit" className="w-full rounded-full sm:w-auto sm:px-6" disabled={saving}>
        {saving ? "Publication…" : "Publier la mission"}
      </Button>
    </form>
  );
}