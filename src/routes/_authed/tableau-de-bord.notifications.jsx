import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCheck, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/site/PageHeader";
import EmptyState from "@/components/site/EmptyState";
import { formatDateTime } from "@/lib/format";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/tableau-de-bord/notifications")({
  component: NotificationsPage,
});

function NotificationsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["notifications", user?.id],
    enabled: Boolean(user?.id),
    queryFn: () => base44.entities.Notification.filter({ user_id: user.id }, { sort: "-created_date", limit: 100 }),
  });

  const notifications = data?.items || [];
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["notifications", user?.id] });

  const markRead = async (notification) => {
    if (notification.read) return;
    await base44.entities.Notification.update(notification.id, { read: true });
    refresh();
  };

  const markAll = async () => {
    await base44.entities.Notification.updateMany({ user_id: user.id, read: false }, { $set: { read: true } });
    refresh();
  };

  const remove = async (notification) => {
    await base44.entities.Notification.delete(notification.id);
    refresh();
  };

  return (
    <div>
      <PageHeader eyebrow="Notifications" title="Vos notifications" description="Soutiens reçus, missions, messages et décisions de modération.">
        {notifications.some((item) => !item.read) && (
          <Button variant="outline" className="rounded-full" onClick={markAll}>
            <CheckCheck className="mr-1.5 h-4 w-4" /> Tout marquer comme lu
          </Button>
        )}
      </PageHeader>

      <div className="mt-6 space-y-2">
        {isLoading ? (
          [0, 1, 2].map((index) => <Skeleton key={index} className="h-20 rounded-2xl" />)
        ) : notifications.length === 0 ? (
          <EmptyState title="Aucune notification" description="Vos prochaines activités apparaîtront ici." />
        ) : (
          notifications.map((notification) => (
            <div
              key={notification.id}
              className={cn(
                "flex items-start justify-between gap-3 rounded-2xl border p-4",
                notification.read ? "border-border/60 bg-card/60" : "border-primary/25 bg-primary/5",
              )}
            >
              <div className="min-w-0">
                <p className="text-[13.5px] font-medium">{notification.title}</p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted-foreground">{notification.body}</p>
                <div className="mt-1.5 flex items-center gap-3 text-[11px] text-muted-foreground">
                  <span>{formatDateTime(notification.created_date)}</span>
                  {notification.link && (
                    <Link to={notification.link} className="font-medium text-primary" onClick={() => markRead(notification)}>
                      Ouvrir
                    </Link>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {!notification.read && (
                  <Button variant="ghost" size="sm" className="rounded-full" onClick={() => markRead(notification)}>
                    Lu
                  </Button>
                )}
                <Button variant="ghost" size="icon" aria-label="Supprimer" onClick={() => remove(notification)}>
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}