import { Lock, Mail, UserPlus } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, GoogleButton, OrDivider, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signUpWithEmail, verifySignupCode, resendSignupCode } from "@/lib/supabase-auth";
import { safeReturnTo } from "@/lib/authReturnTo";

export function RegisterPage() {
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState("form");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function register(e) {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Le mot de passe doit contenir au moins 8 caractères.");
    if (password !== confirm) return setError("Les mots de passe ne correspondent pas.");
    setBusy(true);
    try {
      const result = await signUpWithEmail({ email, password });
      if (result.requiresEmailConfirmation) setStep("verify");
      else window.location.assign(returnTo);
    } catch (err) {
      setError(err.message || "Création du compte impossible.");
    } finally {
      setBusy(false);
    }
  }

  async function verify(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await verifySignupCode(email, code);
      window.location.assign(returnTo);
    } catch (err) {
      setError(err.message || "Code incorrect ou expiré.");
      setBusy(false);
    }
  }

  async function resend() {
    setError("");
    try {
      await resendSignupCode(email);
      setError("Un nouveau code vient d'être envoyé.");
    } catch (err) {
      setError(err.message || "Impossible de renvoyer le code.");
    }
  }

  if (step === "verify") {
    return (
      <AuthLayout icon={Mail} title="Vérifiez votre e-mail" subtitle={<>Un code de confirmation a été envoyé à <b>{email}</b>.</>}>
        <AuthError>{error}</AuthError>
        <form onSubmit={verify} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="signup-code">Code de confirmation</Label>
            <Input id="signup-code" inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={code} onChange={(e) => setCode(e.target.value)} className="h-12" required />
          </div>
          <SubmitButton busy={busy} busyLabel="Vérification...">Confirmer mon adresse</SubmitButton>
        </form>
        <button type="button" onClick={resend} className="mt-4 block w-full text-center text-sm font-medium text-primary hover:underline">Renvoyer le code</button>
      </AuthLayout>
    );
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
            <Input id="register-email" type="email" autoComplete="email" autoFocus placeholder="vous@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 pl-10" required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-password">Mot de passe</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="register-password" type="password" autoComplete="new-password" placeholder="8 caractères minimum" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 pl-10" required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-confirm">Confirmer le mot de passe</Label>
          <Input id="register-confirm" type="password" autoComplete="new-password" placeholder="Répétez le mot de passe" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-12" required />
        </div>
        <SubmitButton busy={busy} busyLabel="Création...">Créer mon compte</SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Déjà membre ? <AuthLink to="/login" returnTo={returnTo}>Se connecter</AuthLink>
      </p>
    </AuthLayout>
  );
}
