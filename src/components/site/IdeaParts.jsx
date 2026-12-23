import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowBigUp, Plus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/AuthContext";
import { toggleIdeaVote } from "@/lib/server-fns";
import { cn } from "@/lib/utils";

export function IdeaForm() {
  const { user, isAuthenticated, navigateToLogin } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "" });

  const { data: profiles } = useQuery({
    queryKey: ["my-profile", user?.id],
    enabled: Boolean(user?.id),
    queryFn: () => base44.entities.Profile.filter({ created_by_id: user.id }, { limit: 1 }),
  });
  const profile = profiles?.items?.[0];

  const submit = useMutation({
    mutationFn: () =>
      base44.entities.Idea.create({
        ...form,
        author_name: profile?.display_name || user?.full_name || "Membre",
        author_slug: profile?.slug || "",
        votes: [],
        status: "nouvelle",
      }),
    onSuccess: () => {
      toast.success("Suggestion envoyée. Merci !");
      setForm({ title: "", description: "" });
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ["ideas"] });
    },
    onError: (error) => toast.error(error.message || "Envoi impossible."),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          className="rounded-full"
          onClick={(event) => {
            if (!isAuthenticated) {
              event.preventDefault();
              navigateToLogin();
            }
          }}
        >
          <Plus className="mr-1.5 h-4 w-4" /> Proposer une idée
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-normal">Proposer une amélioration</DialogTitle>
          <DialogDescription>
            Les suggestions sont publiques, soutenues par les membres puis étudiées par l'administration.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (!isAuthenticated) return navigateToLogin();
            submit.mutate();
          }}
        >
          <div>
            <Label htmlFor="idea-title">Titre</Label>
            <Input
              id="idea-title"
              required
              value={form.title}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="idea-description">Description</Label>
            <Textarea
              id="idea-description"
              required
              rows={4}
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
              className="mt-1.5"
            />
          </div>
          <Button type="submit" className="w-full rounded-full" disabled={submit.isPending}>
            {submit.isPending ? "Envoi…" : "Envoyer ma suggestion"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function IdeaVote({ idea }) {
  const { user, isAuthenticated, navigateToLogin } = useAuth();
  const vote = useServerFn(toggleIdeaVote);
  const queryClient = useQueryClient();
  const votes = idea.votes || [];
  const voted = user ? votes.includes(user.id) : false;

  const handle = async () => {
    if (!isAuthenticated) return navigateToLogin();
    try {
      await vote({ data: { ideaId: idea.id } });
      queryClient.invalidateQueries({ queryKey: ["ideas"] });
    } catch (error) {
      toast.error(error.message || "Vote impossible.");
    }
  };

  return (
    <button
      type="button"
      onClick={handle}
      className={cn(
        "flex w-14 shrink-0 flex-col items-center gap-0.5 rounded-2xl border px-2 py-2.5 transition-colors",
        voted ? "border-primary bg-primary text-primary-foreground" : "border-border/80 bg-card text-foreground hover:border-primary/40",
      )}
    >
      <ArrowBigUp className="h-5 w-5" />
      <span className="text-[12px] font-semibold">{votes.length}</span>
    </button>
  );
}