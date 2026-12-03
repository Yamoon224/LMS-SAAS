# Étape 39 — Accessibilité (axe) et tests de charge (k6)

**Date** : 2026-12-03
**Référence cahier des charges** : sections 13 et 14 (qualité, accessibilité WCAG 2.1 AA, performance).
**Rapport d'écarts** : `docs/RAPPORT-CONFORMITE-CDC.md` section 6 (« axe, k6, OWASP ZAP : ABSENT »). Cette étape traite **axe** et **k6** ; ZAP reste absent.

## Exigences traitées

1. Audit d'accessibilité automatisé `@axe-core/playwright` (WCAG 2.1 A + AA : `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`) sur les pages clés des trois fronts, thèmes clair et sombre (admin, business), mobile 390 px.
2. Scripts de charge k6 (smoke, charge, stress/spike, limiteur de login) et exécuteur de repli Node, k6 n'étant pas installé.

## Choix de conception

1. **Helper** `e2e/tests/a11y.helpers.ts` : `expectNoA11yViolations(page, { exclude, allowlist, label })`. Échoue sur les violations `critical`/`serious` ; `moderate`/`minor` sont journalisées (console + annotation `a11y-minor`). Chaque page écrit un rapport JSON brut (toutes gravités, avant allowlist) dans `e2e/a11y-report/` (ignoré par git). L'allowlist exige une règle, un sélecteur et une **justification** (sinon exception levée) : aucune règle n'est désactivée globalement. `setTheme(page, front, theme)` pose la clé `admin-theme` / `business-theme` lue par le script de thème. Le front `learning` n'a pas de thème sombre.
2. **Projets Playwright** `a11y-admin`, `a11y-business`, `a11y-learning` (specs `e2e/tests/a11y.<front>.spec.ts`), mêmes sessions `.auth/*.json` que les autres projets (pas de reconnexion en boucle). Navigation `domcontentloaded`, délai de 240 s par test : les serveurs de dev compilent à la demande et mettent 10 à 40 s par page sur la machine saturée.
3. **Scripts racine** : `pnpm test:a11y`, `pnpm test:load:smoke`. Variable `E2E_BASE_DOMAIN=localhost` pour ce poste.
4. **k6** (`load/k6/`) : `Host` porte surface et tenant (`demo.<d>`, `demo-backoffice.<d>`, `admin.<d>`) ; variables `K6_BASE_URL`, `K6_TENANT`, `K6_BASE_DOMAIN` ; login une seule fois dans `setup()` ; le callback `expectedStatuses` classe **429 comme attendu** (compté dans `rate_limited`), les seuils portent sur `http_req_failed < 1 %`, `server_errors < 1 %` (>= 500) et `p(95)` par endpoint sur les seules réponses 2xx. Garde-fou contre les cibles « prod ».
5. **Limiteurs du backend** : plafond global 100 req/min/IP et login 10/min/IP : depuis une seule IP, la charge est surtout rejetée en 429 ; le résultat mesure la dégradation propre (aucun 5xx), pas la capacité réelle. Voir `load/README.md`.

## Résultats accessibilité

Pages auditées : **37 rapports** (admin 10, business 14 — dont 3 login, 5 pages x 2 thèmes, mobile —, learning 13).

| Front | Pages (variantes) | Violations avant correction |
| --- | --- | --- |
| learning | accueil, catalogue, login, register, forgot-password, verify, mon apprentissage, certificats, profil + mobile accueil/catalogue/login/mon apprentissage | 0 |
| business | login (clair, sombre, mobile), tableau de bord, cours, abonnement, certificats, utilisateurs (clair + sombre), tableau de bord mobile | 0 |
| admin | login (clair, sombre, mobile), tableau de bord, entreprises, plans (clair + sombre), tableau de bord mobile | 2 `serious` |

Par gravité, avant : critical 0, **serious 2**, moderate 0, minor 0 (les deux : `color-contrast`, pastille de statut `text-success` sur fond `bg-success/10`, `/plans` et `/tenants` en thème clair). Les pages business et learning sont sans violation sans correction.

