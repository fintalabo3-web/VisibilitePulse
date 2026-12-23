import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { LogOut, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import PageHeader from "@/components/site/PageHeader";
import { useAuth } from "@/lib/AuthContext";
import { useMyProfile } from "@/lib/useMyProfile";
import { requestAccountDeletion } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/tableau-de-bord/parametres")({
  component: SettingsPage,
});

function SettingsPage() {
  const { user, logout } = useAuth();
  const { data: profile } = useMyProfile();
  const askDeletion = useServerFn(requestAccountDeletion);
  const [sending, setSending] = useState(false);

  const requestDeletion = async () => {
    setSending(true);
    try {
      await askDeletion();
      toast.success("Demande envoyée à l'administration.");
    } catch (error) {
      toast.error(error.message || "Demande impossible.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Paramètres"
        title="Votre compte"
        description="Coordonnées, confidentialité et sécurité. Vos préférences publiques se règlent depuis votre profil."
      />

      <div className="mt-6 space-y-4">
        <div className="card-soft p-6">
          <h2 className="font-display text-xl font-normal">Compte</h2>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">Nom</dt>
              <dd className="mt-1 text-[13.5px]">{user?.full_name || profile?.display_name || "—"}</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">E-mail</dt>
              <dd className="mt-1 text-[13.5px]">{user?.email}</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">Profil public</dt>
              <dd className="mt-1 text-[13.5px]">
                {profile?.slug ? (
                  <Link to="/membres/$slug" params={{ slug: profile.slug }} className="font-medium text-primary hover:underline">
                    /membres/{profile.slug}
                  </Link>
                ) : (
                  "Non créé"
                )}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">Statut du profil</dt>
              <dd className="mt-1 text-[13.5px]">
                {profile?.status === "suppression_demandee" ? "Suppression demandée" : profile?.status || "—"}
              </dd>
            </div>
          </dl>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/tableau-de-bord/profil">Modifier mon profil</Link>
            </Button>
            <Button asChild variant="ghost" className="rounded-full">
              <Link to="/mfa">
                <ShieldCheck className="mr-1.5 h-4 w-4" /> Double authentification
              </Link>
            </Button>
          </div>
        </div>

        <div className="card-soft p-6">
          <h2 className="font-display text-xl font-normal">Confidentialité</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            Vous choisissez d'afficher ou non votre ville, votre pays et votre e-mail. Les messages des membres peuvent
            être désactivés. Ces options se trouvent dans votre profil.
          </p>
          <Button asChild variant="outline" className="mt-4 rounded-full">
            <Link to="/tableau-de-bord/profil">Gérer mes préférences</Link>
          </Button>
        </div>

        <div className="card-soft p-6">
          <h2 className="font-display text-xl font-normal">Sécurité</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            Un mot de passe oublié se réinitialise depuis la page de connexion. La double authentification ajoute une
            vérification supplémentaire à chaque connexion.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="outline" className="rounded-full" onClick={() => logout()}>
              <LogOut className="mr-1.5 h-4 w-4" /> Se déconnecter
            </Button>
          </div>
        </div>

        <div className="rounded-3xl border border-[#E9C9C4] bg-[#FBF1EF] p-6">
          <h2 className="font-display text-xl font-normal">Supprimer mon compte</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            Votre demande est transmise à l'administration. Vos publications publiques peuvent être retirées, et votre
            profil est masqué pendant le traitement.
          </p>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="mt-4 rounded-full border-[#D9A79F] text-[#A3352A] hover:bg-[#F6E2DF] hover:text-[#A3352A]">
                <Trash2 className="mr-1.5 h-4 w-4" /> Demander la suppression
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Demander la suppression de votre compte ?</AlertDialogTitle>
                <AlertDialogDescription>
                  L'administration traitera votre demande. Cette action ne supprime pas immédiatement vos données.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction onClick={requestDeletion} disabled={sending}>
                  {sending ? "Envoi…" : "Envoyer la demande"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
}