# PEPPER — compagnon de voyage

PEPPER est une application de voyage statique publiée par GitHub Pages. La carte est l'élément central, le programme est traité comme une liste de tâches et les autres informations sont organisées en cartes adaptatives. Les données sont d'abord enregistrées dans le navigateur (IndexedDB).

## Interface

- **Accueil :** globe de nuit, « Nouveau voyage » et sélecteur de voyage. Pour une vraie photo, ajoute `assets/earth-night.jpg` (sinon une texture est chargée depuis un CDN).
- **Carnet :** carte vectorielle plein cadre (MapLibre GL, embarqué dans `assets/vendor/`) avec styles Sombre (Dark Matter, OpenMapTiles, par défaut) / Satellite / Plan ; carte MapTiler (Dark Matter officiel, clé navigateur dans `MAPTILER_KEY` de `app.js` : à restreindre à ton domaine dans le tableau de bord MapTiler) avec repli automatique sur `assets/vendor/dark-matter/` (licence incluse) + OpenFreeMap, vue 3D, ma position, plein écran, parcours du programme et cartes flottantes en « liquid glass » (hébergement, essentiels, trajet, météo, activités, JALAP). Le bouton ◧ masque les cartes pour voir toute la carte. « Voir plus » ouvre un panneau qui monte du bas avec le détail complet. Sur téléphone, la carte occupe l’écran ; les rubriques restent accessibles depuis la barre de navigation flottante en bas, sans cartes superposées.
- **Suppression d’un voyage :** depuis l’accueil, ouvre le sélecteur et touche « Supprimer » à côté du voyage ; tu peux aussi passer par ✎ → « Supprimer ce voyage ». La suppression est confirmée dans PEPPER et un marqueur évite la réapparition via les synchronisations.
- **Langue :** FR et EN pour toute l’interface (accueil, carnet, formulaires, réglages, messages). Le dictionnaire anglais est dans `lib/i18n-en.mjs` ; il n’est chargé qu’en anglais. JALAP répond dans la langue choisie.
- Les styles de cette interface sont dans `ui.css`.

## Comptes PEPPER et synchronisation entre appareils (Supabase)

PEPPER utilise ton projet Supabase pour créer les comptes, confirmer les adresses e-mail et synchroniser les voyages de façon privée. Les mots de passe ne sont jamais enregistrés par PEPPER : ils sont gérés par Supabase Auth.

### Préparer Supabase

1. Supabase → **SQL Editor** → colle et exécute `supabase/schema.sql` (une seule fois).
2. Supabase → **Authentication → Providers → Email** : laisse Email activé et active impérativement **Confirm email**. La création de compte envoie alors un lien de confirmation ; aucun compte par mot de passe ne doit être utilisable avant le clic sur ce lien. Si tu as personnalisé le modèle « Confirm signup » et qu’il redirige encore vers `{{ .SiteURL }}`, remplace cette variable par `{{ .RedirectTo }}` pour conserver le retour vers PEPPER.
3. Supabase → **Authentication → URL Configuration** :
   - Site URL : `https://sopp24.github.io/PEPPER/`
   - Redirect URLs : ajoute exactement `https://sopp24.github.io/PEPPER/` (et l’URL locale de développement si nécessaire).
4. Pour la connexion Google :
   - Dans Google Cloud Console → Google Auth Platform, crée un identifiant OAuth de type **Web application**.
   - Dans les origines JavaScript autorisées, ajoute `https://sopp24.github.io`.
   - Dans les URI de redirection autorisées, ajoute l’URL de callback affichée dans Supabase → Authentication → Providers → Google : `https://<project-ref>.supabase.co/auth/v1/callback`.
   - Dans Supabase → **Authentication → Providers → Google**, active Google et renseigne le Client ID et le Client Secret fournis par Google.
5. Le site utilise déjà l’URL Supabase et la clé publique `anon / publishable` déclarées dans `app.js`. Cette clé est publique par conception ; ne renseigne jamais une clé `service_role` dans le navigateur.

### Utiliser ton compte

Les boutons **Se connecter** et **Créer un compte** sont dans l’en-tête. À l’inscription, saisis ton mot de passe deux fois : les champs de mot de passe bloquent le copier-coller. Supabase envoie ensuite un e-mail avec un lien de confirmation. Tu peux aussi choisir **Continuer avec Google** ; PEPPER reprend alors le nom, l’adresse e-mail et l’image de profil fournis par Google.

Une fois connecté, le compte apparaît dans l’en-tête. Les voyages sont synchronisés dans la table privée `pepper_state`, protégée par les règles RLS du schéma SQL. Les modifications sont d’abord enregistrées localement, puis synchronisées automatiquement avec le compte ; le bouton « Synchroniser maintenant » permet également de lancer une synchronisation manuelle.

## JALAP — Claude Sonnet 5.5, recherche web et carnet connecté

JALAP utilise **Claude Sonnet 5.5** (`claude-sonnet-5-5`) via l'API Messages d'Anthropic. Une clé API Anthropic fait fonctionner les modes Conseil, Modification et Développement.

