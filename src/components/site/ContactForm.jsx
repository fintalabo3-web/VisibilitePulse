import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const EMPTY = { name: "", email: "", subject: "", message: "" };

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [sent, setSent] = useState(false);

  const submit = useMutation({
    mutationFn: () => base44.entities.ContactMessage.create(form),
    onSuccess: () => {
      setSent(true);
      setForm(EMPTY);
    },
    onError: (error) => toast.error(error.message || "Envoi impossible."),
  });

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  if (sent) {
    return (
      <div className="card-soft p-8 text-center">
        <p className="font-display text-2xl">Message envoyé</p>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
          Merci. L'administration a reçu votre message et vous répondra à l'adresse indiquée.
        </p>
        <Button variant="outline" className="mt-5 rounded-full" onClick={() => setSent(false)}>
          Écrire un autre message
        </Button>
      </div>
    );
  }

  return (
    <form
      className="card-soft space-y-4 p-6 sm:p-8"
      onSubmit={(event) => {
        event.preventDefault();
        submit.mutate();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="contact-name">Nom</Label>
          <Input id="contact-name" required value={form.name} onChange={update("name")} className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="contact-email">E-mail</Label>
          <Input id="contact-email" type="email" required value={form.email} onChange={update("email")} className="mt-1.5" />
        </div>
      </div>
      <div>
        <Label htmlFor="contact-subject">Sujet</Label>
        <Input id="contact-subject" value={form.subject} onChange={update("subject")} className="mt-1.5" placeholder="Question, signalement, partenariat…" />
      </div>
      <div>
        <Label htmlFor="contact-message">Message</Label>
        <Textarea id="contact-message" required rows={5} value={form.message} onChange={update("message")} className="mt-1.5" />
      </div>
      <Button type="submit" className="w-full rounded-full" disabled={submit.isPending}>
        {submit.isPending ? "Envoi…" : "Envoyer le message"}
      </Button>
      <p className="text-[11.5px] leading-relaxed text-muted-foreground">
        Vos coordonnées servent uniquement à répondre à votre message.
      </p>
    </form>
  );
}