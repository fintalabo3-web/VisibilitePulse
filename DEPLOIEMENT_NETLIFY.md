# Préparation du déploiement Netlify — VisibilitéPulse

Ce dépôt est actuellement une migration en phase de validation. **Ne pas publier en production avant les tests fonctionnels avec de vrais comptes et l'autorisation explicite du propriétaire.**

## Configuration du build

Le fichier `netlify.toml` définit déjà :

- Commande : `npm run build`
- Répertoire publié : `dist/client`
- Version Node.js : `22`
- Adaptateur : plugin officiel `@netlify/vite-plugin-tanstack-start`, chargé dans `vite.config.js`.

Le projet utilise TanStack Start avec rendu serveur ; le plugin Netlify configure les fonctions nécessaires. Ne pas remplacer cette configuration par un simple hébergement statique.

## Dépôt et branche

- Dépôt GitHub : `fintalabo3-web/VisibilitePulse`
- Branche de travail validée : `migration/base44-source`
- Branche `main) : README uniquement ; ne pas la choisir pour publier cette version.

Lors de la connexion du dépôt à Netlify, sélectionner la branche `migration/base44-source` uniquement après autorisation de publication. Avant cela, garder le site en brouillon/non publié ou ne pas lancer le déploiement.

## Variables d'environnement Netlify

Dans les paramètres du site, ajouter ces variables pour le contexte de build :

| Variable | Valeur |
| --- | --- |
| `VITE_SUPABASE_URL` | `https://tkhfemyuwyzymudlxhbj.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | La clé **publishable** du projet Supabase VisibilitePulse |

La clé publishable est destinée au client. **Ne jamais ajouter une clé `service_role`, un secret Supabase ou un mot de passe dans les variables `VITE_*`, le dépôt ou le navigateur.**

## Domaine et authentification

Domaine prévu : `https://visibilite.netlify.app`

Dans Supabase → Authentication → URL Configuration :

- Site URL : `https://visibilite.netlify.app`
- Redirect URL : `https://visibilite.netlify.app/**`
- Le flux de réinitialisation utilise `/reset-password`.

Vérifier les URL de redirection après la première prévisualisation Netlify. Ne pas activer un SMTP ou un Send Email Hook non configuré.

## Contrôles avant publication

1. GitHub Actions doit réussir `npm run lint` et `npm run build` sur le commit retenu.
2. Vérifier la prévisualisation Netlify, le chargement des pages et les routes profondes.
3. Tester inscription, confirmation d'e-mail, connexion, déconnexion et réinitialisation.
4. Tester avec deux membres et un administrateur : demandes, idées, soutiens, missions, preuves, messagerie, notifications et refus d'accès admin pour un membre.
5. Confirmer que les politiques RLS et la migration SQL sont présentes sur le projet Supabase visé.
6. Vérifier les journaux de fonctions et l'absence d'erreurs navigateur.
7. Obtenir l'autorisation explicite avant de basculer le domaine ou d'activer le déploiement de production.

## État actuel

Les pages publiques de demandes utilisent désormais la RPC filtrée `vp_public_support_requests` ; la vue historique n'est plus exposée aux rôles publics. Les deux migrations complémentaires sont versionnées dans `supabase/migrations/`. Les 21 migrations actuellement enregistrées dans Supabase sont désormais versionnées dans `supabase/migrations/`. La fonction Edge `track-public-visit` est également versionnée dans `supabase/functions/track-public-visit/index.ts`, avec `supabase/config.toml`. Cela améliore la portabilité, mais ne prouve pas encore une reconstruction complète : un test sur une base Supabase vierge reste à réaliser.\n\nLa configuration du dépôt est préparée. Aucun déploiement Netlify n'a été lancé par cette procédure et aucune donnée Base44 n'a été importée.

## Points encore à valider avant production

- Aucun `package-lock.json`, `pnpm-lock.yaml` ou `yarn.lock` n'est présent : les dépendances ne sont donc pas encore figées pour une reconstruction strictement reproductible.
- Les paramètres Supabase Auth, SMTP / Send Email Hook, fournisseurs OAuth et secrets de fonction ne sont pas tous exportables via le dépôt. Les contrôler dans le tableau de bord sans copier de secrets dans GitHub.
- Le SMTP Supabase par défaut est limité et ne convient pas à une inscription publique à grande échelle ; configurer et tester un SMTP personnalisé ou un hook d'e-mail avant l'ouverture publique.
- Un test de reconstruction sur une base vierge et les tests fonctionnels de prévisualisation restent obligatoires.
