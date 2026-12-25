import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Plus, Search, SlidersHorizontal } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/site/PageHeader";
import RequestCard from "@/components/site/RequestCard";
import ExploreGrid from "@/components/site/ExploreGrid";
import EmptyState from "@/components/site/EmptyState";
import { CATEGORIES, PARTICIPATION_MODES, PLATFORMS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/explorer")({
  validateSearch: (search) => ({
    category: typeof search.category === "string" ? search.category : undefined,
    platform: typeof search.platform === "string" ? search.platform : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Explorer les demandes — VisibilitéPulse" },
      { name: "description", content: "Découvrez les demandes de soutien de la communauté : réseaux sociaux, applications, sites et projets." },
    ],
  }),
  component: ExplorerPage,
});

function ExplorerPage() {
  const searchParams = Route.useSearch();
  const [category, setCategory] = useState(searchParams.category || "");
  const [platform, setPlatform] = useState(searchParams.platform || "");
  const [mode, setMode] = useState("");
  const [term, setTerm] = useState("");
  const [query, setQuery] = useState("");

  const requests = useInfiniteQuery({
    queryKey: ["requests", category, platform, mode, query],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      let requestQuery = supabase.from("public_support_requests").select("*").order("created_date", { ascending: false });
      if (category) requestQuery = requestQuery.eq("category", category);
      if (platform) requestQuery = requestQuery.eq("platform", platform);
      if (mode) requestQuery = requestQuery.eq("participation_mode", mode);
      if (query) requestQuery = requestQuery.or("title.ilike.%"+query+"%,description.ilike.%"+query+"%");
      const { data, error } = await requestQuery.range(pageParam, pageParam + 11);
      if (error) throw error;
      return data ?? [];
    },
    getNextPageParam: (last, allPages) => (last.length === 12 ? allPages.length * 12 : undefined),
  });

  const items = requests.data?.pages.flatMap((page) => page) || [];

  useEffect(() => {
    if (!requests.isFetched || typeof window === "undefined" || window.location.hash !== "#request-results") return;
    const timer = window.setTimeout(() => {
      document.getElementById("request-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [requests.isFetched, category, platform]);
  const hasFilters = Boolean(category || platform || mode || query);

  const reset = () => {
    setCategory("");
    setPlatform("");
    setMode("");
    setTerm("");
    setQuery("");
  };

  return (
    <div className="container-page py-12">
      <PageHeader
        eyebrow="Explorer"
        title="Les demandes de la communauté"
        description="Chaque demande précise le soutien recherché et sa modalité : gratuit, réciproque ou avec une autre contrepartie."
      >
        <Button asChild className="rounded-full">
          <Link to="/demandes/nouvelle">
            <Plus className="mr-1.5 h-4 w-4" /> Publier une demande
          </Link>
        </Button>
      </PageHeader>

      <ExploreGrid
        className="mt-8"
        activeKey={platform || category}
        onSelect={(tile) => {
          setCategory(tile.category || (tile.platform ? "reseaux_sociaux" : ""));
          setPlatform(tile.platform || "");
          setMode("");
        }}
      />

      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          <FilterChip
            active={!category}
            onClick={() => {
              setCategory("");
              setPlatform("");
            }}
          >
            Toutes les catégories
          </FilterChip>
          {CATEGORIES.map((item) => (
            <FilterChip
              key={item.value}
              active={category === item.value}
              onClick={() => {
                setCategory(item.value);
                setPlatform("");
              }}
            >
              {item.fr}
            </FilterChip>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <form
            className="relative flex-1"
            onSubmit={(event) => {
              event.preventDefault();
              setQuery(term.trim());
            }}
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Rechercher un projet, un titre…"
              className="h-11 rounded-full bg-card pl-9"
            />
          </form>
          <div className="flex items-center gap-2">
            <select
              value={platform}
              onChange={(event) => setPlatform(event.target.value)}
              className="h-11 rounded-full border border-input bg-card px-3 text-[13px]"
              aria-label="Plateforme"
            >
              <option value="">Toutes plateformes</option>
              {PLATFORMS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
            <select
              value={mode}
              onChange={(event) => setMode(event.target.value)}
              className="h-11 rounded-full border border-input bg-card px-3 text-[13px]"
              aria-label="Modalité"
            >
              <option value="">Toutes modalités</option>
              {PARTICIPATION_MODES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={reset} className="rounded-full text-muted-foreground">
                <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" /> Réinitialiser
              </Button>
            )}
          </div>
        </div>
      </div>

      <div id="request-results" className="mt-8 scroll-mt-24">
        {requests.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <Skeleton key={index} className="h-56 rounded-3xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="Aucune demande ne correspond"
            description="Modifiez les filtres, ou publiez la première demande de cette catégorie."
          >
            <Button asChild className="rounded-full">
              <Link to="/demandes/nouvelle">Publier une demande</Link>
            </Button>
          </EmptyState>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((request) => (
                <RequestCard key={request.id} request={request} />
              ))}
            </div>
            {requests.hasNextPage && (
              <div className="mt-8 flex justify-center">
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={() => requests.fetchNextPage()}
                  disabled={requests.isFetchingNextPage}
                >
                  {requests.isFetchingNextPage ? "Chargement…" : "Charger plus"}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border/80 bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
