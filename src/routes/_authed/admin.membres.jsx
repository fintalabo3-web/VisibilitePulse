import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { logAction } from "@/lib/admin-log";
import { useAuth } from "@/lib/AuthContext";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/membres")({
  component: AdminMembers,
});

const STAFF = [
  { value: "", label: "Aucune responsabilité" },
  { value: "principal", label: "Administrateur principal" },
  { value: "moderateur", label: "Modérateur" },
  { value: "missions", label: "Gestionnaire des missions" },
  { value: "campagnes", label: "Gestionnaire des campagnes" },
];

function AdminMembers() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [term, setTerm] = useState("");

  const { data: users, isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => base44.entities.User.list(),
  });

  const { data: profiles } = useQuery({
    queryKey: ["admin-profiles"],
    queryFn: () => base44.entities.Profile.list({ sort: "-created_date", limit: 500 }),
  });

  const profileByOwner = (profiles?.items || []).reduce((acc, profile) => {
    acc[profile.created_by_id] = profile;
    return acc;
  }, {});

  const rows = (users || []).filter((item) => {
    const profile = profileByOwner[item.id];
    const haystack = `${item.full_name || ""} ${item.email || ""} ${profile?.display_name || ""}`.toLowerCase();
    return haystack.includes(term.toLowerCase().trim());
  });

  const setStatus = async (member, status) => {
    const profile = profileByOwner[member.id];
    try {
      if (profile) await base44.entities.Profile.update(profile.id, { status });
      await base44.entities.Notification.create({
        user_id: member.id,
        type: "moderation",
        title: status === "suspendu" ? "Compte suspendu" : "Compte réactivé",
        body:
          status === "suspendu"
            ? "Votre compte est suspendu. Contactez l'administration pour plus d'informations."
            : "Votre compte est de nouveau actif. Bon retour parmi nous.",
        link: "/tableau-de-bord",
      });
      await logAction(user?.full_name || user?.email, status === "suspendu" ? "Suspension de compte" : "Réactivation de compte", "profil", profile?.display_name || member.email);
      toast.success(status === "suspendu" ? "Compte suspendu." : "Compte réactivé.");
      queryClient.invalidateQueries({ queryKey: ["admin-profiles"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    } catch (error) {
      toast.error(error.message || "Action impossible.");
    }
  };

  const setStaffRole = async (member, value) => {
    try {
      await base44.entities.User.update(member.id, { staff_role: value });
      await logAction(user?.full_name || user?.email, "Attribution d'un rôle staff", "membre", member.email, value);
      toast.success("Rôle mis à jour.");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    } catch (error) {
      toast.error(error.message || "Modification impossible.");
    }
  };

  const setRole = async (member, role) => {
    try {
      await base44.entities.User.update(member.id, { role });
      await logAction(user?.full_name || user?.email, `Rôle ${role} attribué`, "membre", member.email);
      toast.success("Rôle du compte mis à jour.");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    } catch (error) {
      toast.error(error.message || "Modification impossible.");
    }
  };

  return (
    <div>
      <p className="eyebrow">Membres</p>
      <h1 className="mt-2 font-display text-3xl font-normal">Comptes et profils</h1>

      <div className="relative mt-5 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={term} onChange={(event) => setTerm(event.target.value)} placeholder="Rechercher un nom ou un e-mail…" className="h-10 rounded-full bg-card pl-9" />
      </div>

      <div className="mt-5 space-y-2">
        {isLoading ? (
          [0, 1, 2].map((index) => <Skeleton key={index} className="h-24 rounded-2xl" />)
        ) : rows.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-card/50 p-5 text-[13px] text-muted-foreground">
            Aucun membre ne correspond à cette recherche.
          </p>
        ) : (
          rows.map((member) => {
            const profile = profileByOwner[member.id];
            const suspended = profile?.status === "suspendu";
            const deletion = profile?.status === "suppression_demandee";
            return (
              <article key={member.id} className="card-soft p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-[16px] font-normal">
                      {profile?.display_name || member.full_name || "Sans profil"}{" "}
                      {member.role === "admin" && (
                        <span className="ml-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-primary">admin</span>
                      )}
                      {suspended && (
                        <span className="ml-1 rounded-full bg-[#FBE7E4] px-2 py-0.5 text-[10px] font-semibold text-[#A3352A]">suspendu</span>
                      )}
                      {deletion && (
                        <span className="ml-1 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold text-secondary-foreground">suppression demandée</span>
                      )}
                    </p>
                    <p className="mt-0.5 text-[12px] text-muted-foreground">
                      {member.email} · inscrit le {formatDate(member.created_date)}
                    </p>
                    {profile?.slug && (
                      <Link to="/membres/$slug" params={{ slug: profile.slug }} className="mt-1 inline-block text-[11.5px] font-medium text-primary hover:underline">
                        Voir le profil public
                      </Link>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={member.staff_role || ""}
                      onChange={(event) => setStaffRole(member, event.target.value)}
                      className="h-9 rounded-full border border-input bg-card px-3 text-[12px]"
                      aria-label="Responsabilité staff"
                    >
                      {STAFF.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                    {member.id !== user?.id && (
                      <select
                        value={member.role}
                        onChange={(event) => setRole(member, event.target.value)}
                        className="h-9 rounded-full border border-input bg-card px-3 text-[12px]"
                        aria-label="Rôle du compte"
                      >
                        <option value="user">Utilisateur</option>
                        <option value="admin">Administrateur</option>
                      </select>
                    )}
                    <Button
                      size="sm"
                      variant={suspended ? "outline" : "ghost"}
                      className="rounded-full"
                      onClick={() => setStatus(member, suspended ? "actif" : "suspendu")}
                    >
                      {suspended ? "Réactiver" : "Suspendre"}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}