# Pipeline de génération IA : tâches, brouillon, ressources, couverture

## Tâches d'arrière-plan

Les générations longues passent par une tâche enregistrée (table `ai_generation_jobs`) :

- `POST business/courses/:courseId/ai-content/jobs/course` (tous les modules d'un plan), `jobs/module`, `jobs/outline`, `jobs/exam`
- `POST business/modules/:moduleId/ai-content/jobs/quiz`
- Réponse 202 avec la tâche (`id`, `status` QUEUED/RUNNING/DONE/FAILED, `progress`, `total`, `stepLabel`, `result`, `errorCode`, `errorMessage`).
- `GET .../jobs/:jobId` et `GET .../jobs` (10 dernières tâches de la formation).

Les endpoints synchrones existants (`outline`, `modules`, `exam`, `quiz`) restent disponibles.

Exécution dans le processus backend (pas de file externe) : les tâches appellent les cas d'usage synchrones, donc débit après succès, restitution, limitation de débit (une étape bloquée est retentée après le délai annoncé, 3 fois au plus) et modération sont identiques. Une tâche interrompue par un redémarrage est marquée en échec (`GENERATION_INTERROMPUE`) et jamais rejouée, pour ne pas débiter deux fois. Hypothèse : un seul processus backend.

## Brouillon IA et publication

Modules, leçons, quiz et examen générés reçoivent `aiDraftAt`. La publication d'une formation est REFUSÉE (409 `CONTENU_IA_NON_RELU`) tant qu'un élément est en brouillon IA.

- `GET business/courses/:courseId/ai-content/review` : modules et examen à relire.
- `POST business/courses/:courseId/ai-content/review` `{ moduleId? , exam? }` : marque comme relu (tout si vide).
- Limite : sur une formation DÉJÀ publiée, le contenu généré est visible tout de suite (le blocage ne s'applique qu'à la publication).

## Ressources téléchargeables

Avec « ressources », le texte « Ressources et exercices » est aussi rendu en PDF (pdfkit, polices Unicode partagées) et stocké sur le stockage public (volume `uploads_data`, route `/v1/assets/logos/<uuid>.pdf`). Il est rattaché au module comme leçon de type lien, `downloadAllowed`. Un échec de rendu ou de stockage n'empêche pas la création du module.

## Image de couverture

Fournisseur `AI_IMAGE` (Admin > Intégrations ; variables `AI_IMAGE_API_URL`, `AI_IMAGE_API_KEY`, `AI_IMAGE_MODEL`). Sans clé, la fonction est masquée. `POST business/ai-content/cover` `{ title, subtitle?, category? }` renvoie `{ url }` ; `GET business/ai-content/status` donne `coverAvailable`, solde et tarifs. Tarif `cover` (30 crédits par défaut) réglable dans Admin > Génération IA, débité après stockage de l'image.

## Essai réel du fournisseur (sans base de données)

La clé n'est jamais dans le dépôt. Depuis `backend/` :

```
AI_CONTENT_API_KEY=... pnpm test:ai-live
```

Variables facultatives : `AI_CONTENT_API_URL`, `AI_CONTENT_MODEL`, `AI_LIVE_LANGUAGE`. Sans clé, les essais sont ignorés. L'essai génère un plan, un module (avec PDF) et un quiz, et vérifie leur format. Il consomme quelques centimes chez le fournisseur.

## Mise en production

Le schéma a changé (modèle `AiGenerationJob`, colonnes `ai_draft_at` sur modules, leçons, quiz, examens) : appliquer avec `prisma db push` (pas de dossier de migrations) avant le déploiement du backend.
