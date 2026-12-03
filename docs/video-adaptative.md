# Qualité vidéo adaptative (PUB-16)

Statut : **non implémentée, volontairement**. Elle dépend de l'infrastructure de stockage et de diffusion (AWS, CDN) qui n'est pas encore décidée. Ce document sert de base à la décision.

## Situation actuelle

Les vidéos de leçon sont servies telles que téléversées (un seul fichier MP4, via URL signée). Le lecteur ne peut pas changer de qualité : un apprenant en réseau faible subit la lecture saccadée ou abandonne.

## Principe cible

Transcoder chaque vidéo en plusieurs qualités (ex. 240p, 360p, 480p, 720p, 1080p) et la diffuser en **HLS** (segments de 4 à 6 s + manifeste `.m3u8`). Le lecteur choisit la qualité selon le débit mesuré, avec un sélecteur manuel (Auto, 360p, 720p...).

## Options

| Option | Fonctionnement | Avantages | Inconvénients |
| --- | --- | --- | --- |
| A. AWS MediaConvert + S3 + CloudFront | Job de transcodage HLS à chaque téléversement, sortie dans S3, diffusion par CloudFront (URL ou cookies signés) | Service géré, qualité broadcast, DRM possible plus tard, cache mondial (apprenants en Afrique, Europe) | Coût par minute transcodée, dépend d'AWS, travail d'orchestration (événement S3, statut du job) |
| B. FFmpeg dans un worker BullMQ | Un worker (file existante) transcode vers HLS et écrit dans S3/MinIO | Pas de service payant, contrôle total, fonctionne avec le stockage actuel | CPU lourd sur le serveur (à isoler), temps de traitement long, maintenance FFmpeg |
| C. Service vidéo tiers (Mux, Cloudflare Stream, Bunny Stream) | Téléversement vers le service, lecteur et HLS fournis | Mise en oeuvre la plus rapide, analytics | Coût récurrent par minute stockée et diffusée, données chez un tiers (voir registre des traitements) |

## Prérequis communs

1. Décision sur l'hébergeur (AWS ou non) et le CDN ; domaine de diffusion (ex. `media.lms.voxo.chat`).
2. Stockage objet (S3 ou compatible) avec politique de rétention des sources et des rendus.
3. Champ additif sur la ressource de leçon : statut de transcodage (`PENDING`, `READY`, `FAILED`) et URL du manifeste, avec repli sur le MP4 d'origine tant que ce n'est pas prêt.
4. Respect de `downloadAllowed` et des URL signées : URL ou cookies signés CloudFront, durée courte, aucune URL de rendu publique.
5. Côté learning : lecteur compatible HLS (hls.js, environ 70 ko gzip ; Safari lit HLS nativement) et sélecteur de qualité.
6. Interface business : indicateur « traitement en cours » après téléversement et relance en cas d'échec.

## Coûts (ordres de grandeur, à revalider sur les grilles en vigueur)

- Transcodage MediaConvert : de l'ordre de 0,015 à 0,03 USD par minute de sortie et par rendu (profil de base) ; une heure de cours en 4 rendus coûte donc quelques USD, payés une seule fois.
- Stockage S3 : environ 0,023 USD/Go/mois ; chaque rendu s'ajoute à la source (compter 2 à 3 fois la taille d'origine).
- Diffusion CloudFront : environ 0,085 USD/Go sortant pour les premiers To (varie selon la région) ; c'est le poste dominant avec beaucoup d'apprenants.
- FFmpeg auto-hébergé : pas de coût par minute, mais un serveur supplémentaire ou du temps CPU partagé ; un cours d'une heure se transcode en 10 à 30 minutes sur 2 vCPU.
- Service tiers : de l'ordre de 0,003 à 0,01 USD par minute stockée et par minute vue.

## Recommandation

1. **Si AWS est retenu : option A** (MediaConvert + S3 + CloudFront), car elle règle aussi la diffusion rapide et sécurisée vers l'Afrique et l'Europe. Un modèle de job unique (échelle 360p/720p/1080p, HLS) suffit pour démarrer.
2. **Si le budget ou le calendrier est serré : option B** pour un premier palier (360p et 720p seulement), derrière une interface de port `VideoTranscoderPort` qui permettra de passer plus tard à MediaConvert sans toucher au métier.
3. Dans tous les cas, livrer en deux étapes : (a) pipeline de transcodage + statut, avec repli MP4 ; (b) lecteur HLS + sélecteur de qualité dans learning. Rien n'est cassé tant que le repli existe.

## Questions à trancher

- AWS confirmé, et quelle région ?
- Volume attendu (heures de vidéo, apprenants simultanés) pour chiffrer la diffusion.
- Protection : URL signées suffisent-elles, ou faut-il du DRM (rare pour un LMS) ?
