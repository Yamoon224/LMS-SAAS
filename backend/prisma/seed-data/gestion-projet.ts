import { vf, type SeedCourse } from "./types";

export const GESTION_PROJET: SeedCourse = {
  title: "Gestion de projet : les fondamentaux",
  subtitle: "Cadrer, planifier, piloter et clôturer un projet avec méthode",
  description:
    "Une formation d'introduction pour toute personne appelée à conduire ou à participer à un projet. Vous apprendrez à cadrer un projet, à identifier les parties prenantes, à planifier avec un WBS et un diagramme de Gantt, à gérer les risques, puis à suivre l'avancement, communiquer et clôturer avec un retour d'expérience.",
  category: "Gestion de projet",
  level: "beginner",
  minutes: 240,
  modules: [
    {
      title: "Cadrer le projet",
      description:
        "Définir les objectifs, le périmètre et identifier les parties prenantes avant de démarrer.",
      minutes: 75,
      lessons: [
        {
          title: "Qu'est-ce qu'un projet ?",
          html: `<h3>Un effort temporaire pour un résultat unique</h3>
<p>Un projet est un ensemble d'activités temporaires, avec un début et une fin, destiné à produire un livrable, un service ou un résultat unique. Il se distingue de l'activité courante (la production, la comptabilité mensuelle), qui est répétitive et permanente.</p>
<h3>Le triangle des contraintes</h3>
<p>Tout projet doit arbitrer entre trois contraintes liées entre elles :</p>
<ul>
<li><strong>Le périmètre</strong> : ce qui doit être livré, avec quel niveau de qualité.</li>
<li><strong>Les délais</strong> : la date de livraison attendue.</li>
<li><strong>Les coûts</strong> : le budget et les ressources disponibles.</li>
</ul>
<p>Modifier l'une de ces contraintes a presque toujours un effet sur les deux autres. Ajouter des fonctionnalités sans toucher au budget ni au délai met le projet en danger.</p>
<h3>Les rôles clés</h3>
<ol>
<li>Le <strong>commanditaire</strong> (ou sponsor) finance et valide.</li>
<li>Le <strong>chef de projet</strong> planifie, coordonne et rend compte.</li>
<li>L'<strong>équipe projet</strong> réalise les activités.</li>
</ol>`,
        },
        {
          title: "Définir objectifs et périmètre",
          html: `<h3>Savoir pourquoi on fait le projet</h3>
<p>Le cadrage répond à une question simple : que voulons-nous obtenir, pour qui, dans quelles limites ? Un projet mal cadré dérive presque toujours.</p>
<h3>Les éléments d'une note de cadrage</h3>
<ul>
<li><strong>Le contexte et le besoin</strong> : le problème à résoudre ou l'opportunité à saisir.</li>
<li><strong>Les objectifs</strong> formulés de façon SMART : spécifiques, mesurables, atteignables, réalistes et temporels.</li>
<li><strong>Le périmètre</strong> : ce qui est inclus, mais aussi ce qui est explicitement exclu.</li>
<li><strong>Les livrables attendus</strong> et les critères d'acceptation.</li>
<li><strong>Le budget, les jalons et les contraintes</strong> connus.</li>
</ul>
<h3>Exemple d'objectif</h3>
<blockquote>Mettre en place un nouvel outil de gestion des commandes pour les 12 conseillers du service client avant le 30 septembre, avec un budget maximal de 15 000 euros.</blockquote>
<p>Lorsque des demandes s'ajoutent en cours de route sans validation, on parle de dérive du périmètre (scope creep). Un périmètre écrit et validé permet de dire non, ou de renégocier délai et budget.</p>`,
        },
        {
          title: "Identifier les parties prenantes",
          html: `<h3>Qui est concerné par le projet ?</h3>
<p>Les parties prenantes sont toutes les personnes ou organisations qui influencent le projet ou qui sont touchées par son résultat : commanditaire, utilisateurs, direction, fournisseurs, services support, clients.</p>
<h3>La matrice pouvoir / intérêt</h3>
<p>Pour décider comment traiter chacun, on les classe selon leur pouvoir d'influence et leur intérêt pour le projet :</p>
<ul>
<li><strong>Pouvoir fort, intérêt fort</strong> : à gérer de près, impliquer dans les décisions.</li>
<li><strong>Pouvoir fort, intérêt faible</strong> : à tenir satisfait, informer sur l'essentiel.</li>
<li><strong>Pouvoir faible, intérêt fort</strong> : à tenir informé, écouter leurs retours.</li>
<li><strong>Pouvoir faible, intérêt faible</strong> : à surveiller sans effort particulier.</li>
</ul>
<h3>Bonnes pratiques</h3>
<ol>
<li>Dresser la liste dès le cadrage, puis la mettre à jour.</li>
<li>Rencontrer les personnes clés pour comprendre leurs attentes.</li>
<li>Repérer les opposants potentiels tôt : ils sont plus faciles à convaincre avant qu'après.</li>
</ol>
<p>Une partie prenante oubliée peut bloquer un projet en fin de parcours.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Quelle caractéristique définit un projet ?",
          options: [
            { label: "Il est permanent et répétitif" },
            { label: "Il est temporaire et produit un résultat unique", correct: true },
            { label: "Il n'a pas de budget" },
            { label: "Il n'a pas de responsable" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement:
            "Quelles sont les trois contraintes du triangle d'un projet ? (plusieurs réponses)",
          options: [
            { label: "Le périmètre (et la qualité)", correct: true },
            { label: "Les délais", correct: true },
            { label: "La météo" },
            { label: "Les coûts", correct: true },
          ],
        },
        {
          statement: "Une partie prenante à fort pouvoir et à fort intérêt doit être :",
          options: [
            { label: "Ignorée" },
            { label: "Simplement surveillée" },
            { label: "Informée une fois par an" },
            { label: "Gérée de près et impliquée dans les décisions", correct: true },
          ],
        },
        vf(
          "Un périmètre explicitement validé aide à limiter la dérive du projet (scope creep).",
          true,
          "Il sert de référence pour refuser ou renégocier les demandes supplémentaires.",
        ),
      ],
    },
    {
      title: "Planifier : WBS, Gantt et risques",
      description:
        "Découper le travail, ordonnancer les tâches et anticiper ce qui peut mal tourner.",
      minutes: 90,
      lessons: [
        {
          title: "Le découpage du travail (WBS)",
          html: `<h3>Découper pour mieux maîtriser</h3>
<p>Le WBS (Work Breakdown Structure, ou structure de découpage du projet) décompose le projet en éléments de plus en plus petits jusqu'à obtenir des lots de travail faciles à estimer, à confier et à suivre.</p>
<h3>Les règles du WBS</h3>
<ul>
<li>Il se construit à partir des <strong>livrables</strong> et non des actions en vrac.</li>
<li>Il applique la <strong>règle des 100 %</strong> : l'ensemble des éléments d'un niveau doit couvrir la totalité du travail du niveau supérieur, sans oubli ni doublon.</li>
<li>Chaque lot de travail a un <strong>responsable unique</strong>.</li>
</ul>
<h3>Exemple</h3>
<p>Pour l'organisation d'un séminaire d'entreprise : lieu, programme, communication, logistique. Le lot « logistique » se divise ensuite en transport, restauration et hébergement.</p>
<h3>Ensuite : estimer</h3>
<ol>
<li>Estimer la durée et la charge de chaque lot de travail.</li>
<li>Impliquer ceux qui feront le travail, car ils estiment mieux.</li>
<li>Prévoir une marge raisonnable pour les imprévus.</li>
</ol>
<p>Un WBS complet est la base de la planification, du budget et du suivi.</p>`,
        },
        {
          title: "Planifier avec le diagramme de Gantt",
          html: `<h3>Visualiser le projet dans le temps</h3>
<p>Le diagramme de Gantt représente les tâches sous forme de barres horizontales placées sur un calendrier. La longueur de chaque barre correspond à la durée de la tâche, et des liens montrent les dépendances entre elles.</p>
<h3>Les notions à maîtriser</h3>
<ul>
<li><strong>Les dépendances</strong> : la forme la plus courante est « fin à début » (la tâche B démarre quand la tâche A est terminée).</li>
<li><strong>Les jalons</strong> : des événements sans durée qui marquent une étape (validation, livraison).</li>
<li><strong>Le chemin critique</strong> : la plus longue séquence de tâches dépendantes. Tout retard sur une tâche du chemin critique retarde la fin du projet.</li>
<li><strong>La marge</strong> : le retard possible d'une tâche hors chemin critique sans décaler la fin.</li>
</ul>
<h3>Construire son planning</h3>
<ol>
<li>Lister les tâches issues du WBS.</li>
<li>Définir les dépendances et les durées.</li>
<li>Affecter les ressources et vérifier leur disponibilité.</li>
<li>Identifier le chemin critique et les jalons.</li>
</ol>
<p>Le Gantt est un outil de planification et de communication, à mettre à jour régulièrement.</p>`,
        },
        {
          title: "Gérer les risques",
          html: `<h3>Un risque est un événement incertain</h3>
<p>Un risque est un événement possible qui, s'il se produit, a un effet positif ou négatif sur le projet. Il se distingue d'un problème, qui est déjà arrivé. Gérer les risques consiste à agir avant, pas à réagir après.</p>
<h3>La démarche</h3>
<ol>
<li><strong>Identifier</strong> : brainstorming avec l'équipe, retours d'expérience, listes de contrôle.</li>
<li><strong>Évaluer</strong> : estimer la probabilité et l'impact de chaque risque, puis les noter. La criticité est souvent calculée comme probabilité multipliée par impact.</li>
<li><strong>Traiter</strong> : choisir une réponse pour les risques les plus critiques.</li>
<li><strong>Suivre</strong> : réviser le registre des risques à chaque point d'avancement.</li>
</ol>
<h3>Les stratégies de réponse</h3>
<ul>
<li><strong>Éviter</strong> : supprimer la cause du risque.</li>
<li><strong>Réduire</strong> : diminuer la probabilité ou l'impact.</li>
<li><strong>Transférer</strong> : confier le risque à un tiers, par exemple par une assurance.</li>
<li><strong>Accepter</strong> : ne rien faire, ou prévoir une réserve.</li>
</ul>
<p>Chaque risque important doit avoir un responsable désigné.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Que signifie la règle des 100 % dans un WBS ?",
          options: [
            { label: "Chaque tâche doit durer 100 jours" },
            { label: "Le budget doit être dépensé à 100 %" },
            {
              label: "Les éléments d'un niveau couvrent la totalité du travail du niveau supérieur",
              correct: true,
            },
            { label: "Toutes les tâches doivent être terminées en même temps" },
          ],
        },
        {
          statement: "Dans un diagramme de Gantt, qu'est-ce que le chemin critique ?",
          options: [
            { label: "La tâche la plus coûteuse" },
            {
              label:
                "La séquence de tâches dépendantes la plus longue, qui détermine la date de fin",
              correct: true,
            },
            { label: "Le chemin pour atteindre le bureau du client" },
            { label: "La liste des risques majeurs" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement:
            "Quelles sont des stratégies de réponse à un risque négatif ? (plusieurs réponses)",
          options: [
            { label: "Éviter", correct: true },
            { label: "Ignorer sans le documenter" },
            { label: "Réduire", correct: true },
            { label: "Transférer", correct: true },
          ],
        },
        vf(
          "Un risque est un événement qui s'est déjà produit.",
          false,
          "Un risque est un événement incertain ; lorsqu'il se produit, il devient un problème.",
        ),
      ],
    },
    {
      title: "Suivre, communiquer et clôturer",
      description:
        "Piloter l'avancement, informer les bonnes personnes et tirer les leçons du projet.",
      minutes: 75,
      lessons: [
        {
          title: "Suivre l'avancement",
          html: `<h3>Comparer le réel au prévu</h3>
<p>Le suivi consiste à mesurer régulièrement où en est le projet par rapport au plan, puis à corriger l'écart sans attendre qu'il soit trop grand.</p>
<h3>Les indicateurs utiles</h3>
<ul>
<li><strong>L'avancement des tâches</strong> : pourcentage réalisé, jalons atteints.</li>
<li><strong>Le délai</strong> : écart entre les dates prévues et les dates réelles.</li>
<li><strong>Le coût</strong> : budget consommé comparé au budget prévu pour l'avancement atteint.</li>
<li><strong>Les risques et les problèmes ouverts</strong>.</li>
</ul>
<h3>Rituels de pilotage</h3>
<ol>
<li>Un point d'équipe court et régulier, par exemple chaque semaine.</li>
<li>Un tableau de bord synthétique pour le commanditaire, souvent avec des voyants vert, orange et rouge.</li>
<li>Un comité de pilotage à intervalles fixes pour les décisions importantes.</li>
</ol>
<h3>Réagir aux écarts</h3>
<p>Quand un retard apparaît, analysez la cause, puis choisissez : ajouter des ressources, ajuster le périmètre, replanifier ou négocier le délai. Toute modification du périmètre, du budget ou du délai passe par une gestion des changements : demande écrite, analyse d'impact, décision du commanditaire.</p>`,
        },
        {
          title: "Communiquer avec les parties prenantes",
          html: `<h3>Informer la bonne personne, au bon moment</h3>
<p>Une mauvaise communication est l'une des causes les plus fréquentes d'échec d'un projet. Elle se prépare dans un plan de communication.</p>
<h3>Le plan de communication précise</h3>
<ul>
<li><strong>À qui</strong> : chaque partie prenante ou groupe.</li>
<li><strong>Quoi</strong> : le contenu utile à cette personne.</li>
<li><strong>Quand</strong> : la fréquence ou l'événement déclencheur.</li>
<li><strong>Comment</strong> : réunion, e-mail, tableau de bord, atelier.</li>
<li><strong>Qui</strong> : l'émetteur responsable.</li>
</ul>
<h3>Quelques principes</h3>
<ol>
<li>Adapter le niveau de détail : la direction attend l'essentiel, l'équipe a besoin du détail.</li>
<li>Annoncer rapidement les mauvaises nouvelles, avec des solutions proposées.</li>
<li>Écrire les décisions importantes dans un compte rendu : qui, quoi, quand.</li>
<li>Écouter les retours des utilisateurs, surtout avant la mise en service.</li>
</ol>
<blockquote>Une mauvaise nouvelle annoncée tôt se traite ; annoncée tard, elle se subit.</blockquote>`,
        },
        {
          title: "Clôturer et capitaliser",
          html: `<h3>Terminer proprement</h3>
<p>La clôture est souvent négligée, car l'équipe est déjà attirée par le projet suivant. Pourtant, c'est elle qui officialise la fin du projet et qui permet d'apprendre.</p>
<h3>Les activités de clôture</h3>
<ul>
<li><strong>Recette et validation</strong> : le client vérifie les livrables au regard des critères d'acceptation, puis signe le procès-verbal de réception.</li>
<li><strong>Transfert</strong> : documentation, formation et passage en exploitation.</li>
<li><strong>Clôture administrative</strong> : paiements, contrats, archivage, libération des ressources.</li>
<li><strong>Bilan</strong> : comparaison des résultats avec les objectifs, des coûts et des délais avec le plan.</li>
</ul>
<h3>Le retour d'expérience</h3>
<p>Réunissez l'équipe et les parties prenantes clés pour répondre à trois questions : qu'est-ce qui a bien fonctionné, qu'est-ce qui a posé problème, que ferons-nous autrement la prochaine fois ?</p>
<ol>
<li>Adopter un ton sans reproche : on cherche des causes, pas des coupables.</li>
<li>Consigner les enseignements dans un document accessible.</li>
<li>Remercier et reconnaître la contribution de chacun.</li>
</ol>`,
        },
      ],
      quiz: [
        {
          statement: "Que faut-il faire lorsqu'un retard apparaît dans le projet ?",
          options: [
            { label: "Analyser la cause et décider d'une action corrective", correct: true },
            { label: "Attendre la fin du projet" },
            { label: "Supprimer le suivi" },
            { label: "Cacher l'information au commanditaire" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Que précise un plan de communication ? (plusieurs réponses)",
          options: [
            { label: "À qui l'on s'adresse", correct: true },
            { label: "Le salaire de chaque membre" },
            { label: "La fréquence ou le moment de l'information", correct: true },
            { label: "Le canal utilisé", correct: true },
          ],
        },
        {
          statement: "Que signe le client pour valider officiellement les livrables ?",
          options: [
            { label: "Une facture" },
            { label: "Un contrat de travail" },
            { label: "Un procès-verbal de réception", correct: true },
            { label: "Une demande de congé" },
          ],
        },
        vf(
          "Le retour d'expérience vise à désigner un coupable des difficultés rencontrées.",
          false,
          "Il cherche les causes et les enseignements pour s'améliorer, sans reproche.",
        ),
      ],
    },
  ],
  exam: [
    {
      statement:
        "Dans le triangle des contraintes d'un projet, que se passe-t-il généralement si l'on ajoute du périmètre sans changer le reste ?",
      options: [
        { label: "Rien, les contraintes sont indépendantes" },
        { label: "Les délais ou les coûts sont mis sous tension", correct: true },
        { label: "Le projet s'arrête automatiquement" },
        { label: "Le risque disparaît" },
      ],
    },
    {
      statement: "Quel élément n'appartient PAS à une note de cadrage ?",
      options: [
        { label: "Les objectifs" },
        { label: "Le périmètre inclus et exclu" },
        { label: "Le budget connu" },
        { label: "Les opinions personnelles de l'équipe sur ses collègues", correct: true },
      ],
    },
    {
      kind: "MULTIPLE_CHOICE",
      statement:
        "Quels critères permettent de classer les parties prenantes dans la matrice ? (plusieurs réponses)",
      options: [
        { label: "Le pouvoir d'influence", correct: true },
        { label: "L'âge" },
        { label: "L'intérêt pour le projet", correct: true },
        { label: "La couleur du logo" },
      ],
    },
    {
      statement: "Un WBS est construit à partir :",
      options: [
        { label: "Des livrables à produire", correct: true },
        { label: "Des anniversaires de l'équipe" },
        { label: "Du hasard" },
        { label: "Des factures reçues" },
      ],
    },
    vf(
      "Un retard sur une tâche du chemin critique retarde la date de fin du projet.",
      true,
      "Par définition, les tâches du chemin critique n'ont pas de marge.",
    ),
    {
      statement: "Comment est souvent calculée la criticité d'un risque ?",
      options: [
        { label: "Probabilité multipliée par impact", correct: true },
        { label: "Budget divisé par durée" },
        { label: "Nombre de réunions par semaine" },
        { label: "Nombre de participants au projet" },
      ],
    },
    {
      statement: "Souscrire une assurance pour couvrir un risque correspond à quelle stratégie ?",
      options: [
        { label: "Éviter" },
        { label: "Accepter" },
        { label: "Réduire" },
        { label: "Transférer", correct: true },
      ],
    },
    {
      kind: "MULTIPLE_CHOICE",
      statement:
        "Quelles pratiques favorisent un bon suivi et une bonne communication ? (plusieurs réponses)",
      options: [
        { label: "Un tableau de bord avec des indicateurs d'avancement", correct: true },
        {
          label: "Une demande écrite et une analyse d'impact pour chaque changement important",
          correct: true,
        },
        { label: "Annoncer tôt les mauvaises nouvelles avec des solutions", correct: true },
        { label: "Ne jamais mettre à jour le planning" },
      ],
    },
    vf(
      "La clôture d'un projet comprend la recette des livrables, le bilan et le retour d'expérience.",
      true,
    ),
  ],
};
