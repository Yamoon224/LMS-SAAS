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

const OKR: SeedCourse = {
  title: "OKR : piloter par objectifs et résultats clés",
  subtitle: "Aligner les équipes sur l'essentiel avec des objectifs ambitieux et mesurables",
  description:
    "Une méthode concrète pour définir des objectifs inspirants et des résultats clés mesurables, les décliner dans l'organisation et les suivre chaque semaine. Vous apprendrez à éviter les erreurs classiques et à instaurer un rythme de pilotage durable.",
  category: "Management",
  level: "beginner",
  minutes: 150,
  objectives: [
    "Définir un objectif qualitatif et inspirant",
    "Formuler des résultats clés mesurables et vérifiables",
    "Distinguer résultats clés et listes de tâches",
    "Aligner les OKR des équipes sur ceux de l'entreprise",
    "Animer un suivi hebdomadaire et noter les résultats en fin de cycle",
  ],
  requirements: ["Aucun prérequis : une expérience d'équipe ou de projet est un plus"],
  modules: [
    {
      title: "Comprendre la méthode OKR",
      description: "Origine, principes et structure d'un OKR.",
      minutes: 50,
      lessons: [
        {
          title: "Origine et principes des OKR",
          html: `<h3>Une méthode née dans la technologie</h3>
<p>OKR signifie <strong>Objectives and Key Results</strong>, soit objectifs et résultats clés. Andy Grove l'a pratiquée chez Intel, puis John Doerr l'a introduite chez Google à la fin des années 1990. Elle s'est ensuite diffusée dans de nombreuses organisations.</p>
<h3>Les principes fondateurs</h3>
<ul>
<li><strong>Peu d'objectifs</strong> : trois à cinq par équipe et par cycle, pour forcer à choisir.</li>
<li><strong>Ambition</strong> : un OKR doit sortir de la zone de confort.</li>
<li><strong>Transparence</strong> : les OKR sont visibles de tous, ce qui facilite l'alignement.</li>
<li><strong>Cycle court</strong> : le plus souvent un trimestre, avec un point régulier.</li>
</ul>
<p>Les OKR ne sont pas un outil d'évaluation individuelle ni un lien automatique avec la rémunération. Ils servent à concentrer l'énergie collective sur ce qui compte vraiment et à apprendre vite.</p>`,
        },
        {
          title: "Objectif et résultats clés : la structure",
          html: `<h3>Deux niveaux complémentaires</h3>
<p>L'<strong>objectif</strong> répond à la question « où voulons-nous aller ? ». Il est qualitatif, motivant, court et limité dans le temps. Les <strong>résultats clés</strong> répondent à « comment saurons-nous que nous y sommes ? ». Ils sont chiffrés et vérifiables.</p>
<h3>Un exemple</h3>
<blockquote>Objectif : devenir la référence du service client de notre région.</blockquote>
<ul>
<li>Faire passer la satisfaction client de 72 % à 85 %.</li>
<li>Réduire le délai moyen de réponse de 24 h à 4 h.</li>
<li>Atteindre 60 avis clients positifs publiés.</li>
</ul>
<h3>Règles de formulation</h3>
<ol>
<li>Un objectif ne contient pas de chiffre : c'est la direction.</li>
<li>Un résultat clé mesure un effet, pas une activité.</li>
<li>Deux à cinq résultats clés par objectif suffisent.</li>
<li>Chaque résultat clé a une valeur de départ et une cible.</li>
</ol>`,
        },
      ],
      quiz: [
        sc("Que signifie le sigle OKR ?", ["Objectifs et résultats clés", "Organisation et knowledge reporting", "Opérations et KPI récurrents", "Objectifs, kaizen et retours"], 0),
        sc("Combien d'objectifs est-il recommandé de fixer par équipe et par cycle ?", ["Dix à quinze", "Un seul, jamais plus", "Trois à cinq", "Autant que de collaborateurs"], 2, "Peu d'objectifs obligent à prioriser."),
        vf("Un objectif OKR bien formulé contient toujours une cible chiffrée.", false, "L'objectif est qualitatif ; ce sont les résultats clés qui sont chiffrés."),
      ],
    },
    {
      title: "Rédiger de bons OKR",
      description: "Formuler des résultats clés mesurables et éviter les pièges.",
      minutes: 50,
      lessons: [
        {
          title: "Des résultats clés mesurables",
          html: `<h3>Mesurer un effet, pas une activité</h3>
<p>Un bon résultat clé décrit un changement observable. « Lancer trois campagnes e-mail » est une activité. « Obtenir 1 200 inscriptions à l'infolettre » est un résultat : il dépend de l'effet des campagnes.</p>
<h3>Le test de vérification</h3>
<ul>
<li>Une personne extérieure peut-elle dire sans discussion si la cible est atteinte ?</li>
<li>La valeur de départ est-elle connue ?</li>
<li>La cible est-elle ambitieuse mais crédible ?</li>
</ul>
<h3>Deux familles de résultats clés</h3>
<p>Les résultats <strong>quantitatifs</strong> reposent sur un indicateur numérique (chiffre d'affaires, taux, délai). Les résultats <strong>par jalon</strong> décrivent un état atteint (« certification obtenue »). Privilégiez les premiers et limitez les seconds à ce qui ne peut pas se chiffrer. Pour éviter que l'équipe ne favorise la quantité au détriment de la qualité, associez un indicateur de qualité à un indicateur de volume.</p>`,
        },
        {
          title: "Erreurs classiques et notation",
          html: `<h3>Les pièges les plus fréquents</h3>
<ul>
<li><strong>La liste de tâches déguisée</strong> : des actions à cocher au lieu d'effets à obtenir.</li>
<li><strong>Trop d'OKR</strong> : au-delà de cinq objectifs, plus rien n'est prioritaire.</li>
<li><strong>Des objectifs sans ambition</strong> : atteints à 100 % chaque fois, ils révèlent une cible trop prudente.</li>
<li><strong>L'oubli du suivi</strong> : des OKR rédigés puis ignorés jusqu'à la fin du trimestre.</li>
</ul>
<h3>Noter en fin de cycle</h3>
<p>On attribue à chaque résultat clé un score entre 0 et 1, ou en pourcentage. Chez Google, un score moyen de 0,6 à 0,7 est considéré comme sain pour des objectifs ambitieux, car atteindre 1,0 en permanence signale des cibles trop faciles.</p>
<p>La notation sert à apprendre : on analyse ce qui a fonctionné, ce qui a freiné, puis on ajuste le cycle suivant. Ce n'est pas un instrument de sanction.</p>`,
        },
      ],
      quiz: [
        sc("Lequel de ces énoncés est un bon résultat clé ?", ["Organiser trois réunions de suivi", "Améliorer la qualité", "Rédiger un plan de communication", "Passer le taux de retours produits de 8 % à 3 %"], 3),
        mc("Quels signes révèlent des OKR mal conçus ?", ["Une liste d'actions à cocher", "Plus de dix objectifs par équipe", "Des cibles chiffrées avec valeur de départ", "Aucun suivi pendant le trimestre"], [0, 1, 3]),
        vf("Atteindre systématiquement 100 % de tous les résultats clés prouve que les cibles étaient bien calibrées.", false, "Cela indique plutôt des cibles trop faciles."),
      ],
    },
    {
      title: "Déployer et suivre les OKR",
      description: "Alignement, rituels de suivi et bilan de cycle.",
      minutes: 50,
      lessons: [
        {
          title: "Aligner les OKR dans l'organisation",
          html: `<h3>Cascade et dialogue</h3>
<p>Les OKR de l'entreprise donnent le cap. Chaque équipe définit ensuite les siens pour y contribuer. L'alignement ne se fait pas uniquement du haut vers le bas : les équipes proposent aussi des objectifs, car elles connaissent le terrain.</p>
<h3>Une démarche en trois temps</h3>
<ol>
<li><strong>La direction</strong> présente trois à cinq objectifs d'entreprise pour le cycle.</li>
<li><strong>Les équipes</strong> proposent leurs OKR et expliquent leur contribution.</li>
<li><strong>Un échange</strong> permet d'ajuster, de repérer les dépendances et d'arbitrer les conflits.</li>
</ol>
<h3>Les dépendances</h3>
<p>Si le résultat d'une équipe dépend d'une autre, il faut le dire dès le début. Un OKR commercial ambitieux qui suppose une livraison plus rapide doit apparaître aussi dans les priorités de la logistique. Sans cela, l'équipe dépendante n'aura pas le temps de répondre.</p>
<p>Enfin, deux niveaux suffisent souvent pour une petite organisation : entreprise et équipe.</p>`,
        },
        {
          title: "Rituels de suivi et bilan de cycle",
          html: `<h3>Un rythme régulier</h3>
<p>Les OKR vivent par leur suivi. Un point hebdomadaire de 15 à 30 minutes suffit : chaque responsable met à jour l'avancement et son niveau de confiance (vert, orange, rouge), puis signale les blocages.</p>
<h3>Questions du point hebdomadaire</h3>
<ul>
<li>Quels résultats clés ont progressé depuis la dernière semaine ?</li>
<li>Lesquels sont en danger et pourquoi ?</li>
<li>De quelle aide avons-nous besoin ?</li>
<li>Quelles sont les trois priorités de la semaine ?</li>
</ul>
<h3>Le bilan de fin de cycle</h3>
<p>À la fin du trimestre, on note, on célèbre les réussites et on tire des enseignements : qu'a-t-on appris, quels OKR reconduire, lesquels abandonner ? On sépare cette revue des entretiens de performance individuels pour que les équipes osent fixer des cibles ambitieuses sans craindre la sanction.</p>`,
        },
      ],
      quiz: [
        sc("Quelle fréquence de suivi est recommandée pour des OKR trimestriels ?", ["Une fois par an", "Uniquement à la fin du trimestre", "Chaque jour pendant une heure", "Un point court chaque semaine"], 3),
        sc("Pourquoi signaler les dépendances entre équipes dès le départ ?", ["Pour désigner un responsable en cas d'échec", "Pour que l'équipe dépendante puisse prévoir sa contribution", "Pour réduire le nombre d'objectifs à un", "Pour éviter de noter les résultats"], 1),
        vf("Les OKR sont définis uniquement par la direction et imposés aux équipes sans échange.", false, "Les équipes proposent aussi leurs OKR."),
      ],
    },
  ],
  exam: [
    sc("Quelle est la différence entre un objectif et un résultat clé ?", ["L'objectif est qualitatif et inspirant ; le résultat clé est mesurable", "Les deux sont des chiffres", "L'objectif est une tâche, le résultat clé une personne", "Il n'y en a aucune"], 0),
    sc("Quelle est la durée de cycle la plus courante ?", ["Une semaine", "Un trimestre", "Cinq ans", "Un jour"], 1),
    sc("Qui a introduit les OKR chez Google ?", ["Peter Drucker", "Michael Porter", "John Doerr", "Kurt Lewin"], 2),
    mc("Quelles caractéristiques décrivent une bonne démarche OKR ?", ["Peu d'objectifs", "Transparence", "Suivi régulier", "Liaison automatique à la rémunération"], [0, 1, 2]),
    sc("Un score moyen de 0,6 à 0,7 chez Google est considéré comme…", ["Un échec grave", "Sain pour des objectifs ambitieux", "Un signe de triche", "Impossible à obtenir"], 1),
    vf("« Organiser quatre ateliers » est un résultat clé bien formulé.", false, "C'est une activité, pas un effet mesuré."),
    sc("Quel est l'intérêt d'associer un indicateur de qualité à un indicateur de volume ?", ["Empêcher qu'on privilégie la quantité au détriment de la qualité", "Doubler le nombre de résultats clés", "Supprimer la valeur de départ", "Éviter le suivi"], 0),
    sc("À quoi sert la notation de fin de cycle ?", ["À sanctionner les équipes", "À remplacer l'entretien annuel", "À apprendre et ajuster le cycle suivant", "À fixer les salaires"], 2),
  ],
};

