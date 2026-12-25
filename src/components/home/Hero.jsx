import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { IMAGES } from "@/lib/images";
import { useI18n } from "@/lib/i18n";

export default function Hero() {
  const { t } = useI18n();

  return (
    <section className="relative overflow-hidden">
      {/* Photo en arrière-plan sur téléphone et petite tablette */}
      <div className="absolute inset-0 md:hidden" aria-hidden>
        <Image src={IMAGES.hero} alt="" className="h-full w-full" fittingType="fill" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0b1020]/95 via-[#172554]/88 to-[#6d28d9]/55" />
      </div>

      <div className="container-page relative grid gap-10 py-16 md:grid-cols-[1.02fr_0.98fr] md:items-center md:py-20 lg:gap-14">
        <div className="animate-rise text-white md:text-foreground">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[11.5px] font-medium text-white/90 md:border-border/80 md:bg-card/80 md:text-foreground/80">
            <span className="h-1.5 w-1.5 rounded-full bg-signal" />
            {t("home.eyebrow")}
          </span>

          <h1 className="mt-6 font-display text-[2.4rem] font-semibold leading-[1.06] tracking-[-0.025em] text-balance sm:text-[2.8rem] lg:text-[3.4rem]">
            {t("home.titleLead")} <span className="text-signal">{t("home.titleAccent")}</span>
          </h1>

          <p className="mt-6 max-w-xl text-[15px] leading-[1.75] text-white/80 sm:text-base md:text-muted-foreground">
            {t("home.text")}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Button asChild size="lg" className="h-12 rounded-xl px-6 text-[15px] shadow-sm">
              <Link to="/register">
                {t("home.ctaJoin")}
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="h-12 rounded-xl border border-white/20 px-6 text-[15px] md:border-transparent"
            >
              <Link to="/explorer">{t("home.ctaExplore")}</Link>
            </Button>
          </div>

          <p className="mt-6 text-[12px] font-medium uppercase tracking-[0.14em] text-white/60 md:text-muted-foreground/80">
            {t("home.trust")}
          </p>
        </div>

        <div className="hidden animate-rise md:block" style={{ animationDelay: "120ms" }}>
          <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_30px_80px_-56px_rgba(23,37,84,0.65)]">
            <Image
              src={IMAGES.hero}
              alt="Jeunes entrepreneurs internationaux travaillant ensemble avec des smartphones et des ordinateurs dans un espace moderne"
              className="aspect-[4/3] w-full"
              fittingType="fill"
            />
          </div>
          <p className="mt-3 text-center text-[11.5px] text-muted-foreground">
            Une communauté internationale, un même objectif : être vu.
          </p>
        </div>
      </div>
    </section>
  );
}