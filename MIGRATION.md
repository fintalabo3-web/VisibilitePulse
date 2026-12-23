# Migration indépendante de VisibilitéPulse

## État actuel
- Le code source de l'application Base44 a été transféré dans ce dépôt, branche `migration/base44-source`.
- Le projet Supabase de destination est créé et son schéma initial comporte 19 tables protégées par RLS.
- Le code d'origine dépend encore du SDK Base44. Le transfert du code ne signifie donc pas que l'application est déjà autonome.
- L'application Base44 d'origine reste intacte.

## Configuration Supabase
Créer les variables d'environnement suivantes dans l'environnement de développement et dans Netlify :

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

La clé publishable est conçue pour être utilisée côté navigateur avec les politiques RLS. Ne jamais exposer une clé `service_role` dans le code, le dépôt ou une variable `VITE_*`.

## Prochaines étapes
1. Remplacer l'authentification Base44 par Supabase Auth, y compris inscription, connexion, confirmation e-mail, réinitialisation et MFA.
2. Remplacer les accès aux entités Base44 par des requêtes Supabase adaptées aux 18 tables métier.
3. Réécrire les fonctions serveur et les opérations sensibles avec contrôles d'accès côté serveur et RLS.
4. Revoir les vues publiques, les politiques anti-spam et les permissions administrateur.
5. Installer les dépendances, lancer build/lint et tester les parcours réels avant tout déploiement.

Aucune donnée de membre ni aucun compte utilisateur Base44 n'a encore été transféré.