const KPI: SeedCourse = {
  title: "KPI et tableaux de bord de pilotage",
  subtitle: "Choisir les bons indicateurs et construire un tableau de bord qui aide vraiment à décider",
  description:
    "Apprenez à sélectionner un petit nombre d'indicateurs pertinents, à fixer des cibles et des seuils d'alerte, puis à concevoir un tableau de bord lisible. Vous verrez aussi comment animer des revues de pilotage qui débouchent sur des actions.",
  category: "Management",
  level: "intermediate",
  minutes: 210,
  price: 18000,
  compareAtPrice: 24000,
  objectives: [
    "Distinguer indicateur de résultat et indicateur de pilotage",
    "Sélectionner des KPI alignés sur la stratégie",
    "Définir une fiche d'indicateur avec formule, source et fréquence",
    "Fixer des cibles et des seuils d'alerte pertinents",
    "Concevoir un tableau de bord lisible d'une page",
    "Animer une revue de pilotage orientée vers l'action",
  ],
  requirements: ["Savoir calculer un pourcentage et une moyenne", "Avoir une expérience de suivi d'activité"],
  modules: [
    {
      title: "Choisir les bons indicateurs",
      description: "Types d'indicateurs et critères de sélection des KPI.",
      minutes: 70,
      lessons: [
        {
          title: "Indicateurs de résultat et de pilotage",
          html: `<h3>Deux regards sur la performance</h3>
<p>Un <strong>indicateur de résultat</strong> (ou retardé) mesure ce qui s'est produit : chiffre d'affaires, marge, taux de départ. Il est fiable mais arrive trop tard pour corriger. Un <strong>indicateur de pilotage</strong> (ou avancé) mesure ce qui annonce le résultat : nombre de rendez-vous commerciaux, délai de traitement, taux de participation à la formation.</p>
<h3>Un exemple en vente</h3>
<ul>
<li>Résultat : chiffre d'affaires mensuel.</li>
<li>Pilotage : nombre de propositions envoyées et taux de transformation.</li>
</ul>
<p>Un bon système combine les deux : le résultat indique si la stratégie fonctionne, le pilotage indique quoi faire maintenant. Un <strong>KPI</strong> (Key Performance Indicator) est un indicateur choisi parce qu'il éclaire un objectif stratégique ; tous les indicateurs ne méritent pas ce titre. Mieux vaut cinq KPI utilisés que trente tableaux ignorés.</p>`,
        },
        {
          title: "Critères d'un bon KPI",
          html: `<h3>Les critères de sélection</h3>
<p>Un bon KPI est relié à un objectif précis. On peut le vérifier avec ces critères :</p>
<ul>
<li><strong>Pertinent</strong> : il répond à une question de décision.</li>
<li><strong>Mesurable</strong> : sa définition ne laisse pas de place au doute.</li>
<li><strong>Disponible</strong> : les données existent à un coût raisonnable.</li>
<li><strong>Influençable</strong> : l'équipe concernée peut agir sur lui.</li>
<li><strong>Comparable</strong> : on peut le suivre dans le temps.</li>
</ul>
<h3>La fiche d'indicateur</h3>
<p>Pour éviter les débats sur les chiffres, chaque KPI possède une fiche : nom, objectif servi, formule de calcul, source des données, fréquence, responsable et cible. Sans formule partagée, deux services calculent « le taux de rotation » de façons différentes et se contredisent.</p>
<p>Attention aux <strong>indicateurs de vanité</strong>, flatteurs mais sans lien avec la décision, comme un nombre total d'abonnés qui ne distingue pas les actifs des inactifs.</p>`,
        },
      ],
      quiz: [
        sc("Lequel de ces indicateurs est un indicateur de pilotage (avancé) ?", ["Le chiffre d'affaires de l'an dernier", "La marge nette annuelle", "Le nombre de propositions commerciales envoyées", "Le taux de départ annuel"], 2),
        mc("Quels éléments figurent dans une fiche d'indicateur ?", ["La formule de calcul", "La source des données", "La couleur du logo", "Le responsable du suivi"], [0, 1, 3]),
        vf("Plus un tableau de bord contient d'indicateurs, meilleur est le pilotage.", false, "Trop d'indicateurs diluent l'attention ; on privilégie un petit nombre de KPI utiles."),
      ],
    },
    {
      title: "Cibles, seuils et construction du tableau de bord",
      description: "Fixer des cibles et concevoir un tableau de bord lisible.",
      minutes: 70,
      lessons: [
        {
          title: "Cibles, seuils et alertes",
          html: `<h3>Donner un sens au chiffre</h3>
<p>Un indicateur isolé ne dit rien : 82 % est-il bon ou mauvais ? Il faut le comparer à une <strong>cible</strong>, à une période précédente ou à une référence externe.</p>
<h3>Construire une cible</h3>
<ol>
<li>Partir de la valeur actuelle (la base de départ).</li>
<li>Tenir compte de l'objectif stratégique et des moyens alloués.</li>
<li>Viser un niveau ambitieux mais réaliste.</li>
</ol>
<h3>Les seuils d'alerte</h3>
<p>On définit généralement trois zones, souvent codées par couleur : vert (cible atteinte), orange (vigilance), rouge (action immédiate). Les seuils sont fixés à l'avance, ce qui évite de les discuter après coup.</p>
<ul>
<li>Vert : au moins 95 % de la cible.</li>
<li>Orange : entre 85 % et 95 %.</li>
<li>Rouge : moins de 85 %.</li>
</ul>
<p>Ces valeurs sont un exemple : chaque organisation adapte les siennes à la tolérance au risque de l'indicateur.</p>`,
        },
        {
          title: "Concevoir un tableau de bord lisible",
          html: `<h3>Un tableau de bord répond à une question</h3>
<p>Avant de dessiner, il faut savoir qui l'utilisera et pour décider quoi. Un tableau de bord de direction ne ressemble pas à celui d'une équipe de support.</p>
<h3>Règles de conception</h3>
<ul>
<li><strong>Une page</strong> : l'essentiel doit tenir sans défilement.</li>
<li><strong>Hiérarchie visuelle</strong> : les KPI principaux en haut, le détail en dessous.</li>
<li><strong>Comparaison</strong> : afficher la cible et la tendance à côté de la valeur.</li>
<li><strong>Graphiques adaptés</strong> : courbe pour une évolution, barres pour une comparaison.</li>
<li><strong>Sobriété</strong> : peu de couleurs, réservées aux alertes.</li>
</ul>
<h3>Le piège de la décoration</h3>
<p>Les effets visuels (3D, jauges multiples) rendent la lecture plus difficile sans rien ajouter. Un chiffre bien présenté avec son écart à la cible vaut mieux qu'un graphique spectaculaire. Enfin, le tableau de bord doit être mis à jour à une fréquence cohérente avec la décision qu'il éclaire.</p>`,
        },
      ],
      quiz: [
        sc("Pourquoi définir les seuils d'alerte à l'avance ?", ["Pour éviter de les discuter après coup", "Pour supprimer l'orange", "Pour réduire le nombre de KPI", "Pour masquer les mauvais chiffres"], 0),
        sc("Quel graphique convient le mieux pour montrer l'évolution d'un indicateur dans le temps ?", ["Un camembert", "Une courbe", "Un histogramme 3D", "Un tableau sans mise en forme"], 1),
        vf("Un tableau de bord de direction doit contenir autant de détails qu'un rapport opérationnel.", false, "Il doit se limiter à l'essentiel pour la décision."),
      ],
    },
    {
      title: "Animer le pilotage",
      description: "Revues de performance et erreurs à éviter.",
      minutes: 70,
      lessons: [
        {
          title: "Conduire une revue de pilotage",
          html: `<h3>Du chiffre à l'action</h3>
<p>Un tableau de bord n'a de valeur que s'il déclenche des décisions. La revue de pilotage est la réunion où l'on lit les écarts, on les explique et on décide.</p>
<h3>Une trame simple</h3>
<ol>
<li><strong>Constat</strong> : quels indicateurs s'écartent de la cible ?</li>
<li><strong>Analyse</strong> : quelles sont les causes, au-delà des symptômes ?</li>
<li><strong>Décision</strong> : quelles actions, avec quel responsable et quelle échéance ?</li>
<li><strong>Suivi</strong> : où en sont les actions décidées la fois précédente ?</li>
</ol>
<h3>Bonnes pratiques</h3>
<ul>
<li>Envoyer les chiffres avant la réunion pour consacrer le temps à l'analyse.</li>
<li>Concentrer la discussion sur les indicateurs en rouge.</li>
<li>Limiter la durée à 45 ou 60 minutes.</li>
<li>Consigner chaque décision dans un relevé d'actions.</li>
</ul>
<p>L'objectif n'est pas de chercher un coupable mais de comprendre et de corriger.</p>`,
        },
        {
          title: "Dérives et fiabilité des données",
          html: `<h3>La loi de Goodhart</h3>
<p>Lorsqu'un indicateur devient une cible, il cesse souvent d'être un bon indicateur. Si l'on évalue un centre d'appels sur la durée moyenne des appels, les conseillers raccourcissent les échanges, parfois au détriment du client. La parade consiste à équilibrer les mesures : durée, mais aussi satisfaction et résolution au premier contact.</p>
<h3>Les erreurs fréquentes</h3>
<ul>
<li><strong>Trop d'indicateurs</strong> : l'attention se disperse.</li>
<li><strong>Des définitions floues</strong> : chaque service calcule à sa façon.</li>
<li><strong>Des données tardives</strong> : on pilote avec un rétroviseur.</li>
<li><strong>L'absence d'action</strong> : les chiffres sont commentés mais rien ne change.</li>
</ul>
<h3>Fiabiliser les données</h3>
<p>Identifier une source unique par indicateur, automatiser les extractions quand c'est possible, contrôler les valeurs aberrantes et documenter les changements de méthode. Quand un chiffre est contesté, on corrige d'abord la donnée avant de débattre de la stratégie.</p>`,
        },
      ],
      quiz: [
        sc("Quel est le premier temps d'une revue de pilotage bien structurée ?", ["Décider des sanctions", "Constater les écarts à la cible", "Changer les cibles", "Supprimer les indicateurs"], 1),
        sc("Que dit la loi de Goodhart ?", ["Un indicateur devenu cible perd souvent sa valeur d'indicateur", "Plus de données donnent de meilleures décisions", "Les KPI doivent être secrets", "La cible doit être inatteignable"], 0),
        vf("Envoyer les chiffres avant la réunion permet de consacrer le temps à l'analyse.", true),
      ],
    },
  ],
  exam: [
    sc("Un indicateur retardé…", ["Annonce le résultat futur", "Mesure ce qui s'est déjà produit", "N'est jamais utile", "Remplace la cible"], 1),
    sc("Quel critère signifie que l'équipe peut agir sur l'indicateur ?", ["Comparable", "Disponible", "Influençable", "Pertinent"], 2),
    mc("Que doit contenir une fiche d'indicateur ?", ["Formule de calcul", "Fréquence de mesure", "Source des données", "Nombre de pages du rapport"], [0, 1, 2]),
    sc("Dans un système de zones vert / orange / rouge, que signifie le rouge ?", ["Cible dépassée", "Vigilance légère", "Action immédiate", "Indicateur supprimé"], 2),
    sc("Quelle est une limite typique d'un tableau de bord surchargé ?", ["Il se met à jour trop vite", "Il dilue l'attention sur l'essentiel", "Il réduit la fiabilité des données", "Il supprime les cibles"], 1),
    vf("Un indicateur de vanité est flatteur mais peu utile à la décision.", true),
    sc("Comment limiter l'effet pervers d'un indicateur de durée dans un centre d'appels ?", ["L'associer à un indicateur de satisfaction", "Supprimer tous les indicateurs", "Doubler la cible de durée", "Le garder secret"], 0),
    sc("Quelle est la finalité d'une revue de pilotage ?", ["Désigner un coupable", "Décider des actions correctives avec responsable et échéance", "Présenter des graphiques colorés", "Rédiger un rapport annuel"], 1),
  ],
};

