import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/home/Hero";
import StatsStrip from "@/components/home/StatsStrip";
import Categories from "@/components/home/Categories";
import RequestsPreview from "@/components/home/RequestsPreview";
import MissionsPreview from "@/components/home/MissionsPreview";
import HowItWorks from "@/components/home/HowItWorks";
import CommunityBand from "@/components/home/CommunityBand";
import OffersPreview from "@/components/home/OffersPreview";
import AnnouncementsPreview from "@/components/home/AnnouncementsPreview";
import FaqTeaser from "@/components/home/FaqTeaser";
import CtaBand from "@/components/home/CtaBand";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "VisibilitéPulse — Votre visibilité mérite une communauté" },
      {
        name: "description",
        content:
          "Communauté internationale d'entraide numérique : présentez vos projets, demandez du soutien et contribuez à la visibilité des autres.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      <Hero />
      <StatsStrip />
      <Categories />
      <RequestsPreview />
      <MissionsPreview />
      <HowItWorks />
      <CommunityBand />
      <OffersPreview />
      <AnnouncementsPreview />
      <FaqTeaser />
      <CtaBand />
    </>
  );
}