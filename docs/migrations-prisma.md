# Passer aux migrations Prisma versionnées (proposition, non appliquée)

## Situation actuelle

- Il n'y a pas de dossier `backend/prisma/migrations`. Le schéma est synchronisé par `prisma db push`.
- Le service `migrate` du déploiement exécute `prisma db push --skip-generate` sans `--accept-data-loss`
  (voir `deploy/README.md`). Un changement destructif bloque le déploiement.
- Limites de `db push` : aucun historique, aucun SQL relu avant l'application, pas de retour arrière,
  et les renommages sont vus comme une suppression suivie d'une création.

## Voie recommandée : baseline puis `migrate deploy`

À faire une seule fois, sur une copie de la base de production restaurée (jamais directement sur la prod).

1. Sauvegarder la base : `deploy/backup/backup.sh`, puis restaurer le dump dans une base `saas_lms_baseline`.
2. Générer la migration initiale à partir du schéma :
   ```
   cd backend
   mkdir -p prisma/migrations/0_init
   npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script > prisma/migrations/0_init/migration.sql
   ```
3. Vérifier que la base de production est identique au schéma : `npx prisma migrate diff --from-url "$DATABASE_URL" --to-schema-datamodel prisma/schema.prisma --exit-code` doit rendre le code 0.
4. Marquer la migration comme déjà appliquée, sur la prod (une seule fois) :
   `npx prisma migrate resolve --applied 0_init`
5. Committer `prisma/migrations` (y compris `migration_lock.toml`).
6. Changer la commande du service `migrate` (`deploy/docker/Dockerfile.backend`) : `prisma migrate deploy`.
   S'assurer que le dossier `prisma/migrations` est bien copié dans l'image (`cp -r backend/prisma /out/prisma` le fait déjà).
7. Ensuite, chaque évolution du schéma : `npx prisma migrate dev --name <description>` en local, relire le SQL généré,
   le committer avec le code.

## Précautions

- Les ajouts de valeur d'enum (`ALTER TYPE ... ADD VALUE`) ne peuvent pas s'exécuter dans une transaction avec leur usage :
  les séparer en deux migrations si une même migration les utilise.
- Une colonne obligatoire ajoutée à une table non vide doit avoir un défaut, ou être créée nullable puis remplie.
- Garder `db push` pour le développement local seulement.

## Pourquoi ne pas l'avoir fait maintenant

Le baseline demande une fenêtre d'intervention sur la base de production (étape 4) et la vérification d'absence de dérive
(étape 3). Il ne doit pas être décidé sans le responsable de l'exploitation.
