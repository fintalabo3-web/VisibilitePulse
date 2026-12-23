import { HandHeart, TrendingUp, Upload } from "lucide-react";
import { Image } from "@/components/ui/image";
import SectionHeading from "@/components/site/SectionHeading";
import { IMAGES } from "@/lib/images";
import { useI18n } from "@/lib/i18n";

const STEPS = {
  fr: [
    {
      label: "Publier",
      icon: Upload,
      image: IMAGES.howPublish,
      alt: "Entrepreneur utilisant son smartphone pour présenter son activité",
      text: "Présentez votre projet et publiez votre demande de soutien.",
    },
    {
      label: "Participer",
      icon: HandHeart,
      image: IMAGES.howParticipate,
      alt: "Deux personnes collaborant autour d'un ordinateur",
      text: "Découvrez les demandes et participez librement aux missions qui vous intéressent.",
    },
    {
      label: "Développer",
      icon: TrendingUp,
      image: IMAGES.howGrow,
      alt: "Créateur de contenu travaillant sur ses publications numériques",
      text: "Développez votre présence en ligne et faites découvrir vos réalisations.",
    },
  ],
  en: [
    {
      label: "Publish",
      icon: Upload,
      image: IMAGES.howPublish,
      alt: "Entrepreneur using a smartphone to present their business",
      text: "Present your project and publish your support request.",
    },
    {
      label: "Take part",
      icon: HandHeart,
      image: IMAGES.howParticipate,
      alt: "Two people collaborating around a laptop",
      text: "Browse requests and join the missions that interest you, freely.",
    },
    {
      label: "Grow",
      icon: TrendingUp,
      image: IMAGES.howGrow,
      alt: "Content creator working on their digital publications",
      text: "Grow your online presence and let people discover your work.",
    },
  ],
};

export default function HowItWorks() {
  const { t, lang } = useI18n();
  const steps = STEPS[lang] || STEPS.fr;

  return (
    <section className="container-page py-14">
      <SectionHeading eyebrow="Le principe" title={t("home.how.title")} description={t("home.how.subtitle")} />
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div key={step.label} className="card-soft overflow-hidden">
              <div className="aspect-[10/7] w-full overflow-hidden bg-muted">
                <Image src={step.image} alt={step.alt} loading="lazy" className="h-full w-full" fittingType="fill" />
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="font-display text-[17px] font-semibold uppercase tracking-[0.06em]">{step.label}</h3>
                </div>
                <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">{step.text}</p>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-6 text-[12.5px] leading-relaxed text-muted-foreground">
        Entraide communautaire · Réciprocité volontaire · Visibilité numérique — aucun paiement entre membres, aucune
        interaction artificielle.
      </p>
    </section>
  );
}