import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import SectionHeading from "@/components/site/SectionHeading";
import OfferCard from "@/components/site/OfferCard";
import { useI18n } from "@/lib/i18n";

export default function OffersPreview() {
  const { t, lang } = useI18n();
  const { data } = useQuery({
    queryKey: ["home-offers"],
    queryFn: () => base44.entities.ProfessionalOffer.filter({ status: "publiee" }, { sort: "order", limit: 2 }),
  });

  const offers = data?.items || [];
  if (offers.length === 0) return null;

  return (
    <section className="container-page py-14">
      <SectionHeading
        eyebrow="Professionnel"
        title={lang === "en" ? "Go further with a campaign" : "Aller plus loin avec une campagne"}
        description={
          lang === "en"
            ? "Offers by platform, built with the admin team. No online payment, no guaranteed numbers."
            : "Des offres par plateforme, organisées avec l'administration. Aucun paiement en ligne, aucun chiffre garanti."
        }
        action={
          <Button asChild variant="ghost" className="rounded-full text-primary">
            <Link to="/visibilite">
              {t("common.seeAll")} <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        }
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {offers.map((offer) => (
          <OfferCard key={offer.id} offer={offer} />
        ))}
      </div>
    </section>
  );
}