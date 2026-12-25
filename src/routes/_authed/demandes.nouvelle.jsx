import { createFileRoute, Link } from "@tanstack/react-router";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/site/PageHeader";
import RequestForm from "@/components/dashboard/RequestForm";
import { useMyProfile } from "@/lib/useMyProfile";

export const Route = createFileRoute("/_authed/demandes/nouvelle")({
  component: NewRequestPage,
});

function NewRequestPage() {
  const { data: profile, isLoading } = useMyProfile();

  return (
    <div className="container-page max-w-3xl py-10">
      <PageHeader
        eyebrow="Nouvelle demande"
        title="Publier une demande de soutien"
        description="Décrivez votre projet, le soutien recherché et la modalité proposée. Restez précis : les membres aident plus facilement."
      />

      <div className="mt-8">
        {isLoading ? (
          <Skeleton className="h-96 rounded-3xl" />
        ) : !profile ? (
          <div className="card-soft p-6">
            <p className="font-display text-xl">Complétez d'abord votre profil</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
              Votre demande est rattachée à votre profil public : c'est ce qui permet aux membres de vous découvrir.
            </p>
            <Button asChild className="mt-4 rounded-full">
              <Link to="/tableau-de-bord/profil">Créer mon profil</Link>
            </Button>
          </div>
        ) : profile.status === "suspendu" ? (
          <div className="card-soft p-6">
            <p className="font-display text-xl">Compte suspendu</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
              La publication de demandes est désactivée pendant la suspension. Contactez l'administration pour en savoir
              plus.
            </p>
            <Button asChild variant="outline" className="mt-4 rounded-full">
              <Link to="/contact">Contacter l'administration</Link>
            </Button>
          </div>
        ) : (
          <div className="card-soft p-6 sm:p-8">
            <RequestForm profile={profile} />
          </div>
        )}
      </div>
    </div>
  );
}