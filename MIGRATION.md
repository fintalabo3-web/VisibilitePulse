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


## Étape de migration — lecture publique sécurisée

Le projet Supabase contient maintenant deux vues publiques en lecture seule :

- `public_profiles` : expose uniquement les champs destinés à un profil public actif. L'adresse e-mail et la localisation sont masquées selon les préférences `show_email` et `show_location`.
- `public_support_requests` : expose les champs nécessaires à l'affichage des demandes dont le statut est `active`.

Les vues sont accessibles en lecture à `anon` et `authenticated`. Elles ne donnent aucun droit d'écriture. Les tables sources gardent leurs politiques RLS. Cette étape prépare le remplacement des lectures publiques qui utilisaient auparavant le mode service de Base44.

**À faire avant mise en ligne :** connecter les routes publiques à ces vues, ajouter les tests de confidentialité, puis migrer les opérations d'écriture vers des fonctions serveur vérifiées. Les comptes, profils et contenus de Base44 n'ont pas été importés.


### Durcissement complémentaire des vues publiques

Les deux vues ont été configurées en `security_invoker = true` pour appliquer les permissions et politiques RLS de l'utilisateur qui les consulte. Les accès directs aux tables sources sont limités à une liste de colonnes publiques. Les champs de localisation et l'adresse e-mail ne sont volontairement pas exposés dans cette première version publique ; ils ne pourront être réintroduits qu'au moyen d'une route serveur qui applique explicitement les préférences de confidentialité.

Vérification effectuée : les deux vues existent, utilisent `security_invoker = true`, et l'audit de sécurité Supabase ne signale plus de problème.


## Provisionnement des nouveaux comptes Supabase

Une migration SQL a ajouté le provisionnement automatique des nouveaux comptes Auth :

- à la création d'un compte, un rôle `member` est attribué dans `user_roles` ;
- un profil est créé avec un identifiant public (slug) non prévisible ;
- le profil est créé avec le statut `en_attente` tant que l'adresse e-mail n'est pas confirmée ;
- lors de la confirmation de l'adresse e-mail, le profil passe à `actif` ;
- un index garantit un seul profil par compte et l'unicité des slugs.

Le rôle est attribué exclusivement par le déclencheur côté base de données ; aucun rôle administrateur n'est accepté depuis les métadonnées envoyées par le navigateur. Contrôle réalisé : les deux déclencheurs sont présents et l'audit de sécurité Supabase ne remonte aucun avertissement.

**Limite actuelle :** cette logique de base de données est prête, mais les écrans d'inscription/connexion de l'application utilisent encore l'authentification Base44. La connexion Supabase doit être raccordée et testée avant toute mise en service.


## Couche d'authentification Supabase préparée

Le module `src/lib/supabase-auth.js` centralise désormais les opérations natives Supabase :

- récupération de l'utilisateur connecté et lecture de son rôle depuis `user_roles` ;
- connexion par e-mail/mot de passe ;
- création de compte avec métadonnée de nom ;
- vérification du code de confirmation e-mail et renvoi du code ;
- demande de réinitialisation et mise à jour du mot de passe ;
- déconnexion et connexion OAuth ;
- écoute des changements de session.

Le module n'utilise ni clé `service_role`, ni endpoint d'authentification Base44. Il est volontairement ajouté comme couche isolée : les pages de connexion, d'inscription et les composants MFA actuels ne sont pas encore raccordés. Cela évite de casser les parcours existants avant leur remplacement complet. Les paramètres de confirmation e-mail et les URL de redirection Supabase devront être configurés et testés avant activation.

## Raccordement initial des écrans d'authentification

Les écrans suivants utilisent maintenant le module natif Supabase, et non les endpoints Base44 :

- connexion e-mail / mot de passe ;
- inscription et confirmation par code e-mail ;
- renvoi du code de confirmation ;
- demande de réinitialisation et changement du mot de passe ;
- lecture de la session et du rôle dans le contexte React ;
- connexion Google via OAuth Supabase (à activer après configuration du fournisseur Google dans Supabase).

Le script et le plugin de document Base44 ont été retirés du point d'entrée et de la configuration Vite. Le dépôt conserve cependant encore des appels Base44 dans d'autres pages, fonctions, composants et accès aux données : l'application n'est donc pas encore autonome et ne doit pas être déployée en production.

### Configuration Auth Supabase indispensable

