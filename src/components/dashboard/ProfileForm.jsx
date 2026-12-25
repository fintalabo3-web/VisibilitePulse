import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ACTIVITY_TYPES } from "@/lib/constants";
import { slugify } from "@/lib/format";
import LinkEditor from "./LinkEditor";

const DEFAULTS = {
  display_name: "", slug: "", profile_type: "individuel", company_name: "",
  contact_email: "", headline: "", bio: "", about: "", avatar_url: "",
  cover_url: "", country: "", city: "", activity_type: "createur", links: [],
  show_location: true, show_email: false, accept_messages: true,
};

export default function ProfileForm({ profile, user }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => ({ ...DEFAULTS, ...(profile || {}), links: profile?.links || [] }));
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const field = (key) => (event) => set(key, event.target.value);

  const uploadAvatar = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      return toast.error("Format accepté : JPG, PNG ou WebP.");
    }
    if (file.size > 5 * 1024 * 1024) {
      return toast.error("La photo ne doit pas dépasser 5 Mo.");
    }
    if (!supabase || !user?.id) return toast.error("Reconnectez-vous pour envoyer une photo.");
    setUploadingAvatar(true);
    try {
      const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
      const path = user.id + "/avatar-" + Date.now() + "." + extension;
      const { error: uploadError } = await supabase.storage
        .from("profile-images")
        .upload(path, file, { contentType: file.type, cacheControl: "3600", upsert: false });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("profile-images").getPublicUrl(path);
      set("avatar_url", data.publicUrl);
      toast.success("Photo envoyée. Enregistrez votre profil pour la publier.");
    } catch (error) {
      toast.error(error.message || "Envoi de la photo impossible.");
    } finally {
      setUploadingAvatar(false);
    }
  };


  const uploadCover = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return toast.error("Format accepté : JPG, PNG ou WebP.");
    if (file.size > 5 * 1024 * 1024) return toast.error("La couverture ne doit pas dépasser 5 Mo.");
    if (!supabase || !user?.id) return toast.error("Reconnectez-vous pour envoyer une image.");
    setUploadingCover(true);
    try {
      const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
      const path = user.id + "/cover-" + Date.now() + "." + extension;
      const { error } = await supabase.storage.from("profile-images").upload(path, file, { contentType: file.type, cacheControl: "3600", upsert: false });
      if (error) throw error;
      const { data } = supabase.storage.from("profile-images").getPublicUrl(path);
      set("cover_url", data.publicUrl);
      toast.success("Couverture envoyée. Enregistrez votre profil pour la publier.");
    } catch (error) { toast.error(error.message || "Envoi de la couverture impossible."); }
    finally { setUploadingCover(false); }
  };

  const save = async (event) => {
    event.preventDefault();
    if (!supabase || !user?.id) return toast.error("Session Supabase indisponible. Reconnectez-vous.");
    if (!profile?.id) return toast.error("Votre profil n'est pas encore initialisé. Actualisez la page dans quelques instants.");
    setSaving(true);
    try {
      const slug = form.slug || slugify(form.display_name) || "membre";
      const payload = {
        display_name: form.display_name.trim(), slug,
        profile_type: form.profile_type, company_name: form.company_name,
        contact_email: form.contact_email || user.email,
        headline: form.headline, bio: form.bio, about: form.about,
        avatar_url: form.avatar_url, cover_url: form.cover_url,
        country: form.country, city: form.city, activity_type: form.activity_type,
        links: form.links.filter((link) => link.url),
        show_location: form.show_location, show_email: form.show_email,
        accept_messages: form.accept_messages,
      };
      const { error } = await supabase.from("profile").update(payload)
        .eq("id", profile.id).eq("created_by_id", user.id);
      if (error) throw error;
      toast.success("Profil enregistré.");
      queryClient.invalidateQueries({ queryKey: ["my-profile", user.id] });
      queryClient.invalidateQueries({ queryKey: ["public-profile"] });
    } catch (error) {
      toast.error(error.code === "23505" ? "Ce nom de profil est déjà utilisé. Choisissez-en un autre." : error.message || "Enregistrement impossible.");
    } finally { setSaving(false); }
  };

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="card-soft p-6">
        <h2 className="font-display text-xl font-normal">Identité publique</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="display_name">Nom ou pseudonyme</Label><Input id="display_name" required value={form.display_name} onChange={field("display_name")} className="mt-1.5" /></div>
          <div><Label htmlFor="profile_type">Type de profil</Label><select id="profile_type" value={form.profile_type} onChange={field("profile_type")} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm"><option value="individuel">Profil individuel</option><option value="professionnel">Profil professionnel</option></select></div>
          {form.profile_type === "professionnel" && <div><Label htmlFor="company_name">Nom de l'entreprise / organisation</Label><Input id="company_name" value={form.company_name} onChange={field("company_name")} className="mt-1.5" /></div>}
          <div><Label htmlFor="activity_type">Catégorie d'activité</Label><select id="activity_type" value={form.activity_type} onChange={field("activity_type")} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm">{ACTIVITY_TYPES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></div>
          <div className="sm:col-span-2"><Label htmlFor="headline">Accroche</Label><Input id="headline" value={form.headline} onChange={field("headline")} className="mt-1.5" placeholder="En une phrase : ce que vous créez et ce que vous cherchez." maxLength={140} /></div>
          <div className="sm:col-span-2"><Label htmlFor="bio">Biographie courte</Label><Textarea id="bio" value={form.bio} onChange={field("bio")} className="mt-1.5" rows={3} maxLength={400} /></div>
          <div className="sm:col-span-2"><Label htmlFor="about">Présentation détaillée</Label><Textarea id="about" value={form.about} onChange={field("about")} className="mt-1.5" rows={5} maxLength={2000} /></div>
          <div><Label htmlFor="country">Pays</Label><Input id="country" value={form.country} onChange={field("country")} className="mt-1.5" placeholder="Facultatif" /></div>
          <div><Label htmlFor="city">Ville</Label><Input id="city" value={form.city} onChange={field("city")} className="mt-1.5" placeholder="Facultatif" /></div>
        </div>
      </div>
      <div className="card-soft p-6">
        <h2 className="font-display text-xl font-normal">Images</h2>
        <p className="mt-1 text-xs text-muted-foreground">Photos JPG, PNG ou WebP, 5 Mo maximum. Les images deviennent publiques après enregistrement.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="avatar_file">Photo de profil</Label>
            {form.avatar_url && <img src={form.avatar_url} alt="Aperçu de la photo de profil" className="mt-2 h-20 w-20 rounded-full object-cover" />}
            <Input id="avatar_file" type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadAvatar} disabled={uploadingAvatar} className="mt-1.5" />
            {uploadingAvatar && <p className="mt-1 text-xs text-muted-foreground">Envoi de la photo…</p>}
          </div>
          <div><Label htmlFor="cover_file">Photo de couverture</Label>{form.cover_url && <img src={form.cover_url} alt="Aperçu de la couverture" className="mt-2 h-20 w-full rounded-xl object-cover" />}<Input id="cover_file" type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadCover} disabled={uploadingCover} className="mt-1.5" />{uploadingCover && <p className="mt-1 text-xs text-muted-foreground">Envoi de la couverture…</p>}</div>
        </div>
      </div>
      <div className="card-soft p-6">
        <h2 className="font-display text-xl font-normal">Catalogue de liens</h2>
        <p className="mt-1 text-[12.5px] text-muted-foreground">Réseaux sociaux, applications, sites, boutiques.</p>
        <div className="mt-4"><LinkEditor links={form.links} onChange={(links) => set("links", links)} /></div>
      </div>
      <div className="card-soft p-6">
        <h2 className="font-display text-xl font-normal">Confidentialité</h2>
        <div className="mt-4 space-y-4">
          <Toggle label="Afficher ma ville et mon pays" checked={form.show_location} onChange={(v) => set("show_location", v)} />
          <Toggle label="Afficher mon e-mail sur mon profil" checked={form.show_email} onChange={(v) => set("show_email", v)} />
          <Toggle label="Accepter les messages des membres" checked={form.accept_messages} onChange={(v) => set("accept_messages", v)} />
          <div><Label htmlFor="contact_email">E-mail de contact</Label><Input id="contact_email" type="email" value={form.contact_email} onChange={field("contact_email")} className="mt-1.5" placeholder={user.email} /></div>
        </div>
      </div>
      <div className="flex justify-end"><Button type="submit" className="rounded-full px-6" disabled={saving}>{saving ? "Enregistrement…" : "Enregistrer mon profil"}</Button></div>
    </form>
  );
}

function Toggle({ label, checked, onChange }) {
  return <div className="flex items-center justify-between gap-4"><span className="text-[13.5px] text-foreground/80">{label}</span><Switch checked={checked} onCheckedChange={onChange} /></div>;
}
