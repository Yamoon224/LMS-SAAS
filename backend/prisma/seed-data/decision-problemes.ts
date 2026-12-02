import { vf, type SeedCourse } from "./types";

export const DECISION_PROBLEMES: SeedCourse = {
  title: "Prise de décision et résolution de problèmes",
  subtitle:
    "Définir, analyser et résoudre un problème avec des méthodes structurées, puis décider et suivre l'action",
  description:
    "Une formation méthodologique pour aborder un problème sans se précipiter sur la première solution. Vous apprendrez à le définir avec le QQOQCCP et les 5 pourquoi, à en analyser les causes avec Ishikawa et Pareto, puis à générer des solutions, décider avec des critères pondérés et piloter le résultat avec le cycle PDCA.",
  category: "Efficacité professionnelle",
  level: "intermediate",
  minutes: 240,
  modules: [
    {
      title: "Définir le problème",
      description:
        "Distinguer symptôme et problème, le décrire précisément avec le QQOQCCP et remonter à la cause avec les 5 pourquoi.",
      minutes: 80,
      lessons: [
        {
          title: "Comprendre la nature d'un problème",
          html: `<h3>Un problème est un écart</h3>
<p>Un problème est l'écart entre une situation réelle et une situation attendue. Sans référence claire à ce qui est attendu, il n'y a pas de problème à résoudre, seulement un mécontentement.</p>
<h3>Symptôme ou cause ?</h3>
<p>Ce que l'on observe en premier est souvent un <strong>symptôme</strong> : des retards de livraison, des plaintes clients, des erreurs. Le traiter sans chercher la <strong>cause</strong> revient à soigner la fièvre sans connaître la maladie : le problème revient.</p>
<h3>Les étapes d'une démarche structurée</h3>
<ol>
<li>Définir précisément le problème.</li>
<li>Analyser ses causes.</li>
<li>Générer des solutions possibles.</li>
<li>Choisir et planifier la solution retenue.</li>
<li>Mettre en œuvre, mesurer et ajuster.</li>
</ol>
<blockquote>Un problème bien posé est à moitié résolu : prenez le temps de la définition avant de chercher des solutions.</blockquote>
<p><strong>À retenir :</strong> se précipiter sur une solution est le principal piège, car on risque de résoudre le mauvais problème.</p>`,
        },
        {
          title: "Décrire le problème avec le QQOQCCP",
          html: `<h3>Sept questions pour des faits précis</h3>
<p>Le <strong>QQOQCCP</strong> est une grille de questionnement qui permet de décrire une situation de façon complète et factuelle. Son nom reprend les initiales des questions.</p>
<ul>
<li><strong>Qui</strong> est concerné ? Qui détecte, qui subit ?</li>
<li><strong>Quoi</strong> : de quoi s'agit-il exactement ? Quelle est la nature de l'écart ?</li>
<li><strong>Où</strong> apparaît-il ? Dans quel lieu, sur quelle machine, quel service ?</li>
<li><strong>Quand</strong> : à quel moment, à quelle fréquence, depuis quand ?</li>
<li><strong>Comment</strong> se manifeste-t-il ? Dans quelles conditions ?</li>
<li><strong>Combien</strong> : quelle ampleur, quel coût, combien de cas ?</li>
<li><strong>Pourquoi</strong> : pourquoi est-ce important, quels enjeux ?</li>
</ul>
<h3>Bonnes pratiques</h3>
<ol>
<li>S'appuyer sur des données mesurées plutôt que sur des impressions.</li>
<li>Décrire aussi ce qui n'est pas touché : si seul l'atelier B est concerné, pas l'atelier A, c'est un indice précieux.</li>
<li>Rédiger une phrase de problème simple, chiffrée et sans cause supposée.</li>
</ol>`,
        },
        {
          title: "Remonter à la cause avec les 5 pourquoi",
          html: `<h3>Questionner jusqu'à la cause racine</h3>
<p>La méthode des <strong>5 pourquoi</strong>, popularisée chez Toyota, consiste à demander « pourquoi ? » de façon répétée. Cinq est un ordre de grandeur : on s'arrête quand on atteint une cause sur laquelle on peut agir.</p>
<h3>Exemple</h3>
<ol>
<li>Pourquoi le client a-t-il reçu sa commande en retard ? Le colis est parti avec deux jours de décalage.</li>
<li>Pourquoi ? La commande a été validée tardivement.</li>
<li>Pourquoi ? Le paiement attendait une vérification manuelle.</li>
<li>Pourquoi ? Une seule personne la réalise.</li>
<li>Pourquoi ? Le processus n'a jamais été partagé ni documenté.</li>
</ol>
<p>La cause racine n'est pas « un employé trop lent », mais un processus fragile. L'action portera sur le processus.</p>
<h3>Précautions</h3>
<ul>
<li>Chaque réponse doit être un fait vérifié, pas une opinion.</li>
<li>Chercher une cause dans le système, pas un coupable.</li>
<li>Pour un problème complexe, plusieurs chaînes de causes peuvent coexister.</li>
</ul>`,
        },
      ],
      quiz: [
        {
          statement: "Comment peut-on définir un problème dans une démarche structurée ?",
          options: [
            { label: "Une opinion partagée par l'équipe" },
            { label: "Une solution qui a échoué" },
            { label: "L'écart entre la situation réelle et la situation attendue", correct: true },
            { label: "Une erreur commise par un collaborateur" },
          ],
        },
        {
          statement: "Que signifie le « C » qui se répète dans QQOQCCP ?",
          options: [
            { label: "Combien et Comment", correct: true },
            { label: "Cause et Conséquence" },
            { label: "Coût et Contrôle" },
            { label: "Client et Concurrent" },
          ],
          explanation: "QQOQCCP signifie Qui, Quoi, Où, Quand, Comment, Combien, Pourquoi.",
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement:
            "Quelles pratiques améliorent la définition d'un problème ? (plusieurs réponses)",
          options: [
            { label: "S'appuyer sur des données mesurées", correct: true },
            { label: "Y inclure d'emblée la solution souhaitée" },
            { label: "Préciser aussi ce qui n'est pas concerné", correct: true },
            { label: "Rédiger une phrase de problème chiffrée", correct: true },
          ],
        },
        vf(
          "Avec la méthode des 5 pourquoi, il faut obligatoirement s'arrêter au cinquième pourquoi, ni plus ni moins.",
          false,
          "Cinq est un ordre de grandeur : on s'arrête à une cause racine sur laquelle on peut agir.",
        ),
      ],
    },
    {
      title: "Analyser les causes et trouver des solutions",
      description:
        "Utiliser le diagramme d'Ishikawa et le Pareto pour prioriser les causes, puis générer des solutions créatives.",
      minutes: 80,
      lessons: [
        {
          title: "Le diagramme d'Ishikawa",
          html: `<h3>Cartographier les causes possibles</h3>
<p>Le diagramme d'Ishikawa, aussi appelé diagramme causes-effets ou en arêtes de poisson, a été développé par Kaoru Ishikawa. L'effet, c'est-à-dire le problème, est placé à la « tête » du poisson. Les grandes familles de causes forment les arêtes principales.</p>
<h3>Les 5M classiques</h3>
<ul>
<li><strong>Main-d'œuvre</strong> : compétences, effectifs, formation.</li>
<li><strong>Matière</strong> : qualité des composants ou des informations en entrée.</li>
<li><strong>Matériel</strong> : machines, outils, logiciels.</li>
<li><strong>Méthode</strong> : procédures, consignes, organisation.</li>
<li><strong>Milieu</strong> : environnement, bruit, température, ambiance.</li>
</ul>
<p>On y ajoute parfois le <strong>Management</strong> et la <strong>Mesure</strong>, ce qui donne les 7M, et en services on utilise souvent d'autres familles adaptées.</p>
<h3>Comment procéder</h3>
<ol>
<li>Écrire le problème à droite du schéma.</li>
<li>Réunir un groupe aux points de vue variés.</li>
<li>Recenser les causes possibles famille par famille.</li>
<li>Entourer les causes les plus probables, puis les vérifier sur le terrain.</li>
</ol>`,
        },
        {
          title: "Le diagramme de Pareto",
          html: `<h3>Se concentrer sur le vital</h3>
<p>Le principe de Pareto, ou règle des 80/20, observe qu'une minorité de causes (environ 20 %) produit la majorité des effets (environ 80 %). Ces proportions sont un repère, pas une loi exacte.</p>
<h3>Construire un diagramme de Pareto</h3>
<ol>
<li>Recenser les causes du problème et compter leur fréquence, ou leur coût.</li>
<li>Classer les causes par ordre décroissant.</li>
<li>Représenter chaque cause par une barre, de la plus grande à la plus petite.</li>
<li>Ajouter une courbe des pourcentages cumulés.</li>
</ol>
<h3>Exemple</h3>
<p>Sur 200 réclamations clients, 90 concernent les retards de livraison, 50 les erreurs de facturation, 30 des produits abîmés et 30 des motifs divers. Les deux premières causes représentent 140 réclamations sur 200, soit 70 %. C'est là qu'il faut agir en priorité.</p>
<blockquote>Traiter la cause la plus fréquente rapporte plus que disperser ses efforts sur dix petites causes.</blockquote>`,
        },
        {
          title: "Générer des solutions",
          html: `<h3>Élargir avant de choisir</h3>
<p>Une fois la cause racine identifiée, il faut éviter de retenir trop vite la première idée. La règle : d'abord diverger, ensuite converger.</p>
<h3>Le brainstorming</h3>
<p>Imaginé par Alex Osborn, il repose sur quelques règles :</p>
<ul>
<li>Viser la <strong>quantité</strong> d'idées dans un temps limité.</li>
<li>Ne <strong>pas critiquer</strong> pendant la phase de production.</li>
<li>Encourager les idées inhabituelles et les combiner entre elles.</li>
</ul>
<h3>Autres techniques</h3>
<ul>
<li><strong>Le brainwriting</strong> : chacun écrit ses idées en silence avant le partage, ce qui évite l'influence des plus bavards.</li>
<li><strong>Le benchmark</strong> : regarder comment d'autres équipes ou entreprises ont résolu un problème similaire.</li>
</ul>
<h3>Trier les idées</h3>
<ol>
<li>Regrouper les idées proches.</li>
<li>Écarter celles qui ne traitent pas la cause racine.</li>
<li>Estimer l'impact et l'effort de chacune, par exemple dans une matrice impact/effort.</li>
</ol>`,
        },
      ],
      quiz: [
        {
          statement: "Dans un diagramme d'Ishikawa, que place-t-on à la « tête » du poisson ?",
          options: [
            { label: "La solution retenue" },
            { label: "Le responsable du problème" },
            { label: "Le budget disponible" },
            { label: "Le problème, c'est-à-dire l'effet à expliquer", correct: true },
          ],
        },
        {
          statement: "Que représente la règle des 80/20 de Pareto ?",
          options: [
            { label: "Environ 20 % des causes produisent environ 80 % des effets", correct: true },
            { label: "80 % des idées sont mauvaises" },
            { label: "Il faut consacrer 80 % du temps à la décision" },
            { label: "20 % des salariés commettent toutes les erreurs" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Quelles sont des familles des 5M d'Ishikawa ? (plusieurs réponses)",
          options: [
            { label: "Méthode", correct: true },
            { label: "Marketing" },
            { label: "Matériel", correct: true },
            { label: "Main-d'œuvre", correct: true },
          ],
        },
        vf(
          "Pendant la phase de production d'idées d'un brainstorming, il faut critiquer chaque idée immédiatement.",
          false,
          "La critique est reportée à la phase de tri pour ne pas freiner la créativité.",
        ),
      ],
    },
    {
      title: "Décider, planifier et évaluer",
      description:
        "Choisir avec des critères pondérés, bâtir un plan d'action et boucler la démarche avec le cycle PDCA.",
      minutes: 80,
      lessons: [
        {
          title: "Décider avec des critères pondérés",
          html: `<h3>Rendre le choix explicite</h3>
<p>Quand plusieurs solutions sont possibles, la matrice de décision à critères pondérés limite l'influence des préférences personnelles et rend le choix argumentable.</p>
<h3>La méthode</h3>
<ol>
<li><strong>Définir les critères</strong> : coût, délai, efficacité, risque, acceptation par l'équipe.</li>
<li><strong>Pondérer</strong> chaque critère selon son importance, par exemple de 1 à 5.</li>
<li><strong>Noter</strong> chaque solution sur chaque critère, par exemple de 1 à 5.</li>
<li><strong>Multiplier</strong> chaque note par la pondération, puis additionner.</li>
</ol>
<h3>Exemple</h3>
<p>Critère « efficacité » pondéré 5 et critère « coût » pondéré 3. La solution A obtient 4 en efficacité et 2 en coût : 4 × 5 + 2 × 3 = 26 points. La solution B obtient 3 et 5 : 3 × 5 + 5 × 3 = 30 points. B l'emporte.</p>
<h3>Attention aux biais</h3>
<ul>
<li><strong>Le biais de confirmation</strong> : ne retenir que les informations qui confortent notre idée.</li>
<li><strong>L'ancrage</strong> : se laisser guider par la première information reçue.</li>
</ul>
<p>Le résultat éclaire la décision. Il ne remplace pas le jugement du décideur.</p>`,
        },
        {
          title: "Planifier l'action",
          html: `<h3>Une décision sans plan reste une intention</h3>
<p>Après le choix, il faut transformer la solution en actions concrètes, portées par des personnes identifiées.</p>
<h3>Les éléments d'un plan d'action</h3>
<ul>
<li><strong>Des actions précises</strong>, découpées en tâches réalisables.</li>
<li><strong>Un responsable</strong> nommé pour chaque action.</li>
<li><strong>Une échéance</strong> datée.</li>
<li><strong>Les ressources</strong> nécessaires : budget, temps, outils.</li>
<li><strong>Un indicateur de réussite</strong> mesurable.</li>
</ul>
<h3>Formuler un objectif SMART</h3>
<p>Un objectif SMART est Spécifique, Mesurable, Atteignable, Réaliste et Temporellement défini. Par exemple : « Réduire de 30 % les retards de livraison d'ici fin septembre » est plus utile que « Livrer mieux ».</p>
<h3>Anticiper les risques</h3>
<ol>
<li>Lister ce qui pourrait faire échouer le plan.</li>
<li>Estimer la probabilité et la gravité de chaque risque.</li>
<li>Prévoir une parade pour les plus importants.</li>
</ol>
<p>Communiquez le plan à toutes les personnes concernées avant de démarrer.</p>`,
        },
        {
          title: "Évaluer et améliorer avec le PDCA",
          html: `<h3>La roue de Deming</h3>
<p>Le cycle <strong>PDCA</strong>, popularisé par William Edwards Deming, structure l'amélioration continue en quatre temps :</p>
<ol>
<li><strong>Plan</strong> (Planifier) : définir le problème, analyser les causes, fixer l'objectif et préparer le plan d'action.</li>
<li><strong>Do</strong> (Faire) : mettre en œuvre le plan, souvent d'abord à petite échelle sous forme de test.</li>
<li><strong>Check</strong> (Vérifier) : mesurer les résultats et les comparer à l'objectif.</li>
<li><strong>Act</strong> (Agir) : si le résultat est bon, standardiser et généraliser. Sinon, corriger et relancer un nouveau cycle.</li>
</ol>
<h3>Évaluer sans chercher de coupable</h3>
<ul>
<li>Comparer les indicateurs avant et après l'action.</li>
<li>Recueillir l'avis des personnes concernées.</li>
<li>Tirer les leçons et les partager, y compris quand l'essai échoue.</li>
</ul>
<blockquote>Le PDCA est une boucle, pas une ligne droite : la fin d'un cycle prépare le début du suivant.</blockquote>
<p><strong>À retenir :</strong> sans phase de vérification, on ne sait pas si le problème est réellement résolu.</p>`,
        },
      ],
      quiz: [
        {
          statement:
            "Dans une matrice à critères pondérés, comment calcule-t-on le score d'une solution ?",
          options: [
            { label: "On retient seulement la meilleure note obtenue" },
            {
              label: "On additionne les notes multipliées par la pondération de chaque critère",
              correct: true,
            },
            { label: "On vote à main levée sans notation" },
            { label: "On soustrait le coût de l'efficacité uniquement" },
          ],
        },
        {
          statement: "Que signifie la lettre « C » du cycle PDCA ?",
          options: [
            { label: "Corriger" },
            { label: "Communiquer" },
            { label: "Contrôler les coûts" },
            { label: "Check, c'est-à-dire vérifier les résultats", correct: true },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Que doit contenir un bon plan d'action ? (plusieurs réponses)",
          options: [
            { label: "Un responsable nommé pour chaque action", correct: true },
            { label: "Une échéance datée", correct: true },
            { label: "Uniquement des intentions générales" },
            { label: "Un indicateur de réussite mesurable", correct: true },
          ],
        },
        vf(
          "Le biais d'ancrage consiste à se laisser influencer par la première information reçue.",
          true,
        ),
      ],
    },
  ],
  exam: [
    {
      statement: "Pourquoi faut-il distinguer le symptôme de la cause d'un problème ?",
      options: [
        { label: "Parce que cela allonge les réunions" },
        {
          label: "Parce que traiter seulement le symptôme laisse le problème revenir",
          correct: true,
        },
        { label: "Parce que les symptômes n'existent pas en entreprise" },
        { label: "Parce que seule la cause est mesurable" },
      ],
    },
    {
      statement: "Quelle question du QQOQCCP permet de quantifier l'ampleur d'un problème ?",
      options: [
        { label: "Qui" },
        { label: "Où" },
        { label: "Quand" },
        { label: "Combien", correct: true },
      ],
    },
    {
      kind: "MULTIPLE_CHOICE",
      statement: "Quelles précautions s'appliquent aux 5 pourquoi ? (plusieurs réponses)",
      options: [
        { label: "Appuyer chaque réponse sur un fait vérifié", correct: true },
        { label: "Chercher d'abord un coupable individuel" },
        { label: "Viser une cause racine sur laquelle on peut agir", correct: true },
        { label: "Accepter que plusieurs chaînes de causes coexistent", correct: true },
      ],
    },
    {
      statement:
        "Quel outil permet de classer les causes d'un problème par fréquence pour prioriser l'action ?",
      options: [
        { label: "Le diagramme de Pareto", correct: true },
        { label: "Le diagramme d'Ishikawa" },
        { label: "Le cycle PDCA" },
        { label: "La grille QQOQCCP" },
      ],
    },
    vf(
      "Le diagramme d'Ishikawa sert à recenser les causes possibles d'un problème par grandes familles.",
      true,
    ),
    {
      statement:
        "Sur 200 réclamations, 90 portent sur les retards et 50 sur la facturation. Quelle part des réclamations ces deux causes représentent-elles ?",
      options: [
        { label: "45 %" },
        { label: "55 %" },
        { label: "70 %", correct: true },
        { label: "90 %" },
      ],
      explanation: "(90 + 50) / 200 = 140 / 200 = 70 %.",
    },
    {
      kind: "MULTIPLE_CHOICE",
      statement:
        "Quelles règles s'appliquent à la phase de production d'idées d'un brainstorming ? (plusieurs réponses)",
      options: [
        { label: "Viser la quantité d'idées", correct: true },
        { label: "Écarter immédiatement toute idée inhabituelle" },
        { label: "Ne pas critiquer les idées proposées", correct: true },
        { label: "Combiner les idées entre elles", correct: true },
      ],
    },
    {
      statement:
        "La solution A obtient 4 en efficacité (pondération 5) et 2 en coût (pondération 3). Quel est son score ?",
      options: [
        { label: "20 points" },
        { label: "6 points" },
        { label: "26 points", correct: true },
        { label: "30 points" },
      ],
      explanation: "4 × 5 + 2 × 3 = 20 + 6 = 26.",
    },
    vf(
      "Dans le cycle PDCA, si le résultat atteint l'objectif, on standardise la solution avant de la généraliser.",
      true,
      "C'est le rôle de la phase Act : standardiser si le résultat est bon, corriger sinon.",
    ),
  ],
};
