import { Link } from "@tanstack/react-router";
import { AlertTriangle, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { updatePassword } from "@/lib/supabase-auth";
import { requireSupabase } from "@/lib/supabase";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ResetPasswordPage() {
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [updated, setUpdated] = useState(false);

  useEffect(() => {
    const client = requireSupabase();
    let active = true;
    client.auth.getSession().then(({ data }) => {
      if (active) setReady(Boolean(data.session));
    });
    const { data: listener } = client.auth.onAuthStateChange((event, session) => {
      if (active && (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN")) setReady(Boolean(session));
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Le mot de passe doit contenir au moins 8 caractères.");
    if (password !== confirm) return setError("Les mots de passe ne correspondent pas.");
    setBusy(true);
    try {
      await updatePassword(password);
      setUpdated(true);
    } catch (err) {
      setError(err.message || "Impossible de modifier le mot de passe.");
    } finally {
      setBusy(false);
    }
  }

  if (updated) {
    return <AuthLayout icon={Lock} title="Mot de passe modifié" subtitle="Votre nouveau mot de passe est enregistré">
      <Link to="/login" className="flex h-12 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground">Se connecter</Link>
    </AuthLayout>;
  }

  if (!ready) {
    return <AuthLayout icon={AlertTriangle} title="Lien invalide ou expiré" subtitle="Le lien de réinitialisation ne permet pas d'ouvrir une session">
      <p className="text-center text-sm text-foreground">Demandez un nouveau lien pour réinitialiser votre mot de passe.</p>
      <Link to="/forgot-password" className="mt-4 block text-center text-sm font-medium text-primary hover:underline">Demander un nouveau lien</Link>
    </AuthLayout>;
  }

  return (
    <AuthLayout icon={Lock} title="Nouveau mot de passe" subtitle="Choisissez votre nouveau mot de passe">
      <AuthError>{error}</AuthError>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="reset-password">Nouveau mot de passe</Label>
          <Input id="reset-password" type="password" autoComplete="new-password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} className="h-12" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="reset-confirm">Confirmer le mot de passe</Label>
          <Input id="reset-confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-12" required />
        </div>
        <SubmitButton busy={busy} busyLabel="Modification...">Enregistrer le mot de passe</SubmitButton>
      </form>
    </AuthLayout>
  );
}
