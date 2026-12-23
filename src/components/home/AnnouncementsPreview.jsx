import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import SectionHeading from "@/components/site/SectionHeading";
import AnnouncementCard from "@/components/site/AnnouncementCard";

export default function AnnouncementsPreview() {
  const { data } = useQuery({
    queryKey: ["home-announcements"],
    queryFn: () => base44.entities.Announcement.filter({ published: true }, { sort: "-created_date", limit: 2 }),
  });

  const announcements = data?.items || [];
  if (announcements.length === 0) return null;

  return (
    <section className="container-page py-14">
      <SectionHeading
        eyebrow="Annonces"
        title="Les nouvelles de la plateforme"
        action={
          <Button asChild variant="ghost" className="rounded-full text-primary">
            <Link to="/annonces">
              Tout voir <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        }
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {announcements.map((announcement) => (
          <AnnouncementCard key={announcement.id} announcement={announcement} compact />
        ))}
      </div>
    </section>
  );
}