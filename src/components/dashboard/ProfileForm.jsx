import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ACTIVITY_TYPES } from "@/lib/constants";
import { slugify } from "@/lib/format";
import LinkEditor from "./LinkEditor";

const DEFAULTS = {
  display_name: "",
  slug: "",
  profile_type: "individuel",
  company_name: "",
  contact_email: "",
  headline: "",
  bio: "",
  about: "",
  avatar_url: "",
  cover_url: "",
  country: "",
  city: "",
  activity_type: "createur",
  links: [],
  show_location: true,
  show_email: false,
  accept_messages: true,
};

export default function ProfileForm({ profile, user }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => ({ ...DEFAULTS, ...(profile || {}), links: profile?.links || [] }));
  const [saving, setSaving] = useState(false);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const field = (key) => (event) => set(key, event.target.value);

  const upload = async (file, key) => {
    if (!file) return;
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      set(key, file_url);
      toast.success("Image téléversée.");
    } catch {
      toast.error("Téléversement impossible.");
    }
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      let slug = form.slug || slugify(form.display_name) || "membre";
      if (slug !== profile?.slug) {
        const existing = await base44.entities.Profile.filter({ slug }, { limit: 1 });
        if (existing.items?.length) slug = `${slug}-${Math.floor(100 + Math.random() * 899)}`;
      }
      const payload = {
        display_name: form.display_name,
        slug,
        profile_type: form.profile_type,
        company_name: form.company_name,
        contact_email: form.contact_email || user.email,
        headline: form.headline,
        bio: form.bio,
        about: form.about,
        avatar_url: form.avatar_url,
        cover_url: form.cover_url,
        country: form.country,
        city: form.city,
        activity_type: form.activity_type,
        links: form.links.filter((link) => link.url),
        show_location: form.show_location,
        show_email: form.show_email,
        accept_messages: form.accept_messages,
        status: profile?.status === "suppression_demandee" ? "actif" : profile?.status || "actif",
      };
      if (profile) await base44.entities.Profile.update(profile.id, payload);
      else await base44.entities.Profile.create(payload);
      toast.success("Profil enregistré.");
      queryClient.invalidateQueries({ queryKey: ["my-profile", user.id] });
    } catch (error) {
      toast.error(error.message || "Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="card-soft p-6">
        <h2 className="font-display text-xl font-normal">Identité publique</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="display_name">Nom ou pseudonyme</Label>
            <Input id="display_name" required value={form.display_name} onChange={field("display_name")} className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="profile_type">Type de profil</Label>
            <select
              id="profile_type"
              value={form.profile_type}
              onChange={field("profile_type")}
              className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm"
            >
              <option value="individuel">Profil individuel</option>
              <option value="professionnel">Profil professionnel</option>
            </select>
          </div>
          {form.profile_type === "professionnel" && (
            <div>
              <Label htmlFor="company_name">Nom de l'entreprise / organisation</Label>
              <Input id="company_name" value={form.company_name} onChange={field("company_name")} className="mt-1.5" />
            </div>
          )}
          <div>
            <Label htmlFor="activity_type">Catégorie d'activité</Label>
            <select
              id="activity_type"
              value={form.activity_type}
              onChange={field("activity_type")}
              className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm"
            >
              {ACTIVITY_TYPES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="headline">Accroche</Label>
            <Input
              id="headline"
              value={form.headline}
              onChange={field("headline")}
              className="mt-1.5"
              placeholder="En une phrase : ce que vous créez et ce que vous cherchez."
              maxLength={140}
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="bio">Biographie courte</Label>
            <Textarea id="bio" value={form.bio} onChange={field("bio")} className="mt-1.5" rows={3} maxLength={400} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="about">Présentation détaillée</Label>
            <Textarea id="about" value={form.about} onChange={field("about")} className="mt-1.5" rows={5} maxLength={2000} />
          </div>
          <div>
            <Label htmlFor="country">Pays</Label>
            <Input id="country" value={form.country} onChange={field("country")} className="mt-1.5" placeholder="Facultatif" />
          </div>
          <div>
            <Label htmlFor="city">Ville</Label>
            <Input id="city" value={form.city} onChange={field("city")} className="mt-1.5" placeholder="Facultatif" />
          </div>
        </div>
      </div>

      <div className="card-soft p-6">
        <h2 className="font-display text-xl font-normal">Images</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Photo de profil (publique)</Label>
            <input
              type="file"
              accept="image/*"
              onChange={(event) => upload(event.target.files?.[0], "avatar_url")}
              className="mt-1.5 block w-full text-[12.5px] text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-[12px] file:font-medium file:text-foreground"
            />
          </div>
          <div>
            <Label>Image de couverture (publique)</Label>
            <input
              type="file"
              accept="image/*"
              onChange={(event) => upload(event.target.files?.[0], "cover_url")}
              className="mt-1.5 block w-full text-[12.5px] text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-[12px] file:font-medium file:text-foreground"
            />
          </div>
        </div>
      </div>

      <div className="card-soft p-6">
        <h2 className="font-display text-xl font-normal">Catalogue de liens</h2>
        <p className="mt-1 text-[12.5px] text-muted-foreground">Réseaux sociaux, applications, sites, boutiques.</p>
        <div className="mt-4">
          <LinkEditor links={form.links} onChange={(links) => set("links", links)} />
        </div>
      </div>

      <div className="card-soft p-6">
        <h2 className="font-display text-xl font-normal">Confidentialité</h2>
        <div className="mt-4 space-y-4">
          <Toggle label="Afficher ma ville et mon pays" checked={form.show_location} onChange={(v) => set("show_location", v)} />
          <Toggle label="Afficher mon e-mail sur mon profil" checked={form.show_email} onChange={(v) => set("show_email", v)} />
          <div>
            <Toggle label="Accepter les messages des membres" checked={form.accept_messages} onChange={(v) => set("accept_messages", v)} />
          </div>
          <div>
            <Label htmlFor="contact_email">E-mail de contact</Label>
            <Input
              id="contact_email"
              type="email"
              value={form.contact_email}
              onChange={field("contact_email")}
              className="mt-1.5"
              placeholder={user.email}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" className="rounded-full px-6" disabled={saving}>
          {saving ? "Enregistrement…" : "Enregistrer mon profil"}
        </Button>
      </div>
    </form>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-[13.5px] text-foreground/80">{label}</span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}