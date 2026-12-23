import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const ANNOUNCEMENT_CATEGORIES = [
  ["nouveaute", "Nouveauté"],
  ["information", "Information"],
  ["partenariat", "Partenariat"],
  ["campagne", "Campagne"],
  ["conseil", "Conseil"],
  ["evenement", "Événement"],
];

const FAQ_CATEGORIES = [
  ["fonctionnement", "Fonctionnement"],
  ["inscription", "Inscription"],
  ["demandes", "Demandes"],
  ["missions", "Missions"],
  ["offres", "Offres professionnelles"],
  ["securite", "Sécurité"],
  ["profil", "Profils"],
];

export function AnnouncementForm({ open, onOpenChange, onSaved }) {
  const [form, setForm] = useState({
    title: "",
    body: "",
    image_url: "",
    link_url: "",
    category: "nouveaute",
    published: true,
  });
  const [saving, setSaving] = useState(false);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const field = (key) => (event) => set(key, event.target.value);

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
      await base44.entities.Announcement.create(form);
      toast.success("Annonce publiée.");
      onSaved?.();
      onOpenChange(false);
    } catch (error) {
      toast.error(error.message || "Publication impossible.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-normal">Nouvelle annonce</DialogTitle>
        </DialogHeader>
        <form className="space-y-3" onSubmit={submit}>
          <div>
            <Label htmlFor="announcement-title">Titre</Label>
            <Input id="announcement-title" required value={form.title} onChange={field("title")} className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="announcement-body">Texte</Label>
            <Textarea id="announcement-body" required rows={5} value={form.body} onChange={field("body")} className="mt-1.5" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="announcement-category">Catégorie</Label>
              <select id="announcement-category" value={form.category} onChange={field("category")} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm">
                {ANNOUNCEMENT_CATEGORIES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="announcement-link">Lien (facultatif)</Label>
              <Input id="announcement-link" value={form.link_url} onChange={field("link_url")} className="mt-1.5" placeholder="https://" />
            </div>
          </div>
          <div>
            <Label>Image (facultatif, publique)</Label>
            <input
              type="file"
              accept="image/*"
              onChange={(event) => upload(event.target.files?.[0])}
              className="mt-1.5 block w-full text-[12.5px] text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-[12px] file:font-medium file:text-foreground"
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[13px]">Publier immédiatement</span>
            <Switch checked={form.published} onCheckedChange={(value) => set("published", value)} />
          </div>
          <Button type="submit" className="w-full rounded-full" disabled={saving}>
            {saving ? "Publication…" : "Publier l'annonce"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function FaqForm({ open, onOpenChange, onSaved }) {
  const [form, setForm] = useState({
    question: "",
    answer: "",
    category: "fonctionnement",
    order: 0,
    published: true,
  });
  const [saving, setSaving] = useState(false);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const field = (key) => (event) => set(key, event.target.value);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await base44.entities.FaqItem.create({ ...form, order: Number(form.order) || 0 });
      toast.success("Question ajoutée.");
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
          <DialogTitle className="font-display text-xl font-normal">Nouvelle question</DialogTitle>
        </DialogHeader>
        <form className="space-y-3" onSubmit={submit}>
          <div>
            <Label htmlFor="faq-question">Question</Label>
            <Input id="faq-question" required value={form.question} onChange={field("question")} className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="faq-answer">Réponse</Label>
            <Textarea id="faq-answer" required rows={5} value={form.answer} onChange={field("answer")} className="mt-1.5" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="faq-category">Catégorie</Label>
              <select id="faq-category" value={form.category} onChange={field("category")} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm">
                {FAQ_CATEGORIES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="faq-order">Ordre d'affichage</Label>
              <Input id="faq-order" type="number" value={form.order} onChange={field("order")} className="mt-1.5" />
            </div>
          </div>
          <Button type="submit" className="w-full rounded-full" disabled={saving}>
            {saving ? "Enregistrement…" : "Ajouter la question"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}