import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Skeleton } from "@/components/ui/skeleton";
import { Megaphone } from "lucide-react";
import PageHeader from "@/components/site/PageHeader";
import AnnouncementCard from "@/components/site/AnnouncementCard";
import EmptyState from "@/components/site/EmptyState";

export const Route = createFileRoute("/_site/annonces")({
  head: () => ({
    meta: [
      { title: "Annonces — VisibilitéPulse" },
      { name: "description", content: "Nouvelles fonctionnalités, informations, partenariats et conseils de visibilité." },
    ],
  }),
  component: AnnouncementsPage,
});

function AnnouncementsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["announcements"],
    queryFn: () => base44.entities.Announcement.filter({ published: true }, { sort: "-created_date", limit: 30 }),
  });

  const announcements = data?.items || [];

  return (
    <div className="container-page py-12">
      <PageHeader
        icon={Megaphone}
        eyebrow="Annonces"
        title="La vie de la plateforme"
        description="Les communications officielles de l'administration : nouveautés, partenariats, campagnes et conseils."
      />

      <div className="mt-8">
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1].map((index) => (
              <Skeleton key={index} className="h-48 rounded-3xl" />
            ))}
          </div>
        ) : announcements.length === 0 ? (
          <EmptyState title="Aucune annonce pour le moment" description="Les annonces officielles seront publiées ici." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {announcements.map((announcement) => (
              <AnnouncementCard key={announcement.id} announcement={announcement} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}