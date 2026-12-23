import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import SectionHeading from "@/components/site/SectionHeading";
import MissionCard from "@/components/site/MissionCard";
import { useI18n } from "@/lib/i18n";

export default function MissionsPreview() {
  const { t } = useI18n();
  const { data = [], isLoading } = useQuery({
    queryKey: ["home-missions"],
    enabled: Boolean(supabase),
    queryFn: async () => {
      const { data, error } = await supabase.from("mission")
        .select("*").in("status", ["ouverte", "en_cours"])
        .order("created_date", { ascending: false }).limit(3);
      if (error) throw error;
      return data || [];
    },
  });

  const missions = data;
  if (!isLoading && missions.length === 0) return null;

  return (
    <section className="container-page py-14">
      <SectionHeading eyebrow="Missions" title={t("home.missions.title")} description={t("home.missions.subtitle")}
        action={<Button asChild variant="ghost" className="rounded-full text-primary"><Link to="/missions">{t("common.seeAll")} <ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>} />
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {isLoading ? [0, 1, 2].map((index) => <Skeleton key={index} className="h-56 rounded-3xl" />)
          : missions.map((mission) => <MissionCard key={mission.id} mission={mission} />)}
      </div>
    </section>
  );
}
