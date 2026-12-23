import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, CalendarClock, ExternalLink, MessageSquare, Users } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Image } from "@/components/ui/image";
import EmptyState from "@/components/site/EmptyState";
import SupportDialog from "@/components/site/SupportDialog";
import ReportDialog from "@/components/site/ReportDialog";
import { categoryByValue, modeByValue, platformLabel, supportTypeLabel } from "@/lib/constants";
import { formatDate, initials } from "@/lib/format";
import { useAuth } from "@/lib/AuthContext";
import { startConversation } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/demandes/$requestId")({
  head: () => ({ meta: [{ title: "Demande de soutien — VisibilitéPulse" }] }),
  component: RequestDetailPage,
});

function RequestDetailPage() {
  const { requestId } = Route.useParams();
  const { user, isAuthenticated, navigateToLogin } = useAuth();
  const navigate = useNavigate();
  const start = useServerFn(startConversation);
  const [opening, setOpening] = useState(false);

  const { data: request, isLoading, isError } = useQuery({
    queryKey: ["request", requestId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("vp_public_support_requests", {
        p_owner_id: null,
        p_request_id: requestId,
      });
      if (error) throw error;
      return data?.[0] || null;
    },
    retry: false,
  });

  const contact = async () => {
    if (!isAuthenticated) return navigateToLogin();
    setOpening(true);
    try {
      const result = await start({ data: { targetUserId: request.created_by_id, subject: request.title } });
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
        <Skeleton className="h-8 w-40 rounded-full" />
        <Skeleton className="mt-6 h-64 rounded-3xl" />
      </div>
    );
  }

  if (isError || !request) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Demande introuvable" description="Cette demande a peut-être été retirée ou masquée par la modération.">
          <Button asChild className="rounded-full">
            <Link to="/explorer">Retour à l'explorateur</Link>
          </Button>
        </EmptyState>
      </div>
    );
  }

  const category = categoryByValue(request.category);
  const mode = modeByValue(request.participation_mode);
  const isOwner = user?.id === request.created_by_id;

  return (
    <div className="container-page py-10">
      <Link to="/explorer" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Toutes les demandes
      </Link>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <article className="card-soft p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${category?.tone || "bg-secondary text-primary"}`}>
              {category?.fr || "Projet"}
            </span>
            <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-foreground/70">
              {platformLabel(request.platform)}
            </span>
            {mode && <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${mode.tone}`}>{mode.label}</span>}
          </div>

          <h1 className="mt-4 font-display text-3xl font-normal leading-[1.12] tracking-tight text-balance sm:text-4xl">
            {request.title}
          </h1>

          <p className="mt-3 text-[12.5px] text-muted-foreground">
            Publiée le {formatDate(request.created_date)}
            {request.valid_until ? ` · Valable jusqu'au ${formatDate(request.valid_until)}` : ""}
          </p>

          {request.image_url && (
            <Image src={request.image_url} alt={request.title} className="mt-6 h-64 w-full rounded-2xl object-cover" fittingType="fill" />
          )}

          <p className="mt-6 whitespace-pre-line text-[14.5px] leading-[1.8] text-foreground/85">{request.description}</p>

          {request.reciprocity_note && (
            <div className="mt-6 rounded-2xl bg-secondary/70 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Modalité proposée</p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-foreground/80">{request.reciprocity_note}</p>
            </div>
          )}

          <dl className="mt-6 grid gap-4 border-t border-border/70 pt-5 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">Soutien recherché</dt>
              <dd className="mt-1 text-[13.5px] font-medium">{supportTypeLabel(request.support_type)}</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">Participants</dt>
              <dd className="mt-1 inline-flex items-center gap-1.5 text-[13.5px] font-medium">
                <Users className="h-4 w-4 text-muted-foreground" />
                {request.participants_count || 0} / {request.participants_wanted || 1}
              </dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {request.link && (
              <Button asChild variant="outline" className="rounded-full">
                <a href={request.link} target="_blank" rel="noreferrer noopener">
                  <ExternalLink className="mr-1.5 h-4 w-4" /> Ouvrir le lien
                </a>
              </Button>
            )}
            {!isOwner && <SupportDialog request={request} />}
            {isOwner && (
              <Button asChild variant="outline" className="rounded-full">
                <Link to="/tableau-de-bord/demandes">Gérer ma demande</Link>
              </Button>
            )}
            {!isOwner && (
              <Button variant="ghost" className="rounded-full" onClick={contact} disabled={opening}>
                <MessageSquare className="mr-1.5 h-4 w-4" /> {opening ? "Ouverture…" : "Contacter l'auteur"}
              </Button>
            )}
            <ReportDialog targetType="demande" targetId={request.id} targetLabel={request.title} />
          </div>
        </article>

        <aside className="space-y-4">
          <div className="card-soft p-6">
            <p className="eyebrow">À propos de l'auteur</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-primary">
                {initials(request.author_name || "L")}
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-[16px]">{request.author_name || "Membre"}</p>
                {request.author_slug ? (
                  <Link
                    to="/membres/$slug"
                    params={{ slug: request.author_slug }}
                    className="text-[12px] font-medium text-primary hover:underline"
                  >
                    Voir le profil public
                  </Link>
                ) : (
                  <p className="text-[12px] text-muted-foreground">Membre de la communauté</p>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-border/70 bg-secondary p-6">
            <p className="font-display text-[17px] leading-snug">Le soutien reste libre et volontaire.</p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
              Aucune rémunération n'est demandée entre membres. Aucun faux abonné, faux avis ou interaction artificielle
              n'est autorisé.
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
              <CalendarClock className="h-3.5 w-3.5" /> Demande publiée par un membre
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}