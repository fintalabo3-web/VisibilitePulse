import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BadgeCheck, Globe2, MapPin, MessageCircle, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Image } from "@/components/ui/image";
import RequestCard from "@/components/site/RequestCard";
import EmptyState from "@/components/site/EmptyState";
import ReportDialog from "@/components/site/ReportDialog";
import { ACTIVITY_TYPES } from "@/lib/constants";
import { initials } from "@/lib/format";
import { getPublicProfile, startConversation } from "@/lib/server-fns";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_site/membres/$slug")({
  head: () => ({ meta: [{ title: "Profil public — VisibilitéPulse" }] }),
  component: MemberProfilePage,
});

function MemberProfilePage() {
  const { slug } = Route.useParams();
  const { user, isAuthenticated, navigateToLogin } = useAuth();
  const navigate = useNavigate();
  const load = useServerFn(getPublicProfile);
  const start = useServerFn(startConversation);
  const [opening, setOpening] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["public-profile", slug],
    queryFn: () => load({ data: { slug } }),
  });


  const shareProfile = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: profile.display_name + " — VisibilitéPulse", text: "Découvrez mon profil sur VisibilitéPulse.", url });
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); toast.success("Lien du profil copié. Vous pouvez le partager."); }
      else window.prompt("Copiez le lien de votre profil :", url);
    } catch (error) { if (error?.name !== "AbortError") toast.error("Impossible de partager le profil."); }
  };

  const contact = async () => {
    if (!isAuthenticated) return navigateToLogin();
    setOpening(true);
    try {
      const result = await start({ data: { targetUserId: profile.user_id } });
      navigate({ to: "/tableau-de-bord/messages/$conversationId", params: { conversationId: result.conversationId } });
    } catch (error) {
      toast.error(error.message || "Impossible d'ouvrir la conversation.");
    } finally {
      setOpening(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container-page py-12">
        <Skeleton className="h-44 rounded-3xl" />
        <Skeleton className="mt-6 h-64 rounded-3xl" />
      </div>
    );
  }

  if (!data?.profile) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Profil introuvable" description="Ce profil n'existe pas ou n'est plus visible.">
          <Button asChild className="rounded-full">
            <Link to="/communaute">Voir la communauté</Link>
          </Button>
        </EmptyState>
      </div>
    );
  }

  const { profile, requests = [] } = data;
  const activity = ACTIVITY_TYPES.find((a) => a.value === profile.activity_type)?.label;
  const score = Math.min(100, (profile.completed_missions || 0) * 10 + (profile.given_supports || 0) * 2);
  const isMe = user?.id === profile.user_id;
  const profileLinks = Array.isArray(profile.links) ? profile.links : [];

  return (
    <div className="container-page py-10">
      <div className="card-soft overflow-hidden">
        <div className="relative h-36 bg-gradient-to-br from-primary/15 via-secondary to-signal/10 sm:h-48">
          {profile.cover_url && (
            <Image src={profile.cover_url} alt="" className="h-full w-full object-cover" fittingType="fill" />
          )}
        </div>
        <div className="px-6 pb-6">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <Avatar className="h-20 w-20 border-4 border-card">
                {profile.avatar_url ? <AvatarImage src={profile.avatar_url} alt={profile.display_name} /> : null}
                <AvatarFallback className="bg-primary text-xl font-semibold text-primary-foreground">
                  {initials(profile.display_name)}
                </AvatarFallback>
              </Avatar>
              <div className="pb-1">
                <h1 className="flex items-center gap-1.5 font-display text-2xl font-normal leading-tight sm:text-3xl">
                  {profile.display_name}
                  {profile.verified && <BadgeCheck className="h-5 w-5 text-primary" />}
                </h1>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  {profile.company_name || activity || "Membre de la communauté"}
                  {profile.profile_type === "professionnel" ? " · Profil professionnel" : ""}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" onClick={shareProfile} className="rounded-full"><Share2 className="mr-1.5 h-4 w-4" /> Partager mon profil</Button>
              {!isMe && profile.accept_messages && (
                <Button onClick={contact} disabled={opening} className="rounded-full">
                  <MessageCircle className="mr-1.5 h-4 w-4" /> {opening ? "Ouverture…" : "Écrire un message"}
                </Button>
              )}
              {isMe && (
                <Button asChild variant="outline" className="rounded-full">
                  <Link to="/tableau-de-bord/profil">Modifier mon profil</Link>
                </Button>
              )}
              {!isMe && (
                <ReportDialog targetType="profil" targetId={profile.id} targetLabel={profile.display_name} />
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 text-[12.5px] text-muted-foreground">
            {(profile.city || profile.country) && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {[profile.city, profile.country].filter(Boolean).join(", ")}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <BadgeCheck className="h-3.5 w-3.5" /> Indice de confiance {score}/100
            </span>
            {profile.contact_email && (
              <a href={`mailto:${profile.contact_email}`} className="text-primary hover:underline">
                {profile.contact_email}
              </a>
            )}
          </div>

          {profile.headline && <p className="mt-5 font-display text-lg leading-snug">{profile.headline}</p>}
          {profile.bio && <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-foreground/80">{profile.bio}</p>}
          {profile.about && (
            <p className="mt-4 max-w-2xl whitespace-pre-line text-[14px] leading-[1.8] text-foreground/80">{profile.about}</p>
          )}

          {profileLinks.length > 0 && (
            <div className="mt-6">
              <p className="eyebrow">Liens et projets</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {profileLinks.map((link, index) => (
                  <a
                    key={`${link.url}-${index}`}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card px-3 py-1.5 text-[12.5px] font-medium text-foreground/80 transition-colors hover:border-primary/30 hover:text-primary"
                  >
                    <Globe2 className="h-3.5 w-3.5" /> {link.label || link.url}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-normal">Demandes publiées</h2>
        {requests.length === 0 ? (
          <EmptyState className="mt-4" title="Aucune demande active" description="Ce membre n'a pas de demande en cours." />
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {requests.map((request) => (
              <RequestCard key={request.id} request={request} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}