import { Link } from "@tanstack/react-router";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export default function CtaBand() {
  const { t } = useI18n();

  return (
    <section className="container-page py-10">
      <div className="relative overflow-hidden rounded-[2rem] bg-primary px-7 py-14 text-primary-foreground sm:px-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-signal/25 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 left-10 h-64 w-64 rounded-full bg-signal/15 blur-3xl"
        />
        <div className="relative max-w-2xl">
          <h2 className="font-display text-3xl font-normal leading-[1.12] tracking-tight text-balance sm:text-[2.6rem]">
            {t("home.cta.title")}
          </h2>
          <p className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-primary-foreground/75">{t("home.cta.text")}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 rounded-full bg-background px-6 text-[15px] text-primary hover:bg-background/90">
              <Link to="/register">
                {t("home.cta.button")} <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 rounded-full border-primary-foreground/25 bg-transparent px-6 text-[15px] text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              <Link to="/contact">
                <MessageCircle className="mr-1.5 h-4 w-4" />
                {t("home.cta.whatsapp")}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}