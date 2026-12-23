import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import SectionHeading from "@/components/site/SectionHeading";
import RequestCard from "@/components/site/RequestCard";
import { useI18n } from "@/lib/i18n";

export default function RequestsPreview() {
  const { t } = useI18n();
  const { data, isLoading } = useQuery({
    queryKey: ["home-requests"],
    queryFn: () => base44.entities.SupportRequest.filter({ status: "active" }, { sort: "-created_date", limit: 3 }),
  });

  const requests = data?.items || [];

  return (
    <section className="container-page py-14">
      <SectionHeading
        eyebrow="Demandes"
        title={t("home.requests.title")}
        description={t("home.requests.subtitle")}
        action={
          <Button asChild variant="ghost" className="rounded-full text-primary">
            <Link to="/explorer">
              {t("common.seeAll")} <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        }
      />

      <div className="mt-8">
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-52 rounded-3xl" />
            ))}
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-card/50 px-6 py-12 text-center">
            <p className="font-display text-xl">Les premières demandes arrivent</p>
            <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-muted-foreground">
              Publiez votre projet : les membres de la communauté peuvent le découvrir, le tester ou le partager.
            </p>
            <Button asChild className="mt-5 rounded-full">
              <Link to="/demandes/nouvelle">Publier ma demande</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {requests.map((request) => (
              <RequestCard key={request.id} request={request} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}