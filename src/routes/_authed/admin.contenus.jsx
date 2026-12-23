import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { AnnouncementForm, FaqForm } from "@/components/admin/ContentForms";
import PublicContactCard from "@/components/admin/PublicContactCard";
import { formatDate } from "@/lib/format";
import { logAction } from "@/lib/admin-log";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/admin/contenus")({
  component: AdminContent,
});

const IDEA_STATUS = [
  ["nouvelle", "Nouvelle"],
  ["etudiee", "À l'étude"],
  ["acceptee", "Acceptée"],
  ["refusee", "Non retenue"],
];

function AdminContent() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [announcementOpen, setAnnouncementOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);
  const [ideaNotes, setIdeaNotes] = useState({});

  const { data: announcements, isLoading } = useQuery({
    queryKey: ["admin-announcements"],
    queryFn: () => base44.entities.Announcement.list({ sort: "-created_date", limit: 50 }),
  });

  const { data: faqs } = useQuery({
    queryKey: ["admin-faq"],
    queryFn: () => base44.entities.FaqItem.list({ sort: "order", limit: 100 }),
  });

  const { data: ideas } = useQuery({
    queryKey: ["admin-ideas"],
    queryFn: () => base44.entities.Idea.list({ sort: "-created_date", limit: 100 }),
  });

  const { data: contacts } = useQuery({
    queryKey: ["admin-contacts"],
    queryFn: () => base44.entities.ContactMessage.list({ sort: "-created_date", limit: 100 }),
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-announcements"] });
    queryClient.invalidateQueries({ queryKey: ["admin-faq"] });
    queryClient.invalidateQueries({ queryKey: ["announcements"] });
    queryClient.invalidateQueries({ queryKey: ["faq"] });
    queryClient.invalidateQueries({ queryKey: ["admin-ideas"] });
    queryClient.invalidateQueries({ queryKey: ["ideas"] });
    queryClient.invalidateQueries({ queryKey: ["admin-contacts"] });
  };

  const removeItem = async (entity, item, label) => {
    await base44.entities[entity].delete(item.id);
    await logAction(user?.full_name || user?.email, "Contenu supprimé", entity, label);
    toast.success("Supprimé.");
    refresh();
  };

  const updateIdea = async (idea, status) => {
    await base44.entities.Idea.update(idea.id, { status, admin_note: ideaNotes[idea.id] ?? idea.admin_note ?? "" });
    await logAction(user?.full_name || user?.email, "Idée mise à jour", "idee", idea.title, status);
    toast.success("Idée mise à jour.");
    refresh();
  };

  const treatContact = async (message) => {
    await base44.entities.ContactMessage.update(message.id, { status: "traite" });
    refresh();
  };

  return (
    <div>
      <p className="eyebrow">Contenus</p>
      <h1 className="mt-2 font-display text-3xl font-normal">Communication officielle</h1>

      <div className="mt-6">
        <PublicContactCard />
      </div>

      <section className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-normal">Annonces</h2>
          <Button size="sm" className="rounded-full" onClick={() => setAnnouncementOpen(true)}>
            <Plus className="mr-1.5 h-3.5 w-3.5" /> Nouvelle annonce
          </Button>
        </div>
        <div className="mt-3 space-y-2">
          {isLoading ? (
            <Skeleton className="h-20 rounded-2xl" />
          ) : (announcements?.items || []).length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">
              Aucune annonce publiée.
            </p>
          ) : (
            (announcements?.items || []).map((announcement) => (
              <div key={announcement.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 bg-card p-4">
                <div className="min-w-0">
                  <p className="text-[13.5px] font-medium">{announcement.title}</p>
                  <p className="text-[11.5px] text-muted-foreground">
                    {formatDate(announcement.created_date)} · {announcement.published ? "Publiée" : "Brouillon"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full"
                    onClick={async () => {
                      await base44.entities.Announcement.update(announcement.id, { published: !announcement.published });
                      refresh();
                    }}
                  >
                    {announcement.published ? "Dépublier" : "Publier"}
                  </Button>
                  <Button size="sm" variant="ghost" className="rounded-full text-[#A3352A]" onClick={() => removeItem("Announcement", announcement, announcement.title)}>
                    Supprimer
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-normal">FAQ</h2>
          <Button size="sm" className="rounded-full" onClick={() => setFaqOpen(true)}>
            <Plus className="mr-1.5 h-3.5 w-3.5" /> Nouvelle question
          </Button>
        </div>
        <div className="mt-3 space-y-2">
          {(faqs?.items || []).length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">
              Aucune question enregistrée.
            </p>
          ) : (
            (faqs?.items || []).map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 bg-card p-4">
                <p className="min-w-0 flex-1 text-[13px]">{item.question}</p>
                <Button size="sm" variant="ghost" className="rounded-full text-[#A3352A]" onClick={() => removeItem("FaqItem", item, item.question)}>
                  Supprimer
                </Button>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl font-normal">Boîte à idées</h2>
        <div className="mt-3 space-y-2">
          {(ideas?.items || []).length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">
              Aucune suggestion pour le moment.
            </p>
          ) : (
            (ideas?.items || []).map((idea) => (
              <div key={idea.id} className="card-soft p-4">
                <p className="text-[13.5px] font-medium">{idea.title}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">{idea.description}</p>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Textarea
                    rows={1}
                    value={ideaNotes[idea.id] ?? idea.admin_note ?? ""}
                    onChange={(event) => setIdeaNotes((prev) => ({ ...prev, [idea.id]: event.target.value }))}
                    placeholder="Réponse de l'administration"
                    className="min-h-[38px] flex-1 text-[12.5px]"
                  />
                  <select
                    value={idea.status}
                    onChange={(event) => updateIdea(idea, event.target.value)}
                    className="h-9 rounded-full border border-input bg-card px-3 text-[12px]"
                    aria-label="Statut de l'idée"
                  >
                    {IDEA_STATUS.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <Button size="sm" variant="outline" className="rounded-full" onClick={() => updateIdea(idea, idea.status)}>
                    Enregistrer
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl font-normal">Messages de contact</h2>
        <div className="mt-3 space-y-2">
          {(contacts?.items || []).length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">
              Aucun message de contact.
            </p>
          ) : (
            (contacts?.items || []).map((message) => (
              <div key={message.id} className="rounded-2xl border border-border/70 bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13px] font-medium">
                    {message.subject || "Sans sujet"} · {message.name}
                  </p>
                  <span className="text-[11px] text-muted-foreground">
                    {message.status === "traite" ? "Traité" : "Nouveau"}
                  </span>
                </div>
                <p className="mt-1 text-[11.5px] text-muted-foreground">
                  {message.email} · {formatDate(message.created_date)}
                </p>
                <p className="mt-2 whitespace-pre-line text-[12.5px] leading-relaxed text-foreground/80">{message.message}</p>
                <div className="mt-2 flex gap-2">
                  <Button asChild size="sm" variant="outline" className="rounded-full">
                    <a href={`mailto:${message.email}`}>Répondre par e-mail</a>
                  </Button>
                  {message.status !== "traite" && (
                    <Button size="sm" variant="ghost" className="rounded-full" onClick={() => treatContact(message)}>
                      Marquer traité
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {announcementOpen && <AnnouncementForm open={announcementOpen} onOpenChange={setAnnouncementOpen} onSaved={refresh} />}
      {faqOpen && <FaqForm open={faqOpen} onOpenChange={setFaqOpen} onSaved={refresh} />}
    </div>
  );
}