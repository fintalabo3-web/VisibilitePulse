import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Skeleton } from "@/components/ui/skeleton";
import { Lightbulb } from "lucide-react";
import PageHeader from "@/components/site/PageHeader";
import EmptyState from "@/components/site/EmptyState";
import { IdeaForm, IdeaVote } from "@/components/site/IdeaParts";

export const Route = createFileRoute("/_site/idees")({
  head: () => ({
    meta: [
      { title: "Boîte à idées — VisibilitéPulse" },
      { name: "description", content: "Proposez une amélioration, soutenez les idées des autres membres et suivez leur avancement." },
    ],
  }),
  component: IdeasPage,
});

const STATUS = {
  nouvelle: { label: "Nouvelle", tone: "bg-secondary text-secondary-foreground" },
  etudiee: { label: "À l'étude", tone: "bg-primary/10 text-primary" },
  acceptee: { label: "Acceptée", tone: "bg-signal/10 text-signal" },
  refusee: { label: "Non retenue", tone: "bg-secondary text-muted-foreground" },
};

function IdeasPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["ideas"],
    queryFn: async () => { const { data, error } = await supabase.from("idea").select("*").order("created_date", { ascending: false }).limit(60); if (error) throw error; return data ?? []; },
  });

  const ideas = [...(data || [])].sort((a, b) => (b.votes?.length || 0) - (a.votes?.length || 0));

  return (
    <div className="container-page py-12">
      <PageHeader
        icon={Lightbulb}
        eyebrow="Boîte à idées"
        title="Vos idées font évoluer la plateforme"
        description="Proposez une amélioration, soutenez celles des autres membres et suivez les décisions de l'administration."
      >
        <IdeaForm />
      </PageHeader>

      <div className="mt-8 space-y-3">
        {isLoading ? (
          [0, 1, 2].map((index) => <Skeleton key={index} className="h-24 rounded-2xl" />)
        ) : ideas.length === 0 ? (
          <EmptyState title="Aucune suggestion pour le moment" description="Soyez le premier à proposer une amélioration." />
        ) : (
          ideas.map((idea) => {
            const status = STATUS[idea.status] || STATUS.nouvelle;
            return (
              <article key={idea.id} className="card-soft flex gap-4 p-5">
                <IdeaVote idea={idea} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-[17px] font-normal leading-snug">{idea.title}</h2>
                    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${status.tone}`}>{status.label}</span>
                  </div>
                  <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-muted-foreground">
                    {idea.description}
                  </p>
                  <p className="mt-2 text-[11.5px] text-muted-foreground">Proposée par {idea.author_name || "un membre"}</p>
                  {idea.admin_note && (
                    <p className="mt-2 rounded-xl bg-secondary/70 px-3 py-2 text-[12px] text-foreground/80">
                      Réponse de l'administration : {idea.admin_note}
                    </p>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}