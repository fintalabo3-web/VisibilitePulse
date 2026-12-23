import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Flag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitReport } from "@/lib/server-fns";
import { useAuth } from "@/lib/AuthContext";

const REASONS = [
  { value: "spam", label: "Spam ou publicité abusive" },
  { value: "contenu_inapproprie", label: "Contenu inapproprié" },
  { value: "faux_compte", label: "Faux compte" },
  { value: "lien_suspect", label: "Lien suspect" },
  { value: "harcelement", label: "Harcèlement" },
  { value: "autre", label: "Autre" },
];

export default function ReportDialog({ targetType, targetId, targetLabel }) {
  const { isAuthenticated, navigateToLogin } = useAuth();
  const report = useServerFn(submitReport);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("spam");
  const [details, setDetails] = useState("");
  const [saving, setSaving] = useState(false);

  const send = async () => {
    if (!isAuthenticated) {
      navigateToLogin();
      return;
    }
    setSaving(true);
    try {
      await report({ data: { targetType, targetId, targetLabel, reason, details } });
      toast.success("Signalement transmis à l'administration.");
      setOpen(false);
      setDetails("");
    } catch (error) {
      toast.error(error.message || "Signalement impossible.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="rounded-full text-muted-foreground">
          <Flag className="mr-1.5 h-3.5 w-3.5" /> Signaler
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-normal">Signaler ce contenu</DialogTitle>
          <DialogDescription>
            L'administration examine chaque signalement. Les liens suspects et les faux comptes sont prioritaires.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="report-reason">Motif</Label>
            <select
              id="report-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm"
            >
              {REASONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="report-details">Précisions (facultatif)</Label>
            <Textarea
              id="report-details"
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              maxLength={1000}
              className="mt-1.5"
              placeholder="Décrivez le problème en quelques mots."
            />
          </div>
          <Button onClick={send} disabled={saving} className="w-full rounded-full">
            {saving ? "Envoi…" : "Envoyer le signalement"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}