import SectionHeading from "@/components/site/SectionHeading";
import ExploreGrid from "@/components/site/ExploreGrid";
import { useI18n } from "@/lib/i18n";

export default function Categories() {
  const { t } = useI18n();

  return (
    <section className="container-page py-14">
      <SectionHeading
        eyebrow="Explorer"
        title={t("home.categories.title")}
        description={t("home.categories.subtitle")}
      />
      <ExploreGrid className="mt-8" />
    </section>
  );
}