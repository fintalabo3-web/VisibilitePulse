# Audit pré-déploiement — VisibilitéPulse

Date : 23 décembre 2026  
Branche auditée : `migration/base44-source`  
Projet Supabase : `tkhfemyuwyzymudlxhbj`

## Résultats vérifiés

- Les 21 migrations enregistrées dans `supabase_migrations.schema_migrations` correspondent exactement aux 21 fichiers présents dans `supabase/migrations/` : aucune migration manquante ni supplémentaire.
- Le code de la fonction Edge `track-public-visit` a été récupéré depuis le projet Supabase et versionné dans `supabase/functions/track-public-visit/index.ts`.
- `supabase/config.toml` versionne le projet et le réglage `verify_jwt = false` de cette fonction, conformément à son état déployé actuel.
- Le contrôle SQL montre 19 tables applicatives dans `public`, toutes avec RLS activé. La table de limitation `private.page_view_rate_events` se trouve dans le schéma privé non exposé.
- Les deux vues publiques applicatives `public_profiles` et `public_support_requests` ont `security_invoker = true`.
- Le contrôle de sécurité Supabase est complet et ne remonte aucune alerte de sécurité (`issues: []`).
- Aucun bucket Storage n'est actuellement créé.
- Le code de l'application et le fichier de configuration Netlify sont présents sur la branche de migration. La branche `main` reste séparée.
- Le workflow GitHub Actions a déjà réussi sur des commits précédents de cette branche. Le workflow du présent commit doit encore terminer avant de conclure la validation du code.

## Observations non bloquantes à examiner

- Supabase signale des avertissements de performance liés à plusieurs politiques RLS permissives sur certaines tables (38 occurrences) et des index non encore utilisés (25 occurrences). Ce ne sont pas des alertes de sécurité ; ne pas supprimer les index sans mesurer l'usage réel.
- Aucun fichier de verrouillage des dépendances (`package-lock.json`, `pnpm-lock.yaml` ou `yarn.lock`) n'est présent. Le build utilise actuellement `npm install`, donc la résolution des dépendances n'est pas encore strictement figée.
- La table privée de limitation `private.page_view_rate_events` n'a pas RLS activé ; elle est dans le schéma privé non exposé. À revoir comme durcissement complémentaire avant production.

## Conditions restantes avant publication

1. Réaliser un test de reconstruction sur une base Supabase vierge distincte. Aucune base de test n'a été créée : cela évite tout coût ou changement non autorisé sur le projet actuel.
2. Vérifier dans le tableau de bord Supabase les paramètres Auth, les fournisseurs de connexion, les modèles d'e-mail, SMTP / Send Email Hook et les secrets de fonctions. Ces paramètres et secrets ne sont pas exportés par les migrations SQL ; ne jamais versionner de clé `service_role`.
3. Configurer et tester un SMTP personnalisé ou un hook d'e-mail avant d'ouvrir les inscriptions au public. Le SMTP Supabase par défaut est limité.
4. Ajouter un lockfile et faire passer le workflow sur le commit final.
5. Effectuer les tests fonctionnels sur une prévisualisation : routes profondes, inscription, confirmation d'e-mail, connexion, déconnexion, réinitialisation, rôles admin/membre, missions, messages, demandes et notifications.
6. Ne connecter Netlify et ne publier qu'après ces contrôles et l'autorisation explicite du propriétaire.

## État de publication

Aucun déploiement Netlify n'a été lancé dans le cadre de cet audit. Aucune donnée Base44 n'a été importée. L'application Base44 d'origine n'a pas été modifiée.
