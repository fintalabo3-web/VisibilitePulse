import { Lock, Mail, Phone, UserPlus } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, GoogleButton, OrDivider, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signUpWithEmail } from "@/lib/supabase-auth";
import { safeReturnTo } from "@/lib/authReturnTo";

const COUNTRIES = [
  ["BF", "Burkina Faso", "+226"], ["CI", "Côte d’Ivoire", "+225"], ["SN", "Sénégal", "+221"],
  ["ML", "Mali", "+223"], ["NE", "Niger", "+227"], ["TG", "Togo", "+228"],
  ["BJ", "Bénin", "+229"], ["GH", "Ghana", "+233"], ["NG", "Nigeria", "+234"],
  ["GN", "Guinée", "+224"], ["CM", "Cameroun", "+237"], ["CD", "RD Congo", "+243"],
  ["FR", "France", "+33"], ["BE", "Belgique", "+32"], ["CA", "Canada", "+1"],
  ["US", "États-Unis", "+1"], ["MA", "Maroc", "+212"], ["DZ", "Algérie", "+213"],
  ["TN", "Tunisie", "+216"], ["OTHER", "Autre pays", "+"],
];

export function RegisterPage() {
  const returnTo = safeReturnTo();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("BF");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [gender, setGender] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const selectedCountry = COUNTRIES.find(([code]) => code === country) ?? COUNTRIES[0];

  async function register(e) {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Le mot de passe doit contenir au moins 8 caractères.");
    if (password !== confirm) return setError("Les mots de passe ne correspondent pas.");
    const digits = phone.replace(/[\s().-]/g, "");
    const internationalPhone = digits.startsWith("+") ? digits : selectedCountry[2] + digits.replace(/^0+/, "");
    if (!/^\+[1-9]\d{7,14}$/.test(internationalPhone)) return setError("Saisissez un numéro valide avec son indicatif international.");
    setBusy(true);
    try {
      const result = await signUpWithEmail({
        email, password, firstName, lastName,
        country: selectedCountry[1], city, gender, dateOfBirth,
        phone: internationalPhone,
      });
      if (result.requiresEmailConfirmation) {
        setError("La confirmation des e-mails est encore activée dans Supabase. Désactivez « Confirm email » pour permettre l’accès immédiat sans vérification.");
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="register-first-name">Prénom</Label><Input id="register-first-name" autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="h-12" required /></div>
          <div className="space-y-2"><Label htmlFor="register-last-name">Nom</Label><Input id="register-last-name" autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} className="h-12" required /></div>
        </div>
        <div className="space-y-2"><Label htmlFor="register-email">Adresse e-mail</Label><div className="relative"><Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><Input id="register-email" type="email" autoComplete="email" placeholder="vous@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 pl-10" required /></div></div>
        <div className="space-y-2">
          <Label htmlFor="register-country">Pays</Label>
          <select id="register-country" value={country} onChange={(e) => setCountry(e.target.value)} className="h-12 w-full rounded-md border border-input bg-background px-3 text-sm">{COUNTRIES.map(([code, name, dial]) => <option key={code} value={code}>{name} ({dial})</option>)}</select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-phone">Numéro de téléphone</Label>
          <div className="relative"><Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><Input id="register-phone" type="tel" autoComplete="tel" placeholder={selectedCountry[2] + " 70 00 00 00"} value={phone} onChange={(e) => setPhone(e.target.value)} className="h-12 pl-10" required /></div>
          <p className="text-xs text-muted-foreground">Le numéro est enregistré dans votre profil. Aucun SMS de vérification ne sera envoyé.</p>
        </div>
        <div className="space-y-2"><Label htmlFor="register-city">Ville</Label><Input id="register-city" autoComplete="address-level2" placeholder="Votre ville" value={city} onChange={(e) => setCity(e.target.value)} className="h-12" required /></div>
        <div className="space-y-2"><Label htmlFor="register-gender">Sexe (facultatif)</Label><select id="register-gender" value={gender} onChange={(e) => setGender(e.target.value)} className="h-12 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="">Préfère ne pas préciser</option><option value="Homme">Homme</option><option value="Femme">Femme</option><option value="Autre">Autre</option></select></div>
        <div className="space-y-2"><Label htmlFor="register-birth">Date de naissance (facultative)</Label><Input id="register-birth" type="date" autoComplete="bday" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} className="h-12" /></div>
        <div className="space-y-2"><Label htmlFor="register-password">Mot de passe</Label><div className="relative"><Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" /><Input id="register-password" type="password" autoComplete="new-password" placeholder="8 caractères minimum" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 pl-10" minLength={8} required /></div></div>
        <div className="space-y-2"><Label htmlFor="register-confirm">Confirmer le mot de passe</Label><Input id="register-confirm" type="password" autoComplete="new-password" placeholder="Répétez le mot de passe" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-12" required /></div>
        <SubmitButton busy={busy} busyLabel="Création...">Créer mon compte</SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">Déjà membre ? <AuthLink to="/login" returnTo={returnTo}>Se connecter</AuthLink></p>
    </AuthLayout>
  );
}
