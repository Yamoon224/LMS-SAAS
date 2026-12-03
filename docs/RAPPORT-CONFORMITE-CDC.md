# Rapport de conformité au cahier des charges

**Mise à jour** : 2026-12-03 (version initiale du 2026-11-18) · **Référence** : `docs/Cahier_des_charges_LMS_SaaS.pdf` (v1.3).

**Méthode de cette mise à jour** : relecture du code actuel pour chaque écart que la version du 18 novembre déclarait ouvert (routes exposées par les contrôleurs, pages des trois fronts, fichiers de déploiement, tests). Les lignes que je n'ai pas pu rouvrir sont marquées **NON REVÉRIFIÉ** et reprennent la version du 18 novembre telle quelle.

## Comment lire ce rapport

- **IMPLÉMENTÉ** : le code existe de bout en bout (backend, et écran si l'exigence en suppose un), avec des tests unitaires. Cela ne veut **pas** dire « éprouvé » : rien n'a été exécuté contre un vrai fournisseur de paiement, Google, WhatsApp, un vrai fournisseur d'images, ni validé visuellement dans un navigateur, sauf mention contraire.
- **PARTIEL** : une partie seulement, le manque est précisé. **ABSENT** : rien trouvé dans le code.
- Les références de fichiers sont relatives à `backend/src/modules/` pour le backend, et à `admin/`, `business/`, `learning/` pour les fronts.
- Les chiffres d'exigences par composant (46 faits, 61 partiels, 23 absents sur 130) **ne sont plus valables** et ne sont pas recalculés : je n'ai pas relu les 130 exigences une à une. Le tableau de la section 1 liste uniquement les écarts dont l'état a changé.

## 1. Écarts du 18 novembre dont l'état a changé

### Entreprise (ENT)

| Exigence | État actuel | Référence |
| --- | --- | --- |
| ENT-08, 11, 12, 14 : paramètres (marque, contacts, hors plateforme, reversement) | IMPLÉMENTÉ. Logo (2 Mo) et bannière (5 Mo) téléversables, aperçu, retrait | `tenants/presentation/business-settings.controller.ts` (PUT `branding`, `contacts`, `offline-payment`, `payout-account`), `business-uploads.controller.ts` ; écran `business/src/features/settings` |
| ENT-23, 24 : éditeur riche et upload de médias | IMPLÉMENTÉ côté code : éditeur riche (Tiptap) et demande d'upload présignée | `business/src/features/rich-text`, `business/src/features/lessons/api/media.api.ts`, `media/presentation/business-media.controller.ts` |
| ENT-25 : réglage du seuil de visionnage (90 %) | ABSENT : aucun réglage trouvé dans le schéma ni dans les cas d'usage | recherche sur `backend/prisma/schema.prisma` et `backend/src` |
| ENT-44 : attestation de suivi (formation non certifiante) | IMPLÉMENTÉ. Émise à la fin du parcours, téléchargement et vérification | `certificates/presentation/business-attestations.controller.ts`, `public-attestations.controller.ts` ; `learning` : `AttestationsSection` |
| ENT-61, 62 : refus d'un paiement hors plateforme, inscription manuelle | IMPLÉMENTÉ | `enrollments/presentation/business-enrollments.controller.ts` (`POST manual`, `validate-offline-payment`, `reject-offline`) |
| ENT-53 : OAuth Google par entreprise | IMPLÉMENTÉ derrière un port, repli sur le compte de service de la plateforme. **Jamais exécuté contre Google** (identifiants à fournir) | `live-sessions/presentation/business-google-calendar.controller.ts` ; variables `GOOGLE_OAUTH_*` |
| ENT-56 : `.ics` et rappels | IMPLÉMENTÉ côté code : `.ics` joint aux e-mails de session, rappels J-1 et H-1, passerelle WhatsApp générique (sans clé, désactivée). WhatsApp **jamais testé** | `live-sessions/presentation/business-live-sessions.controller.ts` (`GET :id/ics`), `public-live-sessions.controller.ts` |
| ENT-57 : pointage manuel de présence | IMPLÉMENTÉ | `business-live-sessions.controller.ts` (`GET`/`POST :id/attendance`) ; `business/src/features/live-sessions` |
| ENT-34, 37 : pondération et tentatives d'examen | IMPLÉMENTÉ. Poids de l'examen et du quiz dans la note finale, liste des tentatives et export CSV | `assessments/presentation/business-assessment-attempts.controller.ts` (`attempts/export.csv`), `QuizRulesForm`, `ExamRulesForm` |
| ENT-03, 04 : renouvellement et changement de plan | IMPLÉMENTÉ. Prorata en montée de gamme, descente planifiée et annulable, renouvellement automatique, prélèvement de la carte mémorisée (Paystack) avec repli sur un lien de paiement | `subscriptions/presentation/business-subscriptions.controller.ts` (`change-plan`, `change-plan/preview`, `change-plan/pending`, `auto-renew`), `payments/application/saved-card.use-cases.ts`. Jamais exécuté contre Paystack |
| Édition d'une question de quiz ou d'examen (hors cahier) | IMPLÉMENTÉ | `business-quiz.controller.ts`, `business-exam.controller.ts` (`PUT questions/:questionId`) |

### Admin (ADM)

| Exigence | État actuel | Référence |
| --- | --- | --- |
| ADM-01, 03 : KPI et alertes du tableau de bord | IMPLÉMENTÉ | `analytics/presentation/admin-analytics.controller.ts`, `admin-alerts.controller.ts` ; `admin/src/app/(dashboard)/page.tsx` |
| ADM-06, 08, 09, 10, 13 : entreprises | IMPLÉMENTÉ. Fiche détaillée (aperçu, invitations, utilisateurs, finances, audit), archivage, utilisateurs, prolongation, remise, plan offert, édition d'un plan | `analytics/presentation/admin-tenant-overview.controller.ts`, `tenants/presentation/tenants.controller.ts` (`POST :id/archive`), `users/presentation/admin-tenant-users.controller.ts`, `subscriptions/presentation/admin-subscriptions.controller.ts`, `plans/presentation/admin-plans.controller.ts` (`PATCH :id`) |
| ADM-21, 23 : frais et reversements paramétrables | IMPLÉMENTÉ. Paramètres versionnés (seuil, fréquence, porteur des frais), reversements automatiques qui créent seulement des demandes (double validation humaine conservée), lot « à payer » exportable en CSV | `platform-settings/presentation/admin-finance-settings.controller.ts`, `wallets/presentation/admin-wallets.controller.ts` (`payouts/batch`, `payouts/batch.csv`) |
| ADM-25 : registre des ventes hors plateforme | IMPLÉMENTÉ | `analytics/presentation/admin-offline-sales.controller.ts` |
| ADM-27 : rapprochement et rejeu des webhooks | IMPLÉMENTÉ | `payments/presentation/admin-reconciliation.controller.ts` (`POST webhooks/:id/replay`) |
| ADM-18 (IA) : règle crédits/mots | PARTIEL : coûts par type de génération IA réglables (plan, module, quiz, examen, couverture) et revenus IA mensuels ; la règle de conversion crédits/mots et le report ne sont pas trouvés | `ai-content/presentation/admin-ai-settings.controller.ts` |
| ADM-37 : intégrations | PARTIEL : le catalogue contient aussi les fournisseurs IA (`AI_CONTENT`, `AI_IMAGE`) et WhatsApp, avec test de connexion IA ; AWS non revérifié | `integrations/presentation/admin-integrations.controller.ts`, `ai-content/presentation/admin-ai-provider.controller.ts` |
| ADM-40 : interface Admin en 8 langues | PARTIEL : 8 dictionnaires et sélecteur de langue, `dir="rtl"` pour l'arabe. Seuls le menu et les libellés communs sont traduits, les écrans restent en français et le CSS n'est pas inversé en RTL | `admin/src/lib/i18n/dictionaries` |
| ADM-07 : provisionnement des sous-domaines | PARTIEL : les certificats par entreprise sont émis par un script planifié sur le serveur ; aucun code applicatif de DNS ni de test d'accessibilité | `deploy/traefik/sync-tenant-certs.sh`, `lms-tenant-certs.cron` |
| ADM-29 : supervision | PARTIEL : lecture seule (quatre routes GET), pas de dépublication d'un contenu signalé | `analytics/presentation/admin-supervision.controller.ts` |

### Apprenant (PUB)

| Exigence | État actuel | Référence |
| --- | --- | --- |
| PUB-01, 02, 03 : vitrine, catalogue, fiche | IMPLÉMENTÉ : formations phares sur l'accueil, filtres (langue, niveau, prix) et tri (récent, prix, titre, durée), fiche avec sections dédiées. Le contenu détaillé de chaque section n'a pas été relu | `learning/src/app/(site)/page.tsx`, `features/catalogue/components/CatalogueFilters.tsx`, `CourseDetailSections.tsx` |
| PUB-05 : tableau de bord apprenant | IMPLÉMENTÉ | `enrollments/presentation/public-learner-dashboard.controller.ts` ; `LearnerDashboard.tsx` |
| PUB-09 : visionneuse PDF | IMPLÉMENTÉ, avec l'URL signée et `downloadAllowed` | `learning` : `PdfViewer.tsx` |
| PUB-12 : partage LinkedIn du certificat | IMPLÉMENTÉ | `learning` : `features/certificates/lib/linkedin.ts`, `CertificateCard.tsx` |
| PUB-13 : ajout d'une session live à l'agenda | IMPLÉMENTÉ (`.ics` et lien Google Agenda). Pas testé dans un vrai agenda | `public-live-sessions.controller.ts` (`calendar.ics`) |
| PUB-18 : rappel d'inactivité | IMPLÉMENTÉ (tâche quotidienne à 9 h). Jamais exécuté de bout en bout ; le respect d'une préférence de désactivation n'est pas vérifié | `enrollments/enrollments.scheduler.ts`, `send-inactivity-reminders.use-case.ts` |
| PUB-16 : qualité vidéo adaptative | ABSENT, dépend de décisions d'infrastructure (AWS/CDN). Options et recommandation dans `docs/video-adaptative.md` | |
| SEO : sitemap, robots, Open Graph | IMPLÉMENTÉ | `learning/src/app/sitemap.ts`, `robots.ts`, `courses/[id]/page.tsx` |
| Certificat en arabe, chinois, cyrillique | IMPLÉMENTÉ pour le PDF (polices Noto sous licence OFL, texte de droite à gauche). Un PDF arabe de test a été rendu et relu visuellement. La gestion du bidi est simplifiée (pas d'embeddings explicites) | `backend/assets/fonts`, `shared/pdf/fonts` |

## 2. Écarts MVP restants

### Entreprise

1. **Seuil de visionnage (ENT-25)** : aucun réglage.
2. **Google, WhatsApp, prélèvement de carte** : codés et testés avec de faux fournisseurs, jamais avec les vrais services. À valider avec des identifiants réels avant de s'y fier.
3. **TVA en régime « HT »** (voir section 4) : calculée mais pas adaptée au parcours de paiement.

### Admin

1. **Interface Admin traduite en 8 langues** : le socle est là, les écrans ne le sont pas.
2. **Supervision (ADM-29)** : pas de dépublication d'un contenu signalé.
3. **Règle crédits/mots et report des crédits (ADM-18)** : non trouvés.
4. **Provisionnement des sous-domaines (ADM-07)** : géré par script serveur, pas par l'application.
5. **Exécution des reversements** : toujours manuelle, il n'existe pas d'API de transfert ; l'application produit le lot à payer.

### Apprenant

1. **Qualité vidéo adaptative (PUB-16)** : à décider (voir `docs/video-adaptative.md`).
2. **Notification d'inactivité** : pas de test réel du circuit complet.

## 3. Sécurité et conformité

| Exigence | État |
| --- | --- |
| **2FA (TOTP)** | IMPLÉMENTÉ (`auth/presentation/two-factor.controller.ts`, `admin-two-factor.controller.ts`, codes de secours, réinitialisation Admin). **L'obligation est désactivée en production** (`TWO_FACTOR_MANDATORY=false`, choix du propriétaire) |
| Mots de passe hachés (argon2), JWT court + refresh révocables, limitation de débit, helmet/HSTS | IMPLÉMENTÉ (NON REVÉRIFIÉ depuis le 18/11) |
| Secrets chiffrés AES-256-GCM | IMPLÉMENTÉ (sel de dérivation fixe, pas de rotation de clé) ; sert aussi à la carte mémorisée et au jeton Google |
| Webhooks signés, idempotents, re-vérifiés auprès du fournisseur | IMPLÉMENTÉ (NON REVÉRIFIÉ depuis le 18/11) |
| Isolation des tenants | Code applicatif (guard + `tenantId`), pas de Row Level Security ; test d'étanchéité d'intégration `backend/test/tenant-isolation.integration-spec.ts` (NON REVÉRIFIÉ) |
| Protection CSRF explicite | non trouvée (NON REVÉRIFIÉ : cookies httpOnly et proxy) |
| **Antivirus des uploads** | IMPLÉMENTÉ côté code : analyse avant transcodage et refus avec motif générique (`media/application/scan-uploaded-asset.use-case.ts`, port `MALWARE_SCANNER`, profil `antivirus` du compose). Le scanner n'a pas été vérifié en production |
| **Filigrane vidéo dynamique** | ABSENT (aucun code trouvé) |
| **Loi 2013-450 / RGPD** | PARTIEL : export (`GET public/me/data-export`) et suppression (`POST public/me/delete-account`) du compte, consentement aux pages légales. Durée de conservation et registre non revérifiés |
| **TVA paramétrable** | IMPLÉMENTÉ : calcul en entiers (points de base), régimes TTC et HT, taux global avec surcharge par pays, mention légale, montants figés sur chaque facture. Défaut : TVA désactivée (`payments/domain/tax.ts`, `admin/src/features/compliance`) |
| **Facturation électronique DGI** | ÉCHAFAUDAGE seulement : port `EInvoicePort`, adaptateur désactivé, statuts de transmission, reprises, champs NIF et RCCM. **Aucune certification ni intégration réelle** (`docs/facturation-electronique.md`) |
| Mandat d'encaissement / validation BCEAO, test d'intrusion OWASP | hors code (`docs/conformite-hors-code.md`) |
| Grand livre immuable | non modifié par le code, **aucune garde en base** (NON REVÉRIFIÉ) |
| Commission et frais isolés au grand livre | PARTIEL (NON REVÉRIFIÉ) : seul le net est tracé ; devise « XOF » codée en dur dans des écouteurs |

L'exemple de calcul de la section 9.3 (50 000 − 1 250 − 5 000 = **43 750**) est correct dans la formule et repris par un test (NON REVÉRIFIÉ depuis le 18/11).

## 4. Paiements (section 9 et BE-04/05)

- Fournisseurs : Paystack et Pixel Innov ; aucun agrégateur de secours, et aucune bascule sur panne d'exécution trouvée (NON REVÉRIFIÉ, BE-04).
- **Sondage des paiements en attente** : IMPLÉMENTÉ (`PollPendingPaymentsUseCase`). **Rejeu des webhooks depuis l'Admin** : IMPLÉMENTÉ. Événement `invoice.payment_failed` de Paystack : reconnu. `subscription.disable` : non reconnu.
- **Prélèvement automatique de la carte** : un refus (immédiat ou constaté après coup) est compté sur la carte, classé (définitif, provision insuffisante, passager) et la carte est oubliée au seuil (1, 2 ou 3 échecs consécutifs selon le motif) ; l'entreprise reçoit un message, et un lien de paiement prend le relais sans ouvrir la période de grâce. Voir `payments/domain/card-failure.ts`, `record-saved-card-failure.use-case.ts`, `handle-saved-card-charge-failed.use-case.ts`. Le motif transmis par Paystack n'est pas documenté de façon exhaustive : les motifs non reconnus comptent comme passagers.
- **Remboursements (9.5)** : le circuit entreprise puis Admin et le remboursement partiel existent. Huit contrôles automatiques calculent une **recommandation** (approuver, refuser, revue manuelle) affichée aux décideurs, jamais une exécution automatique ; seuils configurables, avec défauts de 7 jours, 20 % de progression et 3 remboursements par an. Pas de remboursement d'abonnement (72 h) ni de formation devenue inaccessible.
- **Factures PDF numérotées** : abonnements et crédits (`FAC-`) et **ventes de formation** (`FV-AAAA-NNNNNN`, numérotation sans trou par entreprise et par année, `payments/presentation/sale-invoices.controllers.ts`), avec téléchargement côté apprenant et côté entreprise. Pas d'avoir pour un remboursement, pas de collecte du NIF de l'acheteur, pas de rétro-émission pour les ventes antérieures. Le régime « HT » produirait une facture supérieure au montant encaissé tant que le parcours de paiement n'ajoute pas la TVA : utiliser TTC.
- La numérotation des factures (SQL brut) et les lecteurs Prisma des remboursements n'ont été testés qu'avec des faux, pas contre une vraie base.

## 5. Infrastructure et déploiement (sections 3.3, 15, 19.1)

La version du 18 novembre disait « rien de déployable dans le dépôt » : c'est **périmé**.

- **Conteneurs** : `deploy/docker/Dockerfile.backend` et `Dockerfile.next`, `deploy/docker-compose.yml` avec `docker-compose.traefik.yml` (Traefik du serveur) ; variante Caddy dans `deploy/caddy`.
- **Déploiement** : `.github/workflows/deploy.yml` construit cinq images, les pousse sur GHCR puis met à jour le serveur par SSH. Le schéma de base est synchronisé avant le redémarrage par le service `migrate` (`prisma db push` sans perte de données autorisée) ; l'échec arrête le déploiement. Vérification post-déploiement : `deploy/smoke-test.sh` (API, sitemap d'une entreprise de démo, trois fronts).
- **Sauvegardes** : `deploy/backup/backup.sh` et `restore.sh` (chiffrées, rotation). **Le volume `uploads_data` des fichiers téléversés n'est pas couvert**, et aucun test de restauration n'a été fait.
- **Migrations Prisma** : il n'y a pas de dossier de migrations. Voie proposée, non appliquée : `docs/migrations-prisma.md`.
- **Surveillance** : Sentry côté backend et frontends admin et business (`shared/observability/sentry.ts`, `instrumentation*.ts`) ; clé non renseignée par défaut.
- **Files** : BullMQ pour les notifications et les rappels (inscriptions). La génération IA asynchrone s'exécute **dans le processus du backend**, pas dans BullMQ (une seule instance supportée). Traduction IA, PDF et transcodage : non revérifiés. Pas de WebSocket (3.1).
- **Absents ou non évidents** : infrastructure AWS (CloudFront, EventBridge) ; stockage S3 non configuré en production ; CI de qualité (le workflow a été supprimé à la demande du propriétaire, il ne reste que `deploy.yml` et `e2e.yml` manuel).

## 6. Qualité logicielle et tests (sections 13, 14, 19)

| Point | État |
| --- | --- |
| Backend : 4 couches, ports et façades, domaine pur, `dependency-cruiser` | IMPLÉMENTÉ ; `pnpm arch:check` (à la racine) sans violation au 2026-12-03 |
| TypeScript strict, ESLint, Prettier | IMPLÉMENTÉ ; beaucoup de fichiers antérieurs ne sont pas formatés selon Prettier |
| Hooks Husky / commitlint | IMPLÉMENTÉ : dossier `.husky` avec `pre-commit` et `commit-msg` (efficacité non revérifiée) |
| Tests backend | 278 suites et 2641 tests Jest au 2026-12-03 ; seuil de couverture de 80 % configuré, **couverture non mesurée** ; 2 fichiers d'intégration (`backend/test`) |
| Tests front (Vitest) | business 216, learning 164, admin 200 dont 6 en échec au moment de la mesure (dictionnaires i18n Admin en cours de rédaction) ; environnement node, pas de Testing Library |
| **E2E Playwright et accessibilité** | PRÉSENT : `e2e/` (parcours admin et business, contrôles d'accessibilité), workflow manuel `e2e.yml`, non bloquant. Je ne les ai pas lancés |
| k6, OWASP ZAP, tests de contrat des fournisseurs | ABSENT (NON REVÉRIFIÉ) |
| Un schéma PostgreSQL par module, Storybook, client API généré | ABSENT (NON REVÉRIFIÉ) |
| Polices | Les trois fronts embarquent des polices locales latines et cyrilliques ; l'écran n'a pas de police arabe ni chinoise dédiée (repli système). Seuls les **PDF** embarquent Noto arabe et chinois |
| `prefers-reduced-motion` | présent dans `learning` ; admin et business non revérifiés |
| Erreurs de typage des specs backend | corrigées dans assessments, certificates et enrollments (voir section 9) |

**Écart voulu, à connaître** : le cahier (13.3) demande un monorepo avec `packages/ui`, `api-client`, `i18n`, `config` partagés. L'exigence du propriétaire dès l'étape 01 est l'inverse (aucune ressource partagée entre deux composants). Les composants UI sont donc dupliqués entre `admin`, `business` et `learning`. À arbitrer explicitement.

## 7. Recette (section 19.2)

Les parcours sont en grande partie réalisables par le code mais aucun n'est prouvé de bout en bout : le script `backend/test/e2e-smoke.mjs` et les tests Playwright manuels couvrent une partie. Aucun test automatisé pour : échec de renouvellement réel, reversement, remboursement de bout en bout, bascule de fournisseur, paiement hors plateforme, session Meet réelle. Le PDF d'un certificat en arabe est maintenant géré (vérifié par un rendu de test). Restent **hors de portée du dépôt** : tests d'utilisabilité (SUS 80), vidéo 360 p sur réseau mobile avec filigrane, test d'intrusion.

## 8. Section 16 (idées V1/V2) et section 18.2 (questions ouvertes)

NON REVÉRIFIÉ depuis le 18 novembre : seul l'essai gratuit (`trialDays`, PROP-26) était présent, le SMS partiellement (PROP-22). WhatsApp existe maintenant comme passerelle générique. La génération de contenu par IA (plan, modules, quiz, examen, couverture, ressources PDF) n'est pas dans le cahier : elle est ajoutée au-delà de la liste PROP. Les questions Q1 à Q7 du 18.2 restent des décisions à prendre.

## 9. Fiabilité de cette mise à jour

- Ce document ne remplace pas un audit complet : il corrige les écarts dont l'état a changé et signale ce qui n'a pas été relu.
- **Aucun test contre de vrais services** : Paystack (prélèvement, webhooks), Google OAuth, WhatsApp, fournisseur d'images, OpenRouter via le script `pnpm test:ai-live` (non lancé, clé du serveur nécessaire), base de production (numérotation des factures, filtres JSON).
- **Aucune validation visuelle dans un navigateur** des écrans ajoutés (éditeur de questions, suivi de progression IA, favicons, tableau de bord apprenant, formulaires de paramètres).
- Dette de typage : `npx tsc --noEmit` dans `backend` rendait des erreurs uniquement dans des fichiers de spec. Celles de assessments, certificates et enrollments sont corrigées (la cause commune dans certificates était `DEFAULT_DESIGN.signatories` typé `readonly []` par `as const`). Au moment de la mesure, restaient deux erreurs dans `ai-translation` (specs en cours de modification par un autre chantier).
- Chiffres de tests mesurés le 2026-12-03 ; ils bougent avec les chantiers en cours.

## 10. Ordre de traitement recommandé

1. **Valider avec de vrais services** (ce qui est codé mais jamais éprouvé) : Paystack (prélèvement, échec, webhooks), Google OAuth, WhatsApp, OpenRouter (`pnpm test:ai-live`), génération d'images ; puis recette visuelle dans un navigateur.
2. **Exploitation** : sauvegarde du volume `uploads_data`, test de restauration, stockage S3 en production, clé Sentry, décider du passage aux migrations Prisma (`docs/migrations-prisma.md`), remettre une CI de qualité.
3. **Interface Admin** : traduire les écrans (pas seulement le menu) et inverser le CSS en RTL.
4. **Finances** : régime TVA « HT » dans le parcours de paiement, avoirs de remboursement, NIF de l'acheteur, intégration DGI réelle, bascule de fournisseur de paiement, règle crédits/mots.
5. **Produit** : seuil de visionnage (ENT-25), dépublication depuis la supervision (ADM-29), filigrane vidéo, qualité vidéo adaptative (décision AWS/CDN).
6. **Décisions du propriétaire** : `packages/ui` partagé ou non, réactivation de la 2FA obligatoire en production, aspects juridiques (BCEAO, TVA, RGPD, test d'intrusion).
