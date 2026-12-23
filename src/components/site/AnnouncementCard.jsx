import { formatDate } from "@/lib/format";
import { Image } from "@/components/ui/image";

const CATEGORY = {
  nouveaute: "Nouveauté",
  information: "Information",
  partenariat: "Partenariat",
  campagne: "Campagne",
  conseil: "Conseil",
  evenement: "Événement",
};

export default function AnnouncementCard({ announcement, compact = false }) {
  return (
    <article className="card-soft overflow-hidden">
      {announcement.image_url && !compact && (
        <Image
          src={announcement.image_url}
          alt={announcement.title}
          className="h-44 w-full object-cover"
          fittingType="fill"
        />
      )}
      <div className="p-5">
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <span className="rounded-full bg-secondary px-2 py-0.5 font-semibold uppercase tracking-wide">
            {CATEGORY[announcement.category] || "Annonce"}
          </span>
          <span>{formatDate(announcement.created_date)}</span>
        </div>
        <h3 className="mt-3 font-display text-[18px] font-normal leading-snug">{announcement.title}</h3>
        <p className="mt-2 line-clamp-3 whitespace-pre-line text-[13px] leading-relaxed text-muted-foreground">
          {announcement.body}
        </p>
        {announcement.link_url && (
          <a
            href={announcement.link_url}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-3 inline-block text-[12.5px] font-semibold text-primary underline-offset-4 hover:underline"
          >
            En savoir plus
          </a>
        )}
      </div>
    </article>
  );
}