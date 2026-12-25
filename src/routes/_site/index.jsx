import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/home/Hero";
import Benefits from "@/components/home/Benefits";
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
      { title: "VisibilitéPulse | Plateforme d'entraide et de visibilité numérique" },
      {
        name: "description",
        content:
          "VisibilitéPulse rassemble créateurs, entrepreneurs et développeurs pour faire découvrir leurs projets, échanger des conseils et développer leur visibilité numérique grâce à une entraide authentique.",
      },
      { name: "robots", content: "index, follow, max-image-preview:large" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "VisibilitéPulse" },
      { property: "og:title", content: "VisibilitéPulse | La visibilité se construit ensemble" },
      {
        property: "og:description",
        content:
          "Découvrez une communauté d'entraide pour créateurs, entrepreneurs et passionnés du numérique.",
      },
      { property: "og:url", content: "https://visibilitepulse.vercel.app/" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://visibilitepulse.vercel.app/" }],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      <Hero />
      <Benefits />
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