# Facturation électronique (DGI) : état et reste à faire

Ce document décrit ce qui est en place dans le code et ce qu'il faut encore faire avant une vraie intégration. **Aucune conformité ni certification n'est revendiquée** : il s'agit d'un échafaudage.

## Ce qui existe

- **Facture de vente de formation** (modèle `SaleInvoice`), émise automatiquement à la confirmation d'un paiement de formation (événement `payment.succeeded`), idempotente (une facture par paiement).
- **Numérotation sans trou** par entreprise et par année : `FV-2026-000042`. Le compteur (`SaleInvoiceCounter`) est incrémenté dans la même transaction que la création de la facture ; une création qui échoue annule aussi l'incrément.
- **Montants figés à l'émission** : net (HT), TVA, taux en points de base, total TTC, mention légale. Un changement ultérieur du taux ne modifie pas les factures déjà émises.
- **Identités figées** : vendeur (raison sociale, NIF, RCCM, adresse, lus dans `Tenant.legalInfo`, saisis par l'entreprise dans ses paramètres) et acheteur (nom, e-mail, NIF de l'acheteur prévu mais non collecté aujourd'hui).
- **Port `EInvoicePort`** et adaptateur `DisabledEInvoiceAdapter` (actif par défaut, ne transmet rien). Tant qu'il est en place, les factures restent `NOT_TRANSMITTED`.
- **Statut de transmission** : `NOT_TRANSMITTED` (non transmise), `PENDING` (en attente), `ACCEPTED` (acceptée), `REJECTED` (rejetée ou abandonnée).
- **File de transmission avec reprise** : tâche planifiée toutes les 10 minutes (`PaymentsScheduler`), reprise exponentielle (5 min, 10 min, 20 min, plafonnée à 6 h), abandon (`REJECTED`) après 6 tentatives, reprise manuelle par l'Admin. Sans adaptateur actif, la tâche ne fait rien.
- **Suivi Admin** : `GET /admin/einvoices` (état de l'adaptateur, compteurs par statut, liste), `POST /admin/einvoices/:id/retransmit`.

## Ce qui reste à faire pour une vraie intégration

1. **Identifier le cadre exact applicable** : pays concernés (Côte d'Ivoire d'abord, puis les autres pays de l'UEMOA), texte réglementaire en vigueur, calendrier d'obligation, seuils éventuels, et le périmètre (facture B2C à un apprenant, B2B, reçus). À valider avec la DGI, un expert-comptable et un conseil juridique local.
2. **Obtenir la documentation officielle de l'API** : format du document (XML, JSON, norme employée), authentification, environnement de test (bac à sable), codes d'erreur. Rien dans ce dépôt ne remplace cette documentation.
3. **Écrire l'adaptateur réel** (`implements EInvoicePort`), le brancher dans `PaymentsModule` à la place de `DisabledEInvoiceAdapter` derrière une variable d'environnement, avec les secrets chiffrés comme les autres intégrations (catalogue d'intégrations).
4. **Cartographier les données** : le payload `EInvoicePayload` est un minimum (numéro, date, montants, vendeur, acheteur). Il faudra sans doute des lignes de facture, des codes de TVA, une devise normalisée, un identifiant de transaction, un code QR ou un cachet fourni par l'administration (à imprimer sur le PDF).
5. **Collecter l'identification de l'acheteur** quand elle est exigée (NIF d'un acheteur professionnel) : champ à ajouter au parcours d'achat ; `buyerTaxId` existe déjà côté base et reste vide.
6. **Valider l'identité fiscale du vendeur** : aujourd'hui le NIF et le RCCM sont des champs libres. Prévoir une validation de format et un blocage de la vente ou de la transmission si l'identité est incomplète.
7. **Gérer les avoirs** : un remboursement total ou partiel doit produire une note de crédit référencée à la facture d'origine. Non implémenté.
8. **Conservation et archivage légal** : durée de conservation, intégrité (hash, horodatage), export pour contrôle. À définir.
9. **Certification et recette** : tests avec l'administration, agrément éventuel de la solution de facturation, audit. Étape hors code.
10. **Exploitation** : alerte Admin sur les factures `REJECTED` (le tableau de bord d'alertes existe, la ligne dédiée reste à ajouter), procédure de reprise après panne, gestion des rejets définitifs (correction puis nouvelle transmission).

## Limites connues de l'échafaudage

- Le mode de TVA `EXCLUSIVE` (prix hors taxe, TVA en sus) est calculé par le domaine, mais le **parcours de paiement n'ajoute pas la TVA au montant encaissé** : le montant du paiement reste celui du prix de la formation. Utiliser `INCLUSIVE` (prix TTC) tant que le paiement n'a pas été adapté.
- Les factures déjà encaissées avant la mise en service ne sont pas rétro-émises.
- Les factures d'abonnement et de crédits (entreprise cliente de la plateforme) gardent l'ancien format `FAC-` calculé à la volée ; elles ne sont pas concernées par la transmission électronique.
