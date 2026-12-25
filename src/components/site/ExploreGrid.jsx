import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { EXPLORE_TILES } from "@/lib/constants";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function ExploreGrid({ onSelect, activeKey, className }) {
  const { lang } = useI18n();

  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {EXPLORE_TILES.map((tile) => {
        const Icon = tile.icon;
        const label = lang === "en" ? tile.en : tile.fr;
        const active = activeKey === tile.key;
        const base = cn(
          "group card-soft flex flex-col overflow-hidden text-left transition duration-300 hover:-translate-y-0.5 hover:border-primary/30",
          active && "border-primary ring-1 ring-primary/25",
        );

        const inner = (
          <>
            <div className="aspect-[10/7] w-full overflow-hidden bg-muted">
              <Image
                src={tile.image}
                alt={label}
                loading="lazy"
                className="h-full w-full transition duration-500 group-hover:scale-[1.04]"
                fittingType="fill"
              />
            </div>
            <div className="flex items-center gap-2.5 p-4">
              <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", tile.tone)}>
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-[13px] font-semibold leading-tight text-foreground">{label}</span>
            </div>
          </>
        );

        if (onSelect) {
          return (
            <button key={tile.key} type="button" onClick={() => onSelect(tile)} className={base} aria-pressed={active}>
              {inner}
            </button>
          );
        }

        return (
          <Link
            key={tile.key}
            to="/explorer"
            search={{
              category: tile.category || (tile.platform ? "reseaux_sociaux" : undefined),
              platform: tile.platform,
            }}
            hash="request-results"
            className={base}
          >
            {inner}
          </Link>
        );
      })}
    </div>
  );
}
