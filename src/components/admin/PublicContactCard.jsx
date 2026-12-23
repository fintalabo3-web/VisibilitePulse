import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSiteSetting } from "@/lib/useSiteSetting";

export default function PublicContactCard() {
  const queryClient = useQueryClient();
  const { data } = useSiteSetting();
  const [form, setForm] = useState({ whatsapp_number: "", contact_email: "", public_note: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) {
      setForm({
        whatsapp_number: data.whatsapp_number || "",
        contact_email: data.contact_email || "",
        public_note: data.public_note || "",
      });
    }
  }, [data?.id]);

  const field = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const save = async () => {
    setSaving(true);
    try {
      if (data) await base44.entities.SiteSetting.update(data.id, form);
      else await base44.entities.SiteSetting.create({ setting_key: "main", ...form });
      toast.success("Coordonnées publiques enregistrées.");
      queryClient.invalidateQueries({ queryKey: ["site-setting"] });
    } catch (error) {
      toast.error(error.message || "Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card-soft p-5">
      <h2 className="font-display text-xl font-normal">Coordonnées publiques</h2>
      <p className="mt-1 text-[12.5px] text-muted-foreground">
        Le numéro WhatsApp alimente le bouton de contact affiché sur la page Contact. Laissez vide pour le masquer.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="setting-whatsapp">Numéro WhatsApp (format international)</Label>
          <Input
            id="setting-whatsapp"
            value={form.whatsapp_number}
            onChange={field("whatsapp_number")}
            className="mt-1.5"
            placeholder="+226 00 00 00 00"
          />
        </div>
        <div>
          <Label htmlFor="setting-email">E-mail public de contact</Label>
          <Input id="setting-email" type="email" value={form.contact_email} onChange={field("contact_email")} className="mt-1.5" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="setting-note">Note publique (facultatif)</Label>
          <Input id="setting-note" value={form.public_note} onChange={field("public_note")} className="mt-1.5" placeholder="Horaires de réponse, langue, etc." />
        </div>
      </div>
      <Button onClick={save} className="mt-4 rounded-full" disabled={saving}>
        {saving ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </section>
  );
}