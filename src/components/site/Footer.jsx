import { Link } from "@tanstack/react-router";
import Brand from "./Brand";
import LangSwitch from "./LangSwitch";
import { Image } from "@/components/ui/image";
import { IMAGES } from "@/lib/images";
import { useI18n } from "@/lib/i18n";

export default function Footer() {
  const { t } = useI18n();

  return (
    <footer className="mt-24 border-t border-border/70 bg-secondary">
      <div className="container-page grid gap-12 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="max-w-xs">
          <Brand />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t("footer.tagline")}</p>
          <p className="mt-5 text-xs font-medium uppercase tracking-[0.14em] text-primary/70">{t("footer.values")}</p>
          <div className="mt-6 max-w-[220px] overflow-hidden rounded-xl border border-border/70 bg-card">
            <Image
              src={IMAGES.globalConnect}
              alt="Personnes connectées à travers le monde"
              loading="lazy"
              className="h-20 w-full opacity-90"
              fittingType="fill"
            />
          </div>
        </div>

        <FooterColumn title={t("footer.explore")}>
          <FooterLink to="/explorer">{t("nav.explore")}</FooterLink>
          <FooterLink to="/missions">{t("nav.missions")}</FooterLink>
          <FooterLink to="/visibilite">{t("nav.pro")}</FooterLink>
        </FooterColumn>

        <FooterColumn title={t("footer.community")}>
          <FooterLink to="/communaute">{t("nav.community")}</FooterLink>
          <FooterLink to="/annonces">Annonces</FooterLink>
          <FooterLink to="/idees">Boîte à idées</FooterLink>
          <FooterLink to="/statistiques">Statistiques</FooterLink>
        </FooterColumn>

        <FooterColumn title={t("footer.info")}>
          <FooterLink to="/faq">FAQ</FooterLink>
          <FooterLink to="/contact">Contact</FooterLink>
          <FooterLink to="/tableau-de-bord">{t("nav.dashboard")}</FooterLink>
        </FooterColumn>
      </div>

      <div className="container-page flex flex-col gap-4 border-t border-border/70 py-6 pb-24 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:pb-6">
        <p>
          © 2026 VisibilitéPulse. {t("footer.rights")} · {t("footer.noPayment")}
        </p>
        <LangSwitch />
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }) {
  return (
    <div>
      <p className="eyebrow">{title}</p>
      <div className="mt-4 flex flex-col gap-2.5">{children}</div>
    </div>
  );
}

function FooterLink({ to, children }) {
  return (
    <Link to={to} className="text-sm text-foreground/80 transition-colors hover:text-primary">
      {children}
    </Link>
  );
}