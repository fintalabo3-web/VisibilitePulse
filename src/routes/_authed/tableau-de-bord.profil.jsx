import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/site/PageHeader";
import ProfileForm from "@/components/dashboard/ProfileForm";
import { useMyProfile } from "@/lib/useMyProfile";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/tableau-de-bord/profil")({
  component: ProfileSettingsPage,
});

function ProfileSettingsPage() {
  const { user } = useAuth();
  const { data: profile, isLoading } = useMyProfile();

  return (
    <div>
      <PageHeader
        eyebrow="Mon profil"
        title="Votre vitrine publique"
        description="Ces informations composent votre page publique. Choisissez ce que vous rendez visible."
      >
        {profile?.slug && (
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/membres/$slug" params={{ slug: profile.slug }}>
              <ExternalLink className="mr-1.5 h-4 w-4" /> Voir mon profil public
            </Link>
          </Button>
        )}
      </PageHeader>

      <div className="mt-6">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-48 rounded-3xl" />
            <Skeleton className="h-48 rounded-3xl" />
          </div>
        ) : (
          <ProfileForm key={profile?.id || "new"} profile={profile} user={user} />
        )}
      </div>
    </div>
  );
}