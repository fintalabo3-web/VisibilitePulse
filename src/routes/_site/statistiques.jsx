import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Globe2, HandHeart, Lightbulb, Target, UserRound, Users, Eye } from "lucide-react";
import { ChartNoAxesCombined } from "lucide-react";
import PageHeader from "@/components/site/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { getPublicStats } from "@/lib/public-stats";

export const Route = createFileRoute("/_site/statistiques")({
  head: () => ({
    meta: [
      { title: "Statistiques — VisibilitéPulse" },
      { name: "description", content: "Les chiffres réels de la communauté : membres, demandes, missions, pays et visites." },
    ],
  }),
  component: StatsPage,
});

function StatsPage() {
  const load = useServerFn(getPublicStats);
  const { data, isLoading } = useQuery({ queryKey: ["public-stats"], queryFn: () => load() });

  const tiles = [
    { label: "Membres inscrits", value: data?.members, icon: Users },
    { label: "Membres actifs ce mois", value: data?.activeMembers, icon: UserRound },
    { label: "Demandes publiées", value: data?.requests, icon: HandHeart },
    { label: "Missions disponibles", value: data?.missions, icon: Target },
    { label: "Missions réalisées", value: data?.completedMissions, icon: Target },
    { label: "Catégories", value: data?.categories, icon: Globe2 },
    { label: "Pays représentés", value: data?.countries, icon: Globe2 },
    { label: "Visites", value: data?.visits, icon: Eye },
  ];

  return (
    <div className="container-page py-12">
      <PageHeader
        icon={ChartNoAxesCombined}
        eyebrow="Statistiques"
        title="La communauté en chiffres"
        description="Uniquement des données réelles, calculées à partir des comptes, des publications et des missions validées."
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <div key={tile.label} className="card-soft p-6">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-primary">
                <Icon className="h-4 w-4" />
              </span>
              <div className="mt-4 font-display text-3xl font-normal tabular-nums">
                {isLoading ? <Skeleton className="h-8 w-16" /> : (tile.value ?? 0).toLocaleString("fr-FR")}
              </div>
              <p className="mt-1 text-[12.5px] text-muted-foreground">{tile.label}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-border/70 bg-secondary p-6 sm:flex-row sm:items-start">
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-signal" />
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          Aucun chiffre n'est gonflé artificiellement. Les missions réalisées correspondent aux preuves validées par
          l'administration, et les visites aux pages réellement consultées.
        </p>
      </div>
    </div>
  );
}