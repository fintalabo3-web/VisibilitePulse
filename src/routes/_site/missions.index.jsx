import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/site/PageHeader";
import MissionCard from "@/components/site/MissionCard";
import EmptyState from "@/components/site/EmptyState";
import { CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/missions/")({
  head: () => ({
    meta: [
      { title: "Missions — VisibilitéPulse" },
      { name: "description", content: "Acceptez une mission de visibilité, réalisez l'action et suivez sa validation." },
    ],
  }),
  component: MissionsPage,
});

function MissionsPage() {
  const [category, setCategory] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["missions", category],
    queryFn: async () => {
      let missionQuery = supabase.from("mission").select("*").eq("status", "ouverte").order("created_date", { ascending: false }).limit(24);
      if (category) missionQuery = missionQuery.eq("category", category);
      const { data, error } = await missionQuery;
      if (error) throw error;
      return data ?? [];
    },
  });

  const missions = data || [];

  return (
    <div className="container-page py-12">
      <PageHeader
        eyebrow="Missions"
        title="Des actions concrètes pour la visibilité"
        description="Chaque mission décrit l'action attendue, ses conditions et son mode de validation. Vous restez libre d'accepter."
      >
        <Button asChild className="rounded-full">
          <Link to="/missions/nouvelle">
            <Plus className="mr-1.5 h-4 w-4" /> Proposer une mission
          </Link>
        </Button>
      </PageHeader>

      <div className="mt-8 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory("")}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors",
            !category ? "border-primary bg-primary text-primary-foreground" : "border-border/80 bg-card text-muted-foreground",
          )}
        >
          Toutes
        </button>
        {CATEGORIES.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setCategory(item.value)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors",
              category === item.value ? "border-primary bg-primary text-primary-foreground" : "border-border/80 bg-card text-muted-foreground",
            )}
          >
            {item.fr}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <Skeleton key={index} className="h-60 rounded-3xl" />
            ))}
          </div>
        ) : missions.length === 0 ? (
          <EmptyState
            title="Aucune mission ouverte pour le moment"
            description="Les missions sont proposées par les membres et par l'administration. Vous pouvez aussi proposer la vôtre."
          >
            <Button asChild className="rounded-full">
              <Link to="/missions/nouvelle">Proposer une mission</Link>
            </Button>
          </EmptyState>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {missions.map((mission) => (
              <MissionCard key={mission.id} mission={mission} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}