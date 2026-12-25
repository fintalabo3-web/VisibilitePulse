import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Image } from "@/components/ui/image";
import OfferCard from "@/components/site/OfferCard";
import { IMAGES } from "@/lib/images";
import EmptyState from "@/components/site/EmptyState";
import QuoteDialog from "@/components/site/QuoteDialog";

export const Route = createFileRoute("/_site/visibilite")({
  head: () => ({
    meta: [
      { title: "Visibilité professionnelle — VisibilitéPulse" },
      { name: "description", content: "Offres de campagnes de visibilité par plateforme, devis personnalisé, sans paiement intégré." },
    ],
  }),
  component: ProPage,
});

function ProPage() {
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["offers"],
    queryFn: async () => {
      const { data, error } = await supabase.from("professional_offer").select("*").eq("status", "publiee").order("order", { ascending: true }).limit(24);
      if (error) throw error;
      return data ?? [];
    },
  });

  const offers = data || [];

  const askQuote = (offer) => {
    setPlatform(offer?.platform || "");
    setOpen(true);
  };

  return (
    <div className="container-page py-12">
      <div className="grid gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:items-center">
        <div>
          <p className="eyebrow">Visibilité professionnelle</p>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-balance sm:text-[2.5rem]">
            Donnez une nouvelle dimension à votre visibilité.
          </h1>
          <p className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
            Découvrez nos possibilités de campagnes communautaires et nos solutions adaptées à vos objectifs numériques.
          </p>
          <Button className="mt-6 rounded-xl" onClick={() => askQuote(null)}>
            Demander un devis
          </Button>
        </div>
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_30px_80px_-56px_rgba(23,37,84,0.6)]">
          <Image
            src={IMAGES.proHero}
            alt="Professionnel du marketing analysant une campagne numérique sur ordinateur"
            className="aspect-[16/10] w-full"
            fittingType="fill"
          />
        </div>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          {
            image: IMAGES.proStrategy,
            alt: "Équipe définissant une stratégie de visibilité",
            title: "Stratégie de visibilité",
            text: "Plateforme, volume et durée sont définis avec vous, selon votre objectif réel.",
          },
          {
            image: IMAGES.proAnalytics,
            alt: "Analyse des performances d'une campagne sur écran",
            title: "Analyse des performances",
            text: "Chaque campagne est suivie sur des indicateurs concrets, sans promesse artificielle.",
          },
          {
            image: IMAGES.proMeeting,
            alt: "Réunion de collaboration professionnelle",
            title: "Collaboration professionnelle",
            text: "Un interlocuteur suit votre projet et vous accompagne à chaque étape.",
          },
        ].map((item) => (
          <div key={item.title} className="card-soft overflow-hidden">
            <div className="aspect-[16/10] w-full overflow-hidden bg-muted">
              <Image src={item.image} alt={item.alt} loading="lazy" className="h-full w-full" fittingType="fill" />
            </div>
            <div className="p-5">
              <p className="flex items-center gap-1.5 font-display text-[16px] font-semibold">
                <ShieldCheck className="h-4 w-4 text-primary" /> {item.title}
              </p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">{item.text}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-muted-foreground">
        Tarification transparente · Aucun paiement en ligne · Résultats non garantis — les modalités de règlement sont
        communiquées séparément, hors plateforme.
      </p>

      <div className="mt-10">
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-80 rounded-3xl" />
            ))}
          </div>
        ) : offers.length === 0 ? (
          <EmptyState
            title="Les offres sont en préparation"
            description="L'administration prépare les offres par plateforme. Vous pouvez déjà décrire votre besoin pour recevoir une proposition."
          >
            <Button className="rounded-full" onClick={() => askQuote(null)}>
              Décrire mon projet
            </Button>
          </EmptyState>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} onQuote={askQuote} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-12 rounded-3xl bg-primary px-7 py-10 text-primary-foreground sm:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-normal leading-snug">Un besoin spécifique ?</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-primary-foreground/75">
              Décrivez votre projet : plateforme, objectif, volume et délai. Une offre personnalisée vous sera proposée.
            </p>
          </div>
          <Button className="rounded-full bg-background text-primary hover:bg-background/90" onClick={() => askQuote(null)}>
            Demander un devis
          </Button>
        </div>
      </div>

      <p className="mt-6 text-[12px] leading-relaxed text-muted-foreground">
        Les campagnes payantes sont soumises à validation administrative.{" "}
        <Link to="/faq" className="font-medium text-primary hover:underline">
          Voir les conditions
        </Link>
        .
      </p>

      <QuoteDialog open={open} onOpenChange={setOpen} presetPlatform={platform} />
    </div>
  );
}