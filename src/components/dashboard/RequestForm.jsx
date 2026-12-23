import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES, PARTICIPATION_MODES, PLATFORMS, SUPPORT_TYPES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function RequestForm({ request, profile, onDone }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: request?.title || "",
    description: request?.description || "",
    category: request?.category || "reseaux_sociaux",
    platform: request?.platform || "instagram",
    support_type: request?.support_type || "decouverte",
    link: request?.link || "",
    image_url: request?.image_url || "",
    participation_mode: request?.participation_mode || "gratuit",
    reciprocity_note: request?.reciprocity_note || "",
    participants_wanted: request?.participants_wanted || 10,
    valid_until: request?.valid_until || "",
  });

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const field = (key) => (event) => set(key, event.target.value);
  const supportTypes = SUPPORT_TYPES.filter((item) => item.category === form.category);

  const upload = async (file) => {
    if (!file) return;
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      set("image_url", file_url);
    } catch {
      toast.error("Téléversement impossible.");
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        participants_wanted: Number(form.participants_wanted) || 1,
        support_type: form.support_type || supportTypes[0]?.value || "decouverte",
        author_name: profile?.display_name || request?.author_name || "",
        author_slug: profile?.slug || request?.author_slug || "",
        author_avatar: profile?.avatar_url || request?.author_avatar || "",
      };
      if (request) {
        await base44.entities.SupportRequest.update(request.id, payload);
        toast.success("Demande mise à jour.");
      } else {
        await base44.entities.SupportRequest.create({ ...payload, status: "active", participants_count: 0 });
        toast.success("Demande publiée.");
      }
      queryClient.invalidateQueries({ queryKey: ["requests"] });
      queryClient.invalidateQueries({ queryKey: ["my-requests"] });
      queryClient.invalidateQueries({ queryKey: ["request", request?.id] });
      if (onDone) onDone();
      else navigate({ to: "/tableau-de-bord/demandes" });
    } catch (error) {
      toast.error(error.message || "Publication impossible.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <Label htmlFor="request-title">Titre de la demande</Label>
        <Input id="request-title" required maxLength={140} value={form.title} onChange={field("title")} className="mt-1.5" placeholder="Faire découvrir ma nouvelle chaîne" />
      </div>

      <div>
        <Label htmlFor="request-description">Description</Label>
        <Textarea
          id="request-description"
          required
          rows={5}
          maxLength={2000}
          value={form.description}
          onChange={field("description")}
          className="mt-1.5"
          placeholder="Ce que vous proposez, ce que vous cherchez, comment participer."
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="request-category">Catégorie</Label>
          <select
            id="request-category"
            value={form.category}
            onChange={(event) => {
              set("category", event.target.value);
              set("support_type", "");
            }}
            className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm"
          >
            {CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.fr}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="request-platform">Plateforme concernée</Label>
          <select id="request-platform" value={form.platform} onChange={field("platform")} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm">
            {PLATFORMS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="request-support">Type de soutien recherché</Label>
          <select id="request-support" value={form.support_type} onChange={field("support_type")} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm">
            {supportTypes.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="request-participants">Participants souhaités</Label>
          <Input
            id="request-participants"
            type="number"
            min={1}
            max={500}
            value={form.participants_wanted}
            onChange={field("participants_wanted")}
            className="mt-1.5"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="request-link">Lien du contenu ou du projet</Label>
        <Input id="request-link" type="url" value={form.link} onChange={field("link")} className="mt-1.5" placeholder="https://" />
      </div>

      <div>
        <Label>Image (facultatif)</Label>
        <input
          type="file"
          accept="image/*"
          onChange={(event) => upload(event.target.files?.[0])}
          className="mt-1.5 block w-full text-[12.5px] text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-[12px] file:font-medium file:text-foreground"
        />
      </div>

      <div>
        <Label>Modalité de participation</Label>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {PARTICIPATION_MODES.map((mode) => (
            <button
              key={mode.value}
              type="button"
              onClick={() => set("participation_mode", mode.value)}
              className={cn(
                "rounded-2xl border p-3 text-left transition-colors",
                form.participation_mode === mode.value ? "border-primary bg-primary/5" : "border-border/80 bg-card hover:border-primary/30",
              )}
            >
              <p className="text-[13px] font-semibold">{mode.label}</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{mode.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {form.participation_mode !== "gratuit" && (
        <div>
          <Label htmlFor="request-reciprocity">Précisez la contrepartie attendue</Label>
          <Textarea id="request-reciprocity" rows={3} maxLength={500} value={form.reciprocity_note} onChange={field("reciprocity_note")} className="mt-1.5" />
        </div>
      )}

      <div>
        <Label htmlFor="request-valid">Date de fin de validité (facultatif)</Label>
        <Input id="request-valid" type="date" value={form.valid_until} onChange={field("valid_until")} className="mt-1.5 sm:w-56" />
      </div>

      <p className="text-[11.5px] leading-relaxed text-muted-foreground">
        En publiant, vous confirmez rechercher un soutien authentique : pas de faux abonnés, de faux avis ni d'interactions
        contraires aux règles des plateformes. Aucune rémunération ne peut être exigée.
      </p>

      <Button type="submit" className="w-full rounded-full sm:w-auto sm:px-6" disabled={saving}>
        {saving ? "Enregistrement…" : request ? "Enregistrer les modifications" : "Publier ma demande"}
      </Button>
    </form>
  );
}