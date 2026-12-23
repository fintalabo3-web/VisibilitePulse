import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/site/PageHeader";
import EmptyState from "@/components/site/EmptyState";
import { formatDateTime } from "@/lib/format";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/tableau-de-bord/messages/")({
  component: MessagesPage,
});

function MessagesPage() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["conversations", user?.id],
    enabled: Boolean(user?.id),
    queryFn: () =>
      base44.entities.Conversation.filter(
        { $or: [{ user_a_id: user.id }, { user_b_id: user.id }] },
        { sort: "-last_message_at", limit: 50 },
      ),
  });

  const conversations = data?.items || [];

  return (
    <div>
      <PageHeader
        eyebrow="Messages"
        title="Vos conversations"
        description="Échangez avec les membres et avec l'administration pour organiser vos soutiens."
      />

      <div className="mt-6 space-y-2">
        {isLoading ? (
          [0, 1, 2].map((index) => <Skeleton key={index} className="h-20 rounded-2xl" />)
        ) : conversations.length === 0 ? (
          <EmptyState
            title="Aucune conversation"
            description="Ouvrez une conversation depuis une demande ou un profil public."
          />
        ) : (
          conversations.map((conversation) => {
            const other = conversation.user_a_id === user.id ? conversation.user_b_name : conversation.user_a_name;
            return (
              <Link
                key={conversation.id}
                to="/tableau-de-bord/messages/$conversationId"
                params={{ conversationId: conversation.id }}
                className="card-soft flex items-center justify-between gap-3 p-4 transition hover:border-primary/25"
              >
                <div className="min-w-0">
                  <p className="truncate font-display text-[16px] font-normal">{other || "Membre"}</p>
                  <p className="truncate text-[12px] text-muted-foreground">
                    {conversation.last_message || conversation.subject || "Nouvelle conversation"}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] text-muted-foreground">{formatDateTime(conversation.last_message_at)}</span>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}