### Corrections

- `admin/src/app/globals.css` et `business/src/app/globals.css` (thème clair) : jetons `--success` 21 128 61 -> 21 101 52 (green-800) et `--warning` 180 83 9 -> 146 64 14 (amber-800). Cause racine : texte vert/ambre 700 sur fond teinté à 10 % = ratio d'environ 4,3 à 4,4 (< 4,5). Le jeton `--warning` était limite pour la même raison ; corrigé par anticipation dans les deux back-offices (business partage le composant Badge).

### Exceptions (allowlist)

Aucune.

### Non vérifié (voir limites)

La correction des jetons n'a **pas pu être revalidée par axe** : les quatre serveurs de dev se sont arrêtés avant la relance (connexion refusée sur 3001 à 3004) et je n'ai pas le droit de les redémarrer. Le calcul de contraste donne environ 6 :1 après correction. À relancer : `E2E_BASE_DOMAIN=localhost pnpm test:a11y` (admin : `/plans`, `/tenants` en clair).

## Résultats charge

Fichiers : `load/k6/{lib,smoke,load,stress,login-ratelimit}.js`, `load/node-smoke.mjs`, `load/README.md`. **k6 n'a pas été exécuté** (non installé, pas de Docker) : les scripts ne sont validés que par l'exécuteur Node qui rejoue les mêmes routes, en-têtes (`X-Forwarded-Host`) et auth.

Mesures réelles (`node load/node-smoke.mjs`, backend local de dev, machine saturée par des serveurs de dev, des tests Playwright et d'autres agents) :

| Scénario | Résultat |
| --- | --- |
| smoke, 1 VU, 6 s | 56 requêtes en 18,6 s ; `health` 18 x 200 (p50 73 ms, p95 151 ms) ; `GET /public/courses` 18 x 200 (p50 113 ms, p95 199 ms) ; `GET /public/enrollments/dashboard` authentifié 18 x 200 (p50 108 ms, p95 620 ms) ; login 201 (11,7 s sur le premier appel à froid) ; 0 erreur 5xx |
| login (rafale de 25 mauvais mots de passe) | 10 x 400 puis **15 x 429** ; 0 x 5xx : le limiteur de 10/min fonctionne |

Constats : le catalogue de démo est **vide** (`items: []`), donc `course_detail` n'a pas été exercé (le script le saute) ; un mauvais mot de passe répond **400** et non 401 (déjà noté à l'étape 34). Les scénarios `load`/`stress` du Node n'ont pas été lancés : ils auraient dépassé le plafond de 100 req/min/IP et rien appris de plus.

## Limites connues

1. **Serveurs arrêtés en cours de route** : revalidation axe des deux corrections impossible ; aucun nouveau lancement des projets complets.
2. **Sessions de test expirées** : le jeton d'accès dure 15 min et les sessions `.auth` se périment pendant de longues exécutions (échecs `/login?from=...` pris à tort pour des violations lors des premiers essais) ; le setup `learning` échoue parfois par l'interface (message « Connexion impossible pour le moment », alors que `POST /api/auth/login` répond 200 en direct) : la session a été reconstruite à la main depuis l'API. À traiter dans une étape dédiée.
3. **axe détecte environ 30 à 40 % des problèmes** : pas de test clavier, de lecteur d'écran, de zoom 200 %, ni des pages dynamiques (lecteur de leçon, examens, dialogues ouverts).
4. **Mesures de charge non représentatives** : machine de dev saturée, un seul processus, un limiteur par IP, base quasi vide ; k6 réel (rampes, 50 à 300 VU) non exécuté.
5. `tsc` du dossier `e2e` signale l'absence des types `node` (préexistant, sans lien avec cette étape) ; `tsc` d'`admin` propre.

## Vérification

```
E2E_BASE_DOMAIN=localhost pnpm test:a11y     # 37 pages (serveurs de dev lancés, sessions .auth fraîches)
pnpm test:load:smoke                         # repli Node, ~20 s
k6 run load/k6/smoke.js                      # une fois k6 installé (voir load/README.md)
```
