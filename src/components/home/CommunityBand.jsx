import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { IMAGES } from "@/lib/images";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const COPY = {
  fr: {
    eyebrow: "Communauté",
    title: "Une communauté, des milliers de projets, des possibilités infinies.",
    text: "Rejoignez des personnes qui partagent vos ambitions et contribuez à faire découvrir de nouvelles initiatives.",
    cta: "Découvrir la communauté",
    alt: "Groupe multiculturel de personnes collaborant et échangeant des idées",
  },
  en: {
    eyebrow: "Community",
    title: "One community, thousands of projects, endless possibilities.",
    text: "Join people who share your ambitions and help new initiatives get discovered.",
    cta: "Discover the community",
    alt: "Multicultural group of people collaborating and sharing ideas",
  },
};

export default function CommunityBand({ className }) {
  const { lang } = useI18n();
  const copy = COPY[lang] || COPY.fr;

  return (
    <section className={cn("container-page py-14", className)}>
      <div className="relative overflow-hidden rounded-2xl border border-border/70">
        <Image
          src={IMAGES.community}
          alt={copy.alt}
          loading="lazy"
          className="h-[300px] w-full sm:h-[360px] lg:h-[420px]"
          fittingType="fill"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b1020]/95 via-[#172554]/82 to-[#172554]/20" />
        <div className="absolute inset-0 flex items-center">
          <div className="max-w-xl px-6 sm:px-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">{copy.eyebrow}</p>
            <h2 className="mt-3 font-display text-2xl font-semibold leading-tight text-balance text-white sm:text-[2.1rem]">
              {copy.title}
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-white/75">{copy.text}</p>
            <Button asChild className="mt-6 rounded-xl">
              <Link to="/communaute">
                {copy.cta}
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}