- **Conseil :** JALAP répond aux questions et suggère des idées sans modifier le carnet.
- **Modification :** JALAP peut rechercher sur le Web les informations utiles d'un lieu (nom officiel, adresse, catégorie, description, durée indicative et points d'intérêt). Il privilégie les sites officiels, affiche les sources trouvées et applique directement les ajouts ou modifications explicites au voyage actif. Les suppressions restent possibles uniquement lorsque tu les demandes clairement.
- **Synchronisation :** les modifications sont enregistrées immédiatement sur l'appareil. Si tu es connecté à ton compte PEPPER, elles sont ensuite synchronisées dans ta ligne privée Supabase.
- **Développement :** le mode Dev reste distinct du carnet et crée des commits sur le dépôt public uniquement après validation.

### Configurer Claude

1. Crée un compte sur [Claude Console](https://platform.claude.com/) puis ouvre la page [API Keys](https://platform.claude.com/settings/keys).
2. Crée une clé API dédiée à PEPPER. Ajoute des crédits ou un moyen de paiement dans Claude Console : l'API est facturée séparément de l'abonnement Claude.
3. Dans PEPPER → **Réglages → IA**, colle ta clé (elle commence généralement par `sk-ant-`) dans **Clé API Anthropic**.
4. Utilise **Tester et enregistrer**. Le test vérifie la connexion avant d'enregistrer la clé dans ce navigateur.

La clé est conservée dans le stockage local du navigateur et transmise directement à Anthropic via l'API Messages. Elle n'est jamais écrite dans le dépôt. Comme l'appel part du navigateur, la clé est accessible dans les outils de développement du navigateur : utilise une clé dédiée, n'utilise pas un appareil partagé et supprime la clé lorsque tu n'en as plus besoin. Pour un usage multi-utilisateur ou une organisation qui interdit les appels depuis un navigateur, il faudra passer par un serveur sécurisé qui conserve la clé côté serveur.

### Recherche web

Le mode Modification active l'outil **Web Search** d'Anthropic. Il renvoie des sources citées qui sont affichées sous la réponse. Le service Web Search est facturé en plus des tokens : **10 USD pour 1 000 recherches**, selon le tarif de l'API Anthropic. Les informations pratiques susceptibles de changer (horaires, tarifs, disponibilités ou conditions de réservation) ne sont pas inventées si elles ne sont pas confirmées par une source consultée.

## Confidentialité et sauvegardes

Les voyages sont conservés dans le navigateur (IndexedDB) et, lorsque tu es connecté, synchronisés dans la table privée `pepper_state` de ton projet Supabase. Les règles RLS du schéma SQL limitent chaque utilisateur à sa propre ligne. L'ancienne synchronisation du carnet vers le fichier public `data/trips.json` sur GitHub est désactivée ; le dépôt public ne doit contenir aucune donnée personnelle.

Les mots de passe sont gérés par Supabase Auth et ne sont pas enregistrés par PEPPER. La clé Anthropic reste locale au navigateur. Les exports JSON peuvent contenir des informations personnelles : conserve-les dans un espace privé.

## Présentation de PEPPER

Depuis l’accueil, **Découvrir PEPPER** ouvre une présentation verticale composée de scènes courtes : le problème des informations dispersées, le carnet centralisé, la carte interactive, l’assistant JALAP et le fonctionnement des données. Le texte suit l’ordre de préparation d’un voyage et reste simple et explicite.

La présentation se termine par le **board récapitulatif**. Il conserve une vue réelle de l’application ordinateur et trois vues téléphone chargées en mode démonstration isolé (programme, trajets, JALAP). Le board final seul est exportable en PDF sur une page **A3 paysage (420 × 297 mm)** ou **A3 portrait (297 × 420 mm)**. La mise en page est adaptée à chaque orientation.

## Publication GitHub Pages

Le workflow `.github/workflows/deploy-pages.yml` vérifie la syntaxe JavaScript, exécute les tests puis publie automatiquement la racine du dépôt sur `main`. Les commits qui ne changent que `data/trips.json` sont ignorés par le déploiement Pages.

## Verrouillage d’accès

PEPPER est destinée à être ouverte depuis [SOPP Agents](https://sopp24.github.io/SOPP-agents/), qui se déverrouille par un code d’accès puis par Face ID / Touch ID, et ouvre l’application avec un jeton signé dans le fragment d’URL (`#sopp-access=…`). Un accès direct affiche un écran de verrouillage (module `sopp-gate.js`, chargé en premier dans `index.html`). Le fragment est retiré de l’adresse avant le démarrage de l’application ; le paramètre `?from=sopp-agents` du manifeste est conservé.

- En développement, `localhost`, `127.0.0.1` et `file:` contournent le verrou ; `?soppgate=force` force son activation.
- Un dépôt statique public ne peut pas réellement cacher son code : une vraie protection nécessite un dépôt privé derrière un serveur authentifié (voir `SECURITY.md` de SOPP Agents).
