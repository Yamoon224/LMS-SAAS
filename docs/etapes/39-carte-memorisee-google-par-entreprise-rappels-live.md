# Étape 39 - Carte mémorisée (ENT-03), Google Calendar par entreprise (ENT-53), rappels live (ENT-56)

**Date** : 2026-12-03
**Références** : ENT-03 (renouvellement automatique), ENT-04 (changement de plan), ENT-53, ENT-56, ENT-57.

## Audit préalable : ce qui existait déjà (le rapport de conformité est ancien)

| Point | État constaté dans le code |
| --- | --- |
| ENT-04 prorata et descente de gamme | **Déjà fait** (étape 31) : `billing-math.ts` (domaine pur, tests), aperçu `POST /business/subscription/plan-change/preview`, montée immédiate avec paiement du prorata, descente planifiée et persistée (`pendingPlanPriceId`, annulable), aperçu dans `PlanCard`. |
| ENT-03 renouvellement automatique | **Fait par lien de paiement** (étape 31) : mobile money de préférence, rappels J-7/J-3/J-1, grâce de 3 jours. Il manquait le **prélèvement de carte**. |
| ENT-57 pointage manuel | **Déjà fait** (étape 38) : `GET/POST /business/live-sessions/:id/attendance`, écran `SessionAttendanceDialog`, prise en compte par `IsLiveAttendanceSatisfied` (RG-08b). |
| ENT-56 .ics | Constructeur et endpoints déjà présents ; **non joint aux e-mails**. Pas de rappels programmés ni de WhatsApp. |
| ENT-53 Google | Compte de service unique de la plateforme seulement. |

## 1. Renouvellement par carte mémorisée (Paystack)

- Après un paiement d'**abonnement par carte** réussi, `PaystackGateway.verify` expose l'autorisation si Paystack la déclare réutilisable (`channel=card`, `reusable=true`). `ProcessWebhookUseCase.settlePending` la mémorise (`TenantPaymentAuthorization`, code d'autorisation **chiffré** AES-256-GCM). Un échec de mémorisation n'invalide jamais le paiement.
- À l'échéance, `RenewDueSubscriptionsUseCase` tente d'abord `ChargeSavedCardUseCase` (`POST /transaction/charge_authorization`). Le paiement est créé en `PENDING` **avant** l'appel, puis confirmé comme tout paiement (webhook `charge.success` ou sondage, re-vérification serveur RG-06), ce qui prolonge la période par les listeners existants.
- Carte absente, fournisseur non compatible, refus ou erreur réseau : le paiement de prélèvement est marqué échoué **sans événement** `payment.failed` et on **bascule sur le lien de paiement** (mobile money / carte) déjà en place. Les échecs et la période de grâce (RG-02) restent gérés par `FailRenewalUseCase`.
- Mobile money : pas de prélèvement récurrent possible, le lien à l'échéance reste le mécanisme.

API : `GET /business/billing/payment-method` (`{ card: { providerCode, last4, brand } | null }`, jamais le code), `DELETE /business/billing/payment-method` (204, oublie la carte). Permission `subscriptions.manage`. Écran : carte et bouton « Oublier la carte » dans `RenewalCard`.

## 2. Google Calendar par entreprise (OAuth 2.0)

Flux : `POST /business/google-calendar/connect` renvoie l'URL de consentement (state signé HMAC, 10 min, lié à l'entreprise **et** à l'utilisateur) -> Google redirige vers la page du front entreprise `/live-sessions/google-callback` -> la page envoie `code` et `state` à `POST /business/google-calendar/callback` (authentifié : le state doit correspondre à l'appelant, ce qui évite qu'un lien de consentement rattache le Google d'un tiers à une autre entreprise). `GET /business/google-calendar` donne l'état, `DELETE` déconnecte (révocation côté Google au mieux). Permission `live-sessions.manage`.

