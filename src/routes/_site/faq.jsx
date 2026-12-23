import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Lightbulb, MessageCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CircleHelp } from "lucide-react";
import PageHeader from "@/components/site/PageHeader";
import EmptyState from "@/components/site/EmptyState";

export const Route = createFileRoute("/_site/faq")({
  head: () => ({
    meta: [
      { title: "FAQ — VisibilitéPulse" },
      { name: "description", content: "Fonctionnement, inscription, demandes, missions, sécurité : les réponses aux questions fréquentes." },
    ],
  }),
  component: FaqPage,
});

const GROUP_LABEL = {
  fonctionnement: "Fonctionnement",
  inscription: "Inscription",
  demandes: "Demandes de soutien",
  missions: "Missions",
  offres: "Offres professionnelles",
  securite: "Sécurité et signalements",
  profil: "Profils",
};

function FaqPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["faq"],
    queryFn: () => base44.entities.FaqItem.filter({ published: true }, { sort: "order", limit: 100 }),
  });

  const items = data?.items || [];
  const groups = items.reduce((acc, item) => {
    const key = item.category || "fonctionnement";
    acc[key] = acc[key] || [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className="container-page py-12">
      <PageHeader
        icon={CircleHelp}
        eyebrow="FAQ"
        title="Questions fréquentes"
        description="Tout ce qu'il faut savoir avant de publier une demande, d'accepter une mission ou de demander une campagne."
      />

      {isLoading ? (
        <div className="mt-8 space-y-3">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} className="h-14 rounded-xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          className="mt-8"
          title="La FAQ se prépare"
          description="Les réponses seront publiées par l'administration. En attendant, écrivez-nous."
        >
          <Button asChild className="rounded-full">
            <Link to="/contact">Nous contacter</Link>
          </Button>
        </EmptyState>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:items-start">
          <div className="space-y-8">
            {Object.entries(groups).map(([key, entries]) => (
              <section key={key}>
                <h2 className="font-display text-xl font-normal">{GROUP_LABEL[key] || "Autres questions"}</h2>
                <Accordion type="single" collapsible className="mt-3">
                  {entries.map((item) => (
                    <AccordionItem key={item.id} value={item.id} className="border-border/70">
                      <AccordionTrigger className="text-left font-display text-[16px] font-normal hover:no-underline">
                        {item.question}
                      </AccordionTrigger>
                      <AccordionContent className="whitespace-pre-line text-[13.5px] leading-relaxed text-muted-foreground">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </section>
            ))}
          </div>

          <aside className="space-y-4">
            <div className="card-soft p-6">
              <p className="font-display text-[18px]">Une question sans réponse ?</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                Écrivez à l'administration : nous répondons aux questions sur les demandes, les missions et les campagnes.
              </p>
              <Button asChild className="mt-4 w-full rounded-full">
                <Link to="/contact">
                  <MessageCircle className="mr-1.5 h-4 w-4" /> Formulaire de contact
                </Link>
              </Button>
            </div>
            <div className="rounded-3xl border border-border/70 bg-secondary p-6">
              <p className="flex items-center gap-1.5 font-display text-[17px]">
                <Lightbulb className="h-4 w-4 text-signal" /> Une idée d'amélioration ?
              </p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
                La boîte à idées permet de proposer, soutenir et suivre les suggestions de la communauté.
              </p>
              <Button asChild variant="outline" className="mt-4 w-full rounded-full">
                <Link to="/idees">Ouvrir la boîte à idées</Link>
              </Button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}