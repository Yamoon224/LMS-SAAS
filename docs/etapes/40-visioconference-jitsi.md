# Étape 40 — Visioconférence Jitsi pour les sessions live

## Choix
Jitsi Meet (Apache-2.0) : open source, auto-hébergeable, sans abonnement, authentification par JWT. Le module
`live-sessions` passait déjà par le port `VideoConferenceProviderPort` (Google Meet) : Jitsi est un second adaptateur.

## Ce qui a été ajouté
- `infrastructure/jitsi-video-conference.adapter.ts` : crée un nom de salle non devinable (`titre-slug-<16 hex>`) et
  son adresse ; l'identifiant d'événement est préfixé `jitsi:`. Rien à créer ni à supprimer côté serveur Jitsi.
- `infrastructure/video-conference-router.adapter.ts` : `VIDEO_CONFERENCE_PROVIDER=jitsi|google` (défaut `google`)
  choisit le fournisseur des **nouvelles** sessions ; annulation et invitations suivent le fournisseur d'origine de
  la session (préfixe), donc les sessions Google existantes restent gérables après bascule.
- `infrastructure/jitsi-jwt.ts` : JWT HS256 (sans dépendance), configuration `JITSI_BASE_URL`, `JITSI_APP_ID`,
  `JITSI_APP_SECRET`, `JITSI_SUBJECT`.
- `application/get-live-session-join-url.use-case.ts` : lien personnel signé (identité + rôle, valable jusqu'à la fin
  de la session, refusé hors fenêtre T-15 min → fin).
- API : `POST /public/live-sessions/:id/join` renvoie désormais `{ liveSessionId, joinUrl }` (apprenant, participant) ;
  `GET /business/live-sessions/:id/join-url` renvoie le lien modérateur (permission `live-sessions.manage`, session du tenant).
