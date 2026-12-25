import { Lock, Mail, UserPlus } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, GoogleButton, OrDivider, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signUpWithEmail } from "@/lib/supabase-auth";
import { safeReturnTo } from "@/lib/authReturnTo";

export function RegisterPage() {
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function register(e) {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Le mot de passe doit contenir au moins 8 caractères.");
    if (password !== confirm) return setError("Les mots de passe ne correspondent pas.");
    setBusy(true);
    try {
      const result = await signUpWithEmail({
        email,
        password,
        firstName: "",
        lastName: "",
        country: "",
        city: "",
        gender: "",
        dateOfBirth: "",
        phone: "",
      });
      if (result.requiresEmailConfirmation) {
        setError("L'inscription immédiate n'est pas activée côté Supabase. Vérifiez que « Confirm email » est désactivé.");
      } else {
        window.location.assign(returnTo);
      }
    } catch (err) {
      setError(err.message || "Création du compte impossible.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout icon={UserPlus} title="Créer un compte" subtitle="Rejoignez la communauté VisibilitéPulse">
      <GoogleButton returnTo={returnTo} onError={setError} />
      <OrDivider />
      <AuthError>{error}</AuthError>
      <form onSubmit={register} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="register-email">Adresse e-mail</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="register-email" type="email" autoComplete="email" placeholder="vous@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 pl-10" required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-password">Mot de passe</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <Input id="register-password" type="password" autoComplete="new-password" placeholder="8 caractères minimum" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 pl-10" minLength={8} required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-confirm">Confirmer le mot de passe</Label>
          <Input id="register-confirm" type="password" autoComplete="new-password" placeholder="Répétez le mot de passe" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-12" required />
        </div>
        <SubmitButton busy={busy} busyLabel="Création...">Créer mon compte</SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">Déjà membre ? <AuthLink to="/login" returnTo={returnTo}>Se connecter</AuthLink></p>
    </AuthLayout>
  );
}
