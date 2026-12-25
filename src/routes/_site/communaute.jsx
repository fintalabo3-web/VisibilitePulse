import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/site/PageHeader";
import MemberCard from "@/components/site/MemberCard";
import CommunityBand from "@/components/home/CommunityBand";
import EmptyState from "@/components/site/EmptyState";
import { listPublicMembers } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/communaute")({
  head: () => ({
    meta: [
      { title: "Communauté — VisibilitéPulse" },
      { name: "description", content: "Découvrez les créateurs, entreprises, associations et développeurs de la communauté." },
    ],
  }),
  component: CommunityPage,
});

function CommunityPage() {
  const fetchMembers = useServerFn(listPublicMembers);
  const [term, setTerm] = useState("");
  const [query, setQuery] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["members", query],
    queryFn: () => fetchMembers({ data: { query } }),
  });

  const members = data || [];

  return (
    <div className="container-page py-12">
      <PageHeader
        eyebrow="Communauté"
        title="Les membres de VisibilitéPulse"
        description="Chaque membre présente son activité, ses liens et ses projets. Les profils sont publics et personnalisables."
      />

      <CommunityBand className="mt-6 py-0" />

      <form
        className="relative mt-8 max-w-md"
        onSubmit={(event) => {
          event.preventDefault();
          setQuery(term.trim());
        }}
      >
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Rechercher un membre, une activité, un pays…"
          className="h-11 rounded-full bg-card pl-9"
        />
      </form>

      <div className="mt-8">
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <Skeleton key={index} className="h-44 rounded-3xl" />
            ))}
          </div>
        ) : members.length === 0 ? (
          <EmptyState
            title="Aucun profil public pour le moment"
            description="Les profils apparaissent ici dès que les membres les ont créés."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => (
              <MemberCard key={member.id} member={member} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}