- Fronts : l'apprenant ouvre `joinUrl` (repli sur le lien de session) ; l'entreprise a « Rejoindre (animateur) ».
- Déploiement : `deploy/docker-compose.jitsi.yml` (web, prosody, jicofo, jvb ; JWT facultatif (invités autorisés),
  salle d'attente), route Caddy `visio.{APP_BASE_DOMAIN}` ; `visio` ajouté aux slugs réservés.

## Mise en service
1. `deploy/.env.prod` : `JITSI_APP_ID`, `JITSI_APP_SECRET`, `JITSI_PUBLIC_IP`, `JITSI_JICOFO_AUTH_PASSWORD`,
   `JITSI_JICOFO_COMPONENT_SECRET`, `JITSI_JVB_AUTH_PASSWORD` (`openssl rand -hex 24`), `VIDEO_CONFERENCE_PROVIDER=jitsi`,
   `JITSI_BASE_URL=https://visio.<domaine>`, `JITSI_SUBJECT=visio.<domaine>` (ou laisser vide : déduit de l'URL).
2. `docker compose --env-file deploy/.env.prod -f deploy/docker-compose.yml -f deploy/docker-compose.jitsi.yml up -d`.
3. Pare-feu : UDP 10000 ouvert. DNS : couvert par le joker `*.{domaine}`.

## Essai en local (3 décembre 2026)
Jitsi lancé avec Docker (web, prosody, jicofo, jvb ; JWT activé), backend en `VIDEO_CONFERENCE_PROVIDER=jitsi`, navigateur
Chrome piloté par Playwright. Résultats :
- formateur (`GET /business/live-sessions/:id/join-url`) : entre, rôle **modérateur** ;
- apprenant (`POST /public/live-sessions/:id/join`) : entre, rôle **participant**, même s'il arrive avant le formateur ;
- lien nu sans jeton : refusé (authentification requise) ; jeton falsifié : refusé (« Échec de l'authentification ») ;
- apprenant sur la route formateur : 403.

Trois réglages indispensables, trouvés pendant l'essai et inscrits dans `docker-compose.jitsi.yml` :
1. alias réseau `xmpp.<XMPP_DOMAIN>` sur prosody : nginx (jitsi-web) y relaie le WebSocket, sinon 502 et « connexion impossible » ;
2. `XMPP_MUC_MODULES=token_affiliation` + `ENABLE_AUTO_OWNER=false` : le rôle vient du jeton, pas de l'ordre d'arrivée ;
3. `JICOFO_ENABLE_AUTH=0` : sans cela Jicofo promeut tout utilisateur authentifié en modérateur (un apprenant pouvait couper le micro des autres).
Le jeton porte `context.user.moderator` et `context.user.affiliation`. Jitsi exige du HTTPS (`PUBLIC_URL` en `https://`) : en local, utiliser le port 8443 (certificat auto-signé).

## Habillage « LMS SAAS » (aucune trace de Jitsi à l'écran)
Fichiers de `deploy/jitsi/`, montés dans `jitsi-web` :
- `custom-interface_config.js` : nom d'application et de fournisseur « LMS SAAS », filigrane et lien Jitsi masqués ;
- `custom-config.js` : pas de page de redirection vers l'application mobile Jitsi ;
- `title.html` : titre de l'onglet et métadonnées de partage ;
- `brand/` + `brand.sh` (monté en `/etc/cont-init.d/99-lms-brand`, **doit rester exécutable** : bit +x déjà enregistré dans git) :
  remplace favicon, filigrane, icône tactile et logos par l'icône du produit (`brand/icon.svg`, `brand/apple-icon.png`,
  copies de `business/public`) et remplace « Jitsi » par « LMS SAAS » dans tous les textes traduits.
Vérifié en local (Chrome) : onglet, écran de connexion, salle, barre d'outils et menu « Plus d'actions » ne montrent ni
logo ni nom Jitsi. Restent invisibles pour l'utilisateur : noms de fichiers techniques (`lib-jitsi-meet.min.js`) et la valeur
`jitsi` du jeton (audience exigée par le serveur). Pour changer de logo : remplacer les deux fichiers de `brand/`.
Le nom de salle affiché est le titre de la séance + un suffixe aléatoire.

## Production (Traefik, 3 décembre 2026)
Déployé sur le serveur de production derrière Traefik : `deploy/docker-compose.jitsi.traefik.yml` (routeur
`visio.<domaine>`, certificat HTTP-01) s'ajoute à `docker-compose.jitsi.yml`. Le workflow `deploy.yml` envoie ces fichiers
et les inclut dans ses quatre appels `docker compose` : sans cela, `--remove-orphans` retirerait les conteneurs Jitsi.
Variables ajoutées à `deploy/.env.prod` (secrets générés sur le serveur, jamais dans git) : `VIDEO_CONFERENCE_PROVIDER=jitsi`,
`JITSI_BASE_URL`, `JITSI_APP_ID`, `JITSI_APP_SECRET`, `JITSI_PUBLIC_IP`, `JITSI_JICOFO_AUTH_PASSWORD`,
`JITSI_JICOFO_COMPONENT_SECRET`, `JITSI_JVB_AUTH_PASSWORD`. Le déploiement échoue volontairement si l'une manque.
Réglages propres à un domaine XMPP autre que `meet.jitsi` (invisibles en local) :
- `XMPP_BOSH_URL_BASE=http://jitsi-prosody:5280` : sinon nginx relaie vers le nom codé en dur `xmpp.meet.jitsi` (502) ;
- le service du pont vidéo porte l'alias `jvb` (routage des WebSockets médias) et le réseau `jitsi` n'est pas `internal`
  (un réseau interne interdit de publier l'UDP 10000).
Vérifié en production avec des jetons de test : apprenant participant, formateur modérateur, lien sans jeton et jeton
falsifié refusés. Les flux audio/vidéo réels dépendent de l'ouverture de l'UDP 10000 chez l'hébergeur (non vérifié).

## Invités autorisés (pas d'authentification supplémentaire)
Avec `ENABLE_GUESTS=0`, tout lien sans jeton (lien nu d'un e-mail, du calendrier .ics, du tableau de bord, ou lien signé
indisponible hors fenêtre horaire) affichait « Authentification requise » (identifiant + mot de passe). `ENABLE_GUESTS=1` :
un lien sans jeton entre en simple participant, sans demande d'identifiant ; le jeton ne sert plus qu'à l'identité et au
rôle de modérateur. Vérifié en local et en production : invité arrivé en premier = participant, formateur avec jeton =
modérateur, jeton falsifié toujours refusé.
Compromis assumé : l'accès à la salle ne dépend plus que de l'adresse (nom de salle aléatoire de 16 caractères
hexadécimaux, non devinable) ; quiconque reçoit le lien peut entrer en participant, la vérification d'inscription et de
fenêtre horaire ne s'applique qu'au lien signé. Pour la rétablir de façon stricte, remettre `ENABLE_GUESTS` à `0`.

## Page d'accueil et thème (charte du projet)
La racine `https://visio.<domaine>/` n'est plus l'accueil Jitsi (champ « Démarrer la conférence », photo spatiale, badges
d'application mobile) : ce formulaire permettrait à n'importe qui de créer une salle sur notre serveur. Elle sert
(réécriture de `/` par Traefik/Caddy, URL inchangée) : `deploy/jitsi/static/accueil.html`, page statique aux
couleurs de la charte (indigo `#4338ca`, IBM Plex Sans / Space Grotesk, image des écrans de connexion, thèmes clair et
sombre, responsive). Mêmes fichiers servis sous `/static/lms/` : polices, `hero.webp`, `icon.svg`.
- `static/branding.json` (`config.dynamicBrandingUrl`) : couleurs des boutons, liens et focus de l'écran de connexion et de
  la salle ;
- `static/lms-theme.css` (chargé par `plugin.head.html`) : polices de la charte.
Pour modifier le texte ou les couleurs : éditer ces fichiers puis redéployer `jitsi-web` (aucune reconstruction d'image).
Limite : les images Jitsi sont suivies sur `:stable` ; l'habillage de la salle ne s'appuie que sur la palette officielle et
des sélecteurs génériques, mais une mise à jour majeure de Jitsi peut demander un contrôle visuel.

## Limites connues
- Le fournisseur est global (variable d'environnement), pas encore par entreprise.
- Pas de présence automatique par webhook : elle reste déclenchée par le clic « Rejoindre » (`/join`) et corrigeable à
  la main. Une présence fondée sur les entrées/sorties réelles demande un module Prosody (événements MUC) à ajouter.
- Pas d'enregistrement automatique (Jibri) : l'URL de replay reste saisie à la main.
- Les écrans du front (bouton « Rejoindre » de l'apprenant, « Rejoindre (animateur) » de l'entreprise) n'ont pas été essayés dans un navigateur ; le test local a couvert l'API et le serveur Jitsi. La pile de production (Caddy, domaine `visio.`) n'a pas été essayée.

## Écrans de pré-connexion et de réunion
`deploy/jitsi/static/branding.json` (palette navy/indigo de la charte, jetons `ui01…ui05`, `action01…`) et
`deploy/jitsi/static/lms-theme.css` habillent l'écran « Rejoindre la réunion » (panneau navy, champ et bouton indigo,
aperçu caméra arrondi) et la réunion (barre d'outils et titre en verre dépoli, vignettes arrondies, anneau indigo sur
l'intervenant actif). Les fichiers sont montés en volume : après modification, un simple dépôt sur le serveur suffit
(Ctrl+F5 côté navigateur pour contourner le cache).

## SEO, favicon et partage
- La page d'accueil (`static/accueil.html`) porte titre, description, canonical, Open Graph / Twitter Card
  (`og-image.jpg`, 1200×630), `theme-color` clair/sombre, données structurées `WebSite`, favicon (`.ico`, SVG, PNG 192,
  `apple-touch-icon`) et `site.webmanifest`.
- `/robots.txt`, `/sitemap.xml` et `/favicon.ico` sont réécrits vers `static/lms/` par Traefik (et Caddy).
- Les salles de réunion ne doivent jamais être indexées : `title.html` ajoute `noindex, nofollow` aux pages Jitsi.
