import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import SectionHeading from "@/components/site/SectionHeading";
import { useI18n } from "@/lib/i18n";

const FAQ = {
  fr: [
    {
      q: "La participation est-elle payante ?",
      a: "Non. La plateforme ne contient aucun système de paiement. Aider un membre est toujours gratuit et jamais obligatoire.",
    },
    {
      q: "Dois-je aider quelqu'un en retour ?",
      a: "Non. La réciprocité est volontaire. Chaque demande précise simplement la modalité proposée : gratuite, réciproque ou avec une autre contrepartie non financière.",
    },
    {
      q: "Quel type de soutien est autorisé ?",
      a: "Uniquement des actions authentiques : découverte, partage volontaire, retour sincère, test, signalement de bug. Les faux abonnés, faux avis et interactions artificielles sont interdits.",
    },
    {
      q: "Puis-je présenter mon entreprise ?",
      a: "Oui. Vous pouvez créer un profil individuel ou professionnel, avec vos liens, vos projets et vos demandes de visibilité.",
    },
  ],
  en: [
    {
      q: "Is participation paid?",
      a: "No. The platform has no payment system. Helping a member is always free and never mandatory.",
    },
    {
      q: "Do I have to help someone in return?",
      a: "No. Reciprocity is voluntary. Each request simply states the proposed mode: free, mutual, or another non-financial exchange.",
    },
    {
      q: "What kind of support is allowed?",
      a: "Authentic actions only: discovery, voluntary sharing, honest feedback, testing, bug reports. Fake followers, fake reviews and artificial interactions are not allowed.",
    },
    {
      q: "Can I present my business?",
      a: "Yes. You can create an individual or professional profile with your links, projects and visibility requests.",
    },
  ],
};

export default function FaqTeaser() {
  const { t, lang } = useI18n();
  const items = FAQ[lang] || FAQ.fr;

  return (
    <section className="container-page py-14">
      <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <SectionHeading eyebrow="FAQ" title={t("home.faq.title")} description={t("home.faq.subtitle")} />
          <Button asChild variant="outline" className="mt-6 rounded-full">
            <Link to="/faq">
              Toutes les questions <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <Accordion type="single" collapsible className="w-full">
          {items.map((item, index) => (
            <AccordionItem key={item.q} value={`item-${index}`} className="border-border/70">
              <AccordionTrigger className="text-left font-display text-[16.5px] font-normal hover:no-underline">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-[13.5px] leading-relaxed text-muted-foreground">{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}