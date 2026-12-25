import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPublicStats } from "@/lib/public-stats";
import { Skeleton } from "@/components/ui/skeleton";

const LABELS = [
  { key: "members", label: "membres" },
  { key: "requests", label: "demandes publiées" },
  { key: "missions", label: "missions ouvertes" },
  { key: "countries", label: "pays représentés" },
];

export default function StatsStrip() {
  const load = useServerFn(getPublicStats);
  const { data, isLoading } = useQuery({ queryKey: ["public-stats"], queryFn: () => load() });

  return (
    <section className="container-page">
      <div className="grid grid-cols-2 gap-3 rounded-3xl border border-border/70 bg-card/60 p-5 sm:grid-cols-4 sm:p-6">
        {LABELS.map((item) => (
          <div key={item.key} className="px-1 text-center sm:text-left">
            <div className="font-display text-2xl font-normal tabular-nums sm:text-3xl">
              {isLoading ? <Skeleton className="mx-auto h-7 w-12 sm:mx-0" /> : (data?.[item.key] ?? 0).toLocaleString("fr-FR")}
            </div>
            <p className="mt-1 text-[11.5px] uppercase tracking-[0.1em] text-muted-foreground">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}