import { Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";

export function MfaPage() {
  return (
    <AuthLayout icon={ShieldAlert} title="Vérification de sécurité" subtitle="La connexion sécurisée est gérée par le nouveau service d'authentification.">
      <p className="text-center text-sm leading-relaxed text-muted-foreground">Cette ancienne étape de vérification n'est plus active. Revenez à la connexion pour ouvrir une nouvelle session.</p>
      <Button asChild className="mt-5 w-full rounded-full"><Link to="/login">Retour à la connexion</Link></Button>
    </AuthLayout>
  );
}
