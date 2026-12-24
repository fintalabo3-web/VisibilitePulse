import { Lock, Mail, UserPlus } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, GoogleButton, OrDivider, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signUpWithEmail, resendSignupCode } from "@/lib/supabase-auth";
import { safeReturnTo } from "@/lib/authReturnTo";

const APP_URL = "https://visibilite-pulse-32g33ql5q-fintalabo.vercel.app";

export function RegisterPage() {
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [step, setStep] = useState("form");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);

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
        redirectTo: APP_URL + "/",
      });
      if (result.requiresEmailConfirmation) setStep("check-email");
      else window.location.assign(returnTo);
    } catch (err) {
      setError(err.message || "Création du compte impossible.");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setError("");
    setBusy(true);
    try {
      await resendSignupCode(email, APP_URL + "/");
      setResent(true);
    } catch (err) {
      setError(err.message || "Impossible de renvoyer l'e-mail.");
    } finally {
      setBusy(false);
    }
  }

  if (step === "check-email") {
    return (
      <AuthLayout icon={Mail} title="Vérifiez votre e-mail" subtitle={<>Un e-mail de confirmation a été envoyé à <b>{email}</b>.</>}>
        <p className="text-center text-sm text-foreground">
          Ouvrez cet e-mail et cliquez sur le bouton de confirmation. Vous serez ensuite redirigé vers VisibilitéPulse.
        </p>
        <AuthError>{error}</AuthError>
        {resent && <p role="status" className="mt-3 text-center text-sm text-foreground">Un nouvel e-mail de confirmation a été demandé.</p>}
        <button type="button" onClick={resend} disabled={busy} className="mt-4 block w-full text-center text-sm font-medium text-primary hover:underline disabled:opacity-50">
          {busy ? "Envoi..." : "Renvoyer l'e-mail"}
        </button>
        <p className="mt-5 text-center text-sm text-muted-foreground">
          <AuthLink to="/login" returnTo={returnTo}>Retour à la connexion</AuthLink>
        </p>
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
            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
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
