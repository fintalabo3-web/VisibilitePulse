import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { platformLabel } from "@/lib/constants";
import { cn } from "@/lib/utils";

const TYPE_LABEL = { gratuit: "Gratuit", payant: "Payant", personnalise: "Sur devis" };
const TYPE_TONE = {
  gratuit: "bg-signal/10 text-signal",
  payant: "bg-primary/10 text-primary",
  personnalise: "bg-secondary text-secondary-foreground",
};

export default function OfferCard({ offer, onQuote, className }) {
  return (
    <div className={cn("card-soft flex h-full flex-col p-6", className)}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="eyebrow">{platformLabel(offer.platform)}</p>
          <h3 className="mt-2 font-display text-[20px] font-normal leading-snug">{offer.title}</h3>
        </div>
        <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-semibold", TYPE_TONE[offer.offer_type] || TYPE_TONE.personnalise)}>
          {TYPE_LABEL[offer.offer_type] || "Sur devis"}
        </span>
      </div>

      <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">{offer.description}</p>

      <p className="mt-4 font-display text-2xl font-normal text-primary">{offer.price_label || "Sur devis"}</p>
      <p className="mt-1 text-[11.5px] text-muted-foreground">
        {[offer.duration, offer.participants].filter(Boolean).join(" · ")}
      </p>

      {Array.isArray(offer.features) && offer.features.length > 0 && (
        <ul className="mt-4 space-y-1.5">
          {offer.features.slice(0, 5).map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-[12.5px] text-foreground/80">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" /> {feature}
            </li>
          ))}
        </ul>
      )}

      {onQuote ? (
        <Button onClick={() => onQuote(offer)} variant="outline" className="mt-6 w-full rounded-full">
          Demander un devis <ArrowUpRight className="ml-1.5 h-4 w-4" />
        </Button>
      ) : (
        <Button asChild variant="outline" className="mt-6 w-full rounded-full">
          <Link to="/visibilite">
            Voir l'offre <ArrowUpRight className="ml-1.5 h-4 w-4" />
          </Link>
        </Button>
      )}
    </div>
  );
}