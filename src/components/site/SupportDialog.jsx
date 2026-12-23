import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { HandHeart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supportRequest } from "@/lib/server-fns";
import { useAuth } from "@/lib/AuthContext";
import { modeByValue } from "@/lib/constants";

export default function SupportDialog({ request }) {
  const { isAuthenticated, navigateToLogin } = useAuth();
  const support = useServerFn(supportRequest);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const mode = modeByValue(request.participation_mode);

  const send = async () => {
    if (!isAuthenticated) {
      navigateToLogin();
      return;
    }
    setSaving(true);
    try {
      const result = await support({ data: { requestId: request.id, message, mode: request.participation_mode } });
      toast.success(result.already ? "Vous soutenez déjà cette demande." : "Merci ! Votre soutien a été enregistré.");
      setOpen(false);
      setMessage("");
    } catch (error) {
      toast.error(error.message || "Soutien impossible.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="h-11 rounded-full px-6">
          <HandHeart className="mr-2 h-4 w-4" /> Je soutiens cette demande
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-normal">Soutenir « {request.title} »</DialogTitle>
          <DialogDescription>
            {mode?.desc || "Votre soutien est volontaire et gratuit."} Aucune rémunération n'est demandée.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="support-message">Motiver votre soutien (facultatif)</Label>
            <Textarea
              id="support-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={600}
              className="mt-1.5"
              placeholder="Par exemple : je vais tester l'application ce week-end et vous envoyer un retour."
            />
          </div>
          <Button onClick={send} disabled={saving} className="w-full rounded-full">
            {saving ? "Enregistrement…" : "Confirmer mon soutien"}
          </Button>
          <p className="text-[11.5px] leading-relaxed text-muted-foreground">
            Un soutien authentique uniquement : pas de faux abonnés, de faux avis ni d'interactions contraires aux règles
            des plateformes.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}