import { vf, type SeedCourse, type SeedQuestion } from "../types";

/** Question à choix unique : `correct` est l'indice de la bonne option. */
const sc = (
  statement: string,
  options: [string, string, string, string],
  correct: number,
  explanation?: string,
): SeedQuestion => ({
  statement,
  options: options.map((label, i) => ({ label, correct: i === correct })),
  explanation,
});

/** Question à choix multiples : `correct` liste les indices des bonnes options. */
const mc = (
  statement: string,
  options: [string, string, string, string],
  correct: number[],
  explanation?: string,
): SeedQuestion => ({
  kind: "MULTIPLE_CHOICE",
  statement,
  options: options.map((label, i) => ({ label, correct: correct.includes(i) })),
  explanation,
});

const LEAN: SeedCourse = {
  title: "Lean management : traquer les gaspillages",
  subtitle: "Créer plus de valeur pour le client avec moins d'efforts, de délais et de coûts",
  description:
    "Une introduction pratique au Lean : définir la valeur du point de vue du client, repérer les huit gaspillages et fluidifier le travail. Vous apprendrez à utiliser la cartographie de flux, le kaizen et la standardisation dans n'importe quel type d'organisation.",
  category: "Management",
  level: "beginner",
  minutes: 180,
  price: 12000,
  compareAtPrice: 16000,
  objectives: [
    "Définir la valeur du point de vue du client",
    "Identifier les huit types de gaspillage dans un processus",
    "Construire une cartographie simple de la chaîne de valeur",
    "Expliquer la différence entre flux poussé et flux tiré",
    "Animer une démarche kaizen au plus près du terrain",
  ],
  requirements: ["Aucune connaissance préalable en Lean", "Avoir observé le fonctionnement d'une équipe ou d'un service"],
  modules: [
    {
      title: "Les principes du Lean",
      description: "D'où vient le Lean, ce qu'est la valeur et comment reconnaître les gaspillages.",
      minutes: 60,
      lessons: [
        {
          title: "Origines et notion de valeur",
          html: `<h3>Un système né dans l'industrie automobile</h3>
<p>Le Lean s'inspire du système de production Toyota, développé après la Seconde Guerre mondiale par Taiichi Ohno. L'idée centrale : produire exactement ce que le client demande, au moment où il le demande, sans effort inutile.</p>
<h3>Qu'est-ce que la valeur ?</h3>
<p>En Lean, la <strong>valeur</strong> est définie par le client : c'est ce pour quoi il accepte de payer. Une activité est dite <strong>à valeur ajoutée</strong> si elle transforme le produit ou le service dans un sens que le client apprécie, et si elle est faite correctement du premier coup.</p>
<h3>Les cinq principes</h3>
<ol>
<li>Définir la valeur pour le client.</li>
<li>Identifier la chaîne de valeur.</li>
<li>Faire circuler le travail sans interruption.</li>
<li>Laisser le client tirer la production.</li>
<li>Viser la perfection par l'amélioration continue.</li>
</ol>
<p>Le Lean ne s'applique pas qu'aux usines : bureaux, hôpitaux, banques et services publics l'utilisent aussi.</p>`,
        },
        {
          title: "Les huit gaspillages",
          html: `<h3>Le gaspillage, ennemi numéro un</h3>
<p>Le mot japonais <em>muda</em> désigne toute activité qui consomme des ressources sans créer de valeur pour le client. On en distingue huit familles, souvent retenues par le sigle DOWNTIME.</p>
<ul>
<li><strong>Défauts</strong> : erreurs à corriger ou à refaire.</li>
<li><strong>Surproduction</strong> : produire plus ou plus tôt que nécessaire.</li>
<li><strong>Attentes</strong> : temps morts entre deux étapes.</li>
<li><strong>Talents non utilisés</strong> : compétences des personnes inexploitées.</li>
<li><strong>Transports</strong> inutiles de produits ou de documents.</li>
<li><strong>Inventaires</strong> excessifs : stocks, dossiers en attente.</li>
<li><strong>Mouvements</strong> inutiles des personnes.</li>
<li><strong>Surtraitement</strong> : en faire plus que ce que le client demande.</li>
</ul>
<p>Dans un bureau, une demande qui attend trois jours une signature est une attente ; un rapport de vingt pages que personne ne lit est un surtraitement.</p>`,
        },
      ],
      quiz: [
        sc(
          "Selon le Lean, qui définit la valeur d'un produit ou d'un service ?",
          ["Le client", "Le directeur financier", "Le fournisseur", "L'équipe qualité"],
          0,
        ),
        sc(
          "Un dossier qui attend plusieurs jours une signature illustre quel gaspillage ?",
          ["Le surtraitement", "L'attente", "Le transport", "La surproduction"],
          1,
          "Le temps mort entre deux étapes est une attente.",
        ),
        vf(
          "Le Lean ne peut s'appliquer qu'aux usines de production.",
          false,
          "Il est utilisé aussi dans les services, les hôpitaux et les administrations.",
        ),
      ],
    },
    {
      title: "Visualiser et fluidifier le flux",
      description: "Cartographier la chaîne de valeur et passer d'un flux poussé à un flux tiré.",
      minutes: 60,
      lessons: [
        {
          title: "La cartographie de la chaîne de valeur",
          html: `<h3>Voir le processus de bout en bout</h3>
<p>La cartographie de la chaîne de valeur (<em>Value Stream Mapping</em>) représente sur une page toutes les étapes qui mènent de la demande du client à la livraison, avec les informations qui circulent.</p>
<h3>Comment la construire</h3>
<ol>
<li>Choisir une famille de produits ou de demandes.</li>
<li>Aller sur le terrain et suivre le travail réel, sans se fier aux procédures théoriques.</li>
<li>Noter pour chaque étape le temps de traitement, les attentes et les stocks.</li>
<li>Calculer le <strong>délai total</strong> et la part de temps à valeur ajoutée.</li>
<li>Dessiner la situation cible.</li>
</ol>
<p>On découvre souvent que le temps de travail effectif ne représente que 5 à 10 % du délai total : le reste est de l'attente. C'est là que se trouvent les gains les plus rapides.</p>`,
        },
        {
          title: "Flux tiré, juste-à-temps et kanban",
          html: `<h3>Pousser ou tirer ?</h3>
<p>Dans un <strong>flux poussé</strong>, chaque étape produit selon un planning et envoie son travail à la suivante, même si celle-ci n'est pas prête : cela crée des stocks et des files d'attente. Dans un <strong>flux tiré</strong>, une étape ne produit que lorsque l'étape suivante en exprime le besoin.</p>
<h3>Le juste-à-temps</h3>
<p>Le juste-à-temps consiste à fournir la bonne quantité au bon moment. Il suppose des processus fiables, car il n'y a plus de stock pour masquer les problèmes.</p>
<h3>Le kanban</h3>
<p>Le <em>kanban</em> (carte, en japonais) est un signal qui déclenche la production ou le réapprovisionnement. Quand une boîte de pièces est vide, la carte retourne en amont : c'est la demande de réapprovisionnement.</p>
<blockquote>Produire moins en avance, c'est découvrir plus vite ses vrais problèmes.</blockquote>`,
        },
      ],
      quiz: [
        sc(
          "Que constate-t-on souvent en cartographiant une chaîne de valeur ?",
          [
            "Le temps à valeur ajoutée est la majorité du délai",
            "Le temps à valeur ajoutée est une petite part du délai total",
            "Il n'y a jamais d'attente",
            "Tous les stocks sont nécessaires",
          ],
          1,
        ),
        sc(
          "Dans un flux tiré, une étape produit...",
          [
            "selon un planning mensuel fixe",
            "dès qu'elle a de la capacité disponible",
            "quand l'étape suivante en exprime le besoin",
            "uniquement en fin de journée",
          ],
          2,
        ),
        mc(
          "Quelles sont des conséquences d'un flux poussé ?",
          ["Des stocks en cours", "Des files d'attente", "Un délai plus court garanti", "Une livraison toujours juste à temps"],
          [0, 1],
        ),
      ],
    },
    {
      title: "Ancrer le Lean au quotidien",
      description: "Kaizen, gemba, standardisation et résolution de problèmes.",
      minutes: 60,
      lessons: [
        {
          title: "Kaizen et gemba",
          html: `<h3>Améliorer un peu, tout le temps</h3>
<p><strong>Kaizen</strong> signifie « changer pour le meilleur ». Il s'agit de petites améliorations continues, proposées par ceux qui font le travail, plutôt que de grandes réformes décidées d'en haut.</p>
<h3>Aller au gemba</h3>
<p>Le <strong>gemba</strong> est l'endroit où la valeur est créée : l'atelier, le guichet, le chantier, le bureau. Le principe est d'y aller voir plutôt que de décider à partir de rapports. Le manager observe, pose des questions et écoute, sans juger les personnes.</p>
<h3>Un rythme simple</h3>
<ul>
<li>Un tableau visuel où chacun note ses idées.</li>
<li>Un point court et régulier pour choisir une amélioration.</li>
<li>Un essai rapide, à petite échelle.</li>
<li>Une mesure du résultat, puis la généralisation si l'essai est concluant.</li>
</ul>
<p>Dix idées de quelques minutes gagnées valent souvent mieux qu'un grand projet jamais terminé.</p>`,
        },
        {
          title: "Standardiser et résoudre les problèmes",
          html: `<h3>La standardisation, base du progrès</h3>
<p>Un <strong>standard</strong> décrit la meilleure façon connue d'exécuter une tâche aujourd'hui. Sans standard, impossible de mesurer une amélioration : on ne sait pas par rapport à quoi on progresse. Le standard n'est pas figé : il est révisé dès qu'une meilleure méthode est trouvée.</p>
<h3>Chercher la cause racine avec les 5 pourquoi</h3>
<p>Face à un problème, on demande « pourquoi ? » plusieurs fois de suite jusqu'à atteindre la cause profonde.</p>
<ol>
<li>La livraison est en retard. Pourquoi ? La commande a été saisie tard.</li>
<li>Pourquoi ? Le bon de commande était incomplet.</li>
<li>Pourquoi ? Le formulaire ne rend pas obligatoire la date de livraison.</li>
</ol>
<p>La solution n'est alors pas de réprimander la personne, mais de corriger le formulaire. Le Lean s'attaque au système, pas aux individus.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie kaizen ?",
          ["Arrêt de production", "Contrôle final", "Changer pour le meilleur", "Stock de sécurité"],
          2,
        ),
        sc(
          "Pourquoi un standard est-il utile à l'amélioration ?",
          [
            "Il interdit tout changement",
            "Il évite de mesurer les résultats",
            "Il remplace les formations",
            "Il sert de référence pour mesurer les progrès",
          ],
          3,
        ),
        vf(
          "La méthode des 5 pourquoi cherche d'abord le coupable pour le sanctionner.",
          false,
          "Elle cherche la cause racine, généralement dans le système.",
        ),
      ],
    },
  ],
  exam: [
    sc("Dans la logique du Lean, une activité est à valeur ajoutée si...", ["Elle occupe beaucoup de personnes", "Le client accepte de la payer", "Elle est demandée par la direction", "Elle est exigée par une procédure"], 1),
    sc("Produire plus ou plus tôt que nécessaire correspond à...", ["La surproduction", "Le transport", "Le défaut", "L'attente"], 0),
    vf("Les talents non utilisés font partie des huit gaspillages du Lean.", true),
    sc("À quoi sert la cartographie de la chaîne de valeur ?", ["À calculer les salaires", "À voir le processus de bout en bout et repérer les attentes", "À remplacer les clients", "À planifier les congés"], 1),
    sc("Quel est le rôle d'un signal kanban ?", ["Mesurer la satisfaction", "Déclencher le réapprovisionnement ou la production", "Archiver les documents", "Sanctionner les retards"], 1),
    mc("Quelles pratiques relèvent du kaizen ?", ["Petites améliorations proposées par les équipes", "Essais rapides à petite échelle", "Réformes imposées sans consulter le terrain", "Mesure des résultats après l'essai"], [0, 1, 3]),
    sc("Que signifie « aller au gemba » ?", ["Aller voir sur le lieu où la valeur est créée", "Partir en séminaire", "Consulter uniquement les tableaux de bord", "Auditer la comptabilité"], 0),
    sc("Dans la méthode des 5 pourquoi, quand s'arrête-t-on ?", ["Après exactement trois questions", "Quand on trouve un responsable", "Quand on atteint une cause racine sur laquelle agir", "Quand le manager est satisfait"], 2),
  ],
};

const SCRUM: SeedCourse = {
  title: "Scrum : piloter une équipe en mode agile",
  subtitle: "Rôles, événements et artefacts pour livrer de la valeur par petites itérations",
  description:
    "Découvrez le cadre Scrum tel que décrit dans le Scrum Guide : les trois rôles, les cinq événements et les trois artefacts. Vous apprendrez à constituer un backlog, planifier un sprint et faire progresser l'équipe à chaque rétrospective.",
  category: "Management",
  level: "intermediate",
  minutes: 240,
  price: 22000,
  objectives: [
    "Expliquer les valeurs et le fonctionnement empirique de Scrum",
    "Distinguer les rôles de Product Owner, Scrum Master et développeurs",
    "Construire et ordonner un product backlog",
    "Planifier un sprint avec un objectif clair",
    "Animer une revue de sprint et une rétrospective utiles",
  ],
  requirements: ["Avoir participé à un projet d'équipe", "Notions de base de gestion de projet"],
  modules: [
    {
      title: "Le cadre Scrum",
      description: "Les principes agiles, l'empirisme et les trois rôles de Scrum.",
      minutes: 80,
      lessons: [
        {
          title: "Agilité et empirisme",
          html: `<h3>Pourquoi l'agilité ?</h3>
<p>Dans un environnement incertain, un plan détaillé établi au départ devient vite caduc. Le Manifeste agile, publié en 2001, privilégie les individus et leurs interactions, un produit fonctionnel, la collaboration avec le client et l'adaptation au changement.</p>
<h3>Scrum, un cadre léger</h3>
<p><strong>Scrum</strong> est un cadre de travail qui aide des équipes à créer de la valeur de façon adaptative pour des problèmes complexes. Il repose sur l'<strong>empirisme</strong> : la connaissance vient de l'expérience, et les décisions se fondent sur ce qui est observé.</p>
<h3>Les trois piliers</h3>
<ul>
<li><strong>Transparence</strong> : le travail et son avancement sont visibles de tous.</li>
<li><strong>Inspection</strong> : on examine régulièrement les résultats et la progression.</li>
<li><strong>Adaptation</strong> : on ajuste dès qu'un écart est constaté.</li>
</ul>
<p>Scrum est volontairement incomplet : il définit des règles minimales, à compléter selon le contexte.</p>`,
        },
        {
          title: "Les trois rôles",
          html: `<h3>Une équipe, trois responsabilités</h3>
<p>Une équipe Scrum est petite, généralement dix personnes au plus, et pluridisciplinaire. Elle ne comporte pas de hiérarchie interne.</p>
<ul>
<li><strong>Le Product Owner</strong> maximise la valeur du produit. Il gère le product backlog et décide de son ordre.</li>
<li><strong>Le Scrum Master</strong> est responsable de l'efficacité de l'équipe et de la bonne compréhension de Scrum. Il lève les obstacles et coache l'équipe, sans jouer le rôle de chef de projet.</li>
<li><strong>Les développeurs</strong> sont les personnes qui créent, à chaque sprint, un incrément utilisable. Ils s'organisent eux-mêmes pour le faire.</li>
</ul>
<h3>Attention aux confusions</h3>
<p>Le Product Owner est une seule personne, pas un comité. Le Scrum Master ne distribue pas les tâches. Les développeurs ne sont pas uniquement des programmeurs : ce terme désigne toute personne qui construit le produit, quelle que soit sa spécialité.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quels sont les trois piliers de Scrum ?",
          ["Vitesse, coût, qualité", "Transparence, inspection, adaptation", "Planification, contrôle, sanction", "Documentation, validation, archivage"],
          1,
        ),
        sc(
          "Qui décide de l'ordre des éléments du product backlog ?",
          ["Le Scrum Master", "Le comité de direction", "Le Product Owner", "Chaque développeur à tour de rôle"],
          2,
        ),
        vf(
          "Le Scrum Master est le chef de projet qui distribue les tâches à l'équipe.",
          false,
          "Il est un facilitateur ; les développeurs s'organisent eux-mêmes.",
        ),
      ],
    },
    {
      title: "Backlog et sprint",
      description: "Construire le backlog, planifier le sprint et suivre l'avancement quotidien.",
      minutes: 80,
      lessons: [
        {
          title: "Le product backlog et les user stories",
          html: `<h3>Une liste vivante et ordonnée</h3>
<p>Le <strong>product backlog</strong> est la liste ordonnée de tout ce qui est nécessaire pour améliorer le produit. Il n'est jamais figé : le Product Owner le met à jour en fonction des retours des utilisateurs et du marché.</p>
<h3>Rédiger une user story</h3>
<p>Une <em>user story</em> décrit un besoin du point de vue de l'utilisateur, sous la forme : « En tant que [type d'utilisateur], je veux [fonction] afin de [bénéfice] ».</p>
<blockquote>En tant que cliente, je veux suivre ma commande afin de savoir quand elle arrivera.</blockquote>
<h3>Les bons critères</h3>
<ul>
<li>Une story est <strong>petite</strong> : elle tient dans un sprint.</li>
<li>Elle est <strong>testable</strong> : on précise des critères d'acceptation.</li>
<li>Elle est <strong>estimée</strong> par l'équipe, souvent en points de complexité.</li>
</ul>
<p>Les éléments en haut du backlog sont plus détaillés que ceux du bas : on affine progressivement ce qui va être réalisé prochainement.</p>`,
        },
        {
          title: "Planification du sprint et mêlée quotidienne",
          html: `<h3>Le sprint</h3>
<p>Le <strong>sprint</strong> est une itération de durée fixe, d'un mois au maximum, souvent de deux semaines. Un nouveau sprint démarre dès la fin du précédent. Pendant un sprint, l'objectif ne change pas.</p>
<h3>La planification</h3>
<p>Lors du <em>sprint planning</em>, l'équipe répond à trois questions : pourquoi ce sprint est-il utile (l'<strong>objectif de sprint</strong>), que peut-on réaliser, et comment va-t-on s'y prendre. Les éléments retenus constituent le <em>sprint backlog</em>.</p>
<h3>La mêlée quotidienne</h3>
<p>La <strong>mêlée quotidienne</strong> (<em>Daily Scrum</em>) dure au maximum 15 minutes, à la même heure et au même endroit. Les développeurs font le point sur la progression vers l'objectif de sprint et adaptent leur plan pour les 24 heures suivantes.</p>
<p>Ce n'est pas un compte rendu au manager : c'est un moment de coordination pour l'équipe, par l'équipe.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle est la durée maximale d'un sprint ?",
          ["Une semaine", "Un mois", "Un trimestre", "Six mois"],
          1,
        ),
        mc(
          "Quelles caractéristiques doit avoir une bonne user story ?",
          ["Elle est petite", "Elle est testable", "Elle est écrite uniquement par le Scrum Master", "Elle exprime un bénéfice pour l'utilisateur"],
          [0, 1, 3],
        ),
        sc(
          "Quelle est la durée maximale de la mêlée quotidienne ?",
          ["5 minutes", "15 minutes", "45 minutes", "2 heures"],
          1,
        ),
      ],
    },
    {
      title: "Livrer et s'améliorer",
      description: "Incrément, définition de terminé, revue de sprint et rétrospective.",
      minutes: 80,
      lessons: [
        {
          title: "L'incrément et la définition de terminé",
          html: `<h3>Un incrément utilisable</h3>
<p>À chaque sprint, l'équipe produit un <strong>incrément</strong> : une avancée concrète vers l'objectif du produit, utilisable et conforme à la définition de terminé. Plusieurs incréments peuvent être livrés dans un même sprint.</p>
<h3>La définition de terminé</h3>
<p>La <strong>définition de terminé</strong> (<em>Definition of Done</em>) est une description partagée de la qualité attendue. Un élément qui ne la respecte pas n'est pas considéré comme fini et retourne dans le backlog.</p>
<p>Exemple pour une fonctionnalité :</p>
<ul>
<li>le code est relu par un pair ;</li>
<li>les tests automatiques passent ;</li>
<li>la documentation utilisateur est mise à jour ;</li>
<li>le Product Owner a validé les critères d'acceptation.</li>
</ul>
<p>Sans définition commune, chacun juge « fini » à sa manière, et la dette cachée s'accumule : ce qui paraît terminé doit encore être corrigé plus tard, à plus grand coût.</p>`,
        },
        {
          title: "Revue de sprint et rétrospective",
          html: `<h3>La revue de sprint</h3>
<p>En fin de sprint, l'équipe présente l'incrément aux parties prenantes. C'est une séance de travail, pas une simple démonstration : on recueille des retours et on adapte le product backlog en conséquence.</p>
<h3>La rétrospective</h3>
<p>La <strong>rétrospective de sprint</strong> a lieu après la revue. Elle porte sur l'équipe elle-même : ses personnes, ses relations, ses processus et ses outils. Elle se conclut par des actions concrètes d'amélioration, à intégrer dès le sprint suivant.</p>
<h3>Un format simple</h3>
<ol>
<li>Ce qui s'est bien passé.</li>
<li>Ce qui a posé problème.</li>
<li>Les idées d'amélioration.</li>
<li>Les une ou deux actions retenues, avec un responsable.</li>
</ol>
<p>Une rétrospective sans action suivie est une discussion de plus. Les meilleures équipes n'en retiennent que peu, mais les appliquent vraiment.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que devient un élément qui ne respecte pas la définition de terminé ?",
          ["Il est livré quand même", "Il retourne dans le product backlog", "Il est supprimé définitivement", "Il est caché au client"],
          1,
        ),
        sc(
          "Sur quoi porte la rétrospective de sprint ?",
          ["Sur la manière de travailler de l'équipe", "Sur le budget annuel", "Sur le recrutement", "Sur la stratégie de l'entreprise"],
          0,
        ),
        vf(
          "La revue de sprint est l'occasion de recueillir des retours des parties prenantes.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc("Sur quoi repose Scrum ?", ["Sur un plan détaillé fixé au départ", "Sur l'empirisme", "Sur la hiérarchie", "Sur la documentation exhaustive"], 1),
    sc("Qui est responsable de l'efficacité de l'équipe Scrum et de la compréhension du cadre ?", ["Le Product Owner", "Le Scrum Master", "Le client", "Le sponsor"], 1),
    sc("Qui maximise la valeur du produit et gère le backlog ?", ["Le Product Owner", "Les développeurs", "Le Scrum Master", "Le comité de pilotage"], 0),
    vf("L'objectif de sprint peut être modifié librement chaque jour.", false, "L'objectif reste stable pendant le sprint ; seul le périmètre peut être renégocié."),
    sc("Que signifie « En tant que cliente, je veux... afin de... » ?", ["Une règle de sécurité", "Une user story", "Un rapport d'incident", "Un contrat"], 1),
    mc("Quels événements font partie de Scrum ?", ["Le sprint", "La rétrospective de sprint", "Le comité de validation hebdomadaire", "La mêlée quotidienne"], [0, 1, 3]),
    sc("À quoi sert la définition de terminé ?", ["À fixer les salaires", "À partager une même exigence de qualité", "À réduire le nombre de réunions", "À remplacer le backlog"], 1),
    sc("Quel est le résultat concret attendu à la fin de chaque sprint ?", ["Un cahier des charges", "Un incrément utilisable", "Un organigramme", "Un budget"], 1),
  ],
};

const KANBAN: SeedCourse = {
  title: "Kanban : visualiser et fluidifier le travail",
  subtitle: "Un tableau, des limites et des mesures pour livrer plus vite et plus régulièrement",
  description:
    "Apprenez à mettre en place un système Kanban dans une équipe : construire le tableau, limiter le travail en cours, suivre les délais et améliorer le flux. Une méthode simple, applicable aux équipes techniques comme aux services administratifs.",
  category: "Management",
  level: "beginner",
  minutes: 150,
  objectives: [
    "Construire un tableau Kanban fidèle au processus réel",
    "Appliquer une limite de travail en cours (WIP)",
    "Mesurer le délai de traitement et le débit",
    "Définir des règles explicites pour chaque colonne",
  ],
  requirements: ["Aucun prérequis technique", "Une équipe ou un flux de travail à observer"],
  modules: [
    {
      title: "Visualiser le travail",
      description: "Origines, tableau Kanban et cartes de travail.",
      minutes: 50,
      lessons: [
        {
          title: "Qu'est-ce que Kanban ?",
          html: `<h3>Une méthode d'amélioration progressive</h3>
<p>Kanban est une méthode de gestion du flux de travail inspirée du Lean. Contrairement à d'autres approches, elle ne demande pas de changer les rôles ni la structure de l'équipe au départ : on part de la situation actuelle et on l'améliore pas à pas.</p>
<h3>Les principes de départ</h3>
<ul>
<li>Commencer par ce que l'on fait aujourd'hui.</li>
<li>S'accorder pour poursuivre des changements progressifs et évolutifs.</li>
<li>Respecter les rôles, responsabilités et titres actuels.</li>
<li>Encourager le leadership à tous les niveaux.</li>
</ul>
<h3>Les pratiques essentielles</h3>
<ol>
<li>Visualiser le flux de travail.</li>
<li>Limiter le travail en cours.</li>
<li>Gérer le flux.</li>
<li>Rendre explicites les règles.</li>
<li>Mettre en place des boucles de retour.</li>
<li>Améliorer en collaboration.</li>
</ol>
<p>Ces pratiques s'appliquent à un service client, une équipe de maintenance ou un cabinet comptable.</p>`,
        },
        {
          title: "Construire son tableau",
          html: `<h3>Des colonnes qui reflètent la réalité</h3>
<p>Le tableau Kanban représente les étapes que traverse un travail, de sa demande à sa livraison. Un tableau de base comporte trois colonnes : <em>À faire</em>, <em>En cours</em>, <em>Terminé</em>. On l'enrichit ensuite avec les vraies étapes : analyse, réalisation, relecture, validation.</p>
<h3>Une carte par élément de travail</h3>
<p>Chaque carte représente une unité de travail : une demande client, un dossier, une réparation. Elle indique au minimum un titre, la personne qui s'en occupe et la date d'entrée. On peut ajouter une couleur par type de demande ou une marque pour les urgences.</p>
<h3>Conseils pratiques</h3>
<ul>
<li>Placer le tableau là où toute l'équipe le voit, au mur ou sur un outil partagé.</li>
<li>Faire bouger les cartes chaque jour, au fil du travail.</li>
<li>Ne pas créer de colonne qui ne correspond à aucune étape réelle.</li>
</ul>
<p>Le tableau doit rendre visibles les blocages : une carte immobile pendant une semaine est un signal à traiter.</p>`,
        },
      ],
      quiz: [
        sc(
          "Par quoi commence-t-on quand on met en place Kanban ?",
          ["Par un changement complet de l'organigramme", "Par ce que l'on fait aujourd'hui", "Par l'achat d'un logiciel", "Par le licenciement des responsables"],
          1,
        ),
        sc(
          "Que représente une carte sur un tableau Kanban ?",
          ["Un employé", "Une unité de travail", "Un budget", "Une réunion"],
          1,
        ),
        mc(
          "Quelles sont des pratiques essentielles de Kanban ?",
          ["Visualiser le flux", "Limiter le travail en cours", "Cacher les règles de fonctionnement", "Améliorer en collaboration"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Limiter le travail en cours",
      description: "La limite de WIP, les règles explicites et la gestion des goulots.",
      minutes: 50,
      lessons: [
        {
          title: "La limite de WIP",
          html: `<h3>Commencer moins, finir plus</h3>
<p>Le <strong>WIP</strong> (<em>Work In Progress</em>) est le nombre d'éléments de travail commencés mais pas terminés. Quand une équipe en commence trop, chacun jongle entre plusieurs tâches, les délais s'allongent et la qualité baisse.</p>
<h3>Poser une limite</h3>
<p>On fixe un nombre maximal de cartes par colonne ou pour l'ensemble du tableau. Quand la limite est atteinte, on ne démarre rien de nouveau : on aide à terminer ce qui est en cours.</p>
<h3>La loi de Little</h3>
<p>Elle relie trois grandeurs : <strong>délai moyen = travail en cours / débit moyen</strong>. Avec 12 éléments en cours et un débit de 4 éléments par semaine, le délai moyen est de 3 semaines. Pour raccourcir le délai sans travailler plus vite, on réduit le WIP.</p>
<p>Une limite de départ simple : un nombre de cartes égal au nombre de personnes, puis on ajuste selon les observations.</p>`,
        },
        {
          title: "Règles explicites et goulots d'étranglement",
          html: `<h3>Écrire les règles du jeu</h3>
<p>Une <strong>règle explicite</strong> est une règle visible de tous, affichée sur le tableau : qui peut déplacer une carte, quand une carte est prête à passer à l'étape suivante, comment on traite une urgence. On parle souvent de « critères de sortie » par colonne.</p>
<h3>Repérer le goulot</h3>
<p>Quand une colonne se remplit pendant que la suivante est vide, on est face à un <strong>goulot d'étranglement</strong> : l'étape la plus lente limite le débit de tout le système. Les limites de WIP le rendent visible plus vite.</p>
<h3>Comment réagir</h3>
<ul>
<li>Aider l'étape saturée plutôt que d'alimenter encore la file.</li>
<li>Simplifier ou standardiser le travail à cette étape.</li>
<li>Ajouter de la capacité seulement en dernier recours.</li>
</ul>
<p>Accélérer une étape qui n'est pas le goulot n'améliore pas le débit global : cela ne fait qu'allonger la file devant le goulot.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que fait-on quand la limite de WIP d'une colonne est atteinte ?",
          ["On démarre quand même de nouvelles cartes", "On aide à terminer le travail en cours", "On supprime la limite", "On met le tableau de côté"],
          1,
        ),
        sc(
          "D'après la loi de Little, quel est le délai moyen avec 12 éléments en cours et un débit de 4 par semaine ?",
          ["1 semaine", "3 semaines", "8 semaines", "48 semaines"],
          1,
          "Délai = 12 / 4 = 3 semaines.",
        ),
        vf(
          "Accélérer une étape qui n'est pas le goulot d'étranglement augmente le débit global.",
          false,
          "Le débit reste limité par l'étape la plus lente.",
        ),
      ],
    },
    {
      title: "Mesurer et améliorer le flux",
      description: "Délai, débit, diagramme de flux cumulé et revues régulières.",
      minutes: 50,
      lessons: [
        {
          title: "Les indicateurs du flux",
          html: `<h3>Trois mesures de base</h3>
<ul>
<li><strong>Le délai de traitement</strong> (<em>lead time</em>) : durée entre l'arrivée d'une demande et sa livraison.</li>
<li><strong>Le temps de cycle</strong> : durée entre le début du travail effectif et sa fin.</li>
<li><strong>Le débit</strong> (<em>throughput</em>) : nombre d'éléments terminés par période.</li>
</ul>
<h3>Le diagramme de flux cumulé</h3>
<p>Ce graphique empile, jour après jour, le nombre de cartes arrivées à chaque étape. L'écart vertical entre deux courbes indique le travail en cours ; l'écart horizontal indique le délai. Une bande qui s'élargit signale un goulot.</p>
<h3>Prévoir avec des données</h3>
<p>Avec l'historique des délais, on peut répondre à un client par une fourchette fiable, par exemple : « 85 % de nos demandes de ce type sont traitées en moins de 6 jours ». Cela vaut mieux qu'une estimation à l'intuition.</p>
<p>Mesurer sert à améliorer le système, pas à classer les personnes.</p>`,
        },
        {
          title: "Cadences et boucles de retour",
          html: `<h3>Des rendez-vous réguliers</h3>
<p>Kanban prévoit des moments de revue, appelés <em>cadences</em>, pour garder le système sous contrôle sans réunions inutiles.</p>
<ul>
<li><strong>Le point quotidien debout</strong> devant le tableau, de 10 à 15 minutes : on regarde les cartes de droite à gauche, en commençant par celles qui sont le plus près d'être terminées, et on traite les blocages.</li>
<li><strong>La revue du flux</strong>, chaque semaine ou toutes les deux semaines : on examine délais, débit et goulots.</li>
<li><strong>La revue de livraison</strong> avec les clients, pour vérifier que l'on répond à leurs besoins.</li>
</ul>
<h3>Une amélioration expérimentale</h3>
<p>Après chaque revue, l'équipe choisit un changement modeste, par exemple modifier une limite de WIP ou clarifier un critère de sortie. Elle l'applique pendant quelques semaines et regarde si les mesures évoluent dans le bon sens. Si non, elle revient en arrière sans drame.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que mesure le délai de traitement (lead time) ?",
          ["Le temps de pause de l'équipe", "La durée entre l'arrivée de la demande et sa livraison", "Le nombre de cartes sur le tableau", "Le coût d'une carte"],
          1,
        ),
        sc(
          "Dans le point quotidien, par quelles cartes commence-t-on généralement ?",
          ["Les plus récentes", "Les plus proches d'être terminées", "Les plus petites", "Celles du manager"],
          1,
        ),
        sc(
          "À quoi servent les mesures de flux ?",
          ["À classer les personnes", "À sanctionner les retards", "À améliorer le système de travail", "À remplacer les clients"],
          2,
        ),
      ],
    },
  ],
  exam: [
    sc("Kanban demande-t-il de changer les rôles dès le départ ?", ["Oui, toujours", "Non, on part de l'existant", "Oui, pour nommer un chef de projet", "Oui, pour supprimer les managers"], 1),
    sc("Quel est l'intérêt principal de visualiser le travail ?", ["Décorer les locaux", "Rendre visibles l'avancement et les blocages", "Remplacer les réunions de direction", "Augmenter le nombre de tâches"], 1),
    vf("Limiter le WIP aide généralement à raccourcir les délais.", true),
    sc("Quelle formule exprime la loi de Little ?", ["Délai = débit x WIP", "Délai = WIP / débit", "Délai = débit / WIP", "Délai = WIP + débit"], 1),
    sc("Qu'est-ce qu'un goulot d'étranglement ?", ["L'étape la plus lente qui limite le débit", "Le membre le plus expérimenté", "La colonne Terminé", "Une carte urgente"], 0),
    mc("Quelles informations peuvent figurer sur une règle explicite de colonne ?", ["Les critères de sortie", "Qui peut déplacer la carte", "Le salaire de l'équipe", "La façon de traiter une urgence"], [0, 1, 3]),
    sc("Que montre une bande qui s'élargit sur un diagramme de flux cumulé ?", ["Un goulot d'étranglement", "Une baisse du WIP", "Une équipe plus rapide", "Un client satisfait"], 0),
    sc("Quelle est une bonne façon d'introduire un changement dans Kanban ?", ["L'imposer d'un coup partout", "Tester un petit changement et observer les mesures", "L'appliquer sans mesurer", "Attendre un audit externe"], 1),
  ],
};

const PROCESSUS: SeedCourse = {
  title: "Cartographier et optimiser ses processus",
  subtitle: "Décrire le travail réel, mesurer sa performance et le simplifier",
  description:
    "Une méthode pas à pas pour représenter un processus, repérer ses points faibles et le redessiner. Vous utiliserez des notations simples, des indicateurs de performance et une démarche de conduite du changement pour que les améliorations tiennent dans la durée.",
  category: "Management",
  level: "intermediate",
  minutes: 210,
  price: 18000,
  compareAtPrice: 24000,
  objectives: [
    "Définir un processus avec ses entrées, ses sorties et son propriétaire",
    "Représenter un processus sous forme de logigramme",
    "Choisir des indicateurs pertinents de performance",
    "Repérer les ruptures, doublons et validations inutiles",
    "Déployer un processus redessiné avec l'adhésion des équipes",
  ],
  requirements: ["Connaître le fonctionnement d'un service ou d'une équipe", "Savoir utiliser un tableur ou un outil de dessin simple"],
  modules: [
    {
      title: "Comprendre et décrire un processus",
      description: "Définition, périmètre et représentation d'un processus.",
      minutes: 70,
      lessons: [
        {
          title: "Qu'est-ce qu'un processus ?",
          html: `<h3>Un enchaînement d'activités orienté résultat</h3>
<p>Un <strong>processus</strong> est un ensemble d'activités liées qui transforment des éléments d'entrée en éléments de sortie, au service d'un client interne ou externe. Traiter une commande, recruter une personne ou rembourser une note de frais sont des processus.</p>
<h3>La carte d'identité d'un processus</h3>
<ul>
<li><strong>La finalité</strong> : pourquoi il existe.</li>
<li><strong>Les entrées</strong> : demandes, données, matières, documents.</li>
<li><strong>Les sorties</strong> : produit, service ou décision livrés.</li>
<li><strong>Le client</strong> et les fournisseurs du processus.</li>
<li><strong>Le pilote</strong> (ou propriétaire) : la personne responsable de sa performance de bout en bout.</li>
<li><strong>Les indicateurs</strong> qui permettent de le piloter.</li>
</ul>
<h3>Trois grandes familles</h3>
<p>On distingue les processus de <em>réalisation</em> (qui créent la valeur pour le client), de <em>management</em> (stratégie, pilotage) et de <em>support</em> (ressources humaines, informatique, achats).</p>`,
        },
        {
          title: "Représenter un processus",
          html: `<h3>Observer avant de dessiner</h3>
<p>La règle d'or : décrire le processus tel qu'il est vécu, et non tel qu'il devrait être. On interroge les personnes qui exécutent les tâches, on suit un dossier réel de bout en bout et on note les contournements.</p>
<h3>Le logigramme</h3>
<p>Le <strong>logigramme</strong> (ou ordinogramme) utilise quelques symboles simples :</p>
<ul>
<li>un ovale pour le début et la fin ;</li>
<li>un rectangle pour une activité ;</li>
<li>un losange pour une décision, avec les réponses « oui » et « non » ;</li>
<li>des flèches pour l'ordre des étapes.</li>
</ul>
<h3>Les couloirs</h3>
<p>Le schéma en <em>couloirs</em> (<em>swimlane</em>) place chaque acteur sur une ligne distincte. On voit alors tous les passages de relais d'une personne ou d'un service à un autre, là où se produisent le plus souvent les retards et les pertes d'information.</p>
<p>Un bon logigramme tient sur une page et reste lisible sans explication.</p>`,
        },
      ],
      quiz: [
        sc(
          "Qui est responsable de la performance d'un processus de bout en bout ?",
          ["Le client", "Le pilote du processus", "Le fournisseur", "L'auditeur externe"],
          1,
        ),
        sc(
          "Quel symbole représente une décision dans un logigramme ?",
          ["Un ovale", "Un rectangle", "Un losange", "Une flèche"],
          2,
        ),
        vf(
          "Pour cartographier un processus, il faut décrire ce qui est prévu dans les procédures, même si la pratique est différente.",
          false,
          "On décrit d'abord la réalité vécue, puis on la compare à ce qui est prévu.",
        ),
      ],
    },
    {
      title: "Mesurer et diagnostiquer",
      description: "Indicateurs de performance et repérage des dysfonctionnements.",
      minutes: 70,
      lessons: [
        {
          title: "Les indicateurs de performance",
          html: `<h3>Mesurer ce qui compte</h3>
<p>Un indicateur est utile s'il aide à décider. On en retient peu, trois à cinq par processus, liés à la finalité.</p>
<ul>
<li><strong>Délai</strong> : temps entre la demande et la livraison.</li>
<li><strong>Qualité</strong> : taux d'erreurs, de reprises ou de réclamations.</li>
<li><strong>Coût</strong> : coût moyen de traitement d'un dossier.</li>
<li><strong>Satisfaction</strong> : avis du client interne ou externe.</li>
<li><strong>Volume</strong> : nombre de dossiers traités.</li>
</ul>
<h3>Un bon indicateur est SMART</h3>
<p>Il est spécifique, mesurable, atteignable, réaliste et défini dans le temps. Exemple : « Traiter 90 % des notes de frais en moins de 5 jours ouvrés d'ici fin juin ».</p>
<h3>Le premier état des lieux</h3>
<p>Avant d'améliorer, on mesure la situation actuelle : c'est la <strong>valeur de référence</strong>. Sans elle, impossible de prouver qu'un changement a produit un effet.</p>`,
        },
        {
          title: "Repérer les dysfonctionnements",
          html: `<h3>Où cherchent-on les pertes ?</h3>
<p>Une fois le processus dessiné, on le relit avec un regard critique. Les problèmes se cachent le plus souvent aux mêmes endroits.</p>
<ul>
<li><strong>Les passages de relais</strong> : informations perdues ou ressaisies.</li>
<li><strong>Les doublons</strong> : la même vérification faite par deux personnes.</li>
<li><strong>Les validations en cascade</strong> : trois signatures pour un risque faible.</li>
<li><strong>Les boucles de retour</strong> : dossiers renvoyés parce qu'incomplets.</li>
<li><strong>Les attentes</strong> : dossiers qui dorment dans une boîte de réception.</li>
</ul>
<h3>Trois questions utiles pour chaque étape</h3>
<ol>
<li>Cette étape apporte-t-elle quelque chose au client ?</li>
<li>Peut-on la supprimer, la regrouper ou l'automatiser ?</li>
<li>Peut-on la faire plus tôt, ou une seule fois ?</li>
</ol>
<p>On mesure aussi le temps d'attente entre les étapes : il est généralement bien plus long que le temps de travail effectif.</p>`,
        },
      ],
      quiz: [
        sc(
          "Combien d'indicateurs retient-on idéalement par processus ?",
          ["Un seul", "Trois à cinq", "Plus de vingt", "Aucun"],
          1,
        ),
        sc(
          "Pourquoi mesure-t-on la valeur de référence avant d'améliorer ?",
          ["Pour comparer ensuite et prouver l'effet des changements", "Pour fixer les salaires", "Pour éviter de former le personnel", "Pour supprimer les indicateurs"],
          0,
        ),
        mc(
          "Où trouve-t-on souvent des pertes dans un processus ?",
          ["Aux passages de relais", "Dans les doublons de vérification", "Dans le nom du processus", "Dans les validations en cascade"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Redessiner et déployer",
      description: "Concevoir le processus cible et conduire le changement.",
      minutes: 70,
      lessons: [
        {
          title: "Concevoir le processus cible",
          html: `<h3>Simplifier avant d'automatiser</h3>
<p>Automatiser un processus mal conçu ne fait que produire plus vite des erreurs. On commence donc par simplifier, puis on équipe.</p>
<h3>Les leviers de simplification</h3>
<ul>
<li><strong>Éliminer</strong> les étapes sans valeur pour le client.</li>
<li><strong>Regrouper</strong> des tâches pour réduire les passages de relais.</li>
<li><strong>Paralléliser</strong> les activités indépendantes plutôt que les enchaîner.</li>
<li><strong>Standardiser</strong> les formulaires et les critères de décision.</li>
<li><strong>Déléguer la décision</strong> au plus près du terrain pour les cas courants.</li>
</ul>
<h3>Tester avant de généraliser</h3>
<p>Le nouveau processus est d'abord expérimenté sur un périmètre limité, un site ou une équipe pilote, pendant quelques semaines. On compare les indicateurs à la valeur de référence et on corrige avant de déployer partout.</p>
<p>La documentation reste courte : une page de logigramme, une fiche de consignes et les indicateurs de suivi.</p>`,
        },
        {
          title: "Conduire le changement",
          html: `<h3>Un bon processus mal adopté ne sert à rien</h3>
<p>Beaucoup d'améliorations disparaissent au bout de quelques mois parce que les habitudes reprennent le dessus. Conduire le changement revient à préparer les personnes autant que le schéma.</p>
<h3>Quelques leviers éprouvés</h3>
<ol>
<li><strong>Impliquer</strong> ceux qui exécutent le processus dès la conception : ils connaissent la réalité du terrain.</li>
<li><strong>Expliquer le pourquoi</strong> : quel problème client ou quelle difficulté interne le changement résout.</li>
<li><strong>Former</strong> concrètement, avec des cas pratiques.</li>
<li><strong>Accompagner</strong> les premières semaines, avec un référent disponible.</li>
<li><strong>Célébrer</strong> les premiers résultats mesurés.</li>
</ol>
<h3>Maintenir dans la durée</h3>
<p>Le pilote du processus suit les indicateurs chaque mois et organise une revue annuelle. Un processus n'est jamais définitif : il évolue avec les besoins des clients, les outils et la réglementation.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle est la bonne séquence d'amélioration ?",
          ["Automatiser puis simplifier", "Simplifier puis équiper", "Équiper sans simplifier", "Documenter sans changer"],
          1,
        ),
        sc(
          "Pourquoi tester le nouveau processus sur un périmètre pilote ?",
          ["Pour retarder le projet", "Pour corriger avant de généraliser", "Pour éviter de mesurer", "Pour contourner les équipes"],
          1,
        ),
        sc(
          "Quel levier aide le plus l'adoption d'un nouveau processus ?",
          ["Le tenir secret jusqu'au dernier jour", "Impliquer les personnes qui l'exécutent dès la conception", "Interdire les questions", "Supprimer la formation"],
          1,
        ),
      ],
    },
  ],
  exam: [
    sc("Un processus transforme...", ["Des entrées en sorties au service d'un client", "Un client en fournisseur", "Un budget en salaire", "Un plan en documentation"], 0),
    sc("Quel type de processus crée directement la valeur pour le client ?", ["Support", "Management", "Réalisation", "Audit"], 2),
    sc("Quel avantage apporte le schéma en couloirs ?", ["Il masque les acteurs", "Il montre les passages de relais entre acteurs", "Il supprime les décisions", "Il remplace les indicateurs"], 1),
    vf("Un indicateur SMART est défini dans le temps.", true),
    mc("Quels indicateurs peuvent suivre un processus de traitement des commandes ?", ["Le délai de livraison", "Le taux de réclamations", "La couleur des classeurs", "Le coût de traitement par commande"], [0, 1, 3]),
    sc("Quelle est la limite d'automatiser un processus mal conçu ?", ["Cela réduit toujours les coûts", "Cela produit plus vite des erreurs", "Cela supprime les clients", "Cela remplace le pilote"], 1),
    sc("Parmi ces leviers, lequel permet de réduire les passages de relais ?", ["Multiplier les validations", "Regrouper des tâches", "Allonger le formulaire", "Ressaisir les données"], 1),
    vf("Un processus, une fois redessiné, ne doit plus jamais évoluer.", false, "Il doit être revu régulièrement selon les besoins et le contexte."),
  ],
};

const PDCA: SeedCourse = {
  title: "Qualité et amélioration continue : PDCA et ISO 9001",
  subtitle: "Mettre en place une démarche qualité simple et durable dans votre organisation",
  description:
    "Maîtrisez la roue de Deming et les principaux outils de la qualité : diagramme d'Ishikawa, Pareto, plan d'actions correctives. Vous découvrirez aussi les grands principes de la norme ISO 9001 et la façon de conduire un audit interne constructif.",
  category: "Management",
  level: "intermediate",
  minutes: 240,
  price: 25000,
  objectives: [
    "Appliquer les quatre phases du cycle PDCA",
    "Utiliser Ishikawa et Pareto pour analyser un problème",
    "Distinguer correction, action corrective et action préventive",
    "Décrire les principes de management de la qualité de l'ISO 9001",
    "Préparer et mener un audit interne constructif",
  ],
  requirements: ["Expérience en équipe ou en service opérationnel", "Notions de pourcentage et de lecture de graphiques"],
  modules: [
    {
      title: "Le cycle PDCA",
      description: "Les quatre phases de la roue de Deming et leur mise en pratique.",
      minutes: 80,
      lessons: [
        {
          title: "La roue de Deming",
          html: `<h3>Un cycle sans fin</h3>
<p>Le <strong>PDCA</strong>, popularisé par William Edwards Deming, est le moteur de l'amélioration continue. Ses quatre lettres désignent quatre phases qui s'enchaînent.</p>
<ol>
<li><strong>Plan (Planifier)</strong> : analyser la situation, fixer un objectif mesurable et préparer les actions.</li>
<li><strong>Do (Réaliser)</strong> : mettre en oeuvre le plan, souvent d'abord à petite échelle.</li>
<li><strong>Check (Vérifier)</strong> : comparer les résultats aux objectifs, comprendre les écarts.</li>
<li><strong>Act (Agir)</strong> : standardiser ce qui marche, corriger ce qui ne marche pas, puis relancer un nouveau cycle.</li>
</ol>
<h3>Pourquoi une roue ?</h3>
<p>On l'imagine comme une roue qui monte une pente : chaque tour consolide le niveau atteint (les standards) et permet d'aller plus haut. Sans la phase « Act », on retombe : les progrès ne sont pas ancrés.</p>
<p>Le PDCA est aussi utile à l'échelle d'un petit problème de quelques jours qu'à celle d'un projet annuel.</p>`,
        },
        {
          title: "Planifier : de l'écart à l'objectif",
          html: `<h3>Bien poser le problème</h3>
<p>La phase « Plan » est celle où l'on gagne ou perd le plus de temps. Un problème flou donne des actions floues. On le formule par un <strong>écart</strong> : la situation observée comparée à la situation attendue.</p>
<blockquote>Aujourd'hui, 12 % des commandes sont livrées avec plus de 3 jours de retard ; l'objectif est de descendre à 4 % d'ici trois mois.</blockquote>
<h3>Les étapes de la planification</h3>
<ol>
<li>Décrire le problème avec des faits et des chiffres.</li>
<li>Chercher les causes (voir le module suivant).</li>
<li>Choisir les actions qui traitent les causes principales.</li>
<li>Attribuer à chaque action un responsable et une échéance.</li>
<li>Définir comment on vérifiera le résultat.</li>
</ol>
<p>Attention à ne pas sauter directement aux solutions : sans analyse des causes, on traite des symptômes et le problème revient.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie le « C » de PDCA ?",
          ["Contrôler les personnes", "Vérifier les résultats", "Communiquer", "Clôturer le projet"],
          1,
        ),
        sc(
          "Que fait-on pendant la phase Act ?",
          ["On standardise ce qui marche et on relance un cycle", "On fixe uniquement le budget", "On arrête l'amélioration", "On sanctionne les écarts"],
          0,
        ),
        vf(
          "Un bon énoncé de problème compare la situation actuelle à la situation attendue, avec des chiffres.",
          true,
        ),
      ],
    },
    {
      title: "Les outils d'analyse",
      description: "Ishikawa, Pareto et traitement des non-conformités.",
      minutes: 80,
      lessons: [
        {
          title: "Ishikawa et Pareto",
          html: `<h3>Le diagramme d'Ishikawa</h3>
<p>Appelé aussi diagramme en arêtes de poisson ou des 5 M, il classe les causes possibles d'un problème en grandes familles : <strong>Main-d'oeuvre</strong>, <strong>Matériel</strong>, <strong>Méthodes</strong>, <strong>Matière</strong> et <strong>Milieu</strong>. On le construit en groupe, par remue-méninges, puis on identifie les causes les plus probables à vérifier avec des faits.</p>
<h3>Le diagramme de Pareto</h3>
<p>Il s'appuie sur une observation fréquente : environ <strong>80 % des effets proviennent de 20 % des causes</strong>. On compte les occurrences de chaque type de défaut, on les trie de la plus fréquente à la moins fréquente et on cumule les pourcentages.</p>
<ul>
<li>Retards de paiement : 45 cas</li>
<li>Erreurs de saisie : 30 cas</li>
<li>Pièces manquantes : 15 cas</li>
<li>Autres : 10 cas</li>
</ul>
<p>Les deux premières causes représentent 75 % des cas : c'est là qu'il faut agir en priorité.</p>`,
        },
        {
          title: "Non-conformités et actions correctives",
          html: `<h3>Une non-conformité</h3>
<p>Une <strong>non-conformité</strong> est le non-respect d'une exigence : celle du client, d'une norme, d'une procédure interne ou de la loi. Elle peut être détectée par un contrôle, un audit ou une réclamation.</p>
<h3>Trois niveaux de réponse</h3>
<ul>
<li><strong>La correction</strong> traite l'effet immédiat : on retouche le produit défectueux, on renvoie la bonne facture.</li>
<li><strong>L'action corrective</strong> traite la cause, pour que le problème ne se reproduise pas : on modifie la procédure ou le formulaire à l'origine de l'erreur.</li>
<li><strong>L'action préventive</strong> anticipe un risque pas encore réalisé.</li>
</ul>
<h3>Vérifier l'efficacité</h3>
<p>Une action n'est pas terminée quand elle est faite, mais quand on a constaté, quelques semaines plus tard, que le problème a disparu. Chaque non-conformité est enregistrée avec sa cause, ses actions et la preuve de leur efficacité.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quels sont les 5 M du diagramme d'Ishikawa ?",
          ["Main-d'oeuvre, Matériel, Méthodes, Matière, Milieu", "Marketing, Marge, Marché, Moyens, Mission", "Manager, Mesure, Mémoire, Modèle, Monnaie", "Moteur, Mode, Message, Minute, Maître"],
          0,
        ),
        sc(
          "Quel principe illustre le diagramme de Pareto ?",
          ["Chaque cause pèse autant que les autres", "Une minorité de causes produit la majorité des effets", "Plus on mesure, moins il y a d'erreurs", "Les causes sont toujours humaines"],
          1,
        ),
        sc(
          "Quelle réponse traite la cause d'une non-conformité pour éviter sa répétition ?",
          ["La correction", "L'action corrective", "Le classement du dossier", "L'oubli volontaire"],
          1,
        ),
      ],
    },
    {
      title: "ISO 9001 et audit interne",
      description: "Principes de la norme et conduite d'un audit interne.",
      minutes: 80,
      lessons: [
        {
          title: "Les principes de l'ISO 9001",
          html: `<h3>Une norme de management, pas de produit</h3>
<p>L'<strong>ISO 9001</strong> est la norme internationale de référence pour les systèmes de management de la qualité. Elle ne dit pas comment fabriquer un produit : elle définit les exigences d'une organisation capable de satisfaire durablement ses clients. Elle est certifiable : un organisme extérieur peut attester la conformité.</p>
<h3>Sept principes de management</h3>
<ul>
<li>Orientation client</li>
<li>Leadership</li>
<li>Implication du personnel</li>
<li>Approche processus</li>
<li>Amélioration</li>
<li>Prise de décision fondée sur des preuves</li>
<li>Management des relations avec les parties intéressées</li>
</ul>
<h3>Le lien avec PDCA</h3>
<p>La structure de la norme suit la logique du PDCA, avec une approche fondée sur les risques et les opportunités. La certification est valable trois ans, avec des audits de suivi chaque année.</p>`,
        },
        {
          title: "Mener un audit interne constructif",
          html: `<h3>Un audit, c'est quoi ?</h3>
<p>Un <strong>audit interne</strong> est un examen systématique et indépendant, réalisé par l'organisation sur elle-même, pour vérifier que les pratiques correspondent aux exigences et sont efficaces. L'auditeur ne doit pas auditer son propre travail.</p>
<h3>Les grandes étapes</h3>
<ol>
<li><strong>Préparer</strong> : définir le périmètre, lire les documents, établir un plan de questions.</li>
<li><strong>Réaliser</strong> : réunion d'ouverture, entretiens, observation du travail, consultation des enregistrements.</li>
<li><strong>Conclure</strong> : réunion de clôture, présentation des constats.</li>
<li><strong>Suivre</strong> : rapport, actions et vérification de leur efficacité.</li>
</ol>
<h3>Quelques bonnes pratiques</h3>
<ul>
<li>S'appuyer sur des faits vérifiables, pas sur des opinions.</li>
<li>Poser des questions ouvertes : « Pouvez-vous me montrer comment vous faites ? »</li>
<li>Relever aussi les points forts, pas seulement les écarts.</li>
</ul>
<p>Un audit réussi est un audit qui aide l'équipe à progresser, non à se justifier.</p>`,
        },
      ],
      quiz: [
        sc(
          "L'ISO 9001 porte sur...",
          ["La composition d'un produit précis", "Le management de la qualité de l'organisation", "La fiscalité", "La sécurité informatique uniquement"],
          1,
        ),
        mc(
          "Quels éléments font partie des principes de management de la qualité de l'ISO 9001 ?",
          ["Orientation client", "Approche processus", "Rivalité entre services", "Prise de décision fondée sur des preuves"],
          [0, 1, 3],
        ),
        vf(
          "Un auditeur interne peut auditer son propre travail pour gagner du temps.",
          false,
          "L'indépendance de l'auditeur est une exigence de base.",
        ),
      ],
    },
  ],
  exam: [
    sc("Quel est l'ordre correct des phases du PDCA ?", ["Do, Plan, Act, Check", "Plan, Do, Check, Act", "Check, Plan, Do, Act", "Act, Check, Do, Plan"], 1),
    sc("Pourquoi la phase Act est-elle indispensable ?", ["Elle permet d'ancrer les progrès et de relancer un cycle", "Elle remplace la planification", "Elle sert à choisir le logo", "Elle supprime le besoin de mesurer"], 0),
    sc("Que signifie le principe de Pareto ?", ["Toutes les causes ont le même poids", "Environ 80 % des effets viennent de 20 % des causes", "Il faut toujours traiter les petites causes en premier", "Les problèmes n'ont jamais de cause"], 1),
    vf("L'action corrective cherche à éliminer la cause d'une non-conformité.", true),
    mc("Que contient l'enregistrement d'une non-conformité bien traitée ?", ["La cause identifiée", "Les actions décidées", "La preuve de leur efficacité", "Le nom d'un coupable à sanctionner"], [0, 1, 2]),
    sc("L'ISO 9001 est-elle certifiable ?", ["Non, jamais", "Oui, par un organisme extérieur", "Oui, uniquement par le client", "Non, c'est un simple guide"], 1),
    sc("Quelle formulation de question convient à un auditeur constructif ?", ["Pourquoi avez-vous fait cette faute ?", "Pouvez-vous me montrer comment vous procédez ?", "Qui est responsable de ce désordre ?", "Vous savez que c'est interdit, n'est-ce pas ?"], 1),
    sc("Quelle famille du diagramme d'Ishikawa regroupe les procédures de travail ?", ["Matière", "Milieu", "Méthodes", "Matériel"], 2),
  ],
};

const RISQUES: SeedCourse = {
  title: "Gestion des risques en entreprise",
  subtitle: "Identifier, évaluer et traiter les menaces avant qu'elles ne coûtent cher",
  description:
    "Une démarche structurée pour gérer les risques opérationnels, financiers et humains : identification, cotation, traitement et suivi. Vous construirez une cartographie des risques et un plan de continuité adaptés à la taille de votre organisation.",
  category: "Management",
  level: "advanced",
  minutes: 240,
  price: 32000,
  compareAtPrice: 40000,
  objectives: [
    "Définir un risque par sa probabilité et son impact",
    "Identifier les risques d'une activité avec plusieurs méthodes",
    "Coter et hiérarchiser les risques dans une matrice",
    "Choisir parmi les quatre stratégies de traitement du risque",
    "Élaborer un plan de continuité d'activité simple",
    "Mettre en place un suivi régulier des risques",
  ],
  requirements: ["Expérience de la gestion d'une activité ou d'un projet", "Aisance avec les notions de probabilité simple"],
  modules: [
    {
      title: "Identifier les risques",
      description: "Définitions, familles de risques et méthodes d'identification.",
      minutes: 80,
      lessons: [
        {
          title: "Notion de risque et familles de risques",
          html: `<h3>Qu'est-ce qu'un risque ?</h3>
<p>Un <strong>risque</strong> est un événement incertain qui, s'il se produit, a un effet sur l'atteinte des objectifs. Il se décrit par deux dimensions : sa <strong>probabilité</strong> (à quel point est-il probable ?) et sa <strong>gravité</strong> ou impact (quelles seraient les conséquences ?).</p>
<h3>Risque, problème, opportunité</h3>
<p>Un risque est un événement futur et incertain. Un <em>problème</em> est un risque déjà réalisé : il faut le traiter, non le gérer. Un effet incertain peut aussi être positif : on parle alors d'<em>opportunité</em>.</p>
<h3>Les grandes familles</h3>
<ul>
<li><strong>Stratégiques</strong> : arrivée d'un concurrent, évolution du marché.</li>
<li><strong>Opérationnels</strong> : panne, erreur de livraison, rupture d'approvisionnement.</li>
<li><strong>Financiers</strong> : impayés, variation des taux de change.</li>
<li><strong>Humains</strong> : départ d'un expert, accident du travail.</li>
<li><strong>Juridiques et de conformité</strong> : non-respect de la réglementation.</li>
<li><strong>Informatiques</strong> : cyberattaque, perte de données.</li>
</ul>`,
        },
        {
          title: "Méthodes d'identification",
          html: `<h3>On ne gère que ce que l'on a vu</h3>
<p>L'identification vise l'exhaustivité raisonnable : mieux vaut une liste imparfaite mais partagée qu'aucune liste. Plusieurs méthodes se complètent.</p>
<ul>
<li><strong>Les ateliers de remue-méninges</strong> avec des personnes de métiers différents, qui voient des risques différents.</li>
<li><strong>L'analyse de l'historique</strong> : incidents passés, réclamations, accidents, pannes.</li>
<li><strong>L'analyse des processus</strong> : pour chaque étape, que peut-il mal se passer ?</li>
<li><strong>L'analyse SWOT</strong> pour les risques stratégiques.</li>
<li><strong>Les entretiens et les visites de terrain</strong>.</li>
<li><strong>La veille</strong> sur l'actualité du secteur et la réglementation.</li>
</ul>
<h3>Bien formuler un risque</h3>
<p>On écrit une phrase de forme <em>cause - événement - conséquence</em> : « En raison de l'absence de sauvegarde (cause), le serveur de gestion peut tomber en panne (événement), ce qui bloquerait la facturation pendant plusieurs jours (conséquence). » Une formulation précise facilite ensuite le choix de l'action.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelles sont les deux dimensions qui décrivent un risque ?",
          ["Coût et durée", "Probabilité et gravité", "Importance et couleur", "Source et date"],
          1,
        ),
        sc(
          "Comment appelle-t-on un risque qui s'est déjà réalisé ?",
          ["Une opportunité", "Un problème", "Une hypothèse", "Un indicateur"],
          1,
        ),
        sc(
          "Quelle structure facilite la formulation d'un risque ?",
          ["Titre - date - auteur", "Cause - événement - conséquence", "Qui - quand - combien", "Problème - budget - délai"],
          1,
        ),
      ],
    },
    {
      title: "Évaluer et traiter",
      description: "Cotation, matrice des risques et stratégies de traitement.",
      minutes: 80,
      lessons: [
        {
          title: "Coter et hiérarchiser",
          html: `<h3>Passer de la liste à la priorité</h3>
<p>Impossible de traiter tous les risques à la fois. On les coûte pour décider où agir en premier.</p>
<h3>L'échelle de cotation</h3>
<p>On note la probabilité et la gravité sur une échelle de 1 à 4 ou de 1 à 5, avec une définition précise de chaque niveau pour éviter les écarts d'appréciation (par exemple, gravité 4 = perte supérieure à 5 millions de XOF).</p>
<p>La <strong>criticité</strong> est le produit : <strong>criticité = probabilité x gravité</strong>. Une probabilité de 3 et une gravité de 4 donnent une criticité de 12.</p>
<h3>La matrice des risques</h3>
<p>On place chaque risque dans une grille probabilité / gravité, avec des zones colorées : vert (acceptable), orange (à surveiller), rouge (à traiter en priorité).</p>
<ul>
<li>Un risque rare mais catastrophique peut mériter un plan malgré une faible probabilité.</li>
<li>Un risque très fréquent mais bénin se traite par des routines.</li>
</ul>
<p>La cotation est subjective : l'essentiel est qu'elle soit faite en groupe et de façon cohérente.</p>`,
        },
        {
          title: "Les quatre stratégies de traitement",
          html: `<h3>Réduire, transférer, éviter ou accepter</h3>
<p>Pour chaque risque prioritaire, on choisit une stratégie.</p>
<ol>
<li><strong>Réduire</strong> : diminuer la probabilité (prévention) ou la gravité (protection). Exemple : former les équipes, installer un onduleur, sauvegarder les données.</li>
<li><strong>Transférer</strong> : faire porter tout ou partie du risque par un tiers, par une assurance ou un contrat de sous-traitance.</li>
<li><strong>Éviter</strong> : supprimer la source du risque, par exemple en renonçant à une activité trop exposée.</li>
<li><strong>Accepter</strong> : décider en connaissance de cause de ne rien faire, lorsque le risque est faible ou que le coût du traitement dépasse le bénéfice.</li>
</ol>
<h3>Le risque résiduel</h3>
<p>Après traitement, il reste souvent un <strong>risque résiduel</strong>. Il doit être évalué et accepté par un responsable désigné. Le coût du traitement doit rester proportionné : on ne dépense pas 10 millions pour éviter une perte potentielle de 100 000.</p>`,
        },
      ],
      quiz: [
        sc(
          "Comment calcule-t-on la criticité d'un risque ?",
          ["Probabilité + gravité", "Probabilité x gravité", "Gravité - probabilité", "Probabilité / coût"],
          1,
        ),
        sc(
          "Souscrire une assurance contre l'incendie correspond à quelle stratégie ?",
          ["Éviter", "Accepter", "Transférer", "Ignorer"],
          2,
        ),
        mc(
          "Quels exemples relèvent de la réduction du risque ?",
          ["Sauvegarder régulièrement les données", "Former les équipes aux gestes de sécurité", "Cacher le risque aux dirigeants", "Installer un système d'extinction automatique"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Piloter et assurer la continuité",
      description: "Suivi des risques, registre et plan de continuité d'activité.",
      minutes: 80,
      lessons: [
        {
          title: "Registre et suivi des risques",
          html: `<h3>Un outil vivant</h3>
<p>Le <strong>registre des risques</strong> rassemble pour chaque risque : sa description, sa cotation, la stratégie retenue, les actions, leur responsable et leur échéance. Un simple tableur suffit si la discipline de mise à jour est respectée.</p>
<h3>Des propriétaires clairs</h3>
<p>Chaque risque a un <strong>propriétaire</strong>, la personne la mieux placée pour agir et suivre son évolution. Sans propriétaire, personne n'est responsable.</p>
<h3>Des indicateurs d'alerte</h3>
<p>Un <em>indicateur de risque clé</em> signale une dégradation avant que l'événement se produise. Exemples : le nombre de jours moyen de retard de paiement des clients, le taux de rotation du personnel, le niveau de stock critique.</p>
<h3>Un rythme de revue</h3>
<ul>
<li>Revue mensuelle des risques rouges.</li>
<li>Revue trimestrielle de l'ensemble du registre.</li>
<li>Mise à jour dès qu'un incident, un changement majeur ou un nouveau projet survient.</li>
</ul>
<p>L'analyse de chaque incident enrichit le registre : un incident que l'on n'avait pas prévu est un risque à ajouter.</p>`,
        },
        {
          title: "Le plan de continuité d'activité",
          html: `<h3>Rester en marche malgré la crise</h3>
<p>Le <strong>plan de continuité d'activité</strong> (PCA) décrit comment maintenir, au moins à un niveau minimal, les activités essentielles en cas de sinistre : incendie, panne informatique prolongée, indisponibilité de locaux, pandémie.</p>
<h3>Les étapes de construction</h3>
<ol>
<li><strong>Identifier les activités critiques</strong> : celles dont l'arrêt a le plus d'impact (paiement des salaires, prise de commandes).</li>
<li><strong>Fixer des objectifs</strong> : la durée maximale d'interruption acceptable et la quantité maximale de données que l'on accepte de perdre.</li>
<li><strong>Prévoir des solutions de repli</strong> : site de secours, télétravail, fournisseur alternatif, sauvegardes externes.</li>
<li><strong>Désigner une cellule de crise</strong> et une liste de contacts à jour.</li>
<li><strong>Tester</strong> le plan par des exercices.</li>
</ol>
<p>Un plan jamais testé est une hypothèse, pas une protection. Il est révisé après chaque exercice et chaque changement important dans l'organisation.</p>`,
        },
      ],
      quiz: [
        sc(
          "Pourquoi attribuer un propriétaire à chaque risque ?",
          ["Pour désigner un coupable", "Pour qu'une personne suive le risque et agisse", "Pour réduire le nombre de risques", "Pour éviter les revues"],
          1,
        ),
        sc(
          "Que signale un indicateur de risque clé ?",
          ["Une dégradation avant la survenue de l'événement", "Un incident déjà terminé", "Le budget annuel", "La date des congés"],
          0,
        ),
        vf(
          "Un plan de continuité d'activité n'a pas besoin d'être testé tant qu'il est bien rédigé.",
          false,
          "Seuls des exercices permettent de vérifier qu'il fonctionne réellement.",
        ),
      ],
    },
  ],
  exam: [
    sc("Un risque se définit comme...", ["Un événement certain", "Un événement incertain pouvant affecter les objectifs", "Une erreur passée", "Un budget de réserve"], 1),
    sc("Quelle méthode s'appuie sur les incidents passés pour identifier des risques ?", ["L'analyse de l'historique", "Le tirage au sort", "Le tableau de présence", "La grille de salaires"], 0),
    vf("Un risque très rare mais catastrophique peut justifier un plan de traitement.", true),
    sc("Une criticité de 12 peut correspondre à quelle cotation ?", ["Probabilité 2, gravité 3", "Probabilité 3, gravité 4", "Probabilité 1, gravité 4", "Probabilité 2, gravité 2"], 1, "3 x 4 = 12."),
    sc("Renoncer à une activité trop exposée correspond à quelle stratégie ?", ["Réduire", "Transférer", "Accepter", "Éviter"], 3),
    mc("Que contient un registre des risques ?", ["La cotation du risque", "Le propriétaire", "Les actions et échéances", "Les salaires de l'équipe"], [0, 1, 2]),
    sc("Qu'est-ce qu'un risque résiduel ?", ["Le risque qui n'existe plus", "Le risque qui subsiste après traitement", "Le risque le plus fréquent", "Le risque transféré à l'assureur"], 1),
    sc("Quelle première étape précède la construction d'un plan de continuité ?", ["Acheter un logiciel", "Identifier les activités critiques", "Recruter un auditeur", "Réduire le budget"], 1),
  ],
};

const DELEGATION: SeedCourse = {
  title: "Déléguer efficacement",
  subtitle: "Confier le bon travail à la bonne personne, avec le bon niveau d'autonomie",
  description:
    "Beaucoup de managers gardent trop de tâches par manque de temps pour expliquer ou par peur de perdre le contrôle. Ce cours vous donne une méthode claire pour choisir quoi déléguer, à qui, comment briefer et comment suivre sans micro-manager.",
  category: "Management",
  level: "beginner",
  minutes: 120,
  objectives: [
    "Distinguer ce qui se délègue de ce qui ne se délègue pas",
    "Choisir la personne adaptée à une tâche",
    "Formuler un brief de délégation clair et complet",
    "Adapter le niveau d'autonomie à la maturité de la personne",
    "Suivre une délégation sans tomber dans le micro-management",
  ],
  requirements: ["Avoir une équipe ou envisager d'en encadrer une"],
  modules: [
    {
      title: "Décider de déléguer",
      description: "Comprendre l'intérêt de la délégation et choisir quoi déléguer.",
      minutes: 40,
      lessons: [
        {
          title: "Pourquoi déléguer",
          html: `<h3>Un levier de performance</h3>
<p>Déléguer, c'est confier à un collaborateur la responsabilité de réaliser une tâche ou une mission, en lui donnant les moyens et l'autonomie nécessaires. Ce n'est pas se débarrasser d'une corvée : le manager reste responsable du résultat final.</p>
<h3>Les bénéfices</h3>
<ul>
<li>Le manager se libère pour les tâches à plus forte valeur : stratégie, accompagnement, relations externes.</li>
<li>Les collaborateurs développent leurs compétences et leur motivation.</li>
<li>L'équipe devient plus réactive : elle ne dépend plus d'une seule personne.</li>
</ul>
<h3>Les freins fréquents</h3>
<ol>
<li>« Je le fais plus vite moi-même. » C'est vrai une fois, faux à long terme.</li>
<li>La peur de perdre le contrôle ou la qualité.</li>
<li>Le perfectionnisme.</li>
<li>La crainte de surcharger l'équipe.</li>
</ol>
<p>Le temps passé à expliquer une tâche est un investissement qui se rentabilise dès la deuxième ou troisième fois.</p>`,
        },
        {
          title: "Quoi déléguer, quoi garder",
          html: `<h3>Faire le tri</h3>
<p>Toutes les tâches ne se délèguent pas. Une façon simple de choisir : se demander si quelqu'un d'autre peut la faire à 80 % du niveau que vous obtiendriez. Si oui, c'est un candidat à la délégation.</p>
<h3>Bonnes candidates</h3>
<ul>
<li>Les tâches répétitives ou de routine.</li>
<li>Les tâches qui relèvent d'une expertise détenue par un collaborateur.</li>
<li>Les missions qui permettent à quelqu'un de progresser.</li>
<li>Les préparations, recherches et analyses.</li>
</ul>
<h3>À garder</h3>
<ul>
<li>Les décisions stratégiques et les arbitrages entre personnes.</li>
<li>L'évaluation des performances et les sanctions.</li>
<li>Les sujets confidentiels que seul le manager peut traiter.</li>
<li>Les situations de crise nécessitant une décision immédiate.</li>
</ul>
<p>On peut déléguer la <em>tâche</em> et l'autorité pour la réaliser, mais pas la <em>responsabilité finale</em> devant sa hiérarchie.</p>`,
        },
      ],
      quiz: [
        sc(
          "Qui reste responsable du résultat final d'une tâche déléguée ?",
          ["Uniquement le collaborateur", "Le manager", "Le client", "Personne"],
          1,
        ),
        sc(
          "Laquelle de ces tâches se garde plutôt que de se déléguer ?",
          ["La mise à jour d'un tableau de suivi", "L'évaluation annuelle des performances", "La préparation d'une recherche documentaire", "La saisie de données de routine"],
          1,
        ),
        vf(
          "Le temps consacré à expliquer une tâche se rentabilise souvent dès les répétitions suivantes.",
          true,
        ),
      ],
    },
    {
      title: "Bien déléguer",
      description: "Choisir la personne, préparer le brief et adapter l'autonomie.",
      minutes: 40,
      lessons: [
        {
          title: "Choisir la personne et préparer le brief",
          html: `<h3>La bonne personne</h3>
<p>On regarde trois critères : la <strong>compétence</strong> (sait-elle faire ?), la <strong>motivation</strong> (veut-elle le faire ?) et la <strong>disponibilité</strong> (a-t-elle le temps ?). Si un critère manque, on prévoit un accompagnement ou on ajuste sa charge de travail.</p>
<h3>Le brief de délégation</h3>
<p>Un brief clair évite la plupart des malentendus. Il précise :</p>
<ol>
<li><strong>Le résultat attendu</strong> et ses critères de qualité.</li>
<li><strong>Le contexte et le pourquoi</strong> : à quoi servira le livrable.</li>
<li><strong>L'échéance</strong> et les points d'étape.</li>
<li><strong>Les ressources</strong> disponibles : budget, outils, personnes à contacter.</li>
<li><strong>Le niveau d'autonomie</strong> : ce que la personne peut décider seule.</li>
</ol>
<h3>Faire reformuler</h3>
<p>Demandez à la personne de reformuler la mission avec ses mots. C'est le moyen le plus rapide de vérifier que le message est compris, et de laisser la place aux questions.</p>`,
        },
        {
          title: "Adapter l'autonomie et suivre",
          html: `<h3>Autonomie selon la maturité</h3>
<p>Plus la personne maîtrise la tâche et plus elle est motivée, plus on peut lui laisser d'autonomie. On peut graduer la délégation en quatre niveaux :</p>
<ol>
<li>La personne étudie et propose ; le manager décide.</li>
<li>La personne décide, mais demande l'accord avant d'agir.</li>
<li>La personne agit, puis informe le manager.</li>
<li>La personne agit en pleine autonomie, avec un compte rendu périodique.</li>
</ol>
<h3>Suivre sans micro-manager</h3>
<p>Le micro-management consiste à contrôler chaque détail, ce qui décourage l'initiative. On convient plutôt de points d'étape à l'avance, centrés sur les résultats et les difficultés.</p>
<h3>Réagir aux écarts</h3>
<p>En cas d'erreur, on cherche d'abord ce qui a manqué (brief, moyens, formation) avant de blâmer. À la fin de la mission, on remercie, on fait un retour factuel et on valorise la réussite : c'est ce qui donne envie de prendre la prochaine.</p>`,
        },
      ],
      quiz: [
        mc(
          "Quels critères aident à choisir la personne à qui déléguer ?",
          ["La compétence", "La motivation", "La disponibilité", "L'ancienneté uniquement"],
          [0, 1, 2],
        ),
        sc(
          "Quel est le meilleur moyen de vérifier qu'un brief a été compris ?",
          ["Demander à la personne de le reformuler", "Le répéter plus fort", "Attendre le livrable", "Envoyer un e-mail sans question"],
          0,
        ),
        sc(
          "Que doit-on faire d'abord en cas d'erreur sur une tâche déléguée ?",
          ["Reprendre la tâche définitivement", "Chercher ce qui a manqué dans le brief ou les moyens", "Sanctionner immédiatement", "Ne plus jamais déléguer"],
          1,
        ),
      ],
    },
    {
      title: "Faire grandir par la délégation",
      description: "Donner du feedback, développer l'autonomie et corriger les erreurs de délégation.",
      minutes: 40,
      lessons: [
        {
          title: "Feedback et développement des compétences",
          html: `<h3>La délégation, un outil de développement</h3>
<p>Confier une mission un peu au-dessus du niveau actuel d'une personne la fait progresser, à condition de l'accompagner. On parle de mission « stimulante mais accessible » : ni trop facile, ce qui ennuie, ni trop difficile, ce qui décourage.</p>
<h3>Un retour d'information utile</h3>
<p>À la fin de la mission, prévoyez un court entretien en quatre temps :</p>
<ol>
<li>Demandez d'abord à la personne comment elle a vécu la mission.</li>
<li>Donnez des <strong>faits précis</strong> sur ce qui a bien fonctionné.</li>
<li>Évoquez un ou deux points d'amélioration, avec des exemples concrets.</li>
<li>Convenez ensemble de la suite : nouvelle mission, formation, plus d'autonomie.</li>
</ol>
<h3>Valoriser publiquement</h3>
<p>Reconnaître le travail devant l'équipe renforce la confiance. Attribuez toujours le mérite à la personne qui a réalisé la tâche, et non au manager qui l'a confiée.</p>`,
        },
        {
          title: "Les erreurs classiques de la délégation",
          html: `<h3>Cinq pièges à éviter</h3>
<ul>
<li><strong>La délégation inversée</strong> : la personne revient vous voir à chaque obstacle, et vous reprenez la tâche. Demandez-lui plutôt de venir avec une proposition de solution.</li>
<li><strong>La délégation d'une tâche sans autorité</strong> : confier la mission sans donner l'accès, le budget ou la légitimité nécessaires.</li>
<li><strong>La délégation tardive</strong> : confier la tâche à la dernière minute, sans temps pour réussir.</li>
<li><strong>Le brief flou</strong> : « occupe-toi de ça » ne précise ni le résultat ni la date.</li>
<li><strong>Les mauvaises cibles</strong> : toujours confier les tâches à la même personne, qui finit par être surchargée.</li>
</ul>
<h3>Comment réagir ?</h3>
<p>Face à une question de la personne, posez d'abord : « Qu'en penses-tu ? Quelles options vois-tu ? ». Vous développez son autonomie sans lui laisser le sentiment d'être abandonnée.</p>
<p>Enfin, répartissez équitablement les missions valorisantes pour que toute l'équipe progresse.</p>`,
        },
      ],
      quiz: [
        sc(
          "Qu'appelle-t-on la délégation inversée ?",
          ["Le collaborateur renvoie la tâche au manager qui la reprend", "Le manager délègue à son propre supérieur", "Le client réalise la tâche", "La tâche est supprimée"],
          0,
        ),
        sc(
          "Comment réagir quand un collaborateur pose une question sur une tâche déléguée ?",
          ["Reprendre immédiatement la tâche", "Lui demander quelles options il envisage", "Refuser de répondre", "Changer de collaborateur"],
          1,
        ),
        vf(
          "Attribuer le mérite d'une réussite à la personne qui l'a réalisée renforce la confiance.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc("Que signifie déléguer ?", ["Se décharger de toute responsabilité", "Confier une tâche avec les moyens et l'autonomie nécessaires", "Faire faire les tâches désagréables", "Supprimer le contrôle"], 1),
    sc("Parmi ces freins, lequel est un frein courant à la délégation ?", ["Le manque de café", "Le perfectionnisme", "Le trop grand nombre de clients", "Le nombre d'outils"], 1),
    vf("Les décisions stratégiques se déléguent facilement à n'importe quel collaborateur.", false, "Elles font partie des tâches qu'un manager garde généralement."),
    mc("Quels éléments doivent figurer dans un brief de délégation ?", ["Le résultat attendu", "L'échéance", "Les ressources disponibles", "La vie privée de la personne"], [0, 1, 2]),
    sc("Pourquoi expliquer le contexte d'une mission ?", ["Pour la rallonger", "Pour que la personne comprenne l'utilité du livrable", "Pour éviter les questions", "Pour la rendre secrète"], 1),
    sc("Au niveau d'autonomie « agir puis informer », la personne...", ["Attend l'accord avant d'agir", "Agit, puis tient le manager au courant", "Ne rend jamais de compte", "Se contente de proposer"], 1),
    sc("Quelle attitude correspond au micro-management ?", ["Fixer des points d'étape convenus", "Contrôler chaque détail en permanence", "Faire confiance sur le résultat", "Donner un retour à la fin"], 1),
    sc("À quel moment remercier et valoriser la réussite ?", ["Jamais", "À la fin de la mission", "Uniquement en cas d'erreur", "Seulement lors de l'évaluation annuelle"], 1),
  ],
};

const REUNIONS: SeedCourse = {
  title: "Réunions efficaces : préparer, animer, décider",
  subtitle: "Moins de réunions, plus courtes, avec des décisions et des actions qui sont suivies",
  description:
    "Une réunion mal conduite coûte cher en temps et en motivation. Ce cours vous apprend à décider si une réunion est nécessaire, à la préparer, à l'animer avec rigueur et à transformer les échanges en décisions et en actions suivies.",
  category: "Management",
  level: "beginner",
  minutes: 120,
  price: 9000,
  objectives: [
    "Décider si une réunion est vraiment nécessaire",
    "Définir un objectif et un ordre du jour précis",
    "Choisir les bons participants et les rôles clés",
    "Animer en respectant le temps et en favorisant la parole de tous",
    "Rédiger un compte rendu orienté décisions et actions",
  ],
  requirements: ["Participer régulièrement à des réunions de travail"],
  modules: [
    {
      title: "Préparer la réunion",
      description: "Objectif, ordre du jour et participants.",
      minutes: 40,
      lessons: [
        {
          title: "Faut-il vraiment une réunion ?",
          html: `<h3>Le coût caché des réunions</h3>
<p>Une réunion d'une heure avec huit personnes consomme huit heures de travail. Avant d'en convoquer une, on vérifie qu'elle est la meilleure solution.</p>
<h3>Quand se réunir ?</h3>
<ul>
<li>Pour <strong>décider</strong> à plusieurs sur un sujet complexe.</li>
<li>Pour <strong>résoudre un problème</strong> qui demande des points de vue variés.</li>
<li>Pour <strong>coordonner</strong> des équipes dont les actions sont liées.</li>
<li>Pour <strong>créer</strong> ensemble, lors d'un atelier.</li>
</ul>
<h3>Quand s'en passer ?</h3>
<p>Une simple <strong>information descendante</strong> peut passer par un message ou une note. Une question précise se règle par un appel ou un message ciblé. Une décision claire n'exige pas un débat.</p>
<h3>Définir l'objectif</h3>
<p>Formulez en une phrase ce qui sera différent à la fin : « Choisir le fournisseur du nouveau logiciel » ou « Valider le planning du lancement ». Si l'on ne peut pas écrire cette phrase, la réunion n'est pas prête.</p>`,
        },
        {
          title: "Ordre du jour et participants",
          html: `<h3>Un ordre du jour utile</h3>
<p>L'ordre du jour est envoyé à l'avance, avec le lieu, l'heure de début et de fin. Pour chaque point, il précise :</p>
<ul>
<li>l'<strong>objectif</strong> : informer, discuter ou décider ;</li>
<li>la <strong>durée</strong> prévue ;</li>
<li>la <strong>personne</strong> qui présente.</li>
</ul>
<p>On place les sujets importants en premier, quand l'énergie est la plus haute, et on garde une marge pour les imprévus.</p>
<h3>Choisir les participants</h3>
<p>N'invitez que les personnes dont la présence est nécessaire : celles qui décident, celles qui détiennent l'information et celles qui devront agir. Au-delà de sept à huit personnes, la qualité de la discussion baisse nettement.</p>
<h3>Les rôles</h3>
<ol>
<li>L'<strong>animateur</strong> conduit les échanges.</li>
<li>Le <strong>gardien du temps</strong> surveille la durée.</li>
<li>Le <strong>secrétaire</strong> note les décisions et les actions.</li>
</ol>
<p>Dans une petite équipe, ces rôles tournent d'une réunion à l'autre.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle situation justifie plutôt une réunion ?",
          ["Annoncer un horaire inchangé", "Décider à plusieurs d'un sujet complexe", "Poser une question fermée à un collègue", "Diffuser un document de deux lignes"],
          1,
        ),
        sc(
          "Que doit préciser l'ordre du jour pour chaque point ?",
          ["Seulement le titre", "L'objectif, la durée et la personne qui présente", "Le nom du participant le plus ancien", "Le menu du déjeuner"],
          1,
        ),
        vf(
          "Plus il y a de participants, plus la réunion est efficace.",
          false,
          "Au-delà de sept à huit personnes, la qualité des échanges diminue.",
        ),
      ],
    },
    {
      title: "Animer et décider",
      description: "Conduire les échanges, gérer le temps et prendre des décisions.",
      minutes: 40,
      lessons: [
        {
          title: "Conduire les échanges",
          html: `<h3>Démarrer à l'heure, cadrer vite</h3>
<p>Commencez à l'heure, même si tout le monde n'est pas là : attendre les retardataires pénalise ceux qui sont ponctuels. Rappelez en une minute l'objectif, le déroulé et les règles du jeu (téléphones éteints, une seule conversation à la fois).</p>
<h3>Faire participer</h3>
<ul>
<li>Posez des questions ouvertes.</li>
<li>Donnez la parole à ceux qui parlent peu.</li>
<li>Limitez la durée des interventions.</li>
<li>Reformulez pour vérifier la compréhension.</li>
</ul>
<h3>Gérer les digressions</h3>
<p>Quand un sujet hors programme apparaît, notez-le dans un <strong>parking</strong> : une liste des points à traiter plus tard, hors réunion. Cela évite de couper la parole tout en protégeant le temps.</p>
<h3>Terminer à l'heure</h3>
<p>Garder cinq minutes pour la conclusion : récapituler les décisions, répéter qui fait quoi et pour quand. Une réunion qui finit à l'heure respecte les agendas et donne envie de revenir.</p>`,
        },
        {
          title: "Prendre des décisions",
          html: `<h3>Annoncer le mode de décision</h3>
<p>Un des plus grands motifs de frustration est de ne pas savoir comment la décision sera prise. Dites-le dès le début.</p>
<ul>
<li><strong>Décision du responsable</strong> après consultation : rapide, adaptée quand une personne porte la responsabilité.</li>
<li><strong>Vote à la majorité</strong> : clair, mais peut laisser une minorité mécontente.</li>
<li><strong>Consensus</strong> : tout le monde peut vivre avec la décision ; plus long, mais l'adhésion est forte.</li>
</ul>
<h3>Aider le groupe à converger</h3>
<ol>
<li>Lister les options.</li>
<li>Définir les critères de choix (coût, délai, risque).</li>
<li>Comparer les options avec ces critères.</li>
<li>Trancher selon le mode annoncé.</li>
</ol>
<h3>Ne pas décider est aussi un choix</h3>
<p>Reporter une décision faute d'information est légitime, à condition de fixer qui obtient quelle information et pour quelle date. Sinon, le sujet revient à chaque réunion sans avancer.</p>`,
        },
      ],
      quiz: [
        sc(
          "À quoi sert un « parking » en réunion ?",
          ["À noter les sujets hors programme à traiter plus tard", "À ranger les véhicules", "À sanctionner les digressions", "À finir plus tard"],
          0,
        ),
        sc(
          "Que doit faire l'animateur au début de la réunion ?",
          ["Attendre les retardataires", "Démarrer à l'heure et rappeler objectif et déroulé", "Annoncer qu'il n'y aura pas de conclusion", "Distribuer les sanctions"],
          1,
        ),
        mc(
          "Quels sont des modes de décision possibles en réunion ?",
          ["Décision du responsable après consultation", "Vote à la majorité", "Consensus", "Tirage au sort sans critères"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Suivre après la réunion",
      description: "Compte rendu, plan d'actions et réunions récurrentes.",
      minutes: 40,
      lessons: [
        {
          title: "Compte rendu et plan d'actions",
          html: `<h3>Un compte rendu court et utile</h3>
<p>Le compte rendu n'est pas un procès-verbal exhaustif. Il tient sur une page et contient surtout :</p>
<ul>
<li>la date, les participants et l'objectif ;</li>
<li>les <strong>décisions prises</strong> ;</li>
<li>le <strong>plan d'actions</strong> ;</li>
<li>les points reportés et la date de la prochaine réunion.</li>
</ul>
<h3>Le plan d'actions</h3>
<p>Chaque action se décrit par trois éléments : <strong>quoi</strong> (une tâche concrète), <strong>qui</strong> (un seul responsable nommé) et <strong>quand</strong> (une date précise). « Il faudrait contacter le fournisseur » n'est pas une action ; « Awa appelle le fournisseur avant jeudi » en est une.</p>
<h3>Diffuser vite</h3>
<p>Envoyez le compte rendu dans les 24 heures, tant que le souvenir est frais. Passez en revue les actions en cours au début de la réunion suivante : c'est le meilleur moyen de montrer que les décisions comptent.</p>`,
        },
        {
          title: "Réunions récurrentes et réunions à distance",
          html: `<h3>Revoir régulièrement les réunions récurrentes</h3>
<p>Une réunion hebdomadaire devient vite une habitude que plus personne ne questionne. Une fois par trimestre, demandez : cette réunion a-t-elle encore un objectif ? Les bonnes personnes sont-elles présentes ? Peut-on la raccourcir ou la rendre moins fréquente ?</p>
<h3>Des formats courts</h3>
<ul>
<li>La <strong>réunion debout</strong> de 10 à 15 minutes pour se coordonner.</li>
<li>La réunion de <strong>30 minutes</strong> par défaut, plutôt qu'une heure.</li>
<li>Le <strong>point individuel</strong> régulier entre un manager et un collaborateur.</li>
</ul>
<h3>À distance</h3>
<p>Quelques règles renforcent l'efficacité des visioconférences :</p>
<ol>
<li>Tester l'outil avant le début.</li>
<li>Demander aux participants d'activer la caméra si possible.</li>
<li>Désigner quelqu'un pour suivre le chat.</li>
<li>Donner explicitement la parole, car les silences sont plus difficiles à interpréter.</li>
</ol>`,
        },
      ],
      quiz: [
        sc(
          "Laquelle de ces formulations est une vraie action de plan d'actions ?",
          ["Il faudrait penser au budget", "Moussa envoie le devis au client avant vendredi", "À voir plus tard", "L'équipe verra"],
          1,
        ),
        sc(
          "Dans quel délai est-il recommandé d'envoyer le compte rendu ?",
          ["Sous 24 heures", "Sous trois mois", "À la prochaine réunion", "Jamais"],
          0,
        ),
        vf(
          "Une réunion récurrente n'a plus besoin d'être remise en question une fois installée.",
          false,
          "Il faut vérifier régulièrement son objectif, ses participants et sa fréquence.",
        ),
      ],
    },
  ],
  exam: [
    sc("Combien d'heures de travail consomme une réunion d'une heure avec huit personnes ?", ["Une heure", "Quatre heures", "Huit heures", "Seize heures"], 2),
    sc("Que formule-t-on pour définir l'objectif d'une réunion ?", ["Une phrase sur ce qui sera différent à la fin", "Une liste d'invités", "Un budget", "Une durée illimitée"], 0),
    vf("Il est recommandé de placer les sujets importants en début d'ordre du jour.", true),
    sc("Quel rôle surveille la durée des points ?", ["Le secrétaire", "L'animateur", "Le gardien du temps", "L'observateur"], 2),
    mc("Que fait un bon animateur ?", ["Il pose des questions ouvertes", "Il donne la parole à ceux qui parlent peu", "Il laisse une personne monopoliser la parole", "Il reformule pour vérifier la compréhension"], [0, 1, 3]),
    sc("Quel est l'avantage d'annoncer le mode de décision au départ ?", ["Cela évite la frustration et les malentendus", "Cela supprime le débat", "Cela allonge la réunion", "Cela dispense de compte rendu"], 0),
    sc("De quoi se compose une action bien formulée ?", ["Quoi, qui, quand", "Pourquoi, comment, combien", "Titre, couleur, lieu", "Début, milieu, fin"], 0),
    sc("Quelle règle améliore une visioconférence ?", ["Ne jamais donner la parole explicitement", "Tester l'outil avant le début", "Prévoir deux heures minimum", "Interdire le chat"], 1),
  ],
};

const PRIORITES: SeedCourse = {
  title: "Prioriser le travail de l'équipe",
  subtitle: "Choisir quoi faire en premier quand tout semble urgent",
  description:
    "Une équipe qui travaille sur tout en même temps n'avance sur rien. Vous apprendrez à clarifier les objectifs, à utiliser des méthodes de priorisation éprouvées, à tenir compte de la capacité réelle de l'équipe et à dire non sans abîmer les relations.",
  category: "Management",
  level: "intermediate",
  minutes: 150,
  price: 14500,
  objectives: [
    "Relier les priorités de l'équipe aux objectifs de l'organisation",
    "Appliquer la matrice urgent-important et la méthode MoSCoW",
    "Comparer des demandes avec un score valeur sur effort",
    "Estimer la capacité réelle de l'équipe",
    "Dire non ou renégocier une demande de façon constructive",
  ],
  requirements: ["Encadrer ou coordonner une équipe, même de façon informelle", "Connaître les objectifs de son service"],
  modules: [
    {
      title: "Clarifier ce qui compte",
      description: "Objectifs, urgence et importance.",
      minutes: 50,
      lessons: [
        {
          title: "Des priorités reliées aux objectifs",
          html: `<h3>Pourquoi prioriser est difficile</h3>
<p>Dans la plupart des équipes, les demandes arrivent de partout : direction, clients, autres services. Sans critère commun, la priorité va à celui qui insiste le plus fort. Prioriser, c'est choisir ce que l'on ne fera pas, ou pas maintenant.</p>
<h3>Partir des objectifs</h3>
<p>La priorité d'une tâche se juge par sa contribution aux objectifs de l'équipe. Pour cela, l'équipe doit disposer de deux ou trois objectifs trimestriels clairs et connus de tous. Une tâche qui ne contribue à aucun d'eux est une candidate à l'abandon.</p>
<h3>Des critères partagés</h3>
<ul>
<li>L'impact sur le client ou le résultat.</li>
<li>L'échéance réelle, non la date souhaitée par l'émetteur.</li>
<li>Le risque encouru si l'on ne fait rien.</li>
<li>L'effort nécessaire.</li>
</ul>
<p>Quand les critères sont écrits, les discussions deviennent factuelles et moins personnelles.</p>`,
        },
        {
          title: "La matrice urgent-important",
          html: `<h3>Deux dimensions à distinguer</h3>
<p>L'<strong>urgence</strong> concerne le délai : la tâche doit-elle être faite bientôt ? L'<strong>importance</strong> concerne la contribution aux objectifs. Les deux ne vont pas toujours ensemble. La matrice, attribuée à Dwight Eisenhower, croise ces deux axes.</p>
<ol>
<li><strong>Urgent et important</strong> : à traiter tout de suite (crise, échéance proche).</li>
<li><strong>Important mais pas urgent</strong> : à planifier (prévention, formation, amélioration des processus).</li>
<li><strong>Urgent mais pas important</strong> : à déléguer ou à limiter (interruptions, certaines demandes).</li>
<li><strong>Ni urgent ni important</strong> : à éliminer.</li>
</ol>
<h3>Le piège</h3>
<p>Une équipe qui vit uniquement dans l'urgence n'a plus de temps pour le deuxième quadrant. Or c'est lui qui prévient les crises futures. Réservez-lui des créneaux fixes dans l'agenda de l'équipe, par exemple une demi-journée par semaine.</p>`,
        },
      ],
      quiz: [
        sc(
          "Comment juge-t-on d'abord la priorité d'une tâche ?",
          ["Par la voix de celui qui l'a demandée", "Par sa contribution aux objectifs de l'équipe", "Par sa difficulté", "Par son ancienneté"],
          1,
        ),
        sc(
          "Dans la matrice d'Eisenhower, que fait-on d'une tâche importante mais pas urgente ?",
          ["On la supprime", "On la planifie", "On la délègue systématiquement", "On l'ignore"],
          1,
        ),
        vf(
          "Une équipe qui ne travaille que dans l'urgence manque souvent de temps pour la prévention.",
          true,
        ),
      ],
    },
    {
      title: "Méthodes de priorisation",
      description: "MoSCoW, valeur sur effort et estimation de la capacité.",
      minutes: 50,
      lessons: [
        {
          title: "MoSCoW et valeur sur effort",
          html: `<h3>La méthode MoSCoW</h3>
<p>Pratique pour trier un lot de demandes ou de fonctionnalités, elle propose quatre catégories :</p>
<ul>
<li><strong>Must have</strong> : indispensable, sans quoi le résultat n'a pas de sens.</li>
<li><strong>Should have</strong> : important, mais contournable à court terme.</li>
<li><strong>Could have</strong> : souhaitable, si le temps le permet.</li>
<li><strong>Won't have</strong> : exclu pour cette période, mais explicitement noté.</li>
</ul>
<p>Un conseil : limiter les « Must » à environ 60 % de la capacité, pour garder de la marge.</p>
<h3>Valeur sur effort</h3>
<p>On note chaque demande de 1 à 5 pour la valeur et pour l'effort, puis on calcule <strong>valeur / effort</strong>. Une demande de valeur 5 pour un effort 2 obtient 2,5 ; une demande de valeur 3 pour un effort 5 obtient 0,6. On traite d'abord les scores les plus élevés, les « gains rapides ».</p>
<p>Le score aide à discuter : il ne remplace pas le jugement.</p>`,
        },
        {
          title: "Estimer la capacité de l'équipe",
          html: `<h3>On ne peut pas tout faire</h3>
<p>La <strong>capacité</strong> est le volume de travail que l'équipe peut réellement réaliser sur une période. La surestimer est la cause la plus courante des retards.</p>
<h3>Un calcul réaliste</h3>
<ol>
<li>Compter les jours théoriques : personnes x jours ouvrés.</li>
<li>Retirer les congés, jours fériés et formations.</li>
<li>Retirer le temps des réunions et des imprévus, souvent 20 à 30 %.</li>
</ol>
<p>Exemple : cinq personnes sur dix jours = 50 jours. Moins 6 jours de congés = 44. Moins 25 % pour les imprévus = 33 jours de travail réel.</p>
<h3>S'appuyer sur l'historique</h3>
<p>Le meilleur prédicteur est ce que l'équipe a réellement terminé lors des périodes précédentes. On planifie ensuite à ce niveau, et on garde un volant de marge pour l'imprévu.</p>
<h3>Limiter le travail en cours</h3>
<p>Mieux vaut peu de priorités terminées que beaucoup commencées : chaque changement de tâche coûte de l'attention et allonge les délais.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie la lettre W dans MoSCoW ?",
          ["Won't have : exclu pour cette période", "Work harder", "Wait", "Win"],
          0,
        ),
        sc(
          "Quel score valeur / effort obtient une demande de valeur 4 et d'effort 2 ?",
          ["0,5", "2", "6", "8"],
          1,
        ),
        sc(
          "Quelle est la cause la plus courante des retards d'équipe selon le cours ?",
          ["La surestimation de la capacité", "Un excès de congés payés", "Le trop grand nombre d'outils", "La trop bonne communication"],
          0,
        ),
      ],
    },
    {
      title: "Dire non et communiquer",
      description: "Renégocier les demandes et rendre les priorités visibles.",
      minutes: 50,
      lessons: [
        {
          title: "Dire non sans fâcher",
          html: `<h3>Dire non pour mieux dire oui</h3>
<p>Accepter toutes les demandes, c'est dégrader la qualité de toutes. Dire non à une demande, c'est dire oui à la priorité en cours. L'essentiel est de le faire de façon respectueuse et argumentée.</p>
<h3>Quatre façons de répondre</h3>
<ol>
<li><strong>Le non motivé</strong> : « Nous ne pouvons pas, car notre capacité du trimestre est consacrée à la migration. »</li>
<li><strong>Le oui mais plus tard</strong> : proposer une date réaliste.</li>
<li><strong>Le oui si</strong> : accepter en échange d'un arbitrage, par exemple le report d'une autre tâche.</li>
<li><strong>L'alternative</strong> : proposer une version réduite de la demande.</li>
</ol>
<h3>Faire arbitrer, pas subir</h3>
<p>Quand deux demandes entrent en conflit, présentez la situation à la personne qui a l'autorité : « Voici les deux demandes, voici notre capacité ; laquelle passe en premier ? » Vous passez de la plainte à l'aide à la décision.</p>
<p>Montrez toujours ce que vous retirez pour intégrer une nouvelle priorité.</p>`,
        },
        {
          title: "Rendre les priorités visibles",
          html: `<h3>Une liste unique et partagée</h3>
<p>Quand chaque membre de l'équipe a sa propre liste, on perd la vue d'ensemble. Une <strong>liste de priorités unique</strong>, ordonnée et accessible à tous, évite les doublons et aide chacun à savoir quoi traiter ensuite.</p>
<h3>Les bonnes pratiques</h3>
<ul>
<li>Limiter la liste active à trois à cinq priorités.</li>
<li>Afficher pour chacune : le responsable, l'échéance et l'objectif visé.</li>
<li>Revoir l'ordre lors d'un point hebdomadaire de quinze minutes.</li>
<li>Indiquer clairement ce qui est mis en attente.</li>
</ul>
<h3>Informer les parties prenantes</h3>
<p>Un tableau des priorités partagé avec les services demandeurs réduit les relances : chacun voit où se situe sa demande et pourquoi elle n'est pas encore traitée. La transparence crée la confiance, même quand la réponse est « pas tout de suite ».</p>
<h3>Réviser sans zigzaguer</h3>
<p>Changer de priorité doit rester exceptionnel et expliqué : trop de revirements démotivent l'équipe.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle réponse correspond à un « oui si » ?",
          ["Je ne peux jamais le faire", "Oui, si l'on reporte une autre tâche pour libérer de la capacité", "Peut-être un jour", "Faites-le vous-même"],
          1,
        ),
        sc(
          "Combien de priorités actives est-il conseillé d'afficher ?",
          ["Une seule, jamais plus", "Trois à cinq", "Vingt", "Aucune limite"],
          1,
        ),
        vf(
          "Chaque membre de l'équipe doit avoir sa propre liste de priorités, distincte des autres.",
          false,
          "Une liste unique et partagée évite les doublons et donne la vue d'ensemble.",
        ),
      ],
    },
  ],
  exam: [
    sc("Prioriser, c'est avant tout...", ["Tout faire en parallèle", "Choisir ce que l'on fait en premier et ce que l'on ne fait pas", "Satisfaire celui qui parle le plus fort", "Allonger les délais"], 1),
    sc("Quel quadrant de la matrice d'Eisenhower prévient les crises futures ?", ["Urgent et important", "Important mais pas urgent", "Urgent mais pas important", "Ni urgent ni important"], 1),
    sc("Dans MoSCoW, que signifie « Must have » ?", ["Souhaitable si le temps le permet", "Indispensable", "Exclu", "Contournable"], 1),
    vf("Dans MoSCoW, la catégorie Won't have est notée explicitement pour la période.", true),
    sc("Quel est le score d'une demande de valeur 3 et d'effort 5 ?", ["0,6", "1,7", "8", "15"], 0, "3 / 5 = 0,6."),
    mc("Que faut-il retirer pour estimer la capacité réelle ?", ["Les congés et jours fériés", "Les formations", "Le temps des réunions et des imprévus", "Les objectifs"], [0, 1, 2]),
    sc("Si deux demandes entrent en conflit, que faire ?", ["Choisir au hasard", "Faire arbitrer par la personne qui a l'autorité", "Les accepter toutes", "Les ignorer"], 1),
    sc("Quel est l'intérêt d'afficher les priorités aux services demandeurs ?", ["Cela réduit les relances par la transparence", "Cela cache les arbitrages", "Cela supprime la capacité", "Cela rend la liste secrète"], 0),
  ],
};

const CINQ_S: SeedCourse = {
  title: "5S : organiser son poste et son espace de travail",
  subtitle: "Trier, ranger, nettoyer, standardiser et tenir dans le temps",
  description:
    "Le 5S est une méthode simple, issue du Lean, pour créer un espace de travail propre, ordonné et sûr. Applicable à un atelier comme à un bureau ou à des fichiers numériques, elle réduit les recherches inutiles, les accidents et les erreurs.",
  category: "Management",
  level: "beginner",
  minutes: 100,
  objectives: [
    "Nommer et décrire les cinq étapes de la méthode 5S",
    "Trier ce qui est utile de ce qui ne l'est pas avec la méthode des étiquettes rouges",
    "Ranger selon la fréquence d'usage et rendre le rangement visible",
    "Mettre en place des standards visuels et des audits simples",
  ],
  requirements: ["Disposer d'un espace de travail, physique ou numérique, à organiser"],
  modules: [
    {
      title: "Débarrasser et ordonner",
      description: "Les deux premiers S : Seiri (trier) et Seiton (ranger).",
      minutes: 35,
      lessons: [
        {
          title: "Présentation de la méthode et premier S : trier",
          html: `<h3>Cinq mots japonais commençant par S</h3>
<p>Le 5S regroupe cinq actions : <strong>Seiri</strong> (trier), <strong>Seiton</strong> (ranger), <strong>Seiso</strong> (nettoyer), <strong>Seiketsu</strong> (standardiser) et <strong>Shitsuke</strong> (maintenir et progresser). En français, on parle souvent de : débarrasser, ranger, nettoyer, standardiser, tenir dans le temps.</p>
<h3>Pourquoi commencer par trier ?</h3>
<p>Un poste encombré fait perdre du temps : on cherche, on enjambe, on se trompe de document. Trier consiste à ne garder à portée de main que ce qui est nécessaire.</p>
<h3>La technique de l'étiquette rouge</h3>
<ol>
<li>Repérer tous les objets d'une zone.</li>
<li>Coller une étiquette rouge sur ceux dont l'utilité est douteuse.</li>
<li>Les placer dans une zone d'attente pendant quelques semaines.</li>
<li>Décider : conserver ailleurs, donner, recycler ou jeter.</li>
</ol>
<p>Les objets sont classés en trois groupes : utiles tous les jours, utiles de temps en temps, inutiles.</p>`,
        },
        {
          title: "Deuxième S : ranger",
          html: `<h3>Une place pour chaque chose</h3>
<p>Ranger ne veut pas dire cacher, mais organiser pour que chaque objet soit <strong>trouvé en moins de 30 secondes</strong> et remis facilement à sa place. Le principe : « une place pour chaque chose et chaque chose à sa place ».</p>
<h3>Les règles de rangement</h3>
<ul>
<li><strong>Selon la fréquence d'usage</strong> : ce qui sert tous les jours est à portée de main ; ce qui sert rarement est plus loin.</li>
<li><strong>Selon le flux de travail</strong> : les outils sont rangés dans l'ordre où on s'en sert.</li>
<li><strong>Un marquage visible</strong> : étiquettes, contours dessinés au sol ou sur un panneau, couleurs.</li>
<li><strong>Des quantités limitées</strong> : un niveau minimum et maximum de stock.</li>
</ul>
<h3>Au bureau et en numérique</h3>
<p>Les mêmes idées s'appliquent à un dossier partagé : une arborescence claire, des noms de fichiers cohérents (par exemple 2025-03_devis_client.pdf) et un dossier d'archives séparé du dossier de travail.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie Seiri ?",
          ["Nettoyer", "Trier", "Standardiser", "Ranger"],
          1,
        ),
        sc(
          "À quoi sert l'étiquette rouge ?",
          ["À signaler un objet dont l'utilité est douteuse", "À marquer le matériel neuf", "À indiquer une urgence médicale", "À décorer le poste"],
          0,
        ),
        sc(
          "Selon quelle règle range-t-on les objets ?",
          ["Par ordre alphabétique uniquement", "Selon leur fréquence d'usage", "Selon leur couleur préférée", "Au hasard"],
          1,
        ),
      ],
    },
    {
      title: "Nettoyer, standardiser, maintenir",
      description: "Les trois derniers S : Seiso, Seiketsu et Shitsuke.",
      minutes: 35,
      lessons: [
        {
          title: "Nettoyer et standardiser",
          html: `<h3>Nettoyer pour inspecter</h3>
<p>Le troisième S ne se limite pas au ménage : <strong>nettoyer, c'est inspecter</strong>. Une fuite d'huile, un câble usé ou une poussière anormale se repèrent en nettoyant. On cherche aussi la source de la saleté pour la supprimer, plutôt que de nettoyer sans fin.</p>
<h3>Qui nettoie ?</h3>
<p>Chacun nettoie son propre poste, ce qui renforce le sentiment de responsabilité. On définit des plages horaires courtes et fixes, par exemple cinq minutes en fin de journée.</p>
<h3>Standardiser</h3>
<p>Le quatrième S consiste à fixer des règles simples pour conserver les trois premiers acquis.</p>
<ul>
<li>Des <strong>photos de référence</strong> du poste bien rangé.</li>
<li>Des <strong>codes couleur</strong> et des repères visuels communs à tous les postes.</li>
<li>Des <strong>check-lists</strong> de nettoyage et de vérification.</li>
<li>Des responsabilités clairement attribuées par zone.</li>
</ul>
<p>Un standard doit se comprendre d'un coup d'oeil, sans lire une procédure.</p>`,
        },
        {
          title: "Maintenir dans le temps et auditer",
          html: `<h3>Le plus difficile : durer</h3>
<p>Beaucoup de démarches 5S donnent de beaux résultats pendant quelques semaines, puis les anciennes habitudes reprennent. Le cinquième S, <strong>Shitsuke</strong>, vise à faire de la discipline un réflexe partagé, sans contrainte permanente.</p>
<h3>Comment tenir</h3>
<ol>
<li><strong>L'exemplarité</strong> : le responsable respecte le premier les règles.</li>
<li><strong>Des audits courts et réguliers</strong> : une grille de cinq questions, un score par zone, affiché de façon visible.</li>
<li><strong>Un regard croisé</strong> : les équipes s'auditent entre elles, ce qui crée de l'émulation.</li>
<li><strong>La reconnaissance</strong> : remercier et valoriser les zones exemplaires.</li>
<li><strong>L'amélioration</strong> : chaque audit produit une idée ou une action.</li>
</ol>
<h3>Les résultats attendus</h3>
<p>Moins de temps perdu à chercher, moins d'accidents, moins d'erreurs et un meilleur moral. Les gains se mesurent : temps de recherche d'un outil, nombre d'incidents, surface libérée.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie « nettoyer, c'est inspecter » ?",
          ["Le nettoyage permet de repérer des anomalies", "Il faut sanctionner les personnes sales", "Seul un technicien peut nettoyer", "Il ne faut jamais nettoyer"],
          0,
        ),
        mc(
          "Quels sont des outils de standardisation ?",
          ["Des photos de référence", "Des codes couleur communs", "Des check-lists", "Des consignes secrètes"],
          [0, 1, 2],
        ),
        vf(
          "Le cinquième S vise à faire durer les bonnes pratiques grâce à la discipline et aux audits réguliers.",
          true,
        ),
      ],
    },
    {
      title: "Déployer le 5S",
      description: "Lancer une démarche pilote et mesurer les résultats.",
      minutes: 30,
      lessons: [
        {
          title: "Lancer une zone pilote",
          html: `<h3>Commencer petit</h3>
<p>Plutôt que de lancer le 5S partout, on choisit une <strong>zone pilote</strong> : un atelier, une équipe de bureau ou un entrepôt, dont les membres sont volontaires. Le succès visible de cette zone donne envie aux autres.</p>
<h3>Les étapes de lancement</h3>
<ol>
<li><strong>Prendre des photos avant</strong> pour garder une trace de la situation initiale.</li>
<li><strong>Informer et former</strong> les personnes sur le sens de la méthode.</li>
<li><strong>Organiser une journée d'action</strong> : trier, ranger et nettoyer ensemble.</li>
<li><strong>Standardiser</strong> avec des repères visuels.</li>
<li><strong>Prendre des photos après</strong> et les afficher à côté des premières.</li>
</ol>
<h3>Impliquer</h3>
<p>Le 5S est réussi quand ce sont les utilisateurs du poste qui en décident le rangement : ils connaissent leurs gestes. Imposer un rangement fait par quelqu'un d'autre conduit à son abandon.</p>
<p>La direction montre son engagement en participant à la journée d'action, pas en la regardant de loin.</p>`,
        },
        {
          title: "Mesurer les gains",
          html: `<h3>Prouver pour convaincre</h3>
<p>Une démarche 5S qui ne mesure rien peut sembler décorative. Quelques indicateurs simples prouvent son utilité.</p>
<ul>
<li><strong>Temps de recherche</strong> d'un outil ou d'un document avant et après.</li>
<li><strong>Surface libérée</strong> par le tri, en mètres carrés ou en nombre d'armoires.</li>
<li><strong>Incidents et presque-accidents</strong> dans la zone.</li>
<li><strong>Erreurs</strong> liées à de mauvais outils ou documents.</li>
<li><strong>Score d'audit 5S</strong> par zone, mois après mois.</li>
</ul>
<h3>Un exemple chiffré</h3>
<p>Si 10 personnes perdent chacune 15 minutes par jour à chercher des documents, cela représente 150 minutes, soit 2,5 heures par jour. Sur 20 jours ouvrés, 50 heures par mois : l'équivalent de plus d'une semaine de travail d'une personne.</p>
<h3>Et après ?</h3>
<p>Une fois le 5S ancré, il sert de base à d'autres démarches d'amélioration continue, car un espace ordonné rend les anomalies immédiatement visibles.</p>`,
        },
      ],
      quiz: [
        sc(
          "Pourquoi lancer d'abord une zone pilote ?",
          ["Pour éviter de former le personnel", "Pour montrer un succès visible et donner envie aux autres", "Pour cacher la méthode", "Pour supprimer les audits"],
          1,
        ),
        sc(
          "Qui devrait décider du rangement d'un poste de travail ?",
          ["Un consultant extérieur uniquement", "Les personnes qui utilisent le poste", "Le service comptable", "Personne"],
          1,
        ),
        sc(
          "Combien d'heures par mois représentent 150 minutes perdues par jour sur 20 jours ouvrés ?",
          ["25 heures", "50 heures", "75 heures", "150 heures"],
          1,
          "150 x 20 = 3000 minutes, soit 50 heures.",
        ),
      ],
    },
  ],
  exam: [
    sc("Quel est le bon ordre des cinq S ?", ["Nettoyer, trier, ranger, maintenir, standardiser", "Trier, ranger, nettoyer, standardiser, maintenir", "Ranger, trier, standardiser, nettoyer, maintenir", "Standardiser, trier, ranger, nettoyer, maintenir"], 1),
    sc("Quel objectif vise le rangement ?", ["Cacher les objets", "Trouver un objet en moins de 30 secondes", "Acheter plus de meubles", "Rendre le poste décoratif"], 1),
    vf("Les objets utilisés tous les jours doivent être rangés à portée de main.", true),
    sc("Que fait-on des objets étiquetés en rouge ?", ["On les jette immédiatement", "On les place en zone d'attente puis on décide de leur sort", "On les range sur le bureau", "On les offre au client"], 1),
    mc("Quels bénéfices attend-on du 5S ?", ["Moins de temps de recherche", "Moins d'accidents", "Moins d'erreurs", "Plus de désordre"], [0, 1, 2]),
    sc("Que vise le cinquième S ?", ["Une discipline durable", "Un achat de matériel", "Un recrutement", "Un audit externe unique"], 0),
    sc("Pourquoi les audits 5S sont-ils courts et réguliers ?", ["Pour punir", "Pour maintenir les acquis dans la durée", "Pour remplacer les standards", "Pour réduire les effectifs"], 1),
    sc("Quel indicateur mesure directement un gain 5S ?", ["Le temps de recherche d'un outil", "Le nombre de réunions", "Le prix du loyer", "Le nombre de clients"], 0),
  ],
};

export const MGT_3_COURSES: SeedCourse[] = [LEAN, SCRUM, KANBAN, PROCESSUS, PDCA, RISQUES, DELEGATION, REUNIONS, PRIORITES, CINQ_S];