- Refresh token chiffré (`TenantGoogleCalendarConnection`). Scopes : `calendar.events` et `userinfo.email`.
- `GoogleCalendarVideoConferenceAdapter` crée, annule et complète les invités dans **le calendrier de l'entreprise** si elle est connectée. **Repli sur le compte de service** si : pas de connexion, identifiants OAuth de la plateforme absents, ou refresh token révoqué (`invalid_grant`, journalisé). Toute autre erreur Google remonte (pas de repli silencieux).
- Ports (`google-calendar.ports.ts`) : `GoogleCalendarClientFactoryPort`, `GoogleOAuthPort`, dépôt de connexions, signataire de state. Les tests utilisent de faux fournisseurs.
- **Configuration** (variables d'environnement ou Admin > Intégrations > Google Calendar) : `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI`. L'URI de redirection est `https://<front entreprise>/live-sessions/google-callback`, à déclarer à l'identique dans la console Google Cloud (client OAuth « application Web »). Sans ces variables, la carte « Calendrier Google » n'est pas affichée.

**Non validé contre Google** (aucun identifiant disponible) : `GoogleApisOAuthAdapter` et `GoogleApisCalendarClientFactory` n'ont pas été exécutés. À recetter avec un vrai client OAuth. Si l'application OAuth reste en mode « test » ou non vérifiée, Google limite les comptes autorisés et expire les refresh tokens après 7 jours.

## 3. Rappels de sessions live (ENT-56)

- **.ics joint** à l'e-mail d'une session planifiée et aux rappels (`SendEmailRequest.attachments`, `text/calendar`). Le fichier voyage dans la charge utile de la notification (`payload.ics`).
- **Rappels J-1 et H-1** programmés (cron 5 min, `SendLiveSessionRemindersUseCase`), règles pures dans `live-session-reminders.ts` : pas de J-1 pour une session planifiée moins de 24 h à l'avance, J-1 abandonné s'il reste moins d'une heure, rien après le début. Idempotence par réservation atomique (`reminderDayBeforeSentAt`, `reminderHourBeforeSentAt`). Compromis : un rappel réservé dont l'émission échoue n'est pas rejoué.
- Heure affichée dans le **fuseau de la session**.
- **WhatsApp** : canal `WHATSAPP`, fournisseur `WHATSAPP` au catalogue d'intégrations (`WHATSAPP_API_URL`, `WHATSAPP_API_KEY`, `WHATSAPP_SENDER_ID`), adaptateur HTTP générique (POST JSON `{to, from, message}`, Bearer) derrière `WhatsappSenderPort`. **Sans URL ni clé : désactivé**, rien n'est enfilé. Destinataire sans numéro : ignoré. Contrat d'une passerelle précise (WhatsApp Business Cloud API, Twilio...) : à adapter en remplaçant l'adaptateur. Pas de gabarits approuvés par Meta : un envoi hors fenêtre de 24 h exige un gabarit validé chez le fournisseur.

## Schéma Prisma (additif uniquement)

`TenantPaymentAuthorization` (nouveau), `TenantGoogleCalendarConnection` (nouveau), `LiveSession.reminderDayBeforeSentAt` / `reminderHourBeforeSentAt` (colonnes nullables), `NotificationChannel.WHATSAPP` (valeur d'enum). Les deux nouveaux modèles n'ont **pas de clé étrangère** vers `Tenant` (pour ne pas toucher ce modèle) : `tenantId` simple, sans suppression en cascade. À appliquer en base par `prisma db push`.

## Limites connues

- Pas de webhook d'échec propre au prélèvement de carte : un prélèvement `PENDING` jamais confirmé est expiré par le sondage existant, puis traité comme un échec de renouvellement (grâce).
- Une carte refusée n'est pas oubliée automatiquement (un refus peut être temporaire) : le lien de paiement prend le relais à chaque échéance.
- Un seul compte Google par entreprise, calendrier `primary` uniquement (colonne `calendarId` prête, pas d'écran de choix).
- Pas de test d'intégration réseau pour Paystack `charge_authorization` (testé avec `fetch` simulé).
