import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle, ShieldCheck } from "lucide-react";
import { Headset } from "lucide-react";
import PageHeader from "@/components/site/PageHeader";
import ContactForm from "@/components/site/ContactForm";
import WhatsAppButton from "@/components/site/WhatsAppButton";
import { Button } from "@/components/ui/button";
import { useSiteSetting } from "@/lib/useSiteSetting";

export const Route = createFileRoute("/_site/contact")({
  head: () => ({
    meta: [
      { title: "Contact — VisibilitéPulse" },
      { name: "description", content: "Contactez l'administration : questions, signalements, partenariats et campagnes de visibilité." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { data } = useSiteSetting();
  const hasWhatsApp = Boolean((data?.whatsapp_number || "").replace(/[^\d]/g, ""));

  return (
    <div className="container-page py-12">
      <PageHeader
        icon={Headset}
        eyebrow="Contact"
        title="Parler à l'administration"
        description="Une question sur les demandes, les missions ou une campagne professionnelle ? Écrivez-nous."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
        <ContactForm />

        <aside className="space-y-4">
          <div className="rounded-3xl bg-primary p-6 text-primary-foreground">
            <p className="flex items-center gap-2 font-display text-[18px]">
              <MessageCircle className="h-4 w-4" /> Contact WhatsApp
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-primary-foreground/75">
              {hasWhatsApp
                ? "Écrivez directement à l'administration sur WhatsApp pour les demandes urgentes et les campagnes."
                : "Le bouton WhatsApp officiel sera publié ici par l'administration, avec le numéro dédié aux demandes urgentes et aux campagnes."}
            </p>
            <div className="mt-4 space-y-2">
              <WhatsAppButton
                className="w-full border-primary-foreground/25 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                variant="outline"
              />
              <Button
                asChild
                variant="outline"
                className="w-full rounded-full border-primary-foreground/25 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <Link to="/tableau-de-bord/messages">Écrire depuis mon espace</Link>
              </Button>
            </div>
          </div>

          <div className="card-soft p-6">
            <p className="flex items-center gap-1.5 font-display text-[17px]">
              <ShieldCheck className="h-4 w-4 text-primary" /> Signaler un problème
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
              Pour un lien suspect, un faux compte ou un contenu inapproprié, utilisez le bouton « Signaler » présent sur
              chaque demande, mission et profil. Vous pouvez aussi décrire la situation dans ce formulaire.
            </p>
          </div>

          <div className="rounded-3xl border border-border/70 bg-secondary p-6">
            <p className="font-display text-[17px]">Aucun paiement en ligne</p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
              La plateforme ne collecte aucun paiement, aucun pourboire obligatoire. Les modalités des campagnes
              professionnelles sont communiquées séparément.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}