const CHANGEMENT: SeedCourse = {
  title: "Conduite du changement en entreprise",
  subtitle: "Préparer, communiquer et ancrer une transformation en embarquant les équipes",
  description:
    "Une transformation échoue rarement sur le plan technique : elle échoue sur l'adhésion. Cette formation présente les modèles de référence, les réactions humaines face au changement et les outils concrets pour mobiliser, communiquer et ancrer durablement les nouvelles pratiques.",
  category: "Management",
  level: "intermediate",
  minutes: 240,
  price: 22500,
  objectives: [
    "Expliquer pourquoi les projets de changement échouent",
    "Appliquer le modèle en huit étapes de Kotter",
    "Analyser les parties prenantes et leur niveau d'adhésion",
    "Identifier les phases émotionnelles du changement",
    "Construire un plan de communication et de formation",
    "Mesurer l'adoption et ancrer les nouvelles pratiques",
  ],
  requirements: ["Avoir vécu ou piloté un projet touchant l'organisation", "Notions de base du management d'équipe"],
  modules: [
    {
      title: "Comprendre le changement",
      description: "Pourquoi le changement échoue et quels modèles utiliser.",
      minutes: 80,
      lessons: [
        {
          title: "Pourquoi les changements échouent",
          html: `<h3>Un problème d'humains avant tout</h3>
<p>Une nouvelle organisation ou un nouvel outil peut être excellent sur le papier et échouer parce que les personnes concernées ne l'adoptent pas. Les causes d'échec les plus citées sont humaines.</p>
<ul>
<li><strong>Un sens mal expliqué</strong> : les équipes ne comprennent pas pourquoi le changement est nécessaire.</li>
<li><strong>Un sponsor absent</strong> : la direction annonce puis disparaît.</li>
<li><strong>Une communication tardive ou descendante</strong> : les rumeurs prennent la place de l'information.</li>
<li><strong>Un manque de formation</strong> : on demande de faire autrement sans donner les moyens.</li>
<li><strong>Des résistances ignorées</strong> : on les traite comme de l'obstruction.</li>
</ul>
<h3>Résistance et information</h3>
<p>La résistance est une réaction normale : elle exprime souvent une crainte légitime (perte de repères, de compétence, de statut). L'écouter donne de précieuses informations sur ce qui doit être clarifié ou corrigé dans le projet.</p>`,
        },
        {
          title: "Le modèle de Kotter et la courbe du changement",
          html: `<h3>Les huit étapes de Kotter</h3>
<p>John Kotter propose un cheminement en huit étapes :</p>
<ol>
<li>Créer un sentiment d'urgence.</li>
<li>Former une coalition directrice.</li>
<li>Élaborer une vision et une stratégie.</li>
<li>Communiquer la vision.</li>
<li>Lever les obstacles et donner du pouvoir d'agir.</li>
<li>Produire des victoires à court terme.</li>
<li>Consolider les acquis et poursuivre le changement.</li>
<li>Ancrer les nouvelles pratiques dans la culture.</li>
</ol>
<h3>La courbe émotionnelle</h3>
<p>Inspirée des travaux d'Elisabeth Kübler-Ross sur le deuil, la courbe du changement décrit des phases fréquentes : choc, déni, colère, négociation, abattement, puis acceptation et engagement. Toutes les personnes ne vivent pas toutes les phases ni dans cet ordre, mais le repère aide le manager à adapter son soutien : informer au début, écouter pendant la phase de colère, accompagner la montée en compétence ensuite.</p>`,
        },
      ],
      quiz: [
        sc("Quelle est la première étape du modèle de Kotter ?", ["Ancrer les pratiques dans la culture", "Produire des victoires à court terme", "Créer un sentiment d'urgence", "Former les utilisateurs"], 2),
        mc("Quelles sont des causes fréquentes d'échec d'un changement ?", ["Un sens mal expliqué", "Un sponsor absent", "Une formation suffisante", "Des résistances ignorées"], [0, 1, 3]),
        vf("La résistance au changement est toujours de la mauvaise volonté.", false, "Elle exprime souvent des craintes légitimes qu'il faut écouter."),
      ],
    },
    {
      title: "Mobiliser les parties prenantes",
      description: "Cartographier, impliquer et communiquer.",
      minutes: 80,
      lessons: [
        {
          title: "Cartographier les parties prenantes",
          html: `<h3>Qui est concerné, et comment ?</h3>
<p>Avant d'agir, on dresse la liste des personnes et groupes touchés par le changement : direction, managers intermédiaires, équipes, clients, partenaires. Pour chacun, on évalue deux dimensions : l'<strong>influence</strong> sur la réussite du projet et le <strong>niveau d'adhésion</strong> actuel.</p>
<h3>Quatre profils d'attitude</h3>
<ul>
<li><strong>Promoteurs</strong> : enthousiastes, à mobiliser comme relais.</li>
<li><strong>Soutiens</strong> : favorables mais peu actifs, à informer.</li>
<li><strong>Neutres ou indécis</strong> : à convaincre par des preuves concrètes.</li>
<li><strong>Opposants</strong> : à écouter, comprendre et parfois à impliquer dans la conception.</li>
</ul>
<p>Les managers de proximité jouent un rôle décisif : ce sont eux qui traduisent le changement dans le quotidien des équipes. Les ignorer ou les informer en dernier est une erreur courante. On construit ensuite un plan d'action par groupe, avec des messages et des interlocuteurs adaptés.</p>`,
        },
        {
          title: "Communiquer et former",
          html: `<h3>Un plan de communication</h3>
<p>Une bonne communication de changement répond à des questions successives : pourquoi, quoi, comment, pour moi, et quand ? Elle est répétée plusieurs fois, par plusieurs canaux, et laisse place au dialogue.</p>
<h3>Principes essentiels</h3>
<ul>
<li><strong>Annoncer le pourquoi avant le comment</strong> : sans raison, aucune solution ne convainc.</li>
<li><strong>Être honnête</strong> sur ce qui est décidé, et sur ce qui ne l'est pas encore.</li>
<li><strong>Privilégier le face-à-face</strong> pour les sujets sensibles.</li>
<li><strong>Créer des boucles de retour</strong> : questions, ateliers, enquêtes rapides.</li>
</ul>
<h3>La formation comme levier</h3>
<p>Pour adopter un outil ou un processus, il faut savoir faire. Formation, guides courts et soutien de proximité (collègues référents) réduisent la période de baisse de productivité. Prévoir ce soutien dès le départ montre aux équipes qu'on ne leur demande pas l'impossible.</p>`,
        },
      ],
      quiz: [
        sc("Quelles dimensions sert-on à évaluer pour chaque partie prenante ?", ["L'ancienneté et le salaire", "L'influence et le niveau d'adhésion", "Le service et l'âge", "Le sexe et la fonction"], 1),
        sc("Que faut-il annoncer en premier dans une communication de changement ?", ["La liste des tâches", "Le calendrier détaillé", "Les sanctions", "Le pourquoi du changement"], 3),
        vf("Les managers de proximité n'ont pas besoin d'être associés au changement avant les équipes.", false, "Ils traduisent le changement au quotidien et doivent être informés et préparés en premier."),
      ],
    },
    {
      title: "Ancrer et mesurer le changement",
      description: "Victoires rapides, indicateurs d'adoption et consolidation.",
      minutes: 80,
      lessons: [
        {
          title: "Victoires rapides et mesure de l'adoption",
          html: `<h3>Prouver que cela fonctionne</h3>
<p>Un changement long démotive s'il n'apporte aucun résultat visible. Les <strong>victoires à court terme</strong> sont des succès concrets obtenus en quelques semaines : une équipe pilote qui gagne du temps, un processus simplifié. On les célèbre et on les partage.</p>
<h3>Mesurer l'adoption</h3>
<p>Le succès d'un changement se mesure à l'usage réel, pas à la date de lancement. On suit plusieurs types d'indicateurs :</p>
<ul>
<li><strong>Adoption</strong> : pourcentage d'utilisateurs actifs du nouvel outil.</li>
<li><strong>Maîtrise</strong> : taux de personnes formées et à l'aise.</li>
<li><strong>Résultat</strong> : délai, qualité ou coût améliorés.</li>
<li><strong>Ressenti</strong> : enquête courte sur la compréhension et la confiance.</li>
</ul>
<p>Quand l'adoption stagne, on cherche la cause : manque de formation, outil mal adapté, absence de soutien du manager. Corriger tôt coûte moins cher que de relancer plus tard.</p>`,
        },
        {
          title: "Ancrer dans la durée",
          html: `<h3>Éviter le retour en arrière</h3>
<p>Après le lancement, le risque est de proclamer la victoire trop tôt. Si les anciennes habitudes ne sont pas remplacées, elles reviennent avec la première période de tension. Ancrer, c'est faire du nouveau mode de fonctionnement la nouvelle normalité.</p>
<h3>Leviers d'ancrage</h3>
<ul>
<li><strong>Processus et outils</strong> : désactiver l'ancien système, mettre à jour les procédures.</li>
<li><strong>Indicateurs et objectifs</strong> : intégrer les nouveaux comportements aux revues.</li>
<li><strong>Reconnaissance</strong> : valoriser ceux qui incarnent la nouvelle façon de faire.</li>
<li><strong>Recrutement et intégration</strong> : présenter les pratiques aux nouveaux arrivants.</li>
<li><strong>Exemplarité</strong> : les dirigeants appliquent eux-mêmes les règles.</li>
</ul>
<p>Enfin, on organise un retour d'expérience pour capitaliser : qu'a-t-on appris, qu'améliorerait-on pour le prochain changement ? Cette mémoire est un avantage durable.</p>`,
        },
      ],
      quiz: [
        sc("Qu'est-ce qu'une victoire à court terme ?", ["Un succès concret obtenu en quelques semaines", "Un bilan annuel", "Une annonce de la direction", "Un changement de logo"], 0),
        sc("Quel indicateur mesure directement l'adoption d'un nouvel outil ?", ["Le nombre de réunions tenues", "Le pourcentage d'utilisateurs actifs", "Le budget dépensé", "Le nombre d'emails envoyés"], 1),
        mc("Quels leviers aident à ancrer un changement ?", ["Désactiver l'ancien système", "Valoriser les comportements attendus", "Proclamer la victoire et arrêter le suivi", "Exemplarité des dirigeants"], [0, 1, 3]),
      ],
    },
  ],
  exam: [
    sc("Quelle cause d'échec est la plus fréquente dans les projets de changement ?", ["Le manque d'adhésion des personnes", "Le choix de la couleur de l'outil", "Un budget trop modeste en papeterie", "Le nombre de réunions annuelles"], 0),
    sc("Quelle étape du modèle de Kotter vient juste après la création du sentiment d'urgence ?", ["Ancrer dans la culture", "Former une coalition directrice", "Consolider les acquis", "Produire des victoires"], 1),
    vf("Toutes les personnes traversent toutes les phases de la courbe du changement dans le même ordre.", false, "La courbe est un repère, pas un parcours systématique."),
    sc("Quel profil de partie prenante est idéal pour servir de relais ?", ["Les opposants fermés", "Les promoteurs", "Les anciens clients", "Les observateurs extérieurs"], 1),
    sc("Pourquoi annoncer le pourquoi avant le comment ?", ["Parce que sans raison, aucune solution ne convainc", "Pour gagner du temps en réunion", "Parce que le comment est secret", "Pour éviter de former"], 0),
    mc("Quels sont des indicateurs de suivi d'un changement ?", ["Taux d'utilisateurs actifs", "Taux de personnes formées", "Ressenti des équipes", "Nombre de couleurs sur la présentation"], [0, 1, 2]),
    sc("Quel est le risque principal de proclamer la victoire trop tôt ?", ["Le retour des anciennes habitudes", "Une baisse du budget informatique", "Une hausse des ventes", "Une obligation légale"], 0),
    sc("Quel rôle jouent les managers de proximité ?", ["Aucun, ils attendent les consignes", "Ils traduisent le changement dans le quotidien des équipes", "Ils remplacent les sponsors", "Ils rédigent la stratégie d'entreprise"], 1),
  ],
};

const STRATEGIE: SeedCourse = {
  title: "Élaborer la stratégie d'entreprise",
  subtitle: "Définir une vision, choisir un avantage concurrentiel et traduire la stratégie en plan d'action",
  description:
    "Cette formation avancée guide les dirigeants et cadres dans l'élaboration d'une stratégie cohérente : mission et vision, choix de positionnement, stratégies de croissance et plan de mise en œuvre. Elle s'appuie sur des cadres de référence éprouvés et des cas concrets.",
  category: "Management",
  level: "advanced",
  minutes: 300,
  price: 30000,
  compareAtPrice: 38000,
  objectives: [
    "Formuler une mission, une vision et des valeurs claires",
    "Choisir entre domination par les coûts, différenciation et focalisation",
    "Utiliser la matrice d'Ansoff pour comparer des options de croissance",
    "Évaluer un portefeuille d'activités avec la matrice BCG",
    "Traduire la stratégie en initiatives, ressources et indicateurs",
    "Identifier les risques d'exécution et prévoir des révisions",
  ],
  requirements: ["Connaissances de base du fonctionnement d'une entreprise", "Idéalement, une expérience d'encadrement ou de direction"],
  modules: [
    {
      title: "Fondations de la stratégie",
      description: "Mission, vision, valeurs et diagnostic de départ.",
      minutes: 100,
      lessons: [
        {
          title: "Mission, vision et valeurs",
          html: `<h3>Trois repères distincts</h3>
<p>La <strong>mission</strong> décrit la raison d'être de l'organisation : ce qu'elle fait, pour qui et pourquoi elle existe. La <strong>vision</strong> décrit l'avenir ambitieux que l'on veut atteindre à un horizon donné, par exemple dans cinq à dix ans. Les <strong>valeurs</strong> expriment les principes qui guident les comportements, y compris dans les arbitrages difficiles.</p>
<h3>Caractéristiques d'une bonne vision</h3>
<ul>
<li>Elle est <strong>mobilisatrice</strong> et compréhensible par tous.</li>
<li>Elle est <strong>ambitieuse mais crédible</strong>.</li>
<li>Elle guide les choix : elle aide à dire non à certaines opportunités.</li>
</ul>
<h3>Un test pratique</h3>
<p>Si l'énoncé pourrait être appliqué tel quel à n'importe quelle entreprise du secteur, il est trop générique. Une mission utile est spécifique : elle précise le public servi et la valeur apportée. La stratégie vient ensuite : c'est l'ensemble des choix permettant de passer de la situation actuelle à la vision.</p>`,
        },
        {
          title: "Le diagnostic stratégique",
          html: `<h3>Comprendre d'où l'on part</h3>
<p>Une stratégie solide repose sur un diagnostic honnête de l'environnement et des ressources internes. Il se fait sur deux plans.</p>
<ul>
<li><strong>Diagnostic externe</strong> : marché, clients, concurrents, réglementation, technologies. On y cherche des <em>opportunités</em> et des <em>menaces</em>.</li>
<li><strong>Diagnostic interne</strong> : compétences, ressources financières, réputation, organisation. On y cherche des <em>forces</em> et des <em>faiblesses</em>.</li>
</ul>
<h3>La matrice SWOT</h3>
<p>Le SWOT (forces, faiblesses, opportunités, menaces) croise ces quatre éléments. Sa valeur ne réside pas dans la liste mais dans le croisement : comment utiliser nos forces pour saisir telle opportunité ? Quelle faiblesse nous expose à telle menace ?</p>
<p>Un diagnostic utile s'appuie sur des faits (parts de marché, enquêtes clients, coûts) plutôt que sur des impressions. Il doit aboutir à quelques enjeux stratégiques prioritaires, trois à cinq au maximum.</p>`,
        },
      ],
      quiz: [
        sc("Que décrit la vision d'une organisation ?", ["Les règles internes de travail", "Le budget de l'année", "Un avenir ambitieux à atteindre à un horizon donné", "La liste des produits actuels"], 2),
        mc("Dans un SWOT, quels éléments relèvent du diagnostic externe ?", ["Opportunités", "Menaces", "Forces", "Faiblesses"], [0, 1]),
        vf("Un énoncé de mission valable pour n'importe quelle entreprise du secteur est un bon énoncé.", false, "Une mission utile est spécifique à l'organisation."),
      ],
    },
    {
      title: "Choisir son positionnement et sa croissance",
      description: "Avantage concurrentiel, options de croissance et portefeuille.",
      minutes: 100,
      lessons: [
        {
          title: "Les stratégies génériques de Porter",
          html: `<h3>Obtenir un avantage concurrentiel</h3>
<p>Michael Porter distingue trois stratégies génériques pour surpasser durablement ses concurrents.</p>
<ul>
<li><strong>La domination par les coûts</strong> : produire à un coût plus bas que le marché grâce à l'échelle, l'efficacité ou des achats avantageux.</li>
<li><strong>La différenciation</strong> : offrir quelque chose d'unique (qualité, marque, service, innovation) pour lequel le client accepte de payer plus.</li>
<li><strong>La focalisation</strong> : se concentrer sur un segment étroit, avec une approche par les coûts ou par la différenciation.</li>
</ul>
<h3>Le danger du milieu</h3>
<p>Porter met en garde contre la position « entre deux chaises » : une entreprise qui n'est ni la moins chère ni réellement différenciée risque de perdre sur les deux tableaux. Choisir, c'est aussi renoncer : une stratégie cohérente exclut certaines activités et certains clients.</p>
<p>Enfin, l'avantage n'est durable que s'il est difficile à copier : cela suppose des ressources ou des compétences rares, intégrées à l'organisation.</p>`,
        },
        {
          title: "Options de croissance et portefeuille d'activités",
          html: `<h3>La matrice d'Ansoff</h3>
<p>Elle croise produits et marchés, donnant quatre options de croissance.</p>
<ol>
<li><strong>Pénétration du marché</strong> : produits actuels, marchés actuels (le moins risqué).</li>
<li><strong>Développement de marché</strong> : produits actuels, nouveaux marchés.</li>
<li><strong>Développement de produit</strong> : nouveaux produits, marchés actuels.</li>
<li><strong>Diversification</strong> : nouveaux produits, nouveaux marchés (le plus risqué).</li>
</ol>
<h3>La matrice BCG</h3>
<p>Elle classe les activités selon la croissance du marché et la part de marché relative : <strong>vedettes</strong> (forte croissance, forte part), <strong>vaches à lait</strong> (faible croissance, forte part, génératrices de trésorerie), <strong>dilemmes</strong> (forte croissance, faible part) et <strong>poids morts</strong> (faible croissance, faible part).</p>
<p>La logique consiste à utiliser les liquidités des vaches à lait pour financer les vedettes et les dilemmes prometteurs, et à réexaminer les poids morts.</p>`,
        },
      ],
      quiz: [
        sc("Dans la matrice d'Ansoff, quelle option est généralement la plus risquée ?", ["Pénétration du marché", "Développement de marché", "Diversification", "Développement de produit"], 2),
        sc("Dans la matrice BCG, quelle activité génère généralement de la trésorerie ?", ["La vache à lait", "Le dilemme", "Le poids mort", "La vedette en lancement"], 0),
        vf("Selon Porter, rester entre coûts bas et différenciation sans choisir est une position sûre.", false, "C'est le danger du milieu."),
      ],
    },
    {
      title: "Traduire la stratégie en action",
      description: "Plan d'exécution, ressources et pilotage de la mise en œuvre.",
      minutes: 100,
      lessons: [
        {
          title: "De la stratégie au plan d'action",
          html: `<h3>L'écart entre intention et réalité</h3>
<p>Beaucoup de stratégies restent des documents faute d'être traduites en actes. Pour combler l'écart, on décompose les choix en initiatives concrètes.</p>
<h3>Démarche de déclinaison</h3>
<ol>
<li><strong>Prioriser</strong> : retenir peu d'initiatives structurantes, trois à cinq.</li>
<li><strong>Attribuer</strong> un responsable unique à chaque initiative.</li>
<li><strong>Doter</strong> de budget, de temps et de compétences.</li>
<li><strong>Définir</strong> des jalons et des indicateurs de succès.</li>
<li><strong>Aligner</strong> les objectifs des équipes sur ces initiatives.</li>
</ol>
<h3>Arbitrer les ressources</h3>
<p>Une stratégie se reconnaît à la façon dont les ressources sont allouées. Si le budget ne bouge pas, la stratégie n'a pas changé, quelles que soient les déclarations. Il faut donc accepter d'arrêter certaines activités pour libérer des moyens. Un plan qui ajoute des priorités sans en retirer aucune est condamné à l'épuisement des équipes.</p>`,
        },
        {
          title: "Piloter, réviser et gérer les risques",
          html: `<h3>Une stratégie vivante</h3>
<p>L'environnement évolue : concurrents, technologies, comportements des clients. La stratégie doit donc être revue à intervalle régulier, par exemple chaque trimestre pour les initiatives et chaque année pour les orientations de fond.</p>
<h3>Rythme de pilotage</h3>
<ul>
<li><strong>Mensuel</strong> : avancement des initiatives et des indicateurs.</li>
<li><strong>Trimestriel</strong> : revue stratégique, ajustement des priorités et des ressources.</li>
<li><strong>Annuel</strong> : remise en question des hypothèses et du positionnement.</li>
</ul>
<h3>Risques d'exécution</h3>
<p>Les risques classiques : initiatives trop nombreuses, responsabilités floues, hypothèses jamais vérifiées, communication insuffisante. On les traite en identifiant les hypothèses critiques de la stratégie (par exemple « nos clients accepteront un prix plus élevé ») et en prévoyant des signaux d'alerte qui permettent de corriger la trajectoire avant qu'il ne soit trop tard.</p>`,
        },
      ],
      quiz: [
        sc("Combien d'initiatives structurantes est-il recommandé de retenir ?", ["Une centaine", "Trois à cinq", "Une par collaborateur", "Aucune, l'action suffit"], 1),
        sc("Qu'est-ce qui révèle réellement la stratégie d'une entreprise ?", ["Les affiches murales", "Le discours du dirigeant", "La façon dont elle alloue ses ressources", "La couleur du logo"], 2),
        vf("Une stratégie doit être revue régulièrement car l'environnement évolue.", true),
      ],
    },
  ],
  exam: [
    sc("Laquelle de ces propositions décrit la mission ?", ["La raison d'être de l'organisation", "Le planning du trimestre", "La liste des risques", "Le résultat financier annuel"], 0),
    mc("Quelles sont les trois stratégies génériques de Porter ?", ["Domination par les coûts", "Différenciation", "Focalisation", "Diversification aléatoire"], [0, 1, 2]),
    sc("Quelle option d'Ansoff consiste à vendre les produits actuels à de nouveaux marchés ?", ["Pénétration", "Développement de marché", "Développement de produit", "Diversification"], 1),
    sc("Dans la matrice BCG, un dilemme correspond à…", ["Forte croissance et faible part de marché", "Faible croissance et forte part", "Faible croissance et faible part", "Forte croissance et forte part"], 0),
    vf("Un SWOT n'a de valeur que s'il croise forces, faiblesses, opportunités et menaces pour en tirer des choix.", true),
    sc("Quel risque guette une entreprise qui multiplie les priorités sans rien arrêter ?", ["L'épuisement et la dispersion des équipes", "Une hausse automatique des marges", "La disparition de la concurrence", "Une simplification de l'organisation"], 0),
    sc("À quel rythme revoit-on typiquement les initiatives stratégiques ?", ["Tous les dix ans", "Chaque trimestre", "Jamais", "Seulement en cas de crise"], 1),
    sc("Pourquoi identifier les hypothèses critiques de la stratégie ?", ["Pour pouvoir surveiller des signaux d'alerte et corriger la trajectoire", "Pour éviter d'avoir un plan", "Pour réduire le diagnostic externe", "Pour les cacher aux équipes"], 0),
  ],
};

const INNOVATION: SeedCourse = {
  title: "Management de l'innovation",
  subtitle: "Organiser la créativité, tester vite et transformer les idées en résultats pour l'entreprise",
  description:
    "Innover ne se décrète pas, mais cela s'organise. Cette formation présente les types d'innovation, les méthodes pour générer et sélectionner des idées, puis les démarches de test rapide permettant de limiter le risque et de passer à l'échelle ce qui fonctionne.",
  category: "Management",
  level: "intermediate",
  minutes: 180,
  price: 16000,
  objectives: [
    "Distinguer innovation incrémentale et de rupture",
    "Citer les différents types d'innovation d'une entreprise",
    "Animer une séance de génération d'idées productive",
    "Sélectionner des idées avec une grille de critères",
    "Concevoir une expérimentation à faible coût avec un produit minimum viable",
    "Mettre en place un portefeuille et un cadre de gouvernance de l'innovation",
  ],
  requirements: ["Aucune compétence technique requise", "Une expérience de projet ou d'équipe est utile"],
  modules: [
    {
      title: "Comprendre l'innovation",
      description: "Types d'innovation et conditions favorables.",
      minutes: 60,
      lessons: [
        {
          title: "Les formes d'innovation",
          html: `<h3>Innover, ce n'est pas seulement inventer</h3>
<p>Une <strong>invention</strong> est une idée nouvelle ; une <strong>innovation</strong> est une invention qui trouve ses utilisateurs et crée de la valeur. Beaucoup d'inventions n'ont jamais été des innovations faute de marché.</p>
<h3>Degré de nouveauté</h3>
<ul>
<li><strong>Innovation incrémentale</strong> : amélioration progressive d'un produit ou d'un processus existant.</li>
<li><strong>Innovation de rupture</strong> : changement profond qui bouscule les règles du marché ou ouvre un marché nouveau.</li>
</ul>
<h3>Objet de l'innovation</h3>
<ul>
<li><strong>Produit ou service</strong> : une offre nouvelle ou améliorée.</li>
<li><strong>Processus</strong> : une manière plus efficace de produire ou de livrer.</li>
<li><strong>Modèle économique</strong> : une autre façon de gagner de l'argent, par exemple l'abonnement.</li>
<li><strong>Organisation</strong> : une façon de travailler différente.</li>
</ul>
<p>Les entreprises performantes combinent plusieurs formes : l'innovation incrémentale protège le cœur de métier, tandis que les paris plus risqués préparent l'avenir.</p>`,
        },
        {
          title: "Créer un terrain favorable",
          html: `<h3>La culture avant les outils</h3>
<p>Une entreprise innove lorsque ses collaborateurs osent proposer des idées et accepter qu'une partie d'entre elles échouent. Sans <strong>sécurité psychologique</strong>, la peur de l'erreur étouffe l'initiative.</p>
<h3>Conditions favorables</h3>
<ul>
<li><strong>Soutien de la direction</strong> : un sponsor, des moyens, de la constance.</li>
<li><strong>Temps dédié</strong> : sans espace pour explorer, tout est absorbé par l'urgence.</li>
<li><strong>Diversité des profils</strong> : des regards variés enrichissent les idées.</li>
<li><strong>Ouverture externe</strong> : clients, fournisseurs, startups, universités.</li>
<li><strong>Droit à l'essai</strong> : apprendre d'un échec est valorisé.</li>
</ul>
<h3>Écouter les clients</h3>
<p>Les meilleures idées naissent souvent de l'observation des problèmes réels des utilisateurs. Un entretien sur le terrain apprend plus qu'une réunion interne : on découvre les contournements, les frustrations et les besoins non exprimés.</p>`,
        },
      ],
      quiz: [
        sc("Qu'est-ce qui distingue une innovation d'une simple invention ?", ["Elle est toujours brevetée", "Elle trouve ses utilisateurs et crée de la valeur", "Elle est plus chère", "Elle est inventée par un laboratoire"], 1),
        sc("Passer à un modèle d'abonnement est un exemple d'innovation…", ["De produit uniquement", "De modèle économique", "Purement visuelle", "Sans impact"], 1),
        vf("La sécurité psychologique favorise l'innovation en réduisant la peur de proposer des idées.", true),
      ],
    },
    {
      title: "Générer et choisir les idées",
      description: "Créativité collective et sélection structurée.",
      minutes: 60,
      lessons: [
        {
          title: "Générer des idées en groupe",
          html: `<h3>Séparer produire et juger</h3>
<p>La règle d'or du brainstorming est de dissocier deux temps : la <strong>divergence</strong>, où l'on produit beaucoup d'idées sans les critiquer, puis la <strong>convergence</strong>, où l'on évalue et retient. Mélanger les deux fait taire les participants les plus prudents.</p>
<h3>Conseils d'animation</h3>
<ul>
<li>Formuler une question précise : « Comment pourrions-nous réduire de moitié l'attente en caisse ? »</li>
<li>Commencer par un temps de réflexion <strong>individuel</strong> écrit, puis partager.</li>
<li>Viser la quantité avant la qualité.</li>
<li>Encourager les idées étranges et les combinaisons.</li>
<li>Regrouper ensuite les idées par thèmes.</li>
</ul>
<h3>Techniques complémentaires</h3>
<p>Le <strong>brainwriting</strong> (écrire avant de parler) limite l'influence des voix dominantes. La méthode <strong>SCAMPER</strong> propose de substituer, combiner, adapter, modifier, détourner, supprimer ou inverser un élément pour déclencher des pistes nouvelles. Les contraintes (budget divisé par deux) stimulent souvent plus la créativité qu'une liberté totale.</p>`,
        },
        {
          title: "Sélectionner les idées",
          html: `<h3>Éviter le choix au feeling</h3>
<p>Une séance produit des dizaines d'idées. Il faut en sélectionner quelques-unes avec une grille de critères connue de tous, afin d'éviter que les préférences personnelles ou l'idée du plus haut gradé l'emportent.</p>
<h3>Critères courants</h3>
<ul>
<li><strong>Désirabilité</strong> : le client en a-t-il besoin et en veut-il ?</li>
<li><strong>Faisabilité</strong> : savons-nous le réaliser avec nos moyens ?</li>
<li><strong>Viabilité</strong> : pouvons-nous en tirer un modèle économique durable ?</li>
<li><strong>Alignement stratégique</strong> : l'idée sert-elle nos priorités ?</li>
</ul>
<h3>Notation et priorisation</h3>
<p>Chaque idée reçoit une note de 1 à 5 sur chaque critère ; on pondère selon l'importance, puis on classe. On peut aussi positionner les idées sur une matrice impact et effort pour repérer les gains rapides : fort impact, faible effort. Le résultat de la grille doit rester un support de discussion plutôt qu'un verdict automatique.</p>`,
        },
      ],
      quiz: [
        sc("Pourquoi distingue-t-on divergence et convergence dans un brainstorming ?", ["Pour garder les idées secrètes", "Pour produire sans juger avant d'évaluer", "Pour limiter le nombre d'idées", "Pour éviter de noter"], 1),
        mc("Quels critères appartiennent à la grille désirabilité, faisabilité, viabilité ?", ["Le client en a-t-il besoin ?", "Savons-nous le réaliser ?", "L'idée vient-elle du plus haut gradé ?", "Peut-on en tirer un modèle économique durable ?"], [0, 1, 3]),
        vf("Dans une matrice impact et effort, un gain rapide combine fort impact et faible effort.", true),
      ],
    },
    {
      title: "Tester et déployer",
      description: "Expérimentation rapide et gouvernance de l'innovation.",
      minutes: 60,
      lessons: [
        {
          title: "Tester vite avec un produit minimum viable",
          html: `<h3>Apprendre avant d'investir</h3>
<p>Le principal risque d'une innovation n'est pas technique, c'est de construire quelque chose dont personne ne veut. Pour le réduire, on teste les hypothèses les plus risquées au plus tôt et à faible coût.</p>
<h3>Le produit minimum viable</h3>
<p>Un <strong>MVP</strong> est la version la plus simple d'une offre permettant d'apprendre auprès de vrais utilisateurs. Il peut être une maquette, une page de présentation avec inscription, ou un service réalisé manuellement.</p>
<h3>La boucle construire, mesurer, apprendre</h3>
<ol>
<li>Formuler une hypothèse précise : « 20 % des visiteurs laisseront leur contact ».</li>
<li>Construire le test le plus léger possible.</li>
<li>Mesurer le comportement réel plutôt que les opinions.</li>
<li>Décider : persévérer, ajuster (pivoter) ou arrêter.</li>
</ol>
<p>Arrêter tôt un projet qui ne fonctionne pas est une réussite : les ressources économisées sont réallouées ailleurs.</p>`,
        },
        {
          title: "Gouverner un portefeuille d'innovation",
          html: `<h3>Diversifier le risque</h3>
<p>Une entreprise ne mise pas sur une seule idée. Elle gère un <strong>portefeuille</strong> de projets à différents niveaux de risque. Une répartition souvent citée consiste à consacrer l'essentiel des moyens à l'amélioration du cœur de métier, une part moyenne aux développements adjacents et une petite part aux paris plus lointains.</p>
<h3>Jalons et décisions</h3>
<ul>
<li>Financer par étapes : chaque jalon franchi débloque un budget plus important.</li>
<li>Définir à l'avance les critères d'arrêt ou de poursuite.</li>
<li>Réunir régulièrement un comité qui arbitre sur la base de preuves.</li>
</ul>
<h3>Mesurer l'innovation</h3>
<p>On suit des indicateurs de moyens (idées reçues, expériences menées) et de résultats (part du chiffre d'affaires issue de produits récents, délai entre idée et lancement). Enfin, le passage à l'échelle suppose d'intégrer l'innovation aux équipes opérationnelles : un projet brillant mais isolé du reste de l'entreprise échoue souvent à la transition.</p>`,
        },
      ],
      quiz: [
        sc("Qu'est-ce qu'un MVP ?", ["Un manager très performant", "La version la plus simple d'une offre permettant d'apprendre", "Un budget minimum", "Un contrat de vente"], 1),
        sc("Que signifie « pivoter » dans une démarche de test ?", ["Abandonner l'entreprise", "Ajuster l'approche à partir de ce que l'on a appris", "Répéter le même test", "Supprimer les mesures"], 1),
        vf("Arrêter tôt un projet dont les tests sont négatifs peut être une bonne décision.", true, "Les ressources économisées peuvent être réallouées."),
      ],
    },
  ],
  exam: [
    sc("Quelle forme d'innovation correspond à une amélioration progressive d'un produit existant ?", ["De rupture", "Incrémentale", "Sociale uniquement", "Financière"], 1),
    sc("Quelle condition favorise l'innovation ?", ["La peur de l'échec", "Du temps dédié à l'exploration", "L'interdiction de contacter les clients", "Un seul profil dans l'équipe"], 1),
    mc("Quelles techniques favorisent la génération d'idées ?", ["Brainwriting", "SCAMPER", "Critiquer chaque idée immédiatement", "Contraintes créatives"], [0, 1, 3]),
    sc("Que mesure le critère de viabilité ?", ["Si l'on peut en tirer un modèle économique durable", "Si l'idée est drôle", "Si elle plaît au chef", "Si elle est brevetable uniquement"], 0),
    vf("Les décisions de sélection doivent reposer uniquement sur l'avis du plus haut gradé.", false, "Une grille de critères connue de tous limite les biais."),
    sc("Quelle est la première étape de la boucle construire, mesurer, apprendre ?", ["Lancer un grand plan média", "Formuler une hypothèse précise", "Recruter cent personnes", "Rédiger le rapport final"], 1),
    sc("Pourquoi financer par étapes ?", ["Pour limiter le risque et ne débloquer des moyens qu'après des preuves", "Pour retarder le projet", "Pour cacher le budget", "Pour éviter les comités"], 0),
    sc("Quel indicateur mesure un résultat d'innovation ?", ["Le nombre de salles de réunion", "La part du chiffre d'affaires issue de produits récents", "Le nombre d'employés", "La surface des bureaux"], 1),
  ],
};

const CULTURE: SeedCourse = {
  title: "Culture d'entreprise : comprendre et faire évoluer",
  subtitle: "Diagnostiquer la culture de votre organisation et agir sur elle de façon concrète",
  description:
    "La culture d'entreprise influence les décisions, la performance et l'attractivité d'une organisation. Cette formation vous aide à la définir, à la diagnostiquer avec des outils simples et à mener des actions réalistes pour la faire évoluer dans la bonne direction.",
  category: "Management",
  level: "beginner",
  minutes: 120,
  objectives: [
    "Définir la culture d'entreprise et ses composantes",
    "Distinguer valeurs affichées et comportements réels",
    "Identifier les trois niveaux de culture selon Schein",
    "Réaliser un diagnostic culturel avec des méthodes simples",
    "Reconnaître les leviers qui font évoluer une culture",
  ],
  requirements: ["Aucun prérequis", "Une expérience en entreprise est un avantage"],
  modules: [
    {
      title: "Définir la culture d'entreprise",
      description: "Notions clés et niveaux de la culture.",
      minutes: 40,
      lessons: [
        {
          title: "Qu'est-ce que la culture d'entreprise ?",
          html: `<h3>La façon dont on fait les choses ici</h3>
<p>La culture d'entreprise est l'ensemble des valeurs, croyances, habitudes et façons de faire partagées par les membres d'une organisation. Elle explique pourquoi deux entreprises du même secteur fonctionnent très différemment : une manière de prendre des décisions, de traiter les erreurs, d'accueillir un nouveau venu ou de parler au client.</p>
<h3>Pourquoi elle compte</h3>
<ul>
<li>Elle influence les <strong>décisions</strong> quotidiennes, y compris en l'absence du chef.</li>
<li>Elle conditionne l'<strong>engagement</strong> et la fidélité des équipes.</li>
<li>Elle contribue à l'<strong>attractivité</strong> auprès des candidats.</li>
<li>Elle peut faciliter ou bloquer la mise en œuvre d'une stratégie.</li>
</ul>
<p>Une formule attribuée à Peter Drucker résume l'enjeu : la culture mange la stratégie au petit-déjeuner. Un plan brillant échoue si les comportements habituels ne le soutiennent pas.</p>`,
        },
        {
          title: "Les trois niveaux de culture selon Schein",
          html: `<h3>Un iceberg à trois étages</h3>
<p>Edgar Schein décrit la culture comme un ensemble de trois niveaux, du plus visible au plus profond.</p>
<ol>
<li><strong>Les artefacts</strong> : ce que l'on voit et entend. Locaux, tenue vestimentaire, rituels, vocabulaire, organisation des réunions.</li>
<li><strong>Les valeurs affichées</strong> : ce que l'organisation déclare importer, comme l'innovation ou le respect, souvent écrit dans une charte.</li>
<li><strong>Les hypothèses de base</strong> : des convictions tenues pour évidentes, rarement discutées, qui guident réellement les comportements.</li>
</ol>
<h3>L'écart entre le dit et le fait</h3>
<p>Une entreprise peut afficher « la sécurité avant tout » alors que les primes récompensent la vitesse au mépris des procédures. Les collaborateurs apprennent la vraie valeur en observant ce qui est récompensé, toléré ou sanctionné, non en lisant les affiches. Pour comprendre une culture, il faut donc observer les comportements et interroger les hypothèses profondes.</p>`,
        },
      ],
      quiz: [
        sc("Quel niveau de la culture selon Schein est le plus profond ?", ["Les artefacts", "Les valeurs affichées", "Les hypothèses de base", "Le logo"], 2),
        sc("Que révèle la vraie culture d'une entreprise ?", ["La charte de valeurs seule", "Ce qui est récompensé, toléré ou sanctionné", "Le nombre de salariés", "Le slogan publicitaire"], 1),
        vf("La culture d'entreprise n'a aucun effet sur la mise en œuvre d'une stratégie.", false, "Elle peut la faciliter ou la bloquer."),
      ],
    },
    {
      title: "Diagnostiquer la culture",
      description: "Méthodes simples pour observer et mesurer.",
      minutes: 40,
      lessons: [
        {
          title: "Observer et écouter",
          html: `<h3>Des méthodes qualitatives accessibles</h3>
<p>Un diagnostic culturel ne demande pas forcément un cabinet de conseil. On peut commencer par des méthodes simples, combinées pour croiser les regards.</p>
<ul>
<li><strong>Observation</strong> : assister à des réunions, repérer qui parle, comment on réagit à un désaccord, comment on traite une erreur.</li>
<li><strong>Entretiens</strong> : poser des questions ouvertes à des profils variés, anciens et nouveaux.</li>
<li><strong>Analyse des histoires</strong> : quels récits circulent, quels héros, quelles erreurs fameuses ?</li>
<li><strong>Étude des symboles</strong> : espaces, horaires, signes de statut, rituels.</li>
</ul>
<h3>Des questions révélatrices</h3>
<ol>
<li>Que faut-il faire pour réussir ici ?</li>
<li>Que se passe-t-il quand quelqu'un commet une erreur ?</li>
<li>Comment les décisions importantes sont-elles prises ?</li>
<li>Qu'est-ce qui surprend les nouveaux arrivants ?</li>
</ol>
<p>Les nouveaux arrivants offrent un regard précieux : ils remarquent ce que les anciens ne voient plus.</p>`,
        },
        {
          title: "Mesurer et interpréter",
          html: `<h3>Compléter avec des données</h3>
<p>Les méthodes quantitatives donnent une vue d'ensemble : enquêtes d'engagement, baromètres internes, indicateurs de rotation du personnel, d'absentéisme, de recommandation par les salariés.</p>
<h3>Quelques modèles de lecture</h3>
<ul>
<li><strong>Le modèle de Hofstede</strong> compare des dimensions comme la distance hiérarchique ou l'aversion à l'incertitude, surtout utilisé pour les cultures nationales.</li>
<li><strong>Le modèle des valeurs concurrentes de Cameron et Quinn</strong> distingue quatre types : clan, adhocratie, marché et hiérarchie.</li>
</ul>
<h3>Interpréter avec prudence</h3>
<p>Un diagnostic décrit ; il ne juge pas. Aucune culture n'est bonne en soi : elle est plus ou moins adaptée à la stratégie. Une culture de procédure convient à un laboratoire pharmaceutique, moins à une startup en phase d'exploration. L'important est d'identifier l'écart entre la culture actuelle et celle dont l'entreprise a besoin pour réussir.</p>`,
        },
      ],
      quiz: [
        sc("Pourquoi les nouveaux arrivants sont-ils précieux pour le diagnostic ?", ["Ils connaissent tous les secrets", "Ils remarquent ce que les anciens ne voient plus", "Ils décident de la culture", "Ils n'ont aucun avis"], 1),
        mc("Quelles méthodes permettent de diagnostiquer une culture ?", ["Observation de réunions", "Entretiens ouverts", "Analyse des histoires qui circulent", "Deviner sans enquête"], [0, 1, 2]),
        vf("Il existe une culture d'entreprise universellement meilleure que les autres.", false, "Une culture est plus ou moins adaptée à la stratégie."),
      ],
    },
    {
      title: "Agir sur la culture",
      description: "Leviers réalistes pour faire évoluer les comportements.",
      minutes: 40,
      lessons: [
        {
          title: "Les leviers de transformation culturelle",
          html: `<h3>On ne change pas une culture par décret</h3>
<p>Publier une nouvelle charte ne modifie pas les comportements. La culture évolue lorsque les systèmes de l'organisation et l'exemple des dirigeants envoient des signaux cohérents.</p>
<h3>Leviers principaux</h3>
<ul>
<li><strong>Exemplarité des dirigeants</strong> : ce qu'ils font compte plus que ce qu'ils disent.</li>
<li><strong>Recrutement et intégration</strong> : choisir et accueillir selon les comportements attendus.</li>
<li><strong>Récompenses et promotions</strong> : valoriser ceux qui incarnent les valeurs.</li>
<li><strong>Rituels et processus</strong> : réunions, retours d'expérience, décisions.</li>
<li><strong>Formation et discussion</strong> : donner un langage commun.</li>
</ul>
<h3>Choisir peu de comportements</h3>
<p>Plutôt que dix valeurs abstraites, on définit trois à cinq comportements observables. « Nous disons les mauvaises nouvelles tôt » est vérifiable ; « nous sommes transparents » reste vague. Les équipes peuvent alors évaluer leur propre pratique et l'améliorer.</p>`,
        },
        {
          title: "Pérenniser et mesurer le progrès",
          html: `<h3>Le temps long</h3>
<p>Une évolution culturelle se compte en années. Il faut des signaux répétés, des victoires visibles et de la patience. Un programme de quelques mois qui s'arrête ensuite laisse peu de traces.</p>
<h3>Le rôle du manager de proximité</h3>
<p>C'est au quotidien, dans les réunions d'équipe, les feedbacks et les arbitrages, que la culture se vit. Si les managers de proximité ne traduisent pas les valeurs en pratique, le message reste théorique.</p>
<h3>Suivre le progrès</h3>
<ul>
<li>Répéter une enquête courte une ou deux fois par an.</li>
<li>Suivre des indicateurs liés aux comportements ciblés (retours d'expérience menés, délai de remontée des problèmes).</li>
<li>Recueillir des témoignages concrets avant et après.</li>
<li>Ajuster les actions selon ce que l'on constate.</li>
</ul>
<p>Enfin, il faut accepter que certains comportements contraires aux valeurs aient des conséquences, y compris pour des personnes performantes : c'est la preuve la plus forte du sérieux de la démarche.</p>`,
        },
      ],
      quiz: [
        sc("Quel est le levier le plus puissant pour faire évoluer une culture ?", ["Une nouvelle affiche", "L'exemplarité des dirigeants", "Un changement de couleur des murs", "Un règlement plus long"], 1),
        sc("Quel énoncé est un comportement observable ?", ["Nous sommes transparents", "Nous sommes les meilleurs", "Nous disons les mauvaises nouvelles tôt", "Nous aimons la qualité"], 2),
        vf("Une évolution culturelle durable se mesure généralement en années.", true),
      ],
    },
  ],
  exam: [
    sc("Comment peut-on définir la culture d'entreprise ?", ["Les valeurs, croyances et habitudes partagées par les membres", "Le budget annuel", "Le plan de communication", "La liste des produits"], 0),
    sc("Quel niveau de Schein correspond aux locaux, rituels et vocabulaire ?", ["Hypothèses de base", "Valeurs affichées", "Artefacts", "Stratégie"], 2),
    vf("Les valeurs affichées et les comportements réels peuvent différer.", true),
    mc("Quels sont des leviers pour faire évoluer une culture ?", ["Exemplarité des dirigeants", "Recrutement selon les comportements attendus", "Récompenser ceux qui incarnent les valeurs", "Ignorer les écarts de comportement"], [0, 1, 2]),
    sc("Quel modèle distingue clan, adhocratie, marché et hiérarchie ?", ["Cameron et Quinn", "Ansoff", "Porter", "Kotter"], 0),
    sc("Pourquoi définir peu de comportements observables ?", ["Ils sont plus faciles à vérifier et à pratiquer", "Ils coûtent moins cher à imprimer", "Ils évitent le diagnostic", "Ils remplacent les managers"], 0),
    sc("Quel est le rôle du manager de proximité dans la culture ?", ["Aucun", "Traduire les valeurs en pratiques quotidiennes", "Rédiger la charte", "Fixer les salaires"], 1),
    sc("Une culture de procédure est-elle toujours mauvaise ?", ["Oui, toujours", "Non, elle peut convenir à certains contextes comme un laboratoire pharmaceutique", "Oui, sauf en sport", "Elle n'existe pas"], 1),
  ],
};

const PERFORMANCE: SeedCourse = {
  title: "Pilotage de la performance organisationnelle",
  subtitle: "Relier objectifs, ressources et résultats pour piloter la performance de l'équipe à la direction",
  description:
    "Cette formation présente une vision globale de la performance : efficacité, efficience et pertinence. Vous apprendrez à fixer des objectifs cohérents, à suivre les écarts, à conduire les revues de performance et à corriger la trajectoire sans démotiver les équipes.",
  category: "Management",
  level: "advanced",
  minutes: 270,
  price: 27000,
  objectives: [
    "Distinguer efficacité, efficience et pertinence",
    "Décliner des objectifs stratégiques en objectifs opérationnels",
    "Analyser les écarts entre prévisions et réalisations",
    "Conduire une revue de performance menant à des décisions",
    "Équilibrer pilotage financier et pilotage humain",
    "Concevoir une boucle d'amélioration continue",
  ],
  requirements: ["Expérience d'encadrement d'équipe ou de pilotage d'activité", "Notions de budget et d'indicateurs"],
  modules: [
    {
      title: "Définir la performance",
      description: "Les dimensions de la performance et la déclinaison des objectifs.",
      minutes: 90,
      lessons: [
        {
          title: "Efficacité, efficience et pertinence",
          html: `<h3>Un concept à plusieurs dimensions</h3>
<p>La performance ne se résume pas à un résultat financier. On la décrit habituellement par trois dimensions, parfois représentées dans un triangle.</p>
<ul>
<li><strong>La pertinence</strong> : les objectifs correspondent-ils aux besoins réels et à la stratégie ?</li>
<li><strong>L'efficacité</strong> : les objectifs fixés sont-ils atteints ? On compare résultats et objectifs.</li>
<li><strong>L'efficience</strong> : les résultats sont-ils obtenus avec des moyens raisonnables ? On compare résultats et ressources consommées.</li>
</ul>
<h3>Un exemple</h3>
<p>Un service d'assistance qui répond à 98 % des demandes en moins d'une heure est efficace. S'il y parvient en doublant ses effectifs, son efficience est faible. S'il traite parfaitement des demandes qui n'intéressent plus personne, sa pertinence est en cause.</p>
<p>Piloter la performance, c'est veiller à l'équilibre : maximiser une seule dimension au détriment des autres conduit rapidement à des effets pervers.</p>`,
        },
        {
          title: "Décliner les objectifs",
          html: `<h3>De la stratégie au poste de travail</h3>
<p>Les objectifs doivent former une chaîne cohérente : stratégie, objectifs de la direction, objectifs des services, objectifs individuels. Chaque niveau précise comment il contribue au niveau supérieur.</p>
<h3>Le cadre SMART</h3>
<ul>
<li><strong>S</strong>pécifique : clair et précis.</li>
<li><strong>M</strong>esurable : un indicateur permet de le vérifier.</li>
<li><strong>A</strong>tteignable : ambitieux mais réaliste.</li>
<li><strong>R</strong>éaliste, ou pertinent : relié à la stratégie.</li>
<li><strong>T</strong>emporel : une échéance est fixée.</li>
</ul>
<h3>Vérifier la cohérence</h3>
<p>Il faut contrôler qu'aucun objectif n'en contredit un autre : demander aux commerciaux de maximiser les volumes et aux achats de minimiser les stocks produit des conflits. Une revue croisée entre services avant validation évite des tensions durables. Enfin, le nombre d'objectifs par personne doit rester limité, trois à cinq, pour garder une priorité lisible.</p>`,
        },
      ],
      quiz: [
        sc("Quelle dimension compare les résultats obtenus aux ressources consommées ?", ["La pertinence", "L'efficience", "L'efficacité", "La notoriété"], 1),
        sc("Que signifie le « M » de SMART ?", ["Motivant", "Mesurable", "Managérial", "Mensuel"], 1),
        vf("Un service peut être efficace et pourtant peu efficient.", true, "Il peut atteindre ses objectifs en consommant beaucoup trop de moyens."),
      ],
    },
    {
      title: "Suivre, analyser et corriger",
      description: "Analyse des écarts et conduite des revues.",
      minutes: 90,
      lessons: [
        {
          title: "Analyser les écarts",
          html: `<h3>Comparer pour comprendre</h3>
<p>Le pilotage repose sur la comparaison entre ce qui était prévu et ce qui s'est produit. Un écart est une information, pas un verdict : il invite à chercher ses causes.</p>
<h3>Démarche d'analyse</h3>
<ol>
<li><strong>Mesurer</strong> l'écart : en valeur absolue et en pourcentage.</li>
<li><strong>Décomposer</strong> : par produit, client, période ou équipe pour localiser l'origine.</li>
<li><strong>Chercher les causes</strong> : volume, prix, coûts, qualité, événements externes.</li>
<li><strong>Distinguer</strong> l'exceptionnel du structurel.</li>
<li><strong>Décider</strong> : corriger, ajuster la prévision ou accepter.</li>
</ol>
<h3>La méthode des cinq pourquoi</h3>
<p>Pour aller au-delà du symptôme, on demande successivement « pourquoi ? » jusqu'à atteindre une cause sur laquelle on peut agir. Un retard de livraison peut venir d'un stock insuffisant, lui-même dû à une prévision erronée, elle-même fondée sur des données de ventes mal remontées. Traiter la dernière cause évite que le problème ne revienne.</p>`,
        },
        {
          title: "Conduire la revue de performance",
          html: `<h3>Un rendez-vous structuré</h3>
<p>La revue de performance rassemble le responsable et son équipe pour examiner les résultats, comprendre les écarts et décider. Elle gagne à être courte, régulière et factuelle.</p>
<h3>Bonnes pratiques</h3>
<ul>
<li>Partager les chiffres en amont pour un échange de qualité.</li>
<li>Commencer par ce qui fonctionne, puis traiter les écarts.</li>
<li>Poser des questions ouvertes plutôt que chercher des coupables.</li>
<li>Terminer par des décisions écrites : action, responsable, échéance.</li>
</ul>
<h3>Le climat de la revue</h3>
<p>Si un écart entraîne systématiquement une sanction, les équipes cacheront les mauvaises nouvelles ou retoucheront les chiffres. Un climat de confiance où l'on signale tôt les difficultés permet d'intervenir quand les solutions coûtent encore peu. Le manager joue ici un rôle d'appui : il aide à lever les obstacles autant qu'il contrôle les résultats.</p>`,
        },
      ],
      quiz: [
        sc("À quoi sert la méthode des cinq pourquoi ?", ["À rédiger cinq rapports", "À remonter du symptôme à une cause sur laquelle on peut agir", "À fixer cinq objectifs", "À noter cinq personnes"], 1),
        sc("Quel élément doit conclure une revue de performance ?", ["Des décisions avec responsable et échéance", "Un résumé oral sans trace", "Une liste de reproches", "L'annulation de la prochaine revue"], 0),
        vf("Sanctionner systématiquement tout écart encourage la transparence.", false, "Cela pousse à cacher les mauvaises nouvelles."),
      ],
    },
    {
      title: "Améliorer durablement",
      description: "Équilibre des dimensions et amélioration continue.",
      minutes: 90,
      lessons: [
        {
          title: "Équilibrer pilotage financier et pilotage humain",
          html: `<h3>Ne pas piloter avec un seul œil</h3>
<p>Un pilotage purement financier mesure les conséquences mais pas les causes. Les résultats d'aujourd'hui dépendent de facteurs comme la satisfaction des clients, la qualité des processus et l'engagement des équipes.</p>
<h3>Des dimensions à suivre ensemble</h3>
<ul>
<li><strong>Financière</strong> : chiffre d'affaires, marge, trésorerie.</li>
<li><strong>Client</strong> : satisfaction, fidélité, réclamations.</li>
<li><strong>Processus</strong> : délais, taux d'erreur, productivité.</li>
<li><strong>Humaine</strong> : engagement, compétences, turnover, accidents.</li>
</ul>
<h3>Les risques d'un pilotage déséquilibré</h3>
<p>Réduire les coûts de formation améliore la marge trimestrielle mais dégrade la qualité à moyen terme. Pousser les cadences augmente la production mais fait grimper l'absentéisme. Un pilotage mature intègre des indicateurs de court et de long terme, et accepte parfois de sacrifier un gain immédiat pour protéger la capacité future de l'organisation.</p>`,
        },
        {
          title: "La boucle d'amélioration continue",
          html: `<h3>Le cycle PDCA</h3>
<p>Popularisé par William Edwards Deming, le cycle PDCA (planifier, faire, vérifier, agir) structure l'amélioration continue.</p>
<ol>
<li><strong>Plan</strong> : définir l'objectif et le plan d'action à partir d'un constat.</li>
<li><strong>Do</strong> : mettre en œuvre, souvent à petite échelle d'abord.</li>
<li><strong>Check</strong> : mesurer les résultats et les comparer à l'attendu.</li>
<li><strong>Act</strong> : standardiser ce qui marche, corriger ce qui échoue.</li>
</ol>
<h3>Faire vivre la boucle</h3>
<ul>
<li>Choisir des améliorations visibles et à portée de l'équipe.</li>
<li>Capitaliser : documenter la solution et la partager entre services.</li>
<li>Reconnaître les contributions pour entretenir la dynamique.</li>
<li>Réviser régulièrement les objectifs et indicateurs eux-mêmes.</li>
</ul>
<p>L'amélioration continue n'est pas un projet ponctuel mais une habitude collective : chaque revue de performance alimente un nouveau cycle.</p>`,
        },
      ],
      quiz: [
        sc("Que signifie le « C » du cycle PDCA ?", ["Corriger", "Contrôler (vérifier)", "Centraliser", "Calculer"], 1),
        mc("Quelles dimensions peut-on suivre ensemble dans un pilotage équilibré ?", ["Financière", "Client", "Processus", "Humaine"], [0, 1, 2, 3]),
        vf("Réduire fortement la formation améliore toujours la performance à long terme.", false, "Cela peut améliorer la marge à court terme mais dégrader la qualité ensuite."),
      ],
    },
  ],
  exam: [
    sc("Quelle dimension vérifie que les objectifs correspondent aux besoins et à la stratégie ?", ["Efficience", "Efficacité", "Pertinence", "Productivité"], 2),
    sc("Quel critère SMART garantit qu'une échéance est fixée ?", ["Spécifique", "Mesurable", "Atteignable", "Temporel"], 3),
    mc("Quelles étapes font partie de l'analyse d'un écart ?", ["Mesurer l'écart", "Décomposer par segment", "Chercher les causes", "Cacher l'écart"], [0, 1, 2]),
    sc("Pourquoi vérifier la cohérence entre objectifs de services différents ?", ["Pour éviter des objectifs contradictoires", "Pour supprimer les indicateurs", "Pour réduire la stratégie", "Pour augmenter le nombre de réunions"], 0),
    vf("Piloter uniquement avec des indicateurs financiers suffit à comprendre les causes des résultats.", false, "Les indicateurs financiers mesurent surtout les conséquences."),
    sc("Quelle phase du PDCA consiste à standardiser ce qui fonctionne ?", ["Plan", "Do", "Check", "Act"], 3),
    sc("Quel est le rôle du manager lors de la revue ?", ["Seulement contrôler", "Contrôler mais aussi aider à lever les obstacles", "Ne jamais intervenir", "Sanctionner les écarts"], 1),
    sc("Qu'est-ce qu'un service efficace mais peu efficient ?", ["Il atteint ses objectifs en consommant beaucoup de moyens", "Il n'atteint aucun objectif", "Il n'a pas de clients", "Il n'a pas de budget"], 0),
  ],
};

const DECISION: SeedCourse = {
  title: "Décider en situation d'incertitude : décisions de direction",
  subtitle: "Structurer des choix à fort enjeu, limiter les biais et arbitrer quand l'information est incomplète",
  description:
    "Les décisions de direction se prennent presque toujours avec des informations partielles et des conséquences durables. Cette formation avancée présente des méthodes de structuration, d'analyse de risque et de gouvernance pour décider avec lucidité et assumer ses arbitrages.",
  category: "Management",
  level: "advanced",
  minutes: 330,
  price: 35000,
  compareAtPrice: 45000,
  objectives: [
    "Classer une décision selon son enjeu et sa réversibilité",
    "Structurer un choix avec critères, options et pondération",
    "Utiliser l'espérance de gain et les scénarios pour comparer des options",
    "Reconnaître les principaux biais cognitifs de décision",
    "Organiser le processus de décision en comité de direction",
    "Piloter la décision après le choix et apprendre de ses résultats",
  ],
  requirements: ["Expérience de responsabilités managériales", "Aisance avec les pourcentages et les ordres de grandeur"],
  modules: [
    {
      title: "Structurer une décision",
      description: "Qualifier l'enjeu, formuler les options et les critères.",
      minutes: 110,
      lessons: [
        {
          title: "Qualifier la décision",
          html: `<h3>Toutes les décisions ne se valent pas</h3>
<p>Un dirigeant prend des centaines de décisions : lui seul ne peut pas les traiter toutes avec la même rigueur. Une première question consiste à qualifier la décision selon deux axes : son <strong>enjeu</strong> (impact financier, humain, stratégique) et sa <strong>réversibilité</strong>.</p>
<h3>Décisions à sens unique et à double sens</h3>
<ul>
<li>Une décision <strong>réversible</strong> peut être corrigée à faible coût (tester un tarif, changer un fournisseur). On peut la prendre vite, avec 70 % de l'information, et ajuster.</li>
<li>Une décision <strong>irréversible</strong> ou très coûteuse à défaire (racheter une entreprise, fermer un site) demande davantage d'analyse et de consultation.</li>
</ul>
<h3>Conséquences pratiques</h3>
<p>Réserver le temps de la direction aux décisions à fort enjeu et peu réversibles, et déléguer les autres avec un cadre clair. Perdre trois semaines à analyser un choix qu'un test de quinze jours aurait éclairci est un coût réel, souvent invisible. À l'inverse, décider à la hâte d'un engagement irréversible est un risque majeur.</p>`,
        },
        {
          title: "Options, critères et pondération",
          html: `<h3>Définir avant de comparer</h3>
<p>Une décision structurée commence par le problème à résoudre, puis par les <strong>options</strong>, y compris l'option « ne rien changer » qui sert de référence. Il est utile d'en construire au moins trois : cela évite le piège du choix binaire.</p>
<h3>Une matrice de décision</h3>
<ol>
<li>Lister les critères (coût, délai, risque, alignement stratégique, impact sur les équipes).</li>
<li>Attribuer à chaque critère un poids reflétant son importance.</li>
<li>Noter chaque option sur chaque critère.</li>
<li>Calculer le score pondéré et discuter des écarts.</li>
</ol>
<h3>Précautions</h3>
<p>Les poids doivent être décidés avant de noter les options, pour ne pas les ajuster afin de justifier un choix déjà fait. Le score est un outil de discussion ; si le résultat contredit l'intuition d'un expert, il faut comprendre pourquoi plutôt que d'ignorer l'un ou l'autre. Enfin, certains critères sont éliminatoires (conformité légale) et ne se compensent pas par une bonne note ailleurs.</p>`,
        },
      ],
      quiz: [
        sc("Pourquoi qualifier une décision selon sa réversibilité ?", ["Pour adapter le niveau d'analyse à son enjeu", "Pour éviter toute décision", "Pour supprimer les comités", "Pour décider au hasard"], 0),
        sc("Quand fixer les poids des critères dans une matrice de décision ?", ["Après avoir noté les options", "Avant de noter les options", "Jamais", "Après la mise en œuvre"], 1),
        vf("Un critère éliminatoire peut être compensé par une très bonne note sur un autre critère.", false, "Par définition, un critère éliminatoire ne se compense pas."),
      ],
    },
    {
      title: "Décider face au risque et aux biais",
      description: "Évaluation du risque et pièges cognitifs.",
      minutes: 110,
      lessons: [
        {
          title: "Scénarios et espérance de gain",
          html: `<h3>Raisonner en probabilités</h3>
<p>Quand l'avenir est incertain, on évite de parier sur une seule prévision. On construit plusieurs <strong>scénarios</strong> (favorable, central, défavorable), on estime leur probabilité et leur impact.</p>
<h3>L'espérance de gain</h3>
<p>Elle pondère chaque résultat par sa probabilité. Exemple : un projet rapporte 100 millions de XOF avec une probabilité de 40 %, et fait perdre 30 millions avec 60 % de probabilité.</p>
<blockquote>Espérance = 0,4 × 100 − 0,6 × 30 = 40 − 18 = 22 millions de XOF.</blockquote>
<h3>Au-delà de la moyenne</h3>
<ul>
<li>Regarder l'<strong>exposition maximale</strong> : peut-on supporter le pire scénario ?</li>
<li>Prévoir des <strong>signaux d'alerte</strong> et des points de sortie.</li>
<li>Effectuer une <strong>analyse de sensibilité</strong> : quelle hypothèse, si elle varie, change la conclusion ?</li>
</ul>
<p>Une décision à espérance positive mais pouvant provoquer la faillite de l'entreprise reste dangereuse : le risque de ruine ne se compense pas par la moyenne.</p>`,
        },
        {
          title: "Les biais cognitifs de décision",
          html: `<h3>Des raccourcis qui nous trompent</h3>
<p>Même expérimentés, les décideurs sont sujets à des biais, tendances systématiques à déformer le jugement. Les connaître permet de mettre en place des garde-fous.</p>
<ul>
<li><strong>Biais de confirmation</strong> : retenir les informations qui confirment son opinion initiale.</li>
<li><strong>Ancrage</strong> : se laisser influencer par le premier chiffre entendu.</li>
<li><strong>Excès de confiance</strong> : surestimer la précision de ses prévisions.</li>
<li><strong>Aversion à la perte</strong> : craindre une perte plus qu'on ne valorise un gain équivalent.</li>
<li><strong>Coûts irrécupérables</strong> : poursuivre un projet parce qu'on a déjà beaucoup investi.</li>
</ul>
<h3>Des garde-fous</h3>
<ol>
<li>Désigner un avocat du diable chargé de contester la proposition.</li>
<li>Demander à chacun d'exprimer son avis par écrit avant la discussion.</li>
<li>Établir à l'avance des critères d'arrêt d'un projet.</li>
<li>Comparer avec des cas similaires (vue extérieure).</li>
</ol>`,
        },
      ],
      quiz: [
        sc("Quelle est l'espérance de gain d'un projet à 50 % de rapporter 80 et à 50 % de coûter 20 ?", ["30", "60", "50", "10"], 0, "0,5 × 80 − 0,5 × 20 = 40 − 10 = 30."),
        sc("Poursuivre un projet uniquement parce qu'on y a déjà beaucoup investi illustre…", ["Le biais de confirmation", "Le piège des coûts irrécupérables", "Un bon arbitrage", "L'ancrage"], 1),
        mc("Quels garde-fous limitent les biais en comité ?", ["Un avocat du diable", "Avis écrits avant la discussion", "Interdire toute contradiction", "Critères d'arrêt fixés à l'avance"], [0, 1, 3]),
      ],
    },
    {
      title: "Gouverner et apprendre de la décision",
      description: "Processus collectif, communication et retour d'expérience.",
      minutes: 110,
      lessons: [
        {
          title: "Organiser la décision collective",
          html: `<h3>Clarifier qui décide</h3>
<p>Beaucoup de décisions s'enlisent faute de savoir qui tranche. Une méthode courante est la matrice <strong>RAPID</strong> ou, plus simple, la répartition des rôles : le <strong>décideur</strong> (une seule personne), les <strong>contributeurs</strong> consultés, ceux qui doivent <strong>valider</strong> pour des raisons légales ou techniques, et ceux qui <strong>exécutent</strong>.</p>
<h3>Consulter sans diluer</h3>
<ul>
<li>Consulter largement, mais décider individuellement : le consensus n'est pas une obligation.</li>
<li>Entendre les avis contraires avant de trancher.</li>
<li>Fixer une date limite de décision.</li>
</ul>
<h3>Le principe « désaccord et engagement »</h3>
<p>Une fois la décision prise, chacun s'engage à la soutenir même s'il était en désaccord, après avoir pu exprimer son point de vue. Cela évite les décisions sabotées en coulisse. Le décideur communique ensuite le choix avec ses raisons, les alternatives écartées et ce qui pourrait le remettre en question, pour que les équipes comprennent la logique et puissent l'appliquer.</p>`,
        },
        {
          title: "Suivre et apprendre de ses décisions",
          html: `<h3>Décider n'est que la moitié du travail</h3>
<p>Une décision a des effets s'il y a un plan d'exécution : responsable, jalons, ressources, indicateurs de suivi. Il faut aussi noter les hypothèses sur lesquelles elle repose, afin de les vérifier ensuite.</p>
<h3>Le journal de décision</h3>
<ul>
<li>Date et contexte de la décision.</li>
<li>Options envisagées et raisons du choix.</li>
<li>Hypothèses et résultats attendus.</li>
<li>Date de revue prévue.</li>
</ul>
<h3>Juger le processus, pas seulement le résultat</h3>
<p>Un bon résultat peut venir de la chance, et un mauvais résultat d'un aléa défavorable malgré une bonne analyse. Pour apprendre, on évalue donc la qualité du processus : l'information disponible était-elle bien exploitée, les biais ont-ils été contrôlés ? Une revue périodique des décisions passées améliore la qualité des suivantes et entretient une culture où l'on peut reconnaître ses erreurs sans honte.</p>`,
        },
      ],
      quiz: [
        sc("Dans une décision collective, combien de décideurs finaux faut-il idéalement ?", ["Aucun", "Un seul", "Tous les membres", "Au moins dix"], 1),
        sc("À quoi sert un journal de décision ?", ["À remplacer le plan d'exécution", "À garder trace du contexte, des hypothèses et à pouvoir apprendre ensuite", "À sanctionner les erreurs", "À rédiger la stratégie"], 1),
        vf("Un bon résultat prouve toujours que la décision était bien prise.", false, "La chance peut intervenir ; il faut juger aussi la qualité du processus."),
      ],
    },
  ],
  exam: [
    sc("Une décision facilement réversible peut généralement être…", ["Prise rapidement puis ajustée", "Reportée indéfiniment", "Confiée au hasard", "Soumise à dix comités"], 0),
    sc("Quelle option sert de référence dans une analyse d'options ?", ["La plus chère", "Ne rien changer", "La plus risquée", "La dernière proposée"], 1),
    sc("Quelle est l'espérance d'un pari à 25 % de gagner 200 et 75 % de perdre 40 ?", ["20", "50", "−10", "0"], 0, "0,25 × 200 − 0,75 × 40 = 50 − 30 = 20."),
    mc("Lesquels sont des biais cognitifs de décision ?", ["Biais de confirmation", "Ancrage", "Excès de confiance", "Analyse de sensibilité"], [0, 1, 2]),
    vf("Une espérance de gain positive suffit à justifier un projet qui peut ruiner l'entreprise.", false, "Le risque de ruine ne se compense pas par la moyenne."),
    sc("Que signifie « désaccord et engagement » ?", ["Chacun peut ignorer la décision", "On soutient la décision prise après avoir pu s'exprimer", "On vote jusqu'à l'unanimité", "Le décideur doit éviter de communiquer"], 1),
    sc("Quel élément doit figurer dans un journal de décision ?", ["Les hypothèses et la date de revue", "La couleur du dossier", "Le nom du chauffeur", "Le menu du déjeuner"], 0),
    sc("Pourquoi juger le processus de décision et pas seulement le résultat ?", ["Parce que la chance peut brouiller le lien entre qualité de la décision et résultat", "Parce que les résultats n'ont pas d'importance", "Pour éviter de prendre des risques", "Parce que le processus est confidentiel"], 0),
  ],
};

const BSC: SeedCourse = {
  title: "Balanced Scorecard : aligner la stratégie et les indicateurs",
  subtitle: "Traduire la stratégie en cartes stratégiques et en indicateurs équilibrés sur quatre axes",
  description:
    "Le tableau de bord prospectif, ou Balanced Scorecard, relie la vision aux actions quotidiennes à travers quatre perspectives. Vous apprendrez à construire une carte stratégique, à choisir des indicateurs et à déployer l'outil dans les équipes.",
  category: "Management",
  level: "intermediate",
  minutes: 180,
  price: 12500,
  objectives: [
    "Décrire les quatre perspectives du Balanced Scorecard",
    "Expliquer les relations de cause à effet entre les axes",
    "Construire une carte stratégique simple",
    "Associer objectifs, indicateurs, cibles et initiatives",
    "Déployer le tableau de bord dans les équipes",
  ],
  requirements: ["Connaissance de base de la notion d'indicateur", "Notions de stratégie d'entreprise utiles"],
  modules: [
    {
      title: "Les quatre perspectives",
      description: "Origine de l'outil et logique d'équilibre.",
      minutes: 60,
      lessons: [
        {
          title: "Origine et principe du Balanced Scorecard",
          html: `<h3>Dépasser le tout financier</h3>
<p>Le Balanced Scorecard a été proposé au début des années 1990 par Robert Kaplan et David Norton. Leur constat : piloter une entreprise uniquement avec des indicateurs financiers revient à conduire en regardant dans le rétroviseur, car ces chiffres décrivent les effets de décisions passées.</p>
<h3>Le principe d'équilibre</h3>
<p>L'outil complète les mesures financières par des indicateurs sur les facteurs qui préparent les résultats futurs. Il équilibre :</p>
<ul>
<li>le <strong>court terme</strong> et le <strong>long terme</strong> ;</li>
<li>les indicateurs de <strong>résultat</strong> et de <strong>pilotage</strong> ;</li>
<li>les mesures <strong>internes</strong> et <strong>externes</strong> ;</li>
<li>les données <strong>objectives</strong> et <strong>perceptuelles</strong>.</li>
</ul>
<p>L'objectif est de traduire la stratégie en un ensemble cohérent d'objectifs et de mesures, compréhensible à tous les niveaux de l'organisation.</p>`,
        },
        {
          title: "Les quatre axes de lecture",
          html: `<h3>Quatre questions fondamentales</h3>
<ol>
<li><strong>Axe financier</strong> : comment apparaissons-nous à nos actionnaires ? Croissance, rentabilité, trésorerie.</li>
<li><strong>Axe client</strong> : comment nos clients nous voient-ils ? Satisfaction, fidélité, part de marché.</li>
<li><strong>Axe processus internes</strong> : dans quels processus devons-nous exceller ? Qualité, délais, innovation.</li>
<li><strong>Axe apprentissage et développement</strong> : comment continuer à progresser ? Compétences, outils, culture, motivation.</li>
</ol>
<h3>Une chaîne de causalité</h3>
<p>Les axes s'enchaînent de bas en haut. Des collaborateurs compétents et engagés améliorent les processus ; des processus performants satisfont les clients ; des clients satisfaits et fidèles produisent des résultats financiers durables.</p>
<p>Dans les organisations publiques ou associatives, la perspective financière est souvent remplacée ou complétée par la mission, car le but n'est pas le profit mais la réalisation de la mission.</p>`,
        },
      ],
      quiz: [
        sc("Qui sont les auteurs du Balanced Scorecard ?", ["Peter Drucker et Henri Fayol", "Robert Kaplan et David Norton", "Michael Porter et Igor Ansoff", "Kurt Lewin et John Kotter"], 1),
        sc("Quel axe s'intéresse aux compétences et à la culture ?", ["Financier", "Client", "Apprentissage et développement", "Processus internes uniquement"], 2),
        vf("Les quatre axes du Balanced Scorecard sont totalement indépendants.", false, "Ils sont reliés par des relations de cause à effet."),
      ],
    },
    {
      title: "Construire la carte stratégique",
      description: "Objectifs, indicateurs et relations de cause à effet.",
      minutes: 60,
      lessons: [
        {
          title: "La carte stratégique",
          html: `<h3>Représenter l'histoire de la stratégie</h3>
<p>La carte stratégique est un schéma qui place les objectifs sur les quatre axes et les relie par des flèches de cause à effet. Elle raconte comment l'organisation compte créer de la valeur.</p>
<h3>Construction pas à pas</h3>
<ol>
<li>Partir de la <strong>vision</strong> et des enjeux stratégiques.</li>
<li>Définir les objectifs financiers (par exemple augmenter la marge).</li>
<li>Préciser la <strong>proposition de valeur</strong> aux clients : prix, qualité, service ou innovation.</li>
<li>Identifier les processus clés qui la produisent.</li>
<li>Déterminer les compétences et outils indispensables à ces processus.</li>
</ol>
<h3>Un exemple</h3>
<p>Pour une entreprise de livraison : former les livreurs (apprentissage) réduit les erreurs de livraison (processus), ce qui améliore la satisfaction (client) et favorise la fidélisation, donc la croissance du chiffre d'affaires (finance). Chaque objectif doit ensuite avoir au plus un ou deux indicateurs, afin de rester lisible.</p>`,
        },
        {
          title: "Indicateurs, cibles et initiatives",
          html: `<h3>Quatre colonnes par objectif</h3>
<p>Une fois la carte dessinée, chaque objectif est décliné dans un tableau.</p>
<ul>
<li><strong>Objectif</strong> : ce que l'on veut obtenir.</li>
<li><strong>Indicateur</strong> : comment on le mesure.</li>
<li><strong>Cible</strong> : le niveau à atteindre à une échéance donnée.</li>
<li><strong>Initiatives</strong> : les projets et actions qui permettront d'y arriver.</li>
</ul>
<h3>Exemple</h3>
<blockquote>Objectif : fidéliser les clients. Indicateur : taux de réachat à douze mois. Cible : passer de 45 % à 55 %. Initiative : lancer un programme de fidélité.</blockquote>
<h3>Points de vigilance</h3>
<ul>
<li>Limiter le nombre total d'indicateurs (souvent 15 à 25 au niveau de l'entreprise).</li>
<li>Garder un équilibre entre indicateurs de résultat et de pilotage.</li>
<li>S'assurer que chaque indicateur a un responsable.</li>
<li>Financer les initiatives : un objectif sans moyens reste un vœu.</li>
</ul>`,
        },
      ],
      quiz: [
        sc("Que relient les flèches d'une carte stratégique ?", ["Les salariés entre eux", "Les objectifs par des relations de cause à effet", "Les budgets et les dates", "Les clients et les fournisseurs"], 1),
        sc("Quelle colonne indique le niveau à atteindre à une échéance ?", ["Initiative", "Indicateur", "Cible", "Axe"], 2),
        mc("Que doit comporter un objectif décliné dans le tableau ?", ["Un indicateur", "Une cible", "Des initiatives", "Un slogan publicitaire"], [0, 1, 2]),
      ],
    },
    {
      title: "Déployer le tableau de bord",
      description: "Déclinaison dans les équipes et pilotage dans la durée.",
      minutes: 60,
      lessons: [
        {
          title: "Décliner dans l'organisation",
          html: `<h3>De la direction aux équipes</h3>
<p>Pour que l'outil influence les comportements, chaque service construit son propre tableau de bord, relié à celui de l'entreprise. L'équipe voit comment son travail contribue à la stratégie.</p>
<h3>Étapes de déploiement</h3>
<ol>
<li><strong>Communiquer</strong> la carte stratégique et expliquer son sens.</li>
<li><strong>Décliner</strong> par service : objectifs locaux alignés sur la carte globale.</li>
<li><strong>Impliquer</strong> les équipes dans le choix de leurs indicateurs.</li>
<li><strong>Former</strong> à la lecture et à l'usage du tableau.</li>
<li><strong>Relier</strong> aux objectifs individuels, avec prudence.</li>
</ol>
<h3>Mise en garde sur la rémunération</h3>
<p>Lier trop mécaniquement les primes aux indicateurs peut encourager à les manipuler. Il vaut mieux commencer par utiliser l'outil pour dialoguer et apprendre, puis, éventuellement, l'intégrer à la reconnaissance de la performance collective. La participation des équipes à la conception renforce l'adhésion et la qualité des indicateurs retenus.</p>`,
        },
        {
          title: "Faire vivre et réviser l'outil",
          html: `<h3>Un outil qui évolue avec la stratégie</h3>
<p>Un Balanced Scorecard installé puis jamais révisé devient une formalité. Il doit être consulté lors des réunions de pilotage et mis à jour quand la stratégie change.</p>
<h3>Rythme recommandé</h3>
<ul>
<li><strong>Mensuel</strong> : revue des indicateurs et des actions en cours.</li>
<li><strong>Trimestriel</strong> : examen des relations de cause à effet et ajustement des initiatives.</li>
<li><strong>Annuel</strong> : révision de la carte, des cibles et des indicateurs.</li>
</ul>
<h3>Vérifier les hypothèses</h3>
<p>Chaque flèche de la carte est une hypothèse : « améliorer la formation réduira les erreurs ». Les données doivent confirmer ou infirmer ces liens. Si les indicateurs d'apprentissage progressent sans effet sur les processus, l'hypothèse est à revoir, ou l'initiative est mal conçue.</p>
<p>Enfin, on évite de transformer l'outil en exercice de reporting : si personne ne prend de décision à partir des chiffres, il faut simplifier ou arrêter.</p>`,
        },
      ],
      quiz: [
        sc("Pourquoi impliquer les équipes dans le choix de leurs indicateurs ?", ["Pour renforcer l'adhésion et la qualité des indicateurs", "Pour supprimer la carte", "Pour éviter la communication", "Pour doubler le nombre d'indicateurs"], 0),
        sc("Que représente chaque flèche d'une carte stratégique ?", ["Une certitude", "Une hypothèse à vérifier avec les données", "Un contrat", "Un budget"], 1),
        vf("Lier mécaniquement les primes aux indicateurs peut encourager leur manipulation.", true),
      ],
    },
  ],
  exam: [
    sc("Pourquoi Kaplan et Norton ont-ils proposé le Balanced Scorecard ?", ["Pour compléter les mesures financières par d'autres indicateurs", "Pour supprimer la comptabilité", "Pour remplacer la stratégie", "Pour réduire les salaires"], 0),
    sc("Quel axe répond à la question « comment nos clients nous voient-ils ? »", ["Client", "Financier", "Processus", "Apprentissage"], 0),
    sc("Quel ordre de causalité décrit la carte, de bas en haut ?", ["Finance, client, processus, apprentissage", "Apprentissage, processus, client, finance", "Client, finance, apprentissage, processus", "Processus, finance, apprentissage, client"], 1),
    mc("Quels éléments équilibre-t-on dans un Balanced Scorecard ?", ["Court et long terme", "Résultat et pilotage", "Interne et externe", "Réunions et café"], [0, 1, 2]),
    vf("Dans une association, l'axe financier peut être complété ou remplacé par la mission.", true),
    sc("Combien d'indicateurs suit-on souvent au niveau de l'entreprise ?", ["Environ 15 à 25", "Plus de 200", "Un seul", "Aucun"], 0),
    sc("Quel rythme convient à la révision de la carte stratégique ?", ["Annuel", "Quotidien", "Jamais", "Toutes les heures"], 0),
    sc("Quelle initiative permettrait d'agir sur un objectif de fidélisation ?", ["Lancer un programme de fidélité", "Supprimer le service client", "Réduire la formation", "Changer la police du logo"], 0),
  ],
};

const VEILLE: SeedCourse = {
  title: "Analyse concurrentielle et veille stratégique",
  subtitle: "Comprendre son marché, surveiller ses concurrents et transformer l'information en décisions",
  description:
    "Connaître ses concurrents et anticiper les évolutions du marché est un avantage décisif. Cette formation vous montre comment cartographier la concurrence, utiliser le modèle des cinq forces et organiser une veille simple et légale qui nourrit vos décisions.",
  category: "Management",
  level: "beginner",
  minutes: 120,
  objectives: [
    "Identifier ses concurrents directs, indirects et potentiels",
    "Appliquer le modèle des cinq forces de Porter",
    "Comparer son offre à celle des concurrents",
    "Mettre en place une veille avec des sources fiables",
    "Transformer les informations collectées en recommandations",
  ],
  requirements: ["Aucun prérequis", "Connaître son secteur d'activité est un plus"],
  modules: [
    {
      title: "Cartographier la concurrence",
      description: "Types de concurrents et comparaison d'offres.",
      minutes: 40,
      lessons: [
        {
          title: "Qui sont vos concurrents ?",
          html: `<h3>Au-delà du concurrent évident</h3>
<p>Définir la concurrence uniquement comme « ceux qui vendent la même chose » est trop étroit. On distingue plusieurs catégories.</p>
<ul>
<li><strong>Concurrents directs</strong> : même offre, même clientèle (deux boulangeries du même quartier).</li>
<li><strong>Concurrents indirects</strong> : réponse différente au même besoin (le covoiturage face au train).</li>
<li><strong>Concurrents potentiels</strong> : acteurs qui pourraient entrer sur le marché, comme une grande enseigne qui lance une marque de proximité.</li>
<li><strong>Substituts</strong> : solutions de remplacement qui satisfont le même besoin autrement.</li>
</ul>
<h3>Partir du besoin du client</h3>
<p>La bonne question est : quel problème le client résout-il en nous achetant, et que ferait-il à défaut ? La réponse révèle des concurrents auxquels on ne pensait pas. Un cinéma est en concurrence avec les plateformes de vidéo, mais aussi avec une soirée entre amis. Dresser cette liste est la première étape d'une analyse utile.</p>`,
        },
        {
          title: "Comparer les offres",
          html: `<h3>Un tableau comparatif</h3>
<p>Pour situer son entreprise, on compare l'offre à celle de trois à cinq concurrents sur les critères qui comptent pour le client.</p>
<h3>Critères habituels</h3>
<ul>
<li>Produits ou services et gamme proposée.</li>
<li>Prix et conditions de paiement.</li>
<li>Qualité perçue et réputation.</li>
<li>Canaux de distribution et zone couverte.</li>
<li>Service après-vente et délais.</li>
<li>Communication et présence en ligne.</li>
</ul>
<h3>Interpréter le résultat</h3>
<ol>
<li>Repérer les critères sur lesquels vous êtes meilleur : ce sont vos arguments.</li>
<li>Repérer ceux où vous êtes en retard : ce sont vos priorités d'amélioration ou des points à assumer.</li>
<li>Identifier les besoins que personne ne satisfait bien : ce sont des opportunités.</li>
</ol>
<p>Les critères doivent être choisis du point de vue du client, pas de l'entreprise. Une enquête rapide auprès de quelques clients aide à les valider.</p>`,
        },
      ],
      quiz: [
        sc("Le covoiturage face au train est un exemple de concurrent…", ["Direct", "Indirect", "Imaginaire", "Interne"], 1),
        sc("Du point de vue de qui choisit-on les critères d'une comparaison d'offres ?", ["Du dirigeant", "Du client", "Du comptable", "Du fournisseur"], 1),
        vf("Les concurrents potentiels sont ceux qui pourraient entrer sur le marché.", true),
      ],
    },
    {
      title: "Les cinq forces de Porter",
      description: "Évaluer l'attractivité d'un secteur.",
      minutes: 40,
      lessons: [
        {
          title: "Présentation des cinq forces",
          html: `<h3>Un secteur est-il attractif ?</h3>
<p>Michael Porter explique que la rentabilité d'un secteur dépend de cinq forces qui se partagent la valeur créée.</p>
<ol>
<li><strong>La rivalité entre concurrents existants</strong> : plus elle est forte (nombreux acteurs, croissance faible), plus les marges se réduisent.</li>
<li><strong>La menace des nouveaux entrants</strong> : elle dépend des barrières à l'entrée (capital, réglementation, marque).</li>
<li><strong>La menace des produits de substitution</strong>.</li>
<li><strong>Le pouvoir de négociation des clients</strong> : fort lorsqu'ils sont peu nombreux ou peuvent changer facilement.</li>
<li><strong>Le pouvoir de négociation des fournisseurs</strong> : fort lorsqu'ils sont rares ou difficiles à remplacer.</li>
</ol>
<h3>Lecture</h3>
<p>Plus ces forces sont intenses, moins le secteur est rentable pour ses acteurs. L'analyse aide à choisir où se positionner et à repérer les leviers : réduire sa dépendance à un fournisseur, relever des barrières à l'entrée par la marque ou la qualité de service.</p>`,
        },
        {
          title: "Appliquer les cinq forces à un cas",
          html: `<h3>Un exemple : le transport par moto-taxi urbain</h3>
<p>Pour une analyse concrète, on prend chaque force et on note son intensité (faible, moyenne, forte) avec des arguments.</p>
<ul>
<li><strong>Rivalité</strong> : forte, car les conducteurs sont nombreux et les services peu différenciés.</li>
<li><strong>Nouveaux entrants</strong> : forte, car la barrière d'entrée est faible (une moto suffit).</li>
<li><strong>Substituts</strong> : moyenne à forte (bus, taxis collectifs, applications de VTC).</li>
<li><strong>Clients</strong> : forte, car ils changent facilement de conducteur.</li>
<li><strong>Fournisseurs</strong> : moyenne (carburant, pièces, financement des motos).</li>
</ul>
<h3>Conclusion et décision</h3>
<p>Le secteur est peu rentable pour un acteur isolé. Pour s'en sortir, il faut se différencier : fiabilité, sécurité, application de réservation, fidélisation des clients réguliers. L'analyse ne donne pas la réponse, mais éclaire les choix. Il faut aussi la refaire périodiquement, car l'intensité des forces évolue avec les technologies et la réglementation.</p>`,
        },
      ],
      quiz: [
        sc("Combien de forces compte le modèle de Porter ?", ["Trois", "Quatre", "Cinq", "Sept"], 2),
        sc("Que signifie une barrière à l'entrée faible ?", ["Peu de nouveaux acteurs voudront entrer", "Il est facile d'entrer sur le marché", "Les clients sont captifs", "Les prix sont fixes"], 1),
        vf("Plus les cinq forces sont intenses, plus un secteur est généralement rentable.", false, "Des forces intenses réduisent la rentabilité."),
      ],
    },
    {
      title: "Organiser la veille",
      description: "Collecte, analyse et diffusion de l'information.",
      minutes: 40,
      lessons: [
        {
          title: "Mettre en place une veille simple",
          html: `<h3>Surveiller sans se noyer</h3>
<p>La veille stratégique consiste à collecter, analyser et diffuser des informations utiles à la décision. Sans méthode, on accumule des articles que personne ne lit.</p>
<h3>Une démarche en cinq étapes</h3>
<ol>
<li><strong>Cibler</strong> : définir quelques questions précises (nouveaux prix, nouvelles offres, réglementation).</li>
<li><strong>Choisir les sources</strong> : sites des concurrents, presse spécialisée, réseaux sociaux, salons, clients, fournisseurs.</li>
<li><strong>Collecter</strong> avec des alertes et des abonnements.</li>
<li><strong>Analyser</strong> : que signifie cette information pour nous ?</li>
<li><strong>Diffuser</strong> : une synthèse courte et régulière aux décideurs.</li>
</ol>
<h3>Rester dans la légalité et l'éthique</h3>
<p>On utilise des sources ouvertes et publiques. Se faire passer pour un autre, pirater un système ou débaucher pour obtenir des secrets est illégal ou contraire à l'éthique. Les clients et les commerciaux sont aussi une excellente source d'information terrain, à condition de l'organiser : un simple formulaire de remontée suffit.</p>`,
        },
        {
          title: "De l'information à la décision",
          html: `<h3>Une information n'a de valeur que si elle sert</h3>
<p>La difficulté n'est pas de trouver des informations, mais d'en tirer des conséquences. Pour chaque signal important, on se pose trois questions.</p>
<ol>
<li><strong>Est-ce fiable ?</strong> Vérifier la source et la recouper avec une seconde.</li>
<li><strong>Est-ce important ?</strong> Mesurer l'impact possible sur nos clients, nos coûts ou nos parts de marché.</li>
<li><strong>Que faisons-nous ?</strong> Définir une action ou décider consciemment de ne rien faire.</li>
</ol>
<h3>Le format de restitution</h3>
<ul>
<li>Une note d'une page : fait observé, interprétation, recommandation.</li>
<li>Une alerte immédiate pour les événements majeurs.</li>
<li>Une revue mensuelle des tendances en comité de direction.</li>
</ul>
<h3>Éviter les biais</h3>
<p>On ne se limite pas aux informations confirmant ses convictions : chercher activement des signaux contraires évite l'aveuglement. Réserver du temps de lecture et nommer un responsable de la veille assure la continuité de l'effort.</p>`,
        },
      ],
      quiz: [
        sc("Quelle est la première étape d'une veille structurée ?", ["Acheter des outils coûteux", "Cibler les questions à surveiller", "Diffuser une synthèse", "Imprimer des articles"], 1),
        mc("Quelles sources sont légitimes pour une veille ?", ["Sites des concurrents", "Presse spécialisée", "Retours des clients", "Piratage d'un système"], [0, 1, 2]),
        vf("Pour juger une information, il est utile de la recouper avec une seconde source.", true),
      ],
    },
  ],
  exam: [
    sc("Quel type de concurrent propose une réponse différente au même besoin ?", ["Direct", "Indirect", "Interne", "Public"], 1),
    sc("Quelle force de Porter dépend des barrières à l'entrée ?", ["Pouvoir des fournisseurs", "Menace des nouveaux entrants", "Pouvoir des clients", "Rivalité uniquement"], 1),
    mc("Quelles sont des forces du modèle de Porter ?", ["Menace des substituts", "Pouvoir des clients", "Pouvoir des fournisseurs", "Taille du logo"], [0, 1, 2]),
    sc("Quand le pouvoir des clients est-il fort ?", ["Quand ils sont captifs", "Quand ils peuvent changer facilement de fournisseur", "Quand ils ne connaissent pas les prix", "Quand l'offre est unique"], 1),
    vf("La veille peut légitimement s'appuyer sur le piratage d'informations confidentielles.", false, "Seules les sources ouvertes et légales sont admissibles."),
    sc("Quelle est la bonne question pour définir ses concurrents ?", ["Quel problème le client résout-il et que ferait-il à défaut ?", "Qui a le plus grand bureau ?", "Qui est le plus ancien ?", "Qui a le plus de salariés ?"], 0),
    sc("Quel format de restitution est recommandé pour un signal important ?", ["Une note d'une page avec fait, interprétation et recommandation", "Un rapport de cent pages", "Une rumeur transmise oralement", "Aucun format"], 0),
    sc("Pourquoi chercher des signaux contraires à ses convictions ?", ["Pour éviter l'aveuglement", "Pour retarder les décisions", "Pour supprimer la veille", "Pour critiquer les collègues"], 0),
  ],
};

export const MGT_2_COURSES: SeedCourse[] = [
  OKR,
  KPI,
  CHANGEMENT,
  STRATEGIE,
  INNOVATION,
  CULTURE,
  PERFORMANCE,
  DECISION,
  BSC,
  VEILLE,
];
