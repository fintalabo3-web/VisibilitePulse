import { Eye, MessageCircle, Users, Rocket, Compass } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import SectionHeading from "@/components/site/SectionHeading";
import { useI18n } from "@/lib/i18n";

const BENEFITS = {
  fr: [
    { icon: Eye, title: "Gagnez en visibilité", text: "Faites découvrir vos publications, votre activité et vos créations." },
    { icon: MessageCircle, title: "Développez vos interactions", text: "Encouragez les likes, les commentaires, les partages et les échanges." },
    { icon: Users, title: "Rejoignez une communauté solidaire", text: "Rencontrez d'autres créateurs et participez à une entraide réciproque." },
    { icon: Rocket, title: "Présentez vos projets", text: "Mettez en avant votre entreprise, votre application, votre site ou vos services." },
    { icon: Compass, title: "Commencez même en débutant", text: "Présentez vos idées et construisez progressivement votre réseau." },
  ],
  en: [
    { icon: Eye, title: "Get discovered", text: "Showcase your posts, business, and creative work." },
    { icon: MessageCircle, title: "Build engagement", text: "Encourage likes, comments, shares, and meaningful exchanges." },
    { icon: Users, title: "Join a supportive community", text: "Meet other creators and take part in mutual support." },
    { icon: Rocket, title: "Showcase your projects", text: "Present your business, app, website, or services." },
    { icon: Compass, title: "Start wherever you are", text: "Share your ideas and gradually build your network." },
  ],
};

const COPY = {
  fr: {
    eyebrow: "Pourquoi VisibilitéPulse ?",
    title: "Votre visibilité se construit ensemble.",
    description: "Un espace gratuit pour faire découvrir vos idées, rencontrer une communauté et soutenir les projets des autres.",
    button: "Rejoindre gratuitement",
    note: "La visibilité se construit avec des échanges authentiques. Aucun résultat ni nombre d'abonnés n'est garanti.",
  },
  en: {
    eyebrow: "Why VisibilitéPulse?",
    title: "Visibility grows when we build it together.",
    description: "A free space to showcase your ideas, meet a community, and support other people's projects.",
    button: "Join for free",
    note: "Visibility grows through authentic interactions. No results or follower counts are guaranteed.",
  },
};

export default function Benefits() {
  const { lang } = useI18n();
  const benefits = BENEFITS[lang] || BENEFITS.fr;
  const copy = COPY[lang] || COPY.fr;

  return (
    <section className="container-page py-12 sm:py-14">
      <SectionHeading eyebrow={copy.eyebrow} title={copy.title} description={copy.description} />
      <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {benefits.map((benefit) => {
          const Icon = benefit.icon;
          return (
            <article key={benefit.title} className="card-soft flex gap-3 p-4 sm:p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold leading-snug text-foreground">{benefit.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{benefit.text}</p>
              </div>
            </article>
          );
        })}
      </div>
      <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground">{copy.note}</p>
        <Button asChild className="shrink-0 rounded-xl">
          <Link to="/register">{copy.button}</Link>
        </Button>
      </div>
    </section>
  );
}