Dans Supabase > Authentication > URL Configuration, définir l'URL principale sur l'adresse Netlify finale (lorsqu'elle sera créée) et autoriser les URL de redirection de cette application, notamment `https://<site>.netlify.app/reset-password`. Pour les tests locaux, autoriser aussi `http://localhost:3000/**` ou le port réellement utilisé.

Dans Authentication > Email Templates, le modèle de confirmation doit contenir le code OTP `{{ .Token }}` si l'écran de confirmation par code est utilisé. Un modèle qui n'envoie qu'un lien de confirmation ne correspond pas au formulaire OTP actuel. Le modèle de réinitialisation doit conserver le lien Supabase de récupération afin que le client Supabase ouvre la session de récupération sur `/reset-password`.

La connexion Google nécessite de configurer les identifiants OAuth Google dans Supabase et les URL de rappel autorisées. Tant que cela n'est pas fait, l'option Google affichera une erreur de fournisseur non configuré.

**Tests non encore réalisés :** compilation de cette branche après ces modifications, inscription réelle, réception/validation du code, connexion, déconnexion, récupération de mot de passe, OAuth et tests sur téléphone. Aucune donnée ni aucun compte Base44 n'a été importé.

## Migration progressive des données fonctionnelles

Les accès suivants ont été raccordés au client Supabase :

- lecture du profil du membre connecté (RLS propriétaire) ;
- lecture du paramétrage public du site ;
- affichage des trois dernières demandes publiques via `public_support_requests` ;
- affichage des trois dernières missions ouvertes/en cours ;
- création de missions avec l'identifiant authentifié fourni par Supabase ;
- création et modification des demandes de soutien avec contrôle du propriétaire par RLS ;
- modification du profil du membre connecté, sans accès aux profils privés d'autres membres.

Le formulaire de demande utilise provisoirement une URL d'image publique au lieu du téléversement Base44. Le stockage Supabase n'est pas encore configuré. La sélection complète des colonnes de profil est accordée au rôle authentifié, mais les lignes restent filtrées par les politiques RLS du propriétaire et de l'administrateur ; les visiteurs anonymes ne disposent que des colonnes publiques autorisées.

Le workflow GitHub Actions a également été corrigé : il ne doit pas demander de fichier de verrouillage npm absent du dépôt.

Ces adaptations sont partielles. Les listes, détails, tableaux de bord, messages, missions, notifications, administration, journaux et fonctions serveur qui appellent encore Base44 restent à migrer. Les tests d'intégration avec un vrai compte et la compilation complète restent obligatoires avant déploiement.

## Avancement — 23 décembre 2026

La migration a progressé depuis les premières étapes décrites plus haut. Les informations des sections historiques doivent être lues comme un journal des étapes précédentes, et non comme l'état final actuel.

### Réalisé dans la branche migration/base44-source
- Le SDK Base44, son plugin Vite et l'ancien flux d'authentification Base44 ont été retirés des dépendances et du démarrage de l'application.
- Les écrans d'authentification sont raccordés à Supabase Auth : connexion, inscription, confirmation e-mail, renvoi du code, récupération et changement de mot de passe, session et OAuth Google (le fournisseur Google doit encore être configuré dans Supabase).
- Les fonctions sensibles utilisent une session Supabase vérifiée côté serveur et des RPC dédiées.
- Plusieurs espaces membres et administrateurs ont été migrés : profil, demandes et historique des soutiens, missions et preuves, notifications, conversations et messages, membres et rôles, journal d'activité, signalements, annonces, FAQ, idées, contacts, offres et devis.
- Des vues publiques à accès limité ont été créées pour les profils et les demandes de soutien.
- Le projet a été préparé pour Netlify avec l'adaptateur TanStack Start et un fichier netlify.toml. Le déploiement Netlify n'a pas encore été effectué.
- La validation GitHub Actions la plus récente sur la branche a réussi après la mise à jour de configuration Netlify et le renommage du paquet.
- Le dernier audit de sécurité Supabase ne signale aucun avertissement.

### Reste obligatoire avant mise en ligne
1. Vérifier toutes les routes, composants et fonctions qui pourraient encore contenir des références Base44 résiduelles.
2. Terminer l'audit des politiques RLS, des statuts métier et des opérations administrateur, puis tester les parcours réels.
3. Configurer les URL de redirection, modèles d'e-mails et fournisseurs Auth Supabase.
4. Ajouter les protections anti-spam pour les formulaires publics et configurer le stockage si des médias sont utilisés.
5. Renseigner les variables VITE_SUPABASE_URL et VITE_SUPABASE_PUBLISHABLE_KEY dans Netlify, puis effectuer un déploiement de prévisualisation.
6. Effectuer les tests d'inscription, connexion, demandes, missions, messagerie, administration et confidentialité avant toute bascule.

Aucune donnée ni aucun compte utilisateur Base44 n'a été importé. Le site Base44 d'origine reste intact. Ne pas le supprimer ni le remplacer avant validation explicite et complète de la version indépendante.


### Mise à jour — contrôles complémentaires
- Les formulaires publics de contact et de devis disposent maintenant d'un contrôle serveur en base : validation des champs, longueur maximale et limite de trois envois par adresse e-mail et par heure pour les visiteurs non connectés.
- Les déclencheurs anti-spam sont installés et activés sur les deux tables concernées.
- Les appels directs à `auth.uid()` dans les politiques RLS concernées ont été remplacés par des sous-requêtes stables afin d'éviter leur réévaluation ligne par ligne. Le contrôle de performance ne signale plus le problème `auth_rls_initplan`.
- L'audit de sécurité Supabase reste sans avertissement.
- Le contrôle de performance signale encore des politiques permissives qui se chevauchent et des index non encore utilisés. Ces points sont conservés pour un examen ciblé ; aucune règle d'accès n'a été supprimée automatiquement, afin de ne pas bloquer les fonctions membres ou administrateur.
- La dernière exécution GitHub Actions connue sur la branche, commit `55cc5af8`, s'est terminée avec succès.
- Aucun test complet avec de vrais comptes n'a encore été effectué. La configuration Auth (e-mail/Google), les variables Netlify et le déploiement de prévisualisation restent à faire.


### Nettoyage des intégrations héritées — contrôle complémentaire
- Deux fichiers orphelins exclusivement liés à l'ancienne authentification/autorisation Base44 ont été retirés : `src/lib/app-params.js` et `src/components/auth/ConsentPage.jsx`. Aucun des écrans ou routes actifs ne les importe ; le projet compilait déjà sans dépendance SDK Base44.
- Les routes et composants principaux contrôlés (authentification, espace membre, administration, pages publiques, formulaires, demandes, missions, messagerie et notifications) ne présentent pas de référence directe à `base44` ou à `.entities.` dans les fichiers vérifiés.
- Un ancien adaptateur IA `src/lib/ai.server.js` reste à examiner séparément avant suppression : il n'est pas retiré tant que l'absence d'utilisation n'est pas établie.
- L'audit de performance Supabase du 23 décembre relève 43 cas de politiques RLS permissives qui se chevauchent et 24 index non encore utilisés. Les accès administrateur et les accès publics/membres se recoupent intentionnellement dans plusieurs cas ; aucune politique n'a été supprimée automatiquement. Les index non utilisés sont à réévaluer après tests et trafic réel, pas à supprimer à l'aveugle.
- Les suppressions de fichiers doivent encore être couvertes par une nouvelle exécution CI ; les validations réussies antérieures concernent le commit précédent.


### Vérification CI et configuration de déploiement — 23 décembre 2026
- Les trois validations déclenchées par les derniers nettoyages (faaf50e7, 03f4357a et bd45970a) sont maintenant terminées avec le statut **success**. La dernière validation couvre le commit bd45970a.
- La configuration Netlify a été relue : la commande de build est npm run build, le dossier publié est dist/client, et le plugin TanStack Start pour Netlify est présent dans Vite. Il s'agit d'une configuration prête à être testée, pas d'un site déjà déployé.
- Le fichier src/lib/ai.server.js conserve un adaptateur vers la passerelle IA Base44. Il n'a pas été supprimé : son absence d'utilisation dans l'ensemble de la branche n'est pas encore établie de façon fiable. Les dépendances TanStack AI ne doivent pas être retirées avant cette vérification.
- Aucun déploiement, aucune migration de comptes/données et aucune bascule de l'application d'origine n'ont été effectués.


### Audit fonctionnel complémentaire — profils publics et statistiques
- Contrôle des lectures publiques : la vue public_profiles a volontairement été limitée pour ne pas exposer l'e-mail et la localisation. Or les écrans de profil public et la recherche de membres tentent encore de lire contact_email, city et country. Ces informations restent donc indisponibles depuis la vue actuelle ; il faudra adapter l'interface ou créer une lecture serveur qui applique explicitement les préférences de confidentialité. Ne pas réexposer ces colonnes directement.
- Le composant de profil public parcourt profile.links. Le rendu devra tolérer une valeur absente ou nulle afin qu'un profil sans liens ne provoque pas d'erreur.
- Le projet Supabase est toujours ACTIVE_HEALTHY. L'audit de sécurité est terminé sans alerte de sécurité ; le linter de performance conserve 43 chevauchements de politiques permissives et 24 index non utilisés. Aucun changement de politique ou suppression d'index n'a été effectué.
- Les tables métier sont encore vides : aucun compte de test ni contenu réel n'a été créé. Les tests d'inscription, de connexion et des parcours membres nécessitent donc une création de compte contrôlée, puis le provisionnement sécurisé du premier administrateur.
- Le suivi de visites est appelé par le composant public ; son insertion anonyme dans page_view doit être testée sous rôle anon avant de considérer les statistiques comme fiables.
