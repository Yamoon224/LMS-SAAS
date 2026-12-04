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


const ETUDE_MARCHE: SeedCourse = {
  title: "Étude de marché : de l'idée à la décision",
  subtitle: "Cadrer, collecter et analyser les données pour réduire le risque avant de lancer",
  description:
    "Une méthode complète pour réaliser une étude de marché utile : définir la question de décision, choisir entre études qualitatives et quantitatives, construire un questionnaire fiable et estimer la taille de son marché. Chaque étape est illustrée par des exemples d'entreprises locales.",
  category: "Marketing",
  level: "beginner",
  minutes: 240,
  price: 12000,
  objectives: [
    "Formuler une question de décision et des objectifs d'étude précis",
    "Distinguer sources primaires et secondaires et choisir la bonne",
    "Conduire un entretien qualitatif sans orienter les réponses",
    "Construire un questionnaire et un échantillon cohérents",
    "Estimer la taille d'un marché avec les notions de TAM, SAM et SOM",
    "Restituer les résultats sous forme de recommandations chiffrées",
  ],
  requirements: ["Aucune connaissance préalable en marketing", "Savoir calculer un pourcentage"],
  modules: [
    {
      title: "Cadrer son étude",
      description: "Définir ce que l'on cherche à décider avant de collecter la moindre donnée.",
      minutes: 70,
      lessons: [
        {
          title: "Pourquoi et quand réaliser une étude de marché",
          html: `<h3>Réduire l'incertitude</h3>
<p>Une étude de marché ne sert pas à prouver qu'une idée est bonne : elle sert à <strong>éclairer une décision</strong>. Lancer un produit, ouvrir un point de vente, ajuster un prix ou entrer dans une nouvelle ville sont des décisions qui engagent de l'argent.</p>
<h3>Partir de la décision</h3>
<p>Avant toute collecte, écrivez la décision à prendre et la question à laquelle l'étude doit répondre. « Que pensent les clients ? » est trop vague. « Combien de ménages de ce quartier sont prêts à payer 3 000 FCFA par semaine pour un panier de légumes livré ? » est exploitable.</p>
<ul>
<li>La <strong>décision</strong> : lancer, reporter ou abandonner.</li>
<li>Les <strong>questions</strong> : qui achète, combien, à quel prix, auprès de qui ?</li>
<li>Les <strong>critères de réussite</strong> : par exemple au moins 200 clients potentiels.</li>
</ul>
<p>Fixer ces critères à l'avance évite d'interpréter les résultats à sa convenance.</p>`,
        },
        {
          title: "Sources secondaires et sources primaires",
          html: `<h3>Commencer par ce qui existe déjà</h3>
<p>Les <strong>données secondaires</strong> ont été produites par d'autres : statistiques nationales, rapports sectoriels, presse spécialisée, sites des concurrents, données des chambres de commerce. Elles sont rapides et peu coûteuses, mais pas toujours adaptées à votre question précise.</p>
<p>Les <strong>données primaires</strong> sont collectées par vous, pour votre besoin : entretiens, questionnaires, observation, tests de produit. Elles sont plus coûteuses mais sur mesure.</p>
<h3>Le bon ordre</h3>
<ol>
<li>Explorer les sources secondaires pour comprendre le contexte.</li>
<li>Identifier ce qui manque pour répondre à la question.</li>
<li>Collecter des données primaires uniquement sur ces manques.</li>
</ol>
<blockquote>Inutile d'interroger 300 personnes pour apprendre ce qu'un rapport public indique déjà.</blockquote>
<p>Vérifiez toujours la date, l'auteur et la méthode de toute source secondaire avant de l'utiliser.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel est le but principal d'une étude de marché ?",
          ["Éclairer une décision", "Prouver que l'idée est bonne", "Remplacer le business plan", "Augmenter les ventes immédiatement"],
          0,
        ),
        sc(
          "Quelle formulation constitue la meilleure question d'étude ?",
          ["Que pensent les gens de nous ?", "Le marché est-il intéressant ?", "Combien de ménages de ce quartier paieraient 3 000 FCFA par semaine pour ce panier ?", "Faut-il faire de la publicité ?"],
          2,
        ),
        vf(
          "Les données secondaires sont des données que l'on collecte soi-même auprès des clients.",
          false,
          "Ce sont les données produites par d'autres ; celles que l'on collecte soi-même sont primaires.",
        ),
      ],
    },
    {
      title: "Collecter les données",
      description: "Entretiens, groupes de discussion, questionnaires et échantillonnage.",
      minutes: 90,
      lessons: [
        {
          title: "L'approche qualitative : entretiens et focus groups",
          html: `<h3>Comprendre le pourquoi</h3>
<p>Les méthodes <strong>qualitatives</strong> explorent les motivations, les freins et le vocabulaire des clients. Elles portent sur peu de personnes et ne donnent pas de pourcentages fiables : leur force est la profondeur.</p>
<h3>L'entretien individuel</h3>
<p>Durée de 30 à 60 minutes, guidé par une trame de questions ouvertes. Quelques règles :</p>
<ul>
<li>Poser des questions ouvertes (« Racontez-moi la dernière fois que... »).</li>
<li>Ne jamais suggérer la réponse.</li>
<li>Relancer par « Pourquoi ? » et « Pouvez-vous donner un exemple ? ».</li>
<li>Écouter davantage que l'on parle.</li>
</ul>
<h3>Le groupe de discussion</h3>
<p>Six à huit participants animés par un modérateur. Il fait émerger des débats et des réactions croisées, mais un participant dominant peut influencer les autres. Le qualitatif sert souvent à préparer un questionnaire quantitatif.</p>`,
        },
        {
          title: "Questionnaires et échantillonnage",
          html: `<h3>Mesurer avec un questionnaire</h3>
<p>L'approche <strong>quantitative</strong> interroge un grand nombre de personnes avec des questions fermées, pour obtenir des chiffres. La qualité des réponses dépend de la qualité des questions.</p>
<h3>Bonnes pratiques de rédaction</h3>
<ul>
<li>Une seule idée par question : évitez « Le service est-il rapide et agréable ? ».</li>
<li>Des mots simples, sans jargon ni question orientée.</li>
<li>Des choix de réponses exhaustifs et sans chevauchement.</li>
<li>Un questionnaire court, avec les questions sensibles à la fin.</li>
</ul>
<h3>L'échantillon</h3>
<p>On ne peut pas interroger toute la population : on tire un <strong>échantillon</strong>. Il est dit <em>représentatif</em> s'il reproduit les caractéristiques de la cible (âge, sexe, zone). Un échantillon aléatoire est idéal ; la méthode des quotas reproduit des proportions connues. Interroger uniquement ses amis crée un biais.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle méthode convient le mieux pour comprendre les motivations profondes des clients ?",
          ["Un sondage de 1 000 personnes", "Des entretiens individuels", "L'analyse du chiffre d'affaires", "Un comptage de visiteurs"],
          1,
        ),
        sc(
          "Laquelle de ces questions de questionnaire est mal formulée ?",
          ["Quel est votre âge ?", "À quelle fréquence achetez-vous ce produit ?", "Dans quelle zone habitez-vous ?", "Le service est-il rapide et agréable ?"],
          3,
          "Elle contient deux idées : une personne peut juger le service rapide mais désagréable.",
        ),
        mc(
          "Quelles pratiques réduisent les biais d'un échantillon ?",
          ["Interroger seulement ses amis", "Tirer les personnes au hasard dans la cible", "Respecter des quotas d'âge et de sexe connus", "Choisir uniquement les réponses favorables"],
          [1, 2],
        ),
      ],
    },
    {
      title: "Analyser et décider",
      description: "Estimer la taille du marché, étudier la concurrence et restituer.",
      minutes: 80,
      lessons: [
        {
          title: "Taille du marché et concurrence",
          html: `<h3>TAM, SAM et SOM</h3>
<p>Trois niveaux permettent d'estimer un marché sans se raconter d'histoires.</p>
<ul>
<li><strong>TAM</strong> (marché total adressable) : la demande globale pour le type de produit.</li>
<li><strong>SAM</strong> (marché disponible) : la part que vous pouvez servir avec votre offre et votre zone.</li>
<li><strong>SOM</strong> (marché atteignable) : la part réaliste que vous pouvez capter à court terme.</li>
</ul>
<h3>Exemple de calcul</h3>
<p>Dans une ville de 200 000 ménages, 40 % consomment du jus naturel (80 000), dont 25 % dans votre zone de livraison (20 000). Si vous visez 5 % de ces ménages, le SOM est de 1 000 clients.</p>
<h3>Analyser la concurrence</h3>
<p>Listez concurrents directs et substituts. Comparez prix, gamme, canaux, promesse et points faibles signalés par les clients. Visitez-les comme un client mystère.</p>`,
        },
        {
          title: "Interpréter et restituer les résultats",
          html: `<h3>De la donnée à la recommandation</h3>
<p>Un tableau de pourcentages n'est pas une conclusion. Une bonne restitution relie chaque résultat à la décision initiale.</p>
<h3>Structure d'un rapport efficace</h3>
<ol>
<li><strong>Question de décision</strong> et méthode employée en quelques lignes.</li>
<li><strong>Constats clés</strong> : trois à cinq chiffres ou citations marquantes.</li>
<li><strong>Recommandation</strong> claire : lancer, adapter ou abandonner.</li>
<li><strong>Risques et prochaines étapes</strong>.</li>
</ol>
<h3>Pièges à éviter</h3>
<ul>
<li>Ne retenir que les données qui confirment son intuition (biais de confirmation).</li>
<li>Généraliser à partir d'un petit échantillon.</li>
<li>Confondre intention déclarée et achat réel : les gens surestiment souvent leur envie d'acheter.</li>
</ul>
<p>Pour limiter ce dernier biais, testez avec une précommande ou un prototype payant. Gardez toujours en tête que le but de l'étude est de décider, pas de collecter le plus de chiffres possible : chaque donnée doit éclairer un choix précis.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que représente le SOM ?",
          ["La demande mondiale totale", "La part du marché que l'on peut réalistement capter", "Le budget marketing", "Le nombre de concurrents"],
          1,
        ),
        sc(
          "Une ville compte 100 000 ménages, 30 % consomment le produit et vous visez 10 % de ceux-ci. Combien de clients visez-vous ?",
          ["300", "3 000", "10 000", "30 000"],
          1,
          "100 000 x 30 % = 30 000 ; 10 % de 30 000 = 3 000.",
        ),
        vf(
          "L'intention d'achat déclarée dans un questionnaire est toujours égale aux ventes réelles.",
          false,
          "Les personnes surestiment souvent leur intention ; une précommande est un signal plus fiable.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Que faut-il définir avant de lancer la collecte de données ?",
      ["La couleur du rapport", "La décision à prendre et la question d'étude", "Le nombre de pages du rapport", "Le logo de l'entreprise"],
      1,
    ),
    sc(
      "Quelle est la bonne chronologie ?",
      ["Collecte primaire puis sources secondaires", "Sources secondaires puis collecte primaire ciblée", "Rapport puis collecte", "Décision puis oubli de l'étude"],
      1,
    ),
    vf(
      "Un entretien qualitatif doit utiliser des questions ouvertes et éviter de suggérer la réponse.",
      true,
    ),
    sc(
      "Pourquoi un groupe de discussion peut-il biaiser les réponses ?",
      ["Il est trop court", "Un participant dominant peut influencer les autres", "Il utilise des chiffres", "Il ne comporte jamais de modérateur"],
      1,
    ),
    mc(
      "Quelles qualités doit avoir un bon questionnaire ?",
      ["Une idée par question", "Des mots simples", "Des questions orientées vers la réponse souhaitée", "Des choix de réponses sans chevauchement"],
      [0, 1, 3],
    ),
    sc(
      "Un échantillon est représentatif lorsque...",
      ["Il est très petit", "Il reproduit les caractéristiques de la cible", "Il ne contient que des clients fidèles", "Il est choisi par l'enquêteur"],
      1,
    ),
    sc(
      "Sur 50 000 foyers dont 20 % sont concernés, vous visez 10 % de ces foyers. Quel est le résultat ?",
      ["100", "1 000", "5 000", "10 000"],
      1,
      "50 000 x 20 % = 10 000 foyers ; 10 % de 10 000 = 1 000.",
    ),
    vf(
      "Une bonne recommandation indique clairement s'il faut lancer, adapter ou abandonner le projet.",
      true,
    ),
  ],
};

const PERSONAS: SeedCourse = {
  title: "Segmentation et personas : cibler les bons clients",
  subtitle: "Découper son marché, choisir ses cibles et leur donner un visage",
  description:
    "Apprenez à segmenter un marché selon des critères pertinents, à choisir vos segments prioritaires et à construire des personas fondés sur des données réelles. Vous verrez comment ces personas guident le choix des messages et des canaux.",
  category: "Marketing",
  level: "intermediate",
  minutes: 210,
  price: 0,
  objectives: [
    "Distinguer les quatre grandes familles de critères de segmentation",
    "Évaluer un segment avec des critères objectifs",
    "Choisir entre ciblage indifférencié, différencié et concentré",
    "Construire un persona à partir de données et d'entretiens",
    "Utiliser la méthode des jobs to be done pour comprendre un besoin",
  ],
  requirements: ["Notions de base en marketing", "Disposer d'une offre ou d'une idée de produit à analyser"],
  modules: [
    {
      title: "Segmenter un marché",
      description: "Les critères de découpage d'un marché et la sélection des segments.",
      minutes: 70,
      lessons: [
        {
          title: "Les critères de segmentation",
          html: `<h3>Pourquoi segmenter ?</h3>
<p>Un marché est composé de clients très différents. Vouloir plaire à tout le monde conduit souvent à ne convaincre personne. <strong>Segmenter</strong> consiste à regrouper les clients qui ont des besoins ou des comportements proches.</p>
<h3>Quatre familles de critères</h3>
<ul>
<li><strong>Géographiques</strong> : pays, ville, quartier, urbain ou rural.</li>
<li><strong>Démographiques</strong> : âge, sexe, revenu, profession, taille du foyer.</li>
<li><strong>Psychographiques</strong> : style de vie, valeurs, centres d'intérêt.</li>
<li><strong>Comportementaux</strong> : fréquence d'achat, fidélité, occasion d'usage, bénéfice recherché.</li>
</ul>
<p>Les critères comportementaux sont souvent les plus utiles, car ils prédisent l'achat. Deux personnes du même âge et du même revenu peuvent avoir des attentes totalement opposées. Combinez toujours deux ou trois critères pour obtenir des segments réellement exploitables et facilement atteignables par vos actions.</p>`,
        },
        {
          title: "Choisir ses segments cibles",
          html: `<h3>Un bon segment est exploitable</h3>
<p>Découper un marché ne suffit pas : encore faut-il que le segment soit utilisable. Cinq critères permettent de le vérifier.</p>
<ul>
<li><strong>Mesurable</strong> : on peut estimer sa taille.</li>
<li><strong>Substantiel</strong> : il est assez grand pour être rentable.</li>
<li><strong>Accessible</strong> : on dispose de canaux pour l'atteindre.</li>
<li><strong>Différenciable</strong> : il réagit différemment aux actions marketing.</li>
<li><strong>Cohérent</strong> avec les ressources de l'entreprise.</li>
</ul>
<h3>Trois stratégies de ciblage</h3>
<ol>
<li><strong>Indifférencié</strong> : une même offre pour tous.</li>
<li><strong>Différencié</strong> : une offre adaptée à chacun de plusieurs segments.</li>
<li><strong>Concentré</strong> : toutes les ressources sur un seul segment, souvent le choix d'une petite entreprise.</li>
</ol>
<p>Un ciblage trop large dilue les moyens : mieux vaut dominer un segment avant de passer au suivant, en mesurant régulièrement les résultats obtenus.</p>`,
        },
      ],
      quiz: [
        sc(
          "Le rythme d'achat d'un client (occasionnel ou régulier) est un critère...",
          ["Géographique", "Comportemental", "Démographique", "Psychographique"],
          1,
        ),
        sc(
          "Quel critère vérifie que l'on dispose de moyens pour toucher un segment ?",
          ["Mesurable", "Accessible", "Substantiel", "Différenciable"],
          1,
        ),
        mc(
          "Quels éléments relèvent de la segmentation démographique ?",
          ["Le revenu", "Le quartier d'habitation", "L'âge", "La taille du foyer"],
          [0, 2, 3],
          "Le quartier est un critère géographique.",
        ),
      ],
    },
    {
      title: "Construire des personas",
      description: "Transformer des données et des entretiens en profils exploitables.",
      minutes: 70,
      lessons: [
        {
          title: "Qu'est-ce qu'un persona ?",
          html: `<h3>Un client type fictif mais réaliste</h3>
<p>Un <strong>persona</strong> est la description d'un client représentatif d'un segment, avec un prénom, une situation, des objectifs et des frustrations. Il aide les équipes à penser à un humain plutôt qu'à une statistique.</p>
<h3>Ce qu'il doit contenir</h3>
<ul>
<li>Profil : âge, métier, situation familiale, lieu de vie.</li>
<li>Objectifs et besoins liés à votre offre.</li>
<li>Freins, craintes et objections.</li>
<li>Canaux et sources d'information habituels.</li>
<li>Une citation qui résume son état d'esprit.</li>
</ul>
<h3>D'où viennent les informations ?</h3>
<p>Un persona se construit à partir de <strong>données réelles</strong> : entretiens avec des clients, statistiques du site, questions reçues par le service client, réponses à un questionnaire. Un persona inventé à partir d'intuitions risque de refléter ses propres préjugés.</p>`,
        },
        {
          title: "Besoins profonds et jobs to be done",
          html: `<h3>Acheter pour progresser</h3>
<p>La méthode des <strong>jobs to be done</strong> part d'une idée simple : les clients « embauchent » un produit pour accomplir une tâche dans leur vie. On n'achète pas une perceuse, on veut un trou dans le mur, ou plutôt une étagère bien fixée.</p>
<h3>Formuler un job</h3>
<p>Un job s'écrit : « Quand [situation], je veux [motivation], afin de [résultat attendu] ». Exemple : « Quand je rentre tard du travail, je veux un repas sain en 10 minutes, afin de ne pas cuisiner fatigué. »</p>
<h3>Trois dimensions</h3>
<ul>
<li><strong>Fonctionnelle</strong> : la tâche à accomplir.</li>
<li><strong>Émotionnelle</strong> : ce que l'on veut ressentir (sécurité, fierté).</li>
<li><strong>Sociale</strong> : l'image que l'on veut donner aux autres.</li>
</ul>
<p>Une carte d'empathie (ce que le client pense, voit, dit, fait) complète utilement le persona.</p>`,
        },
      ],
      quiz: [
        sc(
          "Sur quoi doit reposer un persona fiable ?",
          ["Sur l'intuition du chef de projet", "Sur des données et des entretiens réels", "Sur une photo trouvée en ligne", "Sur le profil du dirigeant"],
          1,
        ),
        sc(
          "Quelle phrase suit le modèle d'un job to be done ?",
          ["Notre produit est le meilleur du marché", "Quand je rentre tard, je veux un repas en 10 minutes, afin de ne pas cuisiner fatigué", "Les clients ont entre 25 et 40 ans", "Nous vendons des plats préparés"],
          1,
        ),
        vf(
          "Un persona doit contenir uniquement l'âge et le sexe du client.",
          false,
          "Il doit aussi décrire objectifs, freins, canaux et contexte.",
        ),
      ],
    },
    {
      title: "Utiliser ses personas",
      description: "Adapter messages et canaux, puis valider et actualiser les profils.",
      minutes: 70,
      lessons: [
        {
          title: "Adapter messages et canaux",
          html: `<h3>Parler à quelqu'un de précis</h3>
<p>Chaque persona a ses propres préoccupations : il ne faut pas lui dire la même chose, ni au même endroit. Le persona sert de filtre pour toute décision marketing.</p>
<h3>Trois applications concrètes</h3>
<ul>
<li><strong>Le message</strong> : insister sur la rapidité pour un cadre pressé, sur le prix pour un étudiant.</li>
<li><strong>Le canal</strong> : WhatsApp et réseaux sociaux pour un public jeune, radio locale pour une cible rurale, e-mail pour des professionnels.</li>
<li><strong>Le produit</strong> : tailles, formats et services adaptés (petites quantités, paiement mobile).</li>
</ul>
<h3>Le test du persona</h3>
<p>Avant de publier un contenu, demandez-vous : « Marie, notre persona, comprendrait-elle ce message et verrait-elle l'intérêt pour elle ? » Si la réponse est incertaine, reprenez le texte.</p>
<p>Limitez-vous à trois ou quatre personas : au-delà, les équipes ne les utilisent plus.</p>`,
        },
        {
          title: "Valider et faire vivre ses personas",
          html: `<h3>Un persona se vérifie</h3>
<p>Un persona est une hypothèse. Confrontez-le à la réalité : comparez-le aux données de vos clients réels, interrogez cinq à dix personnes qui lui ressemblent et vérifiez que leurs réponses concordent.</p>
<h3>Le persona négatif</h3>
<p>L'<strong>anti-persona</strong> décrit le client que l'on ne cherche pas à servir : trop peu rentable, mal adapté à l'offre ou générateur de réclamations. Il évite de gaspiller du budget publicitaire sur de mauvaises cibles.</p>
<h3>Le maintenir à jour</h3>
<ul>
<li>Réviser au moins une fois par an, ou lors d'un changement d'offre.</li>
<li>Intégrer les nouvelles données (analytique, retours du service client).</li>
<li>Partager les personas à toutes les équipes : ventes, support, produit.</li>
</ul>
<p>Un persona rangé dans un tiroir ne sert à rien : affichez-le et utilisez-le dans les réunions de création de campagne.</p>`,
        },
      ],
      quiz: [
        sc(
          "À quoi sert un anti-persona ?",
          ["À identifier les clients que l'on ne cherche pas à cibler", "À remplacer le persona principal", "À définir le budget", "À fixer les prix"],
          0,
        ),
        sc(
          "Combien de personas est-il raisonnable de conserver en pratique ?",
          ["Un seul sans exception", "Trois à quatre", "Plus de vingt", "Autant que de clients"],
          1,
        ),
        vf(
          "Un persona, une fois créé, n'a jamais besoin d'être mis à jour.",
          false,
          "Il doit être vérifié et révisé régulièrement avec de nouvelles données.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Pourquoi segmenter un marché ?",
      ["Pour regrouper des clients aux besoins proches et mieux les servir", "Pour augmenter les prix", "Pour éviter de faire de la publicité", "Pour supprimer les concurrents"],
      0,
    ),
    sc(
      "Le style de vie et les valeurs d'un client relèvent de la segmentation...",
      ["Géographique", "Démographique", "Psychographique", "Fiscale"],
      2,
    ),
    mc(
      "Quels critères permettent de juger qu'un segment est exploitable ?",
      ["Il est mesurable", "Il est accessible", "Il est secret", "Il est assez grand pour être rentable"],
      [0, 1, 3],
    ),
    sc(
      "Une petite entreprise concentre toutes ses ressources sur un seul segment. Quelle stratégie applique-t-elle ?",
      ["Indifférenciée", "Différenciée", "Concentrée", "Aléatoire"],
      2,
    ),
    sc(
      "Parmi ces éléments, lequel n'est pas une source fiable pour construire un persona ?",
      ["Entretiens clients", "Statistiques du site", "Questions du service client", "Préjugés de l'équipe"],
      3,
    ),
    vf(
      "Dans la méthode des jobs to be done, on considère que le client « embauche » un produit pour accomplir une tâche.",
      true,
    ),
    sc(
      "Pour toucher une cible rurale peu connectée, quel canal est le plus pertinent ?",
      ["Une campagne uniquement sur les réseaux sociaux", "La radio locale", "Un newsletter en anglais", "Un site très lourd"],
      1,
    ),
    sc(
      "Quelle action maintient un persona pertinent ?",
      ["Le réviser régulièrement avec de nouvelles données", "Ne jamais le montrer aux équipes", "Le garder identique dix ans", "Le remplacer par une moyenne statistique"],
      0,
    ),
  ],
};

const POSITIONNEMENT: SeedCourse = {
  title: "Positionnement et différenciation de marque",
  subtitle: "Occuper une place claire et distinctive dans l'esprit de vos clients",
  description:
    "Cette formation vous apprend à analyser la perception de votre marque face à la concurrence, à choisir un axe de différenciation crédible et à rédiger un énoncé de positionnement. Vous verrez ensuite comment le décliner de façon cohérente dans toutes vos actions.",
  category: "Marketing",
  level: "intermediate",
  minutes: 270,
  price: 18000,
  compareAtPrice: 24000,
  objectives: [
    "Définir le positionnement et le situer dans la démarche segmentation, ciblage, positionnement",
    "Construire une carte perceptuelle à partir de deux axes pertinents",
    "Identifier un axe de différenciation crédible et défendable",
    "Rédiger un énoncé de positionnement structuré",
    "Vérifier la cohérence du positionnement dans tout le mix marketing",
  ],
  requirements: ["Notions de base en marketing", "Connaître son marché et ses principaux concurrents"],
  modules: [
    {
      title: "Comprendre le positionnement",
      description: "Définition, démarche STP et lecture du paysage concurrentiel.",
      minutes: 85,
      lessons: [
        {
          title: "Le positionnement : une place dans l'esprit du client",
          html: `<h3>Une perception, pas un slogan</h3>
<p>Le <strong>positionnement</strong> est la place qu'occupe une marque dans l'esprit des clients par rapport à ses concurrents. Il ne s'agit pas de ce que vous dites, mais de ce que les clients retiennent. Quand on pense « sécurité » à propos d'une voiture, une marque précise vient souvent à l'esprit.</p>
<h3>La démarche STP</h3>
<ol>
<li><strong>Segmentation</strong> : découper le marché en groupes homogènes.</li>
<li><strong>Ciblage</strong> : choisir les segments à servir.</li>
<li><strong>Positionnement</strong> : définir l'image à occuper auprès de ces cibles.</li>
</ol>
<p>Le positionnement vient donc après le choix de la cible : on ne se positionne pas « dans l'absolu », mais pour quelqu'un.</p>
<blockquote>Une marque qui veut tout dire à tout le monde finit par ne rien signifier pour personne.</blockquote>`,
        },
        {
          title: "Analyser la concurrence avec une carte perceptuelle",
          html: `<h3>Visualiser le marché</h3>
<p>Une <strong>carte perceptuelle</strong> place les marques sur un graphique à deux axes, chacun représentant un critère important pour les clients : par exemple prix (bas à élevé) et qualité perçue (standard à premium), ou rapidité et personnalisation.</p>
<h3>Comment la construire</h3>
<ol>
<li>Lister les critères de choix déclarés par les clients.</li>
<li>Retenir deux critères discriminants et indépendants.</li>
<li>Placer chaque marque selon la perception des clients, pas selon votre opinion.</li>
<li>Repérer les zones encombrées et les espaces vides.</li>
</ol>
<h3>Que chercher ?</h3>
<p>Un espace vide n'est intéressant que si une demande suffisante existe. Une case libre peut aussi signaler un besoin inexistant. Croisez donc la carte avec la taille des segments identifiés.</p>
<p>Utilisez un questionnaire où les clients notent chaque marque sur les deux axes.</p>`,
        },
      ],
      quiz: [
        sc(
          "Le positionnement correspond avant tout à...",
          ["La place de la marque dans l'esprit des clients", "Le slogan publicitaire", "L'emplacement du magasin", "Le prix affiché"],
          0,
        ),
        sc(
          "Dans la démarche STP, quelle étape précède le positionnement ?",
          ["La promotion", "Le choix de la cible", "La distribution", "La facturation"],
          1,
        ),
        vf(
          "Sur une carte perceptuelle, on place les marques selon la perception des clients.",
          true,
          "Ce sont les perceptions des clients qui comptent, pas l'opinion interne.",
        ),
      ],
    },
    {
      title: "Formuler son positionnement",
      description: "Choisir un axe de différenciation et rédiger un énoncé clair.",
      minutes: 95,
      lessons: [
        {
          title: "Choisir un axe de différenciation",
          html: `<h3>Se distinguer pour être choisi</h3>
<p>Une différence n'a de valeur que si elle répond à cinq conditions : elle est <strong>importante</strong> pour la cible, <strong>distinctive</strong>, <strong>supérieure</strong> aux alternatives, <strong>communicable</strong> et <strong>difficile à copier</strong>.</p>
<h3>Axes possibles</h3>
<ul>
<li><strong>Produit</strong> : qualité, performance, design, innovation.</li>
<li><strong>Service</strong> : livraison rapide, garantie, accompagnement.</li>
<li><strong>Prix</strong> : le meilleur rapport qualité-prix ou le prix le plus bas.</li>
<li><strong>Image</strong> : valeurs, origine, expérience de marque.</li>
<li><strong>Spécialisation</strong> : être expert d'une niche.</li>
</ul>
<p>Choisissez un axe principal, pas dix. La promesse « la plus rapide » est plus mémorable que « rapide, économique, élégant et écologique ».</p>
<p>Attention à la <strong>preuve</strong> : une promesse sans élément concret, comme un chiffre, une certification ou des avis, perd sa crédibilité.</p>`,
        },
        {
          title: "Rédiger l'énoncé de positionnement",
          html: `<h3>Un modèle simple</h3>
<p>L'énoncé de positionnement est un texte interne, court, qui guide toutes les équipes. Un modèle classique :</p>
<blockquote>Pour [cible], [marque] est [catégorie] qui [bénéfice principal], parce que [preuve].</blockquote>
<h3>Exemple</h3>
<p>« Pour les petits commerçants de Dakar, PayVite est l'application d'encaissement mobile qui permet d'être payé en moins de dix secondes, parce qu'elle fonctionne même avec une connexion faible. »</p>
<h3>Vérifier la qualité de l'énoncé</h3>
<ul>
<li>La cible est précise.</li>
<li>Le bénéfice est unique et important pour elle.</li>
<li>La preuve est vérifiable.</li>
<li>Un concurrent ne pourrait pas signer la même phrase.</li>
</ul>
<p>Cet énoncé n'est pas un slogan : le slogan en est la traduction publique, tandis que l'énoncé reste un outil de cadrage.</p>`,
        },
      ],
      quiz: [
        sc(
          "Laquelle de ces conditions rend une différence précieuse ?",
          ["Elle est facile à copier", "Elle est importante pour la cible", "Elle est invisible pour le client", "Elle coûte très cher"],
          1,
        ),
        sc(
          "Quels éléments composent l'énoncé de positionnement classique ?",
          ["Cible, catégorie, bénéfice, preuve", "Logo, couleur, slogan, police", "Prix, lieu, date, nom", "Budget, délai, équipe, outil"],
          0,
        ),
        mc(
          "Quelles propriétés doit avoir un axe de différenciation ?",
          ["Distinctif", "Communicable", "Difficile à copier", "Sans intérêt pour la cible"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Déployer et faire évoluer",
      description: "Cohérence du mix, repositionnement et suivi.",
      minutes: 90,
      lessons: [
        {
          title: "Cohérence du positionnement dans le mix",
          html: `<h3>Chaque décision raconte la même histoire</h3>
<p>Un positionnement n'existe que s'il est visible partout. Un client perçoit la marque à travers le produit, le prix, les lieux de vente et la communication. Si ces éléments se contredisent, la perception se brouille.</p>
<h3>Exemples de cohérence</h3>
<ul>
<li>Un positionnement premium suppose un emballage soigné, un prix élevé assumé, un service attentionné et une distribution sélective.</li>
<li>Un positionnement « petit prix » exige une offre simple, des coûts maîtrisés et des promotions lisibles.</li>
</ul>
<h3>Le test de cohérence</h3>
<p>Pour chaque nouvelle action, posez la question : « Renforce-t-elle notre promesse ou la dilue-t-elle ? » Une promotion agressive peut ruiner l'image d'une marque haut de gamme.</p>
<p>Formez aussi les équipes de contact : un vendeur désintéressé détruit en cinq minutes ce qu'une campagne a mis des mois à construire.</p>`,
        },
        {
          title: "Repositionner et suivre sa perception",
          html: `<h3>Quand repositionner ?</h3>
<p>Un <strong>repositionnement</strong> devient nécessaire lorsque la perception se dégrade, que le marché change, que la cible vieillit ou que la différence est copiée. C'est une opération délicate : les habitudes de perception évoluent lentement.</p>
<h3>Conduire un repositionnement</h3>
<ol>
<li>Mesurer la perception actuelle auprès des clients.</li>
<li>Définir la nouvelle promesse et la preuve associée.</li>
<li>Changer d'abord les faits (produit, service), ensuite le discours.</li>
<li>Communiquer de façon constante sur plusieurs mois.</li>
</ol>
<h3>Mesurer l'effet</h3>
<ul>
<li>Notoriété spontanée et assistée.</li>
<li>Associations d'idées citées par les clients.</li>
<li>Préférence de marque et intention d'achat.</li>
<li>Évolution de la carte perceptuelle d'une année à l'autre.</li>
</ul>
<p>Annoncer un changement sans l'appuyer par des actes produit l'effet inverse. Mesurez ensuite la perception à intervalles réguliers, par exemple chaque semestre, pour vérifier que le message est bien compris.</p>`,
        },
      ],
      quiz: [
        sc(
          "Une marque haut de gamme lance des promotions très agressives. Quel risque principal encourt-elle ?",
          ["Aucun", "Brouiller son image premium", "Augmenter automatiquement sa marge", "Perdre sa licence"],
          1,
        ),
        sc(
          "Dans un repositionnement, que faut-il changer en premier ?",
          ["Seulement le logo", "Les faits (produit ou service) avant le discours", "Le nom de domaine", "Les horaires"],
          1,
        ),
        vf(
          "La notoriété spontanée est un indicateur utile pour mesurer l'effet d'un positionnement.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Où se construit principalement le positionnement d'une marque ?",
      ["Dans le service juridique", "Dans l'esprit des clients", "Dans l'entrepôt", "Dans le plan comptable"],
      1,
    ),
    sc(
      "Que signifie la lettre T dans l'acronyme STP ?",
      ["Tarification", "Transport", "Ciblage", "Test"],
      2,
      "STP signifie segmentation, ciblage (targeting), positionnement.",
    ),
    sc(
      "Qu'est-ce qui rend une promesse difficile à copier ?",
      ["Elle repose sur des atouts réels de l'entreprise", "Elle est très générale", "Elle est annoncée en gras", "Elle est identique à celle des concurrents"],
      0,
    ),
    mc(
      "Quels éléments peuvent servir de preuve à une promesse ?",
      ["Un chiffre vérifiable", "Une certification", "Des avis clients", "Un adjectif flatteur sans justificatif"],
      [0, 1, 2],
    ),
    vf(
      "Un énoncé de positionnement est identique à un slogan destiné au public.",
      false,
      "L'énoncé est un outil interne ; le slogan en est la traduction publique.",
    ),
    sc(
      "Quel test peut-on appliquer à chaque nouvelle action marketing ?",
      ["Coûte-t-elle moins de 1 000 FCFA ?", "Renforce-t-elle ou dilue-t-elle notre promesse ?", "Est-elle courte ?", "Plaît-elle au directeur ?"],
      1,
    ),
    sc(
      "Parmi ces situations, laquelle peut justifier un repositionnement ?",
      ["La différence est désormais copiée par les concurrents", "La couleur du logo a changé", "Un employé est parti", "Le bureau a déménagé"],
      0,
    ),
    sc(
      "Quel indicateur mesure ce que les clients associent à la marque ?",
      ["Les associations d'idées citées", "Le nombre d'employés", "Le stock", "Le loyer"],
      0,
    ),
  ],
};

const PRICING: SeedCourse = {
  title: "Stratégies de prix : fixer, tester et ajuster",
  subtitle: "Coûts, valeur perçue, tactiques psychologiques et élasticité pour piloter ses marges",
  description:
    "Un prix mal choisi détruit la rentabilité ou freine les ventes. Cette formation présente les trois grandes approches de fixation, les calculs de marge et de seuil de rentabilité, les stratégies de lancement, les prix psychologiques et la mesure de l'élasticité.",
  category: "Marketing",
  level: "advanced",
  minutes: 300,
  price: 28000,
  objectives: [
    "Comparer les approches de prix fondées sur les coûts, la concurrence et la valeur",
    "Calculer une marge et un seuil de rentabilité",
    "Choisir entre écrémage et pénétration au lancement",
    "Utiliser l'ancrage, les paliers et les offres groupées",
    "Calculer et interpréter une élasticité-prix",
    "Annoncer une hausse de prix sans perdre ses clients",
  ],
  requirements: ["Savoir calculer des pourcentages", "Connaître le coût de revient de son offre ou savoir l'estimer"],
  modules: [
    {
      title: "Les fondements de la fixation du prix",
      description: "Trois approches, la marge et le seuil de rentabilité.",
      minutes: 100,
      lessons: [
        {
          title: "Coûts, concurrence ou valeur ?",
          html: `<h3>Trois points de départ</h3>
<p>On peut fixer un prix de trois façons, et la meilleure stratégie les combine.</p>
<ul>
<li><strong>Fondée sur les coûts</strong> : coût de revient majoré d'une marge. Simple, mais indifférente à ce que le client est prêt à payer.</li>
<li><strong>Fondée sur la concurrence</strong> : alignement sur les prix du marché ou écart assumé. Utile pour les produits comparables.</li>
<li><strong>Fondée sur la valeur</strong> : on part du bénéfice perçu par le client.</li>
</ul>
<h3>La logique de la fourchette</h3>
<p>Le coût donne le plancher : vendre en dessous fait perdre de l'argent. La valeur perçue donne le plafond : au-delà, le client renonce. La concurrence indique où se situent les alternatives dans cette fourchette.</p>
<blockquote>Le prix ne se décide pas à partir du coût, mais en tenant compte de lui.</blockquote>
<p>Pour estimer la valeur, interrogez les clients sur leur budget et comparez avec la solution de remplacement.</p>`,
        },
        {
          title: "Marge, taux de marque et seuil de rentabilité",
          html: `<h3>Marge et taux de marque</h3>
<p>La <strong>marge unitaire</strong> est la différence entre le prix de vente hors taxes et le coût de revient. Le <strong>taux de marge</strong> la rapporte au coût ; le <strong>taux de marque</strong> la rapporte au prix de vente.</p>
<p>Exemple : un produit coûte 6 000 FCFA et se vend 10 000 FCFA. Marge : 4 000. Taux de marge : 4 000 / 6 000 = 66,7 %. Taux de marque : 4 000 / 10 000 = 40 %.</p>
<h3>Viser un taux de marque</h3>
<p>Pour obtenir 40 % de taux de marque, on divise le coût par 0,60 : 6 000 / 0,60 = 10 000 FCFA.</p>
<h3>Seuil de rentabilité</h3>
<p>Il indique la quantité à vendre pour couvrir les charges fixes : <strong>charges fixes / marge unitaire</strong>. Avec 600 000 FCFA de charges fixes et 4 000 FCFA de marge unitaire, il faut vendre 150 unités.</p>
<p>Toute baisse de prix relève ce seuil, parfois fortement.</p>`,
        },
      ],
      quiz: [
        sc(
          "Dans la fourchette de prix, qu'indique le coût de revient ?",
          ["Le plafond", "Le plancher", "Le prix idéal", "La valeur perçue"],
          1,
        ),
        sc(
          "Un produit coûte 6 000 FCFA et se vend 10 000 FCFA. Quel est le taux de marque ?",
          ["40 %", "60 %", "66,7 %", "100 %"],
          0,
          "Marge 4 000 / prix de vente 10 000 = 40 %.",
        ),
        sc(
          "Avec 600 000 FCFA de charges fixes et 4 000 FCFA de marge unitaire, quel est le seuil de rentabilité ?",
          ["100 unités", "150 unités", "240 unités", "2 400 unités"],
          1,
        ),
      ],
    },
    {
      title: "Stratégies et tactiques de prix",
      description: "Lancement, effets psychologiques et architecture d'offre.",
      minutes: 105,
      lessons: [
        {
          title: "Écrémage ou pénétration",
          html: `<h3>Deux stratégies de lancement</h3>
<p>Au lancement d'un produit nouveau, deux options principales s'opposent.</p>
<h3>L'écrémage</h3>
<p>On fixe un prix élevé pour viser d'abord les clients prêts à payer le plus, puis on baisse progressivement. Elle convient quand le produit est innovant, protégé, ou que la capacité de production est limitée. Elle permet de récupérer vite les investissements, mais attire la concurrence.</p>
<h3>La pénétration</h3>
<p>On fixe un prix bas pour gagner rapidement des parts de marché. Elle convient aux marchés sensibles au prix, aux produits à forts volumes ou avec effets de réseau. Le risque : installer une image « bon marché » et rendre difficile toute hausse ultérieure.</p>
<ul>
<li>Écrémage : marge élevée, volumes faibles au départ.</li>
<li>Pénétration : marge faible, volumes rapides.</li>
</ul>
<p>Le choix dépend de la réaction attendue des concurrents et de l'élasticité de la demande.</p>`,
        },
        {
          title: "Prix psychologiques, paliers et offres groupées",
          html: `<h3>La perception compte autant que le chiffre</h3>
<p>Les clients ne comparent pas les prix de façon purement rationnelle. Plusieurs mécanismes sont utilisés.</p>
<ul>
<li><strong>L'ancrage</strong> : afficher d'abord un prix élevé (ou un prix barré) rend le prix suivant plus acceptable.</li>
<li><strong>Les prix terminés par 9</strong> : 4 900 est perçu plus bas que 5 000, car le premier chiffre domine.</li>
<li><strong>Les paliers</strong> (bon, meilleur, premium) : trois versions, dont la version intermédiaire est souvent choisie.</li>
<li><strong>Les offres groupées</strong> : un lot à prix global augmente le panier moyen.</li>
<li><strong>Le freemium</strong> : une version gratuite limitée pour convertir une part des utilisateurs vers le payant.</li>
</ul>
<p>Ces leviers doivent rester honnêtes : un prix barré fictif est une pratique trompeuse, interdite dans de nombreux pays.</p>
<p>Testez toujours avant de généraliser.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle stratégie consiste à lancer un produit à prix bas pour gagner vite des parts de marché ?",
          ["Écrémage", "Pénétration", "Alignement", "Liquidation"],
          1,
        ),
        sc(
          "Quel est le principal risque de l'écrémage ?",
          ["Il attire la concurrence", "Il ne génère aucune marge", "Il est interdit", "Il supprime l'ancrage"],
          0,
        ),
        mc(
          "Quels mécanismes relèvent des prix psychologiques ?",
          ["L'ancrage", "Les prix terminés par 9", "Le calcul des charges fixes", "Les paliers bon, meilleur, premium"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Piloter ses prix dans le temps",
      description: "Élasticité, promotions et hausses de prix.",
      minutes: 95,
      lessons: [
        {
          title: "Mesurer l'élasticité-prix",
          html: `<h3>La sensibilité de la demande</h3>
<p>L'<strong>élasticité-prix</strong> mesure de combien varie la quantité demandée quand le prix change. Formule : variation en % de la quantité divisée par variation en % du prix.</p>
<p>Exemple : le prix augmente de 10 % et les ventes baissent de 15 %. Élasticité : -15 / 10 = -1,5.</p>
<h3>Interprétation</h3>
<ul>
<li>Valeur absolue <strong>supérieure à 1</strong> : demande élastique. Une hausse de prix fait baisser le chiffre d'affaires.</li>
<li>Valeur absolue <strong>inférieure à 1</strong> : demande peu élastique. Une hausse de prix augmente le chiffre d'affaires.</li>
</ul>
<h3>Facteurs d'influence</h3>
<p>La demande est moins élastique pour les produits de première nécessité, sans substitut, ou lorsque l'achat pèse peu dans le budget. Elle est plus élastique quand beaucoup d'alternatives existent.</p>
<p>Pour estimer l'élasticité, comparez des périodes ou testez des prix différents sur des groupes comparables.</p>`,
        },
        {
          title: "Promotions et hausses de prix",
          html: `<h3>Les promotions : un outil, pas une habitude</h3>
<p>Une promotion peut écouler un stock, attirer de nouveaux clients ou animer une période creuse. Répétée sans cesse, elle habitue les clients à attendre la réduction et abîme la valeur perçue.</p>
<ul>
<li>Fixer un objectif, une durée et un budget avant de lancer.</li>
<li>Calculer le volume supplémentaire nécessaire : avec 40 % de marge, une remise de 10 % impose environ 33 % de ventes en plus pour retrouver le même profit total.</li>
</ul>
<h3>Annoncer une hausse de prix</h3>
<ol>
<li>Justifier la hausse par une valeur ajoutée ou un coût réel.</li>
<li>Prévenir les clients à l'avance.</li>
<li>Protéger les plus fidèles par un geste ou une période de transition.</li>
<li>Surveiller le taux de départ après l'annonce.</li>
</ol>
<p>Une hausse bien expliquée est mieux acceptée qu'une hausse subie sans explication.</p>`,
        },
      ],
      quiz: [
        sc(
          "Le prix augmente de 10 % et les ventes baissent de 15 %. Quelle est l'élasticité-prix ?",
          ["-0,67", "-1,5", "1,5", "-25"],
          1,
        ),
        sc(
          "Si la demande est élastique (valeur absolue supérieure à 1), une hausse de prix entraîne...",
          ["Une hausse du chiffre d'affaires", "Une baisse du chiffre d'affaires", "Aucun effet", "Une hausse des ventes"],
          1,
        ),
        vf(
          "Annoncer une hausse de prix à l'avance et la justifier est une bonne pratique.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quelle approche fixe le prix à partir du bénéfice perçu par le client ?",
      ["Fondée sur les coûts", "Fondée sur la valeur", "Fondée sur le stock", "Fondée sur la date"],
      1,
    ),
    sc(
      "Un coût de 6 000 FCFA et un taux de marque visé de 40 % donnent un prix de vente de...",
      ["8 400 FCFA", "9 000 FCFA", "10 000 FCFA", "12 000 FCFA"],
      2,
      "Prix = coût / (1 - 0,40) = 6 000 / 0,60 = 10 000.",
    ),
    sc(
      "Avec 900 000 FCFA de charges fixes et 3 000 FCFA de marge unitaire, combien d'unités faut-il vendre pour atteindre le seuil de rentabilité ?",
      ["270", "300", "600", "3 000"],
      1,
    ),
    sc(
      "Quelle stratégie convient à un produit très innovant et protégé ?",
      ["L'écrémage", "La pénétration à perte", "La liquidation", "Le prix aligné sur le moins cher"],
      0,
    ),
    mc(
      "Quels éléments sont des outils de prix psychologique ?",
      ["L'ancrage", "Les prix terminés par 9", "Les paliers d'offre", "La dépréciation comptable"],
      [0, 1, 2],
    ),
    vf(
      "Un prix de référence barré fictif est une pratique commerciale acceptable.",
      false,
      "Un faux prix barré est une pratique trompeuse.",
    ),
    sc(
      "Une demande dont l'élasticité vaut -0,4 est...",
      ["Très élastique", "Peu élastique", "Parfaitement élastique", "Négative donc impossible"],
      1,
    ),
    sc(
      "Quel est le risque d'une promotion répétée en permanence ?",
      ["Les clients attendent la réduction et la valeur perçue baisse", "Elle augmente la valeur perçue", "Elle supprime les coûts fixes", "Elle augmente toujours la marge"],
      0,
    ),
  ],
};

const MARKETING_MIX: SeedCourse = {
  title: "Le marketing mix : des 4P aux 7P",
  subtitle: "Produit, prix, distribution, communication et les trois leviers des services",
  description:
    "Découvrez le cadre le plus utilisé du marketing opérationnel. Vous verrez comment concevoir une offre, choisir ses canaux de distribution, planifier sa communication et compléter le mix avec les trois P supplémentaires qui comptent dans les services.",
  category: "Marketing",
  level: "beginner",
  minutes: 180,
  price: 0,
  objectives: [
    "Énumérer les quatre P du marketing mix et leur rôle",
    "Décrire les niveaux d'un produit et les étapes de son cycle de vie",
    "Comparer circuits de distribution directs et indirects",
    "Citer les principaux outils de promotion",
    "Appliquer les trois P additionnels aux activités de service",
  ],
  requirements: ["Aucune connaissance préalable"],
  modules: [
    {
      title: "Produit et prix",
      description: "Concevoir l'offre et comprendre le rôle du prix dans le mix.",
      minutes: 60,
      lessons: [
        {
          title: "Le produit : plus qu'un objet",
          html: `<h3>Trois niveaux de produit</h3>
<p>Un client n'achète pas un simple objet, mais un ensemble de bénéfices.</p>
<ul>
<li><strong>Le produit de base</strong> : le besoin satisfait (se déplacer, se nourrir).</li>
<li><strong>Le produit tangible</strong> : qualité, design, marque, emballage.</li>
<li><strong>Le produit augmenté</strong> : garantie, livraison, service après-vente.</li>
</ul>
<h3>Gamme et cycle de vie</h3>
<p>Une <strong>gamme</strong> regroupe des produits liés ; sa largeur correspond au nombre de lignes, sa profondeur au nombre de variantes par ligne.</p>
<p>Le cycle de vie d'un produit comporte quatre phases :</p>
<ol>
<li><strong>Lancement</strong> : ventes faibles, investissements élevés.</li>
<li><strong>Croissance</strong> : ventes en forte hausse.</li>
<li><strong>Maturité</strong> : ventes stables, concurrence intense.</li>
<li><strong>Déclin</strong> : ventes en baisse, décision de relancer ou de retirer.</li>
</ol>
<p>Les actions marketing doivent s'adapter à chaque phase.</p>`,
        },
        {
          title: "Le prix dans le mix",
          html: `<h3>Le seul P qui rapporte</h3>
<p>Produit, distribution et communication engendrent des coûts ; seul le <strong>prix</strong> génère directement du chiffre d'affaires. C'est aussi le levier le plus rapide à modifier, mais l'un des plus délicats.</p>
<h3>Ce que le prix communique</h3>
<p>Le prix est un signal de qualité. Un prix très bas peut inspirer la méfiance, un prix élevé suggère le premium. Il doit rester cohérent avec le produit, le lieu de vente et la cible.</p>
<h3>Facteurs à considérer</h3>
<ul>
<li>Les <strong>coûts</strong> : le prix doit couvrir les charges et dégager une marge.</li>
<li>La <strong>demande</strong> : ce que le client accepte de payer.</li>
<li>La <strong>concurrence</strong> : les alternatives disponibles.</li>
<li>Le <strong>cadre légal</strong> : taxes, prix réglementés, affichage obligatoire.</li>
</ul>
<p>Les facilités de paiement, remises et conditions de règlement font aussi partie de la politique de prix.</p>`,
        },
      ],
      quiz: [
        sc(
          "La garantie et le service après-vente appartiennent au niveau...",
          ["Du produit de base", "Du produit augmenté", "Du produit déclinant", "Du produit gratuit"],
          1,
        ),
        sc(
          "Quelle phase du cycle de vie combine ventes faibles et investissements élevés ?",
          ["Croissance", "Maturité", "Lancement", "Déclin"],
          2,
        ),
        vf(
          "Le prix est le seul élément du mix qui génère directement du chiffre d'affaires.",
          true,
        ),
      ],
    },
    {
      title: "Distribution et communication",
      description: "Atteindre le client et lui faire connaître l'offre.",
      minutes: 60,
      lessons: [
        {
          title: "La distribution",
          html: `<h3>Mettre l'offre à portée du client</h3>
<p>La <strong>distribution</strong> (place) répond à la question : où et comment le client peut-il acheter ? Elle comprend les points de vente, la logistique et la disponibilité des produits.</p>
<h3>Longueur du circuit</h3>
<ul>
<li><strong>Circuit direct</strong> : le producteur vend directement au consommateur (boutique propre, site, vente à domicile).</li>
<li><strong>Circuit court</strong> : un seul intermédiaire, par exemple un détaillant.</li>
<li><strong>Circuit long</strong> : plusieurs intermédiaires, comme grossiste puis détaillant.</li>
</ul>
<h3>Intensité de la distribution</h3>
<ol>
<li><strong>Intensive</strong> : le plus grand nombre de points de vente (boissons, savons).</li>
<li><strong>Sélective</strong> : un nombre limité de revendeurs choisis.</li>
<li><strong>Exclusive</strong> : un seul distributeur par zone, pour des produits de prestige.</li>
</ol>
<p>Le choix dépend de la nature du produit, du budget et de l'image recherchée.</p>`,
        },
        {
          title: "La promotion et la communication",
          html: `<h3>Faire connaître et donner envie</h3>
<p>La <strong>promotion</strong> (ou communication) regroupe les actions qui informent, persuadent et rappellent l'existence de l'offre.</p>
<h3>Les principaux outils</h3>
<ul>
<li><strong>La publicité</strong> : message payant diffusé en masse (radio, affichage, réseaux sociaux).</li>
<li><strong>La promotion des ventes</strong> : incitations de court terme (réductions, échantillons, jeux).</li>
<li><strong>Les relations publiques</strong> : obtenir une couverture favorable (presse, événements).</li>
<li><strong>La vente personnelle</strong> : échange direct entre un vendeur et un client.</li>
<li><strong>Le marketing direct</strong> : SMS, e-mails, appels ciblés.</li>
</ul>
<h3>Cohérence du message</h3>
<p>Le même message doit se retrouver sur tous les supports. On parle de communication intégrée.</p>
<p>Un objectif précis (notoriété, essai, fidélisation) guide le choix des outils. Le message doit rester cohérent d'un canal à l'autre pour être mémorisé, et la fréquence d'exposition doit être calibrée selon le budget.</p>`,
        },
      ],
      quiz: [
        sc(
          "Un fabricant qui vend uniquement dans sa propre boutique utilise un circuit...",
          ["Long", "Direct", "Indirect à trois niveaux", "Exclusif par définition"],
          1,
        ),
        sc(
          "Quelle distribution vise le plus grand nombre de points de vente ?",
          ["Exclusive", "Sélective", "Intensive", "Unique"],
          2,
        ),
        sc(
          "Une réduction limitée dans le temps relève de...",
          ["La promotion des ventes", "Les relations publiques", "La vente personnelle", "La logistique"],
          0,
        ),
      ],
    },
    {
      title: "Les 7P et la cohérence du mix",
      description: "Les trois P additionnels et l'arbitrage entre les leviers.",
      minutes: 60,
      lessons: [
        {
          title: "People, Process et Physical evidence",
          html: `<h3>Pourquoi aller au-delà de quatre P ?</h3>
<p>Dans les services, le client est présent pendant la production et ne peut pas toucher le produit avant l'achat. Trois P supplémentaires s'ajoutent donc aux quatre premiers.</p>
<ul>
<li><strong>People</strong> (les personnes) : employés en contact avec le client. Leur compétence, leur attitude et leur apparence font l'expérience.</li>
<li><strong>Process</strong> (les processus) : la manière dont le service est délivré, les étapes, les délais, la simplicité de la démarche.</li>
<li><strong>Physical evidence</strong> (preuves matérielles) : tout ce qui rend le service tangible : locaux, uniforme, documents, site web.</li>
</ul>
<h3>Exemple d'une clinique</h3>
<p>L'accueil chaleureux (people), une prise de rendez-vous simple (process), une salle d'attente propre (physical evidence) pèsent autant que la compétence médicale dans la perception du patient.</p>`,
        },
        {
          title: "Cohérence et arbitrage du mix",
          html: `<h3>Un tout cohérent</h3>
<p>Les leviers du mix interagissent. Un produit de luxe vendu à bas prix dans un marché d'étal ne sera pas crédible. Le mix doit servir un positionnement unique.</p>
<h3>Du point de vue du client : les 4C</h3>
<ul>
<li><strong>Customer value</strong> (valeur pour le client) remplace le produit.</li>
<li><strong>Cost</strong> (coût total pour le client) remplace le prix.</li>
<li><strong>Convenience</strong> (commodité) remplace la distribution.</li>
<li><strong>Communication</strong> remplace la promotion.</li>
</ul>
<h3>Arbitrer avec un budget limité</h3>
<ol>
<li>Définir l'objectif prioritaire.</li>
<li>Identifier le levier qui pèse le plus pour la cible.</li>
<li>Allouer le budget en conséquence, mesurer et ajuster.</li>
</ol>
<p>Une petite entreprise peut miser sur un levier distinctif plutôt que de diluer ses moyens partout. Cet arbitrage se fait en comparant le coût et l'effet attendu de chaque levier, puis en révisant le choix au vu des résultats.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie le P de Process dans les 7P ?",
          ["La manière dont le service est délivré", "Le produit principal", "Le prix promotionnel", "La publicité"],
          0,
        ),
        sc(
          "Quel P correspond aux locaux, uniformes et documents rendant un service tangible ?",
          ["People", "Physical evidence", "Place", "Price"],
          1,
        ),
        sc(
          "Dans les 4C, que remplace « Convenience » ?",
          ["Le produit", "Le prix", "La distribution", "La promotion"],
          2,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Combien de P composent le marketing mix classique ?",
      ["Trois", "Quatre", "Six", "Dix"],
      1,
    ),
    sc(
      "Quelle est la dernière phase du cycle de vie d'un produit ?",
      ["Lancement", "Croissance", "Maturité", "Déclin"],
      3,
    ),
    mc(
      "Quels éléments relèvent du produit augmenté ?",
      ["La garantie", "La livraison", "Le service après-vente", "Le cours de la Bourse"],
      [0, 1, 2],
    ),
    vf(
      "Un circuit direct ne comporte aucun intermédiaire entre le producteur et le consommateur.",
      true,
    ),
    sc(
      "Une marque de montres de prestige qui n'accepte qu'un revendeur par ville applique une distribution...",
      ["Intensive", "Exclusive", "Gratuite", "Directe uniquement"],
      1,
    ),
    sc(
      "Une campagne de radio payée relève de...",
      ["La publicité", "La logistique", "Du développement produit", "De la comptabilité"],
      0,
    ),
    sc(
      "Pourquoi ajoute-t-on trois P pour les services ?",
      ["Parce que le client participe à la production et ne peut pas toucher le service avant l'achat", "Pour augmenter les prix", "Parce que les produits physiques disparaissent", "Par obligation légale"],
      0,
    ),
    sc(
      "Avec un petit budget, quelle approche est la plus pertinente ?",
      ["Disperser les moyens sur tous les leviers", "Miser sur le levier qui pèse le plus pour la cible", "Ne rien mesurer", "Copier exactement un grand concurrent"],
      1,
    ),
  ],
};

const CRM_FIDELISATION: SeedCourse = {
  title: "CRM et fidélisation : bâtir une clientèle durable",
  subtitle: "Valeur vie client, segmentation RFM, programmes de fidélité et indicateurs de rétention",
  description:
    "Fidéliser coûte souvent moins cher que conquérir. Cette formation explique la logique de la gestion de la relation client, les bases de données et la segmentation RFM, la conception d'un programme de fidélité et le suivi de la rétention, du churn et de la satisfaction.",
  category: "Marketing",
  level: "intermediate",
  minutes: 270,
  price: 22000,
  objectives: [
    "Expliquer pourquoi la rétention est un levier de rentabilité",
    "Décrire le cycle de vie du client et calculer une valeur vie client simple",
    "Segmenter une base clients avec la méthode RFM",
    "Choisir et mettre en place un outil de CRM en protégeant les données",
    "Concevoir un programme de fidélité adapté à son activité",
    "Mesurer rétention, churn et satisfaction",
  ],
  requirements: ["Notions de base en marketing", "Disposer d'une liste de clients, même sur tableur"],
  modules: [
    {
      title: "Les principes de la relation client",
      description: "Acquisition et rétention, cycle de vie et valeur du client.",
      minutes: 85,
      lessons: [
        {
          title: "Acquérir ou fidéliser ?",
          html: `<h3>Deux sources de croissance</h3>
<p>Une entreprise grandit en <strong>acquérant</strong> de nouveaux clients ou en <strong>retenant</strong> ceux qu'elle a déjà. Il est généralement plus coûteux de conquérir un client que d'inciter un client satisfait à racheter : il faut faire connaître l'offre, convaincre et parfois accorder une remise d'entrée.</p>
<h3>Ce que rapporte la fidélité</h3>
<ul>
<li>Des achats répétés, souvent de plus grande valeur.</li>
<li>Un coût de vente plus faible sur les clients connus.</li>
<li>Des recommandations qui génèrent de nouveaux clients.</li>
<li>Une meilleure tolérance aux erreurs ponctuelles.</li>
</ul>
<h3>Attention à un piège</h3>
<p>Un client fidèle par habitude n'est pas forcément satisfait : s'il trouve une meilleure offre, il part. La vraie fidélité repose sur la satisfaction et la confiance, pas sur le seul manque d'alternatives.</p>
<p>L'objectif du CRM est de gérer cette relation de façon organisée et durable.</p>`,
        },
        {
          title: "Cycle de vie et valeur vie client",
          html: `<h3>Le parcours d'un client</h3>
<p>Le cycle de vie client comporte plusieurs étapes : <strong>prospect</strong>, <strong>premier achat</strong>, <strong>client régulier</strong>, <strong>ambassadeur</strong> et, parfois, <strong>client perdu</strong>. À chaque étape correspond une action adaptée : accueillir, rassurer, remercier, réactiver.</p>
<h3>La valeur vie client (CLV)</h3>
<p>La <strong>CLV</strong> estime le profit total qu'un client génère pendant toute sa relation avec l'entreprise. Version simple :</p>
<blockquote>CLV = marge annuelle moyenne par client x durée moyenne de la relation (en années)</blockquote>
<p>Exemple : un client dépense 60 000 FCFA par an, avec 30 % de marge, soit 18 000 FCFA ; il reste en moyenne 4 ans. CLV : 18 000 x 4 = 72 000 FCFA.</p>
<p>Cette valeur permet de savoir combien on peut raisonnablement investir pour acquérir ou retenir un client.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel avantage est généralement associé à la fidélisation par rapport à l'acquisition ?",
          ["Un coût de vente plus faible sur les clients connus", "Une absence totale de coût", "Une disparition de la concurrence", "Un prix plus élevé obligatoire"],
          0,
        ),
        sc(
          "Un client dépense 60 000 FCFA par an avec 30 % de marge et reste 4 ans. Quelle est sa CLV simple ?",
          ["18 000 FCFA", "72 000 FCFA", "240 000 FCFA", "180 000 FCFA"],
          1,
          "Marge annuelle 18 000 x 4 ans = 72 000 FCFA.",
        ),
        vf(
          "Un client qui rachète par habitude est forcément pleinement satisfait.",
          false,
          "Il peut partir dès qu'une meilleure offre apparaît.",
        ),
      ],
    },
    {
      title: "Données clients et outils de CRM",
      description: "Connaître ses clients avec la segmentation RFM et choisir un outil.",
      minutes: 90,
      lessons: [
        {
          title: "Connaître sa base clients avec la méthode RFM",
          html: `<h3>Trois questions sur chaque client</h3>
<p>La méthode <strong>RFM</strong> classe les clients selon trois critères tirés de l'historique d'achats.</p>
<ul>
<li><strong>Récence</strong> : depuis combien de temps le client a-t-il acheté pour la dernière fois ?</li>
<li><strong>Fréquence</strong> : combien d'achats sur la période ?</li>
<li><strong>Montant</strong> : combien a-t-il dépensé au total ?</li>
</ul>
<h3>Construire les segments</h3>
<ol>
<li>Attribuer à chaque critère une note de 1 à 5.</li>
<li>Regrouper : meilleurs clients (notes élevées partout), clients à risque (bons autrefois mais récence faible), nouveaux clients, clients dormants.</li>
<li>Adapter l'action : récompenser les meilleurs, relancer les clients à risque, accueillir les nouveaux.</li>
</ol>
<p>Une relance généraliste à toute la base est moins efficace qu'un message adapté à chaque segment. Un tableur suffit pour débuter.</p>`,
        },
        {
          title: "Mettre en place un CRM et protéger les données",
          html: `<h3>Le rôle de l'outil</h3>
<p>Un <strong>CRM</strong> centralise les informations sur les contacts : coordonnées, historique d'achats, échanges, préférences. Chaque membre de l'équipe voit la même information et le client n'a pas à se répéter.</p>
<h3>Choisir son outil</h3>
<ul>
<li>Partir des besoins (suivi des ventes, relances, campagnes) avant de comparer les fonctions.</li>
<li>Vérifier la simplicité d'usage : un outil trop complexe n'est pas utilisé.</li>
<li>Prévoir l'import des données existantes et l'intégration aux autres outils.</li>
</ul>
<h3>Qualité et protection des données</h3>
<p>Un CRM n'est utile que si les données sont à jour : doublons à supprimer, champs obligatoires, règles de saisie. Respectez la réglementation locale sur les données personnelles : informer les clients, collecter uniquement ce qui est nécessaire, obtenir le consentement pour les messages commerciaux et sécuriser l'accès.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifient les lettres R, F et M dans la méthode RFM ?",
          ["Remise, Fidélité, Marque", "Récence, Fréquence, Montant", "Réseau, Fournisseur, Marché", "Rentabilité, Flux, Marge"],
          1,
        ),
        sc(
          "Un client très dépensier autrefois mais sans achat depuis longtemps est plutôt...",
          ["Un meilleur client actuel", "Un client à risque à relancer", "Un nouveau client", "Un prospect"],
          1,
        ),
        mc(
          "Quelles bonnes pratiques concernent les données d'un CRM ?",
          ["Supprimer les doublons", "Obtenir le consentement pour les messages commerciaux", "Collecter toutes les informations possibles sans raison", "Sécuriser les accès"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Programmes de fidélité et mesure",
      description: "Récompenser, puis mesurer rétention, churn et satisfaction.",
      minutes: 95,
      lessons: [
        {
          title: "Concevoir un programme de fidélité",
          html: `<h3>Récompenser sans se ruiner</h3>
<p>Un programme de fidélité encourage les achats répétés en offrant un avantage. Il doit rester simple à comprendre et rentable.</p>
<h3>Principaux modèles</h3>
<ul>
<li><strong>Points</strong> : chaque achat donne des points échangeables contre des remises ou des cadeaux.</li>
<li><strong>Paliers</strong> : bronze, argent, or, avec des avantages croissants qui motivent à monter.</li>
<li><strong>Carte à tampons</strong> : un produit offert après un nombre d'achats, très adaptée aux commerces de proximité.</li>
<li><strong>Avantages exclusifs</strong> : accès anticipé, service prioritaire, événements.</li>
</ul>
<h3>Règles de conception</h3>
<ol>
<li>Une récompense atteignable rapidement au début.</li>
<li>Un coût du programme inférieur à la marge supplémentaire attendue.</li>
<li>Des avantages perçus comme précieux sans coûter cher (reconnaissance, priorité).</li>
</ol>
<p>Les récompenses non monétaires créent souvent un lien plus fort que la simple remise.</p>`,
        },
        {
          title: "Mesurer la rétention, le churn et la satisfaction",
          html: `<h3>Trois indicateurs essentiels</h3>
<ul>
<li><strong>Taux de rétention</strong> : part des clients conservés sur une période.</li>
<li><strong>Taux d'attrition (churn)</strong> : part des clients perdus. Il vaut 100 % moins le taux de rétention.</li>
<li><strong>NPS</strong> (Net Promoter Score) : on demande de noter de 0 à 10 la probabilité de recommander. Promoteurs : 9 et 10 ; passifs : 7 et 8 ; détracteurs : 0 à 6. NPS = % de promoteurs - % de détracteurs.</li>
</ul>
<h3>Exemple</h3>
<p>Une entreprise démarre l'année avec 1 000 clients et en perd 50. Son churn est de 5 % et sa rétention de 95 %.</p>
<p>Avec 50 % de promoteurs et 20 % de détracteurs, le NPS est de +30.</p>
<h3>Agir sur les résultats</h3>
<p>Interrogez les clients perdus sur les raisons du départ et rappelez les détracteurs pour résoudre leur problème.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel programme de fidélité accorde des avantages croissants à mesure que le client progresse ?",
          ["Le programme à paliers", "La vente flash", "Le prix unique", "Le catalogue papier"],
          0,
        ),
        sc(
          "Une entreprise perd 50 clients sur 1 000. Quel est son taux d'attrition ?",
          ["0,5 %", "5 %", "50 %", "95 %"],
          1,
        ),
        sc(
          "Avec 50 % de promoteurs et 20 % de détracteurs, que vaut le NPS ?",
          ["+70", "+30", "-30", "+10"],
          1,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Pourquoi la fidélisation est-elle souvent rentable ?",
      ["Elle supprime les charges fixes", "Les clients connus coûtent généralement moins cher à vendre que de nouveaux clients", "Elle empêche toute concurrence", "Elle remplace la qualité du produit"],
      1,
    ),
    sc(
      "Que mesure la CLV ?",
      ["Le profit total attendu d'un client sur la durée de la relation", "Le loyer du magasin", "La taille de la base de données", "Le nombre de publicités vues"],
      0,
    ),
    sc(
      "Dans la méthode RFM, que mesure la récence ?",
      ["Le montant dépensé", "Le délai depuis le dernier achat", "Le nombre de produits en stock", "L'âge du client"],
      1,
    ),
    mc(
      "Quels éléments sont à surveiller pour garder un CRM fiable ?",
      ["La mise à jour des données", "La suppression des doublons", "Des règles de saisie", "L'absence totale de règles"],
      [0, 1, 2],
    ),
    vf(
      "Les récompenses non monétaires, comme la priorité de service, peuvent créer un lien fort avec le client.",
      true,
    ),
    sc(
      "Une carte à tampons offre un produit après un certain nombre d'achats. Pour quel type d'activité est-elle bien adaptée ?",
      ["Les commerces de proximité", "Les banques d'investissement", "Les cimenteries", "Les ports"],
      0,
    ),
    sc(
      "Un entrepreneur a 400 clients au 1er janvier et en perd 40 pendant l'année. Quel est son taux de rétention ?",
      ["10 %", "40 %", "90 %", "99 %"],
      2,
      "Le churn est de 40/400 = 10 %, donc la rétention est de 90 %.",
    ),
    sc(
      "Dans le calcul du NPS, quelle note correspond à un détracteur ?",
      ["9", "10", "8", "5"],
      3,
    ),
  ],
};

const GROWTH_HACKING: SeedCourse = {
  title: "Growth hacking : croître par l'expérimentation",
  subtitle: "Funnel AARRR, priorisation ICE, A/B tests et boucles de croissance",
  description:
    "Le growth hacking associe créativité, données et rapidité d'exécution pour faire croître un produit. Vous apprendrez à définir un indicateur clé, à structurer le parcours d'un utilisateur, à prioriser des idées, à tester rigoureusement et à exploiter les effets de viralité et de rétention.",
  category: "Marketing",
  level: "intermediate",
  minutes: 240,
  price: 25000,
  compareAtPrice: 32000,
  objectives: [
    "Définir une North Star Metric adaptée à son produit",
    "Analyser un parcours utilisateur avec le modèle AARRR",
    "Prioriser des idées d'expérimentation avec le score ICE",
    "Concevoir un test A/B rigoureux et lire ses résultats",
    "Calculer un coefficient viral et concevoir un programme de parrainage",
    "Améliorer la rétention pour soutenir la croissance",
  ],
  requirements: ["Notions de marketing digital", "Aisance avec les pourcentages et les tableaux de chiffres"],
  modules: [
    {
      title: "L'état d'esprit du growth",
      description: "Un indicateur central et un parcours utilisateur mesuré.",
      minutes: 75,
      lessons: [
        {
          title: "Définition et North Star Metric",
          html: `<h3>Croître par cycles courts</h3>
<p>Le <strong>growth hacking</strong> est une démarche qui cherche la croissance par des expériences rapides et peu coûteuses, à l'intersection du marketing, du produit et de la donnée. Il ne s'agit pas de « trucs magiques », mais de cycles répétés : idée, test, mesure, apprentissage.</p>
<h3>La North Star Metric</h3>
<p>C'est l'indicateur unique qui reflète la <strong>valeur délivrée aux clients</strong> et prédit la croissance durable de l'entreprise. Elle aligne toutes les équipes.</p>
<ul>
<li>Pour une application de transport : nombre de trajets réalisés par semaine.</li>
<li>Pour une plateforme de cours : nombre de leçons terminées.</li>
<li>Pour un service de livraison : nombre de commandes livrées à temps.</li>
</ul>
<p>Mauvais choix : le nombre de téléchargements ou d'inscriptions seul, car il ne mesure pas l'usage réel, et donc la valeur.</p>`,
        },
        {
          title: "Le funnel AARRR",
          html: `<h3>Cinq étapes du parcours</h3>
<p>Le modèle <strong>AARRR</strong>, dit des « pirate metrics », décompose le parcours d'un utilisateur.</p>
<ol>
<li><strong>Acquisition</strong> : comment les utilisateurs arrivent-ils ?</li>
<li><strong>Activation</strong> : vivent-ils une première expérience réussie ?</li>
<li><strong>Rétention</strong> : reviennent-ils ?</li>
<li><strong>Recommandation</strong> (referral) : invitent-ils d'autres personnes ?</li>
<li><strong>Revenu</strong> : payent-ils ?</li>
</ol>
<h3>Trouver le goulot d'étranglement</h3>
<p>Mesurez le taux de passage entre chaque étape. L'étape où la perte est la plus forte est la priorité. Si 1 000 personnes s'inscrivent mais que 100 seulement effectuent une première action, le problème est l'activation : dépenser plus en acquisition ne ferait qu'agrandir une fuite.</p>
<p>Corrigez d'abord l'activation et la rétention, puis amplifiez l'acquisition. Chaque étape se suit avec un indicateur simple, afin de repérer rapidement celle qui freine la croissance.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel est le rôle d'une North Star Metric ?",
          ["Refléter la valeur délivrée aux clients et aligner les équipes", "Mesurer le budget publicitaire", "Compter les employés", "Fixer les prix"],
          0,
        ),
        sc(
          "Que signifie le deuxième A de AARRR ?",
          ["Achat", "Activation", "Audience", "Annonce"],
          1,
        ),
        vf(
          "Le nombre de téléchargements d'une application est toujours la meilleure North Star Metric.",
          false,
          "Il ne mesure pas l'usage réel ni la valeur apportée.",
        ),
      ],
    },
    {
      title: "Expérimenter avec méthode",
      description: "Prioriser les idées et mener des tests A/B fiables.",
      minutes: 85,
      lessons: [
        {
          title: "Générer et prioriser des idées avec ICE",
          html: `<h3>Beaucoup d'idées, peu de temps</h3>
<p>Une équipe de growth produit rapidement des dizaines d'idées. Il faut les trier pour tester d'abord celles qui promettent le plus.</p>
<h3>Le score ICE</h3>
<p>Chaque idée reçoit trois notes de 1 à 10 :</p>
<ul>
<li><strong>Impact</strong> : effet attendu sur l'indicateur visé.</li>
<li><strong>Confidence</strong> (confiance) : certitude que l'idée fonctionnera, fondée sur des données.</li>
<li><strong>Ease</strong> (facilité) : simplicité et rapidité de mise en œuvre.</li>
</ul>
<p>Le score est la moyenne des trois notes. Une idée à 8, 6 et 9 obtient (8 + 6 + 9) / 3 = 7,67.</p>
<h3>Bonnes pratiques</h3>
<ol>
<li>Rédiger l'hypothèse : « Si nous faisons X, alors Y augmentera de Z %, parce que... ».</li>
<li>Choisir un petit nombre d'expériences par cycle.</li>
<li>Consigner chaque résultat, même un échec : c'est un apprentissage.</li>
</ol>`,
        },
        {
          title: "Réussir un test A/B",
          html: `<h3>Comparer deux versions</h3>
<p>Un <strong>test A/B</strong> répartit au hasard les visiteurs entre une version A (contrôle) et une version B (variante), puis compare un indicateur, par exemple le taux d'inscription.</p>
<h3>Règles de rigueur</h3>
<ul>
<li><strong>Une seule variable</strong> modifiée à la fois, sinon on ne sait pas ce qui a joué.</li>
<li><strong>Répartition aléatoire</strong> et simultanée des deux versions.</li>
<li><strong>Taille d'échantillon</strong> suffisante, fixée avant le test.</li>
<li><strong>Durée</strong> couvrant des cycles complets (semaines entières).</li>
<li><strong>Significativité statistique</strong> : le résultat est peu probablement dû au hasard.</li>
</ul>
<h3>Erreur fréquente</h3>
<p>Arrêter le test dès que la variante semble gagner. Les écarts du début sont souvent dus au hasard. Attendez d'avoir atteint l'échantillon prévu.</p>
<p>Un test inconclusif apporte aussi une information : la variante n'a pas d'effet détectable.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie le E de ICE ?",
          ["Efficacité", "Ease (facilité de mise en œuvre)", "Effort financier", "Engagement"],
          1,
        ),
        sc(
          "Une idée obtient 8 en impact, 6 en confiance et 9 en facilité. Quel est son score ICE moyen ?",
          ["6", "7,67", "8", "23"],
          1,
        ),
        mc(
          "Quelles règles garantissent un bon test A/B ?",
          ["Changer une seule variable", "Répartir les visiteurs au hasard", "Arrêter dès que la variante semble gagner", "Fixer la taille d'échantillon à l'avance"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Viralité et rétention",
      description: "Parrainage, coefficient viral et boucles de croissance.",
      minutes: 80,
      lessons: [
        {
          title: "Viralité et parrainage",
          html: `<h3>Laisser les utilisateurs recruter</h3>
<p>La <strong>viralité</strong> consiste à faire en sorte que chaque utilisateur en amène d'autres. Un programme de parrainage récompense à la fois le parrain et le filleul.</p>
<h3>Le coefficient viral K</h3>
<blockquote>K = nombre moyen d'invitations par utilisateur x taux de conversion des invitations</blockquote>
<p>Exemple : chaque utilisateur envoie 5 invitations et 20 % s'inscrivent. K = 5 x 0,2 = 1,0.</p>
<ul>
<li>K supérieur à 1 : croissance exponentielle sans acquisition payante.</li>
<li>K égal à 1 : chaque utilisateur en remplace un autre.</li>
<li>K inférieur à 1 : la viralité amplifie la croissance mais ne suffit pas seule.</li>
</ul>
<h3>Conseils</h3>
<p>Faciliter l'invitation (un lien, un message WhatsApp prérempli) et proposer une récompense liée au produit (crédit, fonctionnalité) plutôt qu'une somme d'argent difficile à financer.</p>`,
        },
        {
          title: "Rétention et boucles de croissance",
          html: `<h3>Remplir un seau percé ?</h3>
<p>Sans rétention, toute croissance est fragile : on perd les utilisateurs aussi vite qu'on les gagne. Mesurez la rétention par <strong>cohortes</strong> : on suit un groupe d'utilisateurs inscrits la même semaine pour voir quelle part revient après 1, 7 et 30 jours.</p>
<h3>Améliorer la rétention</h3>
<ul>
<li>Raccourcir le délai pour atteindre la première valeur (le « moment aha »).</li>
<li>Envoyer des rappels utiles, pas intrusifs.</li>
<li>Créer des habitudes : séries, progression, contenu régulier.</li>
</ul>
<h3>Les boucles de croissance</h3>
<p>Une <strong>boucle</strong> est un cycle où la sortie d'une étape alimente l'entrée de la suivante. Exemple : un utilisateur crée un contenu, le partage, de nouveaux visiteurs arrivent, certains créent à leur tour du contenu.</p>
<p>Contrairement au funnel linéaire, la boucle se renforce d'elle-même et gagne en efficacité avec l'usage.</p>`,
        },
      ],
      quiz: [
        sc(
          "Chaque utilisateur envoie 5 invitations et 20 % s'inscrivent. Que vaut K ?",
          ["0,25", "1,0", "4", "25"],
          1,
        ),
        sc(
          "Quel coefficient viral entraîne une croissance exponentielle sans acquisition payante ?",
          ["K inférieur à 1", "K égal à 0", "K supérieur à 1", "K négatif"],
          2,
        ),
        vf(
          "Une analyse par cohortes suit un groupe d'utilisateurs inscrits à la même période.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quel est le principe du growth hacking ?",
      ["Des cycles rapides idée, test, mesure, apprentissage", "Une campagne annuelle unique", "L'achat massif de publicité", "La suppression des données"],
      0,
    ),
    sc(
      "Pour une plateforme de cours en ligne, quelle North Star Metric est la plus pertinente ?",
      ["Le nombre de visites sur la page d'accueil", "Le nombre de leçons terminées", "Le nombre de followers", "Le nombre d'e-mails envoyés"],
      1,
    ),
    sc(
      "1 000 personnes s'inscrivent mais 100 seulement réalisent une première action. Quelle étape AARRR est à corriger en priorité ?",
      ["Activation", "Revenu", "Recommandation", "Acquisition"],
      0,
    ),
    sc(
      "Pour quelle raison ne faut-il modifier qu'une variable dans un test A/B ?",
      ["Pour économiser du papier", "Pour pouvoir attribuer l'effet à un changement précis", "Parce que c'est obligatoire légalement", "Pour accélérer le serveur"],
      1,
    ),
    mc(
      "Quels éléments composent le score ICE ?",
      ["Impact", "Confidence", "Ease", "Revenue"],
      [0, 1, 2],
    ),
    vf(
      "Arrêter un test A/B dès que la variante semble gagner est une bonne pratique.",
      false,
      "Les écarts initiaux peuvent être dus au hasard ; il faut atteindre l'échantillon prévu.",
    ),
    sc(
      "Chaque utilisateur invite 4 personnes et 25 % de celles-ci s'inscrivent. Quel est K ?",
      ["0,5", "1", "2", "16"],
      1,
    ),
    sc(
      "Quelle mesure suit des groupes d'utilisateurs dans le temps pour évaluer la rétention ?",
      ["L'analyse par cohortes", "Le sondage de satisfaction unique", "Le prix moyen", "Le coût d'impression"],
      0,
    ),
  ],
};

const MARKETING_B2B: SeedCourse = {
  title: "Marketing B2B : générer et convertir des opportunités",
  subtitle: "ICP, marketing par comptes, contenu, lead scoring et alignement avec les ventes",
  description:
    "Le marketing interentreprises obéit à ses propres règles : cycles longs, comités d'achat, enjeux financiers élevés. Cette formation couvre le ciblage des comptes, la production de contenu, la qualification des leads, le nurturing par e-mail et les indicateurs de pipeline.",
  category: "Marketing",
  level: "advanced",
  minutes: 300,
  price: 35000,
  objectives: [
    "Distinguer les particularités du marketing B2B et du marketing B2C",
    "Définir un profil de client idéal et une approche par comptes",
    "Concevoir un plan de contenu pour chaque étape de la décision",
    "Mettre en place un lead scoring et un accord de service avec les ventes",
    "Construire une séquence de nurturing par e-mail",
    "Suivre le coût d'acquisition, le pipeline et le cycle de vente",
  ],
  requirements: ["Notions de marketing et de vente", "Expérience ou intérêt pour la vente aux entreprises"],
  modules: [
    {
      title: "Les spécificités du B2B",
      description: "Comité d'achat, cycles longs, profil de client idéal et approche par comptes.",
      minutes: 100,
      lessons: [
        {
          title: "B2B et B2C : ce qui change",
          html: `<h3>Des acheteurs différents</h3>
<p>En B2B, on vend à des organisations. L'achat est rationnel, argumenté et justifié par un retour sur investissement. Mais il reste porté par des personnes avec leurs craintes et leurs ambitions.</p>
<h3>Principales différences</h3>
<ul>
<li><strong>Un comité d'achat</strong> : utilisateur, prescripteur, décideur financier, acheteur et parfois directeur général participent à la décision.</li>
<li><strong>Un cycle de vente long</strong> : de quelques semaines à plusieurs mois.</li>
<li><strong>Des montants élevés</strong> et des contrats récurrents.</li>
<li><strong>Un volume de clients plus réduit</strong>, avec une relation plus personnalisée.</li>
</ul>
<h3>Conséquence marketing</h3>
<p>Un seul message ne suffit pas : le directeur financier veut des chiffres, l'utilisateur veut la simplicité, le responsable informatique veut la sécurité. Le marketing doit fournir à chacun l'argument qui le concerne et équiper les commerciaux d'outils de persuasion.</p>`,
        },
        {
          title: "Profil de client idéal et marketing par comptes",
          html: `<h3>L'ICP</h3>
<p>Le <strong>profil de client idéal</strong> (ICP) décrit les entreprises pour lesquelles votre offre crée le plus de valeur et qui sont les plus rentables : secteur, taille, zone, problème rencontré, budget. Il s'établit en analysant vos meilleurs clients actuels.</p>
<h3>L'approche par comptes (ABM)</h3>
<p>Plutôt que d'attirer le plus de contacts possible, l'<strong>Account-Based Marketing</strong> cible une liste restreinte d'entreprises à fort potentiel et leur adresse des actions personnalisées.</p>
<ol>
<li>Dresser la liste des comptes cibles à partir de l'ICP.</li>
<li>Identifier les décideurs et influenceurs de chaque compte.</li>
<li>Créer des messages et des contenus adaptés à leur contexte.</li>
<li>Coordonner marketing et ventes sur chaque compte.</li>
</ol>
<p>L'ABM convient surtout aux offres à forte valeur et aux marchés étroits.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle caractéristique distingue le plus souvent le B2B du B2C ?",
          ["Un comité d'achat et un cycle de vente long", "Une absence totale de négociation", "Des achats toujours impulsifs", "Un seul décideur systématique"],
          0,
        ),
        sc(
          "Que décrit l'ICP ?",
          ["Le profil de l'entreprise pour laquelle l'offre crée le plus de valeur", "Le plan de communication", "L'organisation interne de l'équipe", "Le prix de l'offre"],
          0,
        ),
        vf(
          "L'ABM vise à attirer le plus grand nombre possible de contacts, sans distinction.",
          false,
          "L'ABM cible une liste restreinte de comptes à fort potentiel.",
        ),
      ],
    },
    {
      title: "Générer et qualifier des leads",
      description: "Contenu, scoring et alignement entre marketing et ventes.",
      minutes: 100,
      lessons: [
        {
          title: "Le contenu au service de la décision d'achat",
          html: `<h3>Éduquer avant de vendre</h3>
<p>Les acheteurs B2B se renseignent seuls avant de contacter un fournisseur. Le contenu utile attire ces recherches et installe la crédibilité.</p>
<h3>Un contenu par étape</h3>
<ul>
<li><strong>Prise de conscience</strong> : articles de blog, études, infographies qui aident à comprendre un problème.</li>
<li><strong>Considération</strong> : livres blancs, webinaires, guides comparatifs qui présentent des solutions.</li>
<li><strong>Décision</strong> : études de cas, démonstrations, essais gratuits, références clients.</li>
</ul>
<h3>Le principe de l'échange</h3>
<p>Un contenu de valeur peut être proposé contre des coordonnées : c'est la génération de <strong>leads</strong>. Le formulaire doit rester court : nom, e-mail professionnel, entreprise, fonction.</p>
<p>Les études de cas chiffrées (« 30 % de délai de traitement en moins ») sont particulièrement convaincantes, car elles rassurent le comité d'achat.</p>`,
        },
        {
          title: "Lead scoring et alignement ventes-marketing",
          html: `<h3>Trier les contacts</h3>
<p>Tous les leads ne se valent pas. Le <strong>lead scoring</strong> attribue des points selon deux familles de critères :</p>
<ul>
<li>L'<strong>adéquation</strong> avec l'ICP : secteur, taille, fonction du contact.</li>
<li>L'<strong>engagement</strong> : pages consultées, e-mails ouverts, contenu téléchargé, demande de démonstration.</li>
</ul>
<h3>MQL et SQL</h3>
<p>Un <strong>MQL</strong> (marketing qualified lead) a atteint le score défini par le marketing. Un <strong>SQL</strong> (sales qualified lead) a été validé par les ventes comme opportunité réelle.</p>
<h3>L'accord de service</h3>
<p>Marketing et ventes se mettent d'accord par écrit sur la définition d'un lead qualifié, les délais de rappel (par exemple 24 heures) et le retour d'information sur la qualité des leads. Sans cela, les ventes jugent les leads mauvais et le marketing juge les ventes inefficaces.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel contenu convient le mieux à l'étape de décision ?",
          ["Une étude de cas chiffrée ou une démonstration", "Une infographie générale", "Une annonce de recrutement", "Un communiqué sur le logo"],
          0,
        ),
        sc(
          "Que désigne un MQL ?",
          ["Un lead qui a atteint le score défini par le marketing", "Un client déjà facturé", "Un contrat signé", "Un fournisseur"],
          0,
        ),
        mc(
          "Quels éléments font partie des critères d'un lead scoring ?",
          ["La taille de l'entreprise", "Les e-mails ouverts", "La couleur du logo du lead", "La demande de démonstration"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Nurturing, conversion et mesure",
      description: "Entretenir les leads et piloter le pipeline.",
      minutes: 100,
      lessons: [
        {
          title: "Le nurturing par e-mail",
          html: `<h3>Rester présent jusqu'à la décision</h3>
<p>Beaucoup de leads ne sont pas prêts à acheter immédiatement. Le <strong>nurturing</strong> consiste à les accompagner avec des messages utiles et progressifs jusqu'à ce qu'ils soient mûrs pour un échange commercial.</p>
<h3>Construire une séquence</h3>
<ol>
<li><strong>Bienvenue</strong> : remercier et livrer le contenu promis.</li>
<li><strong>Éducation</strong> : deux ou trois e-mails qui aident à résoudre le problème.</li>
<li><strong>Preuve</strong> : étude de cas ou témoignage de client comparable.</li>
<li><strong>Invitation</strong> : proposer une démonstration ou un échange.</li>
</ol>
<h3>Personnaliser</h3>
<p>Adaptez la séquence au secteur, à la fonction et au comportement : un lead qui consulte la page des tarifs doit recevoir un message plus proche de la décision.</p>
<p>Respectez la fréquence (un à deux messages par semaine au maximum) et proposez toujours un lien de désinscription.</p>`,
        },
        {
          title: "Mesurer le pipeline et le coût d'acquisition",
          html: `<h3>Des indicateurs qui parlent aux dirigeants</h3>
<p>Le nombre de leads ne suffit pas : ce qui compte, c'est leur contribution au chiffre d'affaires.</p>
<ul>
<li><strong>Taux de conversion</strong> entre chaque étape : lead, MQL, SQL, opportunité, vente.</li>
<li><strong>Pipeline généré</strong> : valeur des opportunités issues du marketing.</li>
<li><strong>Durée du cycle de vente</strong> : délai entre le premier contact et la signature.</li>
<li><strong>CAC</strong> (coût d'acquisition client) : dépenses de marketing et de vente divisées par le nombre de nouveaux clients.</li>
</ul>
<h3>Exemple</h3>
<p>Avec 3 000 000 FCFA de dépenses marketing et ventes sur un trimestre et 6 nouveaux clients, le CAC est de 500 000 FCFA. Si chaque client génère 2 000 000 FCFA de marge, l'investissement est très rentable.</p>
<p>Analysez aussi les sources : certains canaux produisent beaucoup de leads, d'autres produisent moins de leads mais plus de contrats.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel est le but du nurturing ?",
          ["Accompagner des leads pas encore prêts jusqu'à la décision", "Supprimer les leads inactifs", "Baisser les prix", "Remplacer le service commercial"],
          0,
        ),
        sc(
          "3 000 000 FCFA de dépenses pour 6 nouveaux clients. Quel est le CAC ?",
          ["18 000 000 FCFA", "500 000 FCFA", "50 000 FCFA", "2 000 000 FCFA"],
          1,
        ),
        vf(
          "En B2B, il suffit de compter le nombre de leads pour juger la performance du marketing.",
          false,
          "Il faut relier les leads aux opportunités, au pipeline et aux ventes.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Pourquoi un seul message ne suffit-il pas en B2B ?",
      ["Parce que plusieurs personnes aux préoccupations différentes participent à la décision", "Parce que la publicité est interdite", "Parce que les clients n'achètent jamais", "Parce que le prix est secret"],
      0,
    ),
    sc(
      "Comment établit-on un ICP ?",
      ["En tirant des couleurs au hasard", "En analysant les meilleurs clients actuels", "En copiant le concurrent", "En interrogeant uniquement les employés"],
      1,
    ),
    sc(
      "Quel contenu est adapté à la phase de considération ?",
      ["Un livre blanc ou un webinaire", "Un devis signé", "Une facture", "Une invitation à un mariage"],
      0,
    ),
    mc(
      "Quels critères relèvent de l'engagement d'un lead ?",
      ["E-mails ouverts", "Pages consultées", "Secteur de l'entreprise", "Contenu téléchargé"],
      [0, 1, 3],
      "Le secteur est un critère d'adéquation avec l'ICP.",
    ),
    sc(
      "Que valide un SQL ?",
      ["Que les ventes jugent le lead comme une opportunité réelle", "Que le lead est inscrit à une newsletter", "Que le lead a visité le site une fois", "Que le lead est un concurrent"],
      0,
    ),
    vf(
      "Un accord écrit entre marketing et ventes précise la définition d'un lead qualifié et les délais de rappel.",
      true,
    ),
    sc(
      "Pour une séquence de nurturing, quel message place-t-on après l'éducation ?",
      ["Une preuve par étude de cas", "La désinscription forcée", "Une remise de 90 %", "Un message de bienvenue"],
      0,
    ),
    sc(
      "Avec 2 400 000 FCFA de dépenses de marketing et de vente et 4 nouveaux clients, quel est le CAC ?",
      ["600 000 FCFA", "96 000 FCFA", "9 600 000 FCFA", "240 000 FCFA"],
      0,
    ),
  ],
};

const MARKETING_MOBILE: SeedCourse = {
  title: "Marketing mobile : SMS, WhatsApp et applications",
  subtitle: "Toucher des clients qui vivent sur leur téléphone, avec des outils simples et peu coûteux",
  description:
    "Dans de nombreux pays africains, le téléphone est le premier écran et souvent le seul. Cette formation montre comment concevoir une expérience adaptée au mobile, mener des campagnes SMS et WhatsApp dans le respect du consentement, puis suivre les résultats d'une application.",
  category: "Marketing",
  level: "beginner",
  minutes: 210,
  price: 0,
  objectives: [
    "Décrire les usages mobiles et le rôle du paiement mobile dans le comportement d'achat",
    "Vérifier qu'un site est rapide et lisible sur un petit écran",
    "Mener une campagne SMS en respectant le consentement",
    "Utiliser WhatsApp Business pour vendre et fidéliser",
    "Suivre les principaux indicateurs d'une campagne mobile",
  ],
  requirements: ["Savoir utiliser un smartphone", "Avoir une activité ou un projet à promouvoir"],
  modules: [
    {
      title: "Comprendre l'usage mobile",
      description: "Un public connecté par téléphone et une expérience pensée pour le petit écran.",
      minutes: 70,
      lessons: [
        {
          title: "Le mobile d'abord",
          html: `<h3>Un téléphone, mille usages</h3>
<p>Pour une grande partie de la population africaine, le téléphone est le principal moyen d'accéder à Internet. On y consulte les réseaux sociaux, on discute, on regarde des vidéos, on compare des prix et on paie. La démarche <strong>mobile first</strong> consiste à concevoir d'abord pour le mobile, puis à adapter aux écrans plus grands.</p>
<h3>Des contraintes à intégrer</h3>
<ul>
<li><strong>Le coût des données</strong> : les clients économisent leurs mégaoctets, évitez les vidéos lourdes.</li>
<li><strong>La qualité du réseau</strong> : la connexion peut être lente ou intermittente.</li>
<li><strong>La diversité des appareils</strong> : écrans et mémoires très variés.</li>
</ul>
<h3>Le paiement mobile</h3>
<p>Les services de mobile money permettent de payer sans compte bancaire. Proposer ce mode de paiement réduit un frein majeur à l'achat en ligne, car le client n'a pas besoin d'une carte bancaire.</p>`,
        },
        {
          title: "Un site rapide et lisible sur mobile",
          html: `<h3>Chaque seconde compte</h3>
<p>Un visiteur qui attend trop longtemps quitte la page. Sur mobile, avec une connexion moyenne, la vitesse est un critère décisif de conversion.</p>
<h3>Principes d'un site adapté</h3>
<ul>
<li><strong>Responsive</strong> : la mise en page s'adapte automatiquement à la largeur de l'écran.</li>
<li><strong>Images légères</strong> : compressées et aux dimensions utiles.</li>
<li><strong>Texte lisible</strong> sans zoom, avec des boutons assez grands pour le pouce.</li>
<li><strong>Formulaires courts</strong> : saisir au clavier mobile est pénible.</li>
<li><strong>Appel à l'action visible</strong> : bouton « Appeler » ou « Écrire sur WhatsApp » en un clic.</li>
</ul>
<h3>Tester</h3>
<p>Ouvrez votre site sur un téléphone d'entrée de gamme avec une connexion moyenne. Si l'expérience est pénible pour vous, elle l'est pour vos clients.</p>
<p>Des outils gratuits comme PageSpeed Insights de Google mesurent la vitesse et proposent des corrections.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie l'approche « mobile first » ?",
          ["Concevoir d'abord pour le mobile puis adapter aux grands écrans", "Vendre uniquement des téléphones", "Interdire l'ordinateur", "Utiliser uniquement des SMS"],
          0,
        ),
        sc(
          "Pourquoi proposer le paiement par mobile money ?",
          ["Il supprime le besoin d'une carte bancaire pour le client", "Il augmente les taxes", "Il rend le site plus lourd", "Il remplace le produit"],
          0,
        ),
        mc(
          "Quels éléments améliorent l'expérience d'un site sur mobile ?",
          ["Images compressées", "Boutons assez grands", "Formulaires très longs", "Mise en page responsive"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "SMS et WhatsApp",
      description: "Canaux directs, personnels et respectueux du consentement.",
      minutes: 75,
      lessons: [
        {
          title: "Le SMS marketing",
          html: `<h3>Atteindre tout le monde</h3>
<p>Le SMS fonctionne sur tous les téléphones, sans connexion Internet. Son taux de lecture est très élevé, ce qui en fait un canal puissant pour des messages courts et urgents.</p>
<h3>Bonnes pratiques</h3>
<ul>
<li><strong>Consentement</strong> : n'envoyer qu'aux personnes qui ont accepté de recevoir des messages commerciaux et offrir un moyen simple de se désabonner.</li>
<li><strong>Message court</strong> : 160 caractères pour un SMS standard ; dire qui écrit, l'offre et la marche à suivre.</li>
<li><strong>Appel à l'action unique</strong> : un code, un numéro ou un lien.</li>
<li><strong>Bon moment</strong> : éviter la nuit et les heures de repos.</li>
<li><strong>Personnalisation</strong> : le prénom et une offre liée à l'historique d'achat.</li>
</ul>
<h3>Cas d'usage</h3>
<p>Rappel de rendez-vous, confirmation de livraison, annonce d'une vente limitée, code de réduction pour un anniversaire.</p>
<p>Limitez la fréquence : un client submergé de messages se désabonne.</p>`,
        },
        {
          title: "WhatsApp Business pour vendre et fidéliser",
          html: `<h3>Là où sont les clients</h3>
<p>WhatsApp est l'application de messagerie la plus utilisée dans beaucoup de pays africains. L'application <strong>WhatsApp Business</strong>, gratuite, est destinée aux petites entreprises.</p>
<h3>Fonctions utiles</h3>
<ul>
<li><strong>Profil professionnel</strong> : adresse, horaires, description, site web.</li>
<li><strong>Catalogue</strong> : présenter produits et prix directement dans l'application.</li>
<li><strong>Réponses rapides</strong> : enregistrer les réponses aux questions fréquentes.</li>
<li><strong>Message d'accueil et d'absence</strong> automatiques.</li>
<li><strong>Étiquettes</strong> pour classer les contacts (nouveau client, commande en cours, payé).</li>
</ul>
<h3>Règles d'usage</h3>
<ol>
<li>Demander l'accord avant d'ajouter une personne à une liste de diffusion.</li>
<li>Répondre vite et poliment : la conversation est un service client.</li>
<li>Ne pas envoyer de messages de masse non sollicités, sous peine de signalements et de blocage du compte.</li>
</ol>
<p>Le lien « Cliquer pour discuter » peut être placé sur votre site, vos publicités et vos cartes de visite.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel est un avantage majeur du SMS marketing ?",
          ["Il nécessite une connexion Internet rapide", "Il fonctionne sans Internet sur tous les téléphones", "Il est limité aux smartphones haut de gamme", "Il ne peut pas être personnalisé"],
          1,
        ),
        sc(
          "Quelle fonction de WhatsApp Business permet de présenter des produits et leurs prix ?",
          ["Le catalogue", "Le statut vocal", "La sauvegarde", "Le groupe familial"],
          0,
        ),
        vf(
          "Il est conseillé d'envoyer des SMS commerciaux sans demander l'accord des destinataires.",
          false,
          "Le consentement préalable et la possibilité de se désabonner sont indispensables.",
        ),
      ],
    },
    {
      title: "Applications et mesure",
      description: "Notifications, rétention d'une application et indicateurs de campagne.",
      minutes: 65,
      lessons: [
        {
          title: "Notifications push et rétention d'une application",
          html: `<h3>Installer ne suffit pas</h3>
<p>Beaucoup d'applications sont supprimées après peu de jours d'usage. Le défi n'est pas seulement de faire installer, mais de faire utiliser.</p>
<h3>Les notifications push</h3>
<p>Ce sont des messages affichés sur l'écran du téléphone, sans ouvrir l'application. Bien utilisées, elles ramènent l'utilisateur vers un contenu utile.</p>
<ul>
<li><strong>Pertinentes</strong> : liées à l'activité ou aux préférences de la personne.</li>
<li><strong>Opportunes</strong> : au bon moment, pas pendant la nuit.</li>
<li><strong>Peu fréquentes</strong> : trop de notifications poussent à les désactiver, voire à désinstaller.</li>
<li><strong>Actionnables</strong> : un lien direct vers l'action attendue.</li>
</ul>
<h3>Accompagner le démarrage</h3>
<p>Les premiers jours sont décisifs. Un accueil guidé, une première réussite rapide et un petit avantage de bienvenue augmentent nettement la proportion d'utilisateurs qui restent.</p>
<p>Demandez l'autorisation d'envoyer des notifications au moment où l'utilisateur en voit l'intérêt.</p>`,
        },
        {
          title: "Mesurer une campagne mobile",
          html: `<h3>Les indicateurs à suivre</h3>
<ul>
<li><strong>Taux de livraison</strong> : part des messages effectivement reçus.</li>
<li><strong>Taux de clic</strong> : part des destinataires qui cliquent sur le lien.</li>
<li><strong>Taux de conversion</strong> : part qui réalise l'action visée (achat, inscription).</li>
<li><strong>Taux de désabonnement</strong> : signal de saturation ou de mauvais ciblage.</li>
<li><strong>Coût par installation</strong> (CPI) pour une application : dépense publicitaire divisée par le nombre d'installations.</li>
</ul>
<h3>Exemple de calcul</h3>
<p>Une campagne SMS part vers 2 000 clients. 1 900 messages sont livrés, 190 personnes cliquent et 38 commandent. Taux de livraison : 95 %. Taux de clic : 10 % des messages livrés. Taux de conversion : 20 % des clics.</p>
<h3>Utiliser les résultats</h3>
<p>Testez deux versions d'un message sur de petits groupes, gardez la meilleure et comparez le chiffre d'affaires généré au coût d'envoi.</p>
<p>Utilisez des codes promotionnels ou des liens suivis pour relier chaque vente à la campagne.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel risque comporte l'envoi de trop nombreuses notifications push ?",
          ["Les utilisateurs les désactivent ou désinstallent l'application", "Elles deviennent gratuites", "Elles améliorent toujours l'engagement", "Elles remplacent la publicité"],
          0,
        ),
        sc(
          "Une campagne vise 2 000 clients, 1 900 messages sont livrés. Quel est le taux de livraison ?",
          ["19 %", "90 %", "95 %", "100 %"],
          2,
        ),
        sc(
          "Que mesure le coût par installation (CPI) ?",
          ["La dépense publicitaire divisée par le nombre d'installations", "Le prix de l'application", "Le salaire d'un développeur", "Le coût des données de l'utilisateur"],
          0,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Pourquoi éviter les vidéos très lourdes dans une communication mobile ?",
      ["Les clients paient leurs données et la connexion peut être lente", "Elles sont interdites par la loi", "Elles sont toujours trop courtes", "Elles ne s'ouvrent jamais"],
      0,
    ),
    sc(
      "Quel élément facilite un achat pour un client sans carte bancaire ?",
      ["Le paiement par mobile money", "L'obligation de se déplacer", "Un chèque", "Un virement international"],
      0,
    ),
    mc(
      "Quels éléments améliorent la performance d'un site mobile ?",
      ["Images compressées", "Bouton d'appel visible", "Texte minuscule", "Chargement rapide"],
      [0, 1, 3],
    ),
    sc(
      "Combien de caractères comporte un SMS standard ?",
      ["60", "160", "500", "1 000"],
      1,
    ),
    sc(
      "Parmi ces fonctions, laquelle permet d'enregistrer des réponses aux questions fréquentes dans WhatsApp Business ?",
      ["Réponses rapides", "Mode avion", "Verrouillage de l'écran", "Mode sombre"],
      0,
    ),
    vf(
      "Demander l'accord avant d'ajouter une personne à une liste de diffusion WhatsApp est une bonne pratique.",
      true,
    ),
    sc(
      "Une campagne SMS livre 1 000 messages et obtient 100 clics. Quel est le taux de clic ?",
      ["1 %", "10 %", "100 %", "0,1 %"],
      1,
    ),
    sc(
      "Pour relier une vente à une campagne, que peut-on utiliser ?",
      ["Un code promotionnel ou un lien suivi", "Aucun repère", "Le hasard", "Le nombre d'employés"],
      0,
    ),
  ],
};

const MARKETING_SERVICES: SeedCourse = {
  title: "Marketing des services et expérience client",
  subtitle: "Rendre tangible l'intangible, mesurer la qualité perçue et gérer la capacité",
  description:
    "Vendre un service est très différent de vendre un objet : on ne peut ni le toucher, ni le stocker, ni le tester à l'avance. Cette formation présente les spécificités des services, le modèle SERVQUAL de la qualité perçue, la cartographie du parcours client et la gestion de la capacité.",
  category: "Marketing",
  level: "intermediate",
  minutes: 210,
  price: 15500,
  objectives: [
    "Citer les quatre caractéristiques fondamentales d'un service",
    "Rendre un service tangible grâce aux preuves matérielles",
    "Décrire les cinq dimensions de la qualité perçue du modèle SERVQUAL",
    "Cartographier un parcours client et repérer les moments de vérité",
    "Gérer la périssabilité par la réservation et la modulation de la demande",
  ],
  requirements: ["Notions de base en marketing", "Avoir une activité de service ou un projet de service"],
  modules: [
    {
      title: "Ce qui rend les services spécifiques",
      description: "Quatre caractéristiques et leurs conséquences sur le marketing.",
      minutes: 70,
      lessons: [
        {
          title: "Les quatre caractéristiques des services",
          html: `<h3>Des offres qu'on ne peut pas toucher</h3>
<p>Un coiffeur, une banque, une école ou un transporteur vendent des services. Ils partagent quatre caractéristiques qui compliquent leur marketing.</p>
<ul>
<li><strong>Intangibilité</strong> : le client ne peut ni voir ni toucher le service avant l'achat. Il doit faire confiance.</li>
<li><strong>Inséparabilité</strong> : production et consommation sont simultanées ; le client est présent et le prestataire fait partie du service.</li>
<li><strong>Variabilité</strong> : la qualité dépend de qui délivre le service, du moment et du lieu.</li>
<li><strong>Périssabilité</strong> : un service ne se stocke pas. Un siège d'avion vide ou un créneau de rendez-vous inutilisé est une recette perdue.</li>
</ul>
<h3>Conséquences</h3>
<p>Il faut rassurer le client, former les équipes de contact, standardiser les processus et gérer l'équilibre entre capacité et demande.</p>`,
        },
        {
          title: "Rendre le service tangible",
          html: `<h3>Donner des indices visibles</h3>
<p>Comme le client ne peut pas évaluer le service à l'avance, il juge à partir d'indices matériels. Le marketing des services s'attache à rendre ces indices cohérents avec la promesse.</p>
<h3>Les preuves matérielles</h3>
<ul>
<li>Les <strong>locaux</strong> : propreté, signalétique, confort, décoration.</li>
<li>Les <strong>personnes</strong> : tenue, accueil, identification (badge, uniforme).</li>
<li>Les <strong>documents</strong> : devis clair, facture soignée, carte de visite, rapport.</li>
<li>Le <strong>site web</strong> et les réseaux sociaux : avis, photos, présentation des équipes.</li>
<li>Les <strong>garanties</strong> et certifications qui rassurent.</li>
</ul>
<h3>Autres leviers de réassurance</h3>
<p>Les témoignages et avis de clients, les essais ou séances de découverte, et les engagements formels (« remboursé si non satisfait ») réduisent le risque perçu.</p>
<p>Un cabinet d'avocats qui reçoit dans un local négligé envoie un signal contradictoire avec sa promesse de rigueur.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle caractéristique signifie qu'un service ne peut pas être stocké ?",
          ["Intangibilité", "Inséparabilité", "Variabilité", "Périssabilité"],
          3,
        ),
        sc(
          "Quelle caractéristique signifie que la qualité varie selon la personne qui délivre le service ?",
          ["Variabilité", "Périssabilité", "Intangibilité", "Standardisation"],
          0,
        ),
        mc(
          "Quels éléments sont des preuves matérielles d'un service ?",
          ["Les locaux", "La tenue du personnel", "Le cours de l'or", "Les documents remis au client"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Mesurer la qualité perçue",
      description: "Le modèle SERVQUAL et les écarts entre attentes et perception.",
      minutes: 70,
      lessons: [
        {
          title: "Les cinq dimensions de SERVQUAL",
          html: `<h3>Comment les clients jugent la qualité</h3>
<p>Le modèle <strong>SERVQUAL</strong>, proposé par Parasuraman, Zeithaml et Berry, identifie cinq dimensions par lesquelles un client évalue un service.</p>
<ol>
<li><strong>Fiabilité</strong> : réaliser le service promis, correctement, du premier coup.</li>
<li><strong>Serviabilité</strong> (réactivité) : disponibilité et rapidité pour aider le client.</li>
<li><strong>Assurance</strong> : compétence, courtoisie et capacité à inspirer confiance.</li>
<li><strong>Empathie</strong> : attention individualisée portée à chaque client.</li>
<li><strong>Éléments tangibles</strong> : locaux, équipements, apparence du personnel.</li>
</ol>
<h3>Quelle dimension pèse le plus ?</h3>
<p>Les études montrent que la <strong>fiabilité</strong> est généralement jugée la plus importante : un service livré en retard ou mal exécuté ne se rattrape pas par un sourire.</p>
<p>Un questionnaire demande aux clients de noter chaque dimension selon leurs attentes et selon ce qu'ils ont perçu.</p>`,
        },
        {
          title: "Le modèle des écarts",
          html: `<h3>Attentes et perception</h3>
<p>La satisfaction résulte de la comparaison entre ce que le client <strong>attendait</strong> et ce qu'il <strong>a perçu</strong>. Si la perception est inférieure à l'attente, le client est déçu ; si elle est supérieure, il est enthousiaste.</p>
<h3>Les écarts à surveiller</h3>
<ul>
<li>Écart entre les attentes des clients et la perception qu'en a la direction.</li>
<li>Écart entre cette perception et les normes de qualité définies.</li>
<li>Écart entre les normes et la prestation réellement délivrée.</li>
<li>Écart entre la prestation et ce qui a été promis dans la communication.</li>
</ul>
<h3>Agir</h3>
<p>Pour réduire ces écarts : écouter régulièrement les clients, fixer des normes précises (délai maximum d'attente), former les équipes et ne pas promettre plus que ce que l'on peut tenir.</p>
<blockquote>Promettre peu et livrer beaucoup vaut mieux que l'inverse.</blockquote>`,
        },
      ],
      quiz: [
        sc(
          "Quelle dimension de SERVQUAL correspond à réaliser correctement le service promis ?",
          ["Fiabilité", "Empathie", "Éléments tangibles", "Assurance"],
          0,
        ),
        sc(
          "Un client est déçu lorsque...",
          ["La perception est supérieure à l'attente", "La perception est inférieure à l'attente", "L'attente est nulle", "Le service est gratuit"],
          1,
        ),
        vf(
          "Selon les études sur SERVQUAL, la fiabilité est généralement jugée la dimension la plus importante.",
          true,
        ),
      ],
    },
    {
      title: "Parcours, capacité et expérience",
      description: "Moments de vérité, blueprint et gestion de la demande.",
      minutes: 70,
      lessons: [
        {
          title: "Parcours client et moments de vérité",
          html: `<h3>Voir le service avec les yeux du client</h3>
<p>Le <strong>parcours client</strong> décrit toutes les étapes que traverse un client, de la découverte à l'après-service. Pour un restaurant : réservation, accueil, commande, repas, addition, départ, avis en ligne.</p>
<h3>Les moments de vérité</h3>
<p>Un <strong>moment de vérité</strong> est un contact où le client forme ou modifie son opinion : l'accueil, la réponse à une réclamation, le règlement. Une mauvaise expérience à un moment de vérité peut annuler le reste.</p>
<h3>Le blueprint de service</h3>
<p>Le <strong>service blueprint</strong> est un schéma qui représente en parallèle :</p>
<ul>
<li>Les actions visibles du client.</li>
<li>Les actions du personnel en contact (partie visible).</li>
<li>Les processus de soutien, invisibles pour le client.</li>
</ul>
<p>Il permet de repérer les points d'attente, les ruptures et les pistes d'amélioration.</p>
<p>Un parcours peut être testé en jouant le rôle d'un client mystère.</p>`,
        },
        {
          title: "Gérer capacité, demande et récupération",
          html: `<h3>Équilibrer offre et demande</h3>
<p>Comme un service ne se stocke pas, une entreprise doit ajuster sa capacité (places, personnel, créneaux) à une demande variable.</p>
<h3>Agir sur la demande</h3>
<ul>
<li><strong>Tarifs différenciés</strong> : prix réduits en heures creuses.</li>
<li><strong>Réservation</strong> : lisser l'affluence et garantir l'occupation.</li>
<li><strong>Services complémentaires</strong> pour occuper les clients qui attendent.</li>
</ul>
<h3>Agir sur la capacité</h3>
<ul>
<li>Personnel à temps partiel ou renforts en période de pointe.</li>
<li>Libre-service ou outils numériques pour absorber des volumes.</li>
</ul>
<h3>La récupération de service</h3>
<p>Quand une erreur survient, une réponse rapide, sincère et généreuse peut transformer un client mécontent en client fidèle. C'est le <strong>paradoxe de la récupération</strong> : un incident bien traité peut renforcer la confiance.</p>
<ol>
<li>S'excuser sincèrement.</li>
<li>Réparer rapidement.</li>
<li>Compenser si nécessaire.</li>
</ol>`,
        },
      ],
      quiz: [
        sc(
          "Qu'est-ce qu'un moment de vérité ?",
          ["Un contact où le client forme ou modifie son opinion", "Un audit financier", "Un tarif spécial", "Une photo de l'équipe"],
          0,
        ),
        sc(
          "Quel levier agit sur la demande plutôt que sur la capacité ?",
          ["Renforts de personnel temporaire", "Tarifs réduits en heures creuses", "Outils de libre-service", "Embauches à temps partiel"],
          1,
        ),
        mc(
          "Quelles étapes composent une bonne récupération de service ?",
          ["S'excuser sincèrement", "Réparer rapidement", "Ignorer la réclamation", "Compenser si nécessaire"],
          [0, 1, 3],
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Une salle de cinéma vide pendant une séance illustre quelle caractéristique ?",
      ["La périssabilité", "La variabilité", "L'inséparabilité", "L'intangibilité"],
      0,
    ),
    sc(
      "Pourquoi un client juge-t-il un service sur des indices matériels ?",
      ["Parce qu'il ne peut pas le toucher ni le tester avant l'achat", "Parce qu'il n'aime pas les services", "Parce que la loi l'y oblige", "Parce que les prix sont fixes"],
      0,
    ),
    mc(
      "Quelles dimensions appartiennent au modèle SERVQUAL ?",
      ["Fiabilité", "Empathie", "Assurance", "Rentabilité"],
      [0, 1, 2],
    ),
    vf(
      "Si la perception du service dépasse l'attente, le client est généralement satisfait.",
      true,
    ),
    sc(
      "Quel outil représente en parallèle actions visibles et processus de soutien invisibles ?",
      ["Le service blueprint", "Le bilan comptable", "Le tableau de stock", "La carte perceptuelle"],
      0,
    ),
    sc(
      "Un coiffeur applique des tarifs réduits le mardi matin. Il agit sur...",
      ["La demande", "Le logo", "Le stock de matières premières", "La couleur des murs"],
      0,
    ),
    sc(
      "Qu'indique le paradoxe de la récupération de service ?",
      ["Un incident bien traité peut renforcer la confiance du client", "Les incidents ne doivent jamais être traités", "Les clients oublient toujours les problèmes", "Plus d'erreurs donnent plus de satisfaction"],
      0,
    ),
    sc(
      "Quelle pratique réduit l'écart entre promesse et prestation ?",
      ["Promettre uniquement ce que l'on peut tenir", "Exagérer les délais annoncés", "Supprimer les normes", "Éviter les clients"],
      0,
    ),
  ],
};

const ROI_MARKETING: SeedCourse = {
  title: "Mesurer le ROI marketing et piloter ses KPI",
  subtitle: "ROI, ROAS, CAC, CLV, attribution et tests d'incrémentalité pour arbitrer son budget",
  description:
    "Cette formation avancée montre comment relier chaque dépense marketing à un résultat financier. Vous maîtriserez les formules de ROI et de ROAS, le rapport entre valeur vie client et coût d'acquisition, les modèles d'attribution, la construction d'un tableau de bord et les tests avec groupe témoin.",
  category: "Marketing",
  level: "advanced",
  minutes: 270,
  price: 30000,
  compareAtPrice: 38000,
  objectives: [
    "Calculer un ROI et un ROAS et interpréter leurs différences",
    "Distinguer indicateurs de vanité et indicateurs actionnables",
    "Calculer le CAC, la CLV et le délai de récupération",
    "Comparer les principaux modèles d'attribution",
    "Construire un tableau de bord et une cadence de pilotage",
    "Mesurer l'effet réel d'une campagne avec un groupe témoin",
  ],
  requirements: ["Notions de marketing et de gestion", "Aisance avec les formules et les tableurs"],
  modules: [
    {
      title: "Les bases de la mesure",
      description: "ROI, ROAS et choix d'indicateurs pertinents.",
      minutes: 90,
      lessons: [
        {
          title: "ROI et ROAS",
          html: `<h3>Deux ratios, deux questions</h3>
<p>Le <strong>ROI</strong> (retour sur investissement) mesure le profit généré par rapport à la dépense :</p>
<blockquote>ROI = (gain généré - coût) / coût x 100</blockquote>
<p>Exemple : une campagne coûte 200 000 FCFA et génère 350 000 FCFA de marge. ROI = (350 000 - 200 000) / 200 000 = 75 %.</p>
<p>Le <strong>ROAS</strong> (retour sur dépenses publicitaires) rapporte le chiffre d'affaires à la dépense publicitaire :</p>
<blockquote>ROAS = chiffre d'affaires / dépense publicitaire</blockquote>
<p>Avec 800 000 FCFA de ventes pour 200 000 FCFA de publicité, le ROAS est de 4.</p>
<h3>Ne pas les confondre</h3>
<p>Le ROAS ignore la marge : un ROAS de 4 est mauvais si la marge n'est que de 20 %, puisque 800 000 x 20 % = 160 000 FCFA de marge pour 200 000 FCFA dépensés. Le ROI, calculé sur la marge, est le plus fiable pour décider.</p>`,
        },
        {
          title: "Indicateurs de vanité et indicateurs actionnables",
          html: `<h3>Mesurer ce qui compte</h3>
<p>Un <strong>indicateur de vanité</strong> flatte mais n'aide pas à décider : nombre de mentions « j'aime », abonnés, impressions. Un <strong>indicateur actionnable</strong> relie un résultat à une action que l'on peut modifier : taux de conversion, coût par lead, chiffre d'affaires par canal.</p>
<h3>Une hiérarchie d'indicateurs</h3>
<ul>
<li><strong>Objectif d'entreprise</strong> : chiffre d'affaires, marge, nombre de clients.</li>
<li><strong>Indicateurs de résultat</strong> : ventes, leads qualifiés, clients actifs.</li>
<li><strong>Indicateurs de pilotage</strong> : trafic qualifié, taux de clic, taux de conversion.</li>
</ul>
<h3>Un bon KPI est</h3>
<ol>
<li>Lié à un objectif précis.</li>
<li>Mesurable de façon fiable et régulière.</li>
<li>Comparable dans le temps (base et cible chiffrées).</li>
<li>Attribué à un responsable.</li>
</ol>
<p>Limitez-vous à quelques indicateurs : trop de chiffres noient l'information.</p>`,
        },
      ],
      quiz: [
        sc(
          "Une campagne coûte 200 000 FCFA et génère 350 000 FCFA de marge. Quel est le ROI ?",
          ["25 %", "57 %", "75 %", "175 %"],
          2,
        ),
        sc(
          "800 000 FCFA de ventes pour 200 000 FCFA de publicité. Quel est le ROAS ?",
          ["0,25", "2", "4", "6"],
          2,
        ),
        vf(
          "Le ROAS tient compte de la marge réalisée sur les ventes.",
          false,
          "Le ROAS rapporte le chiffre d'affaires à la dépense, sans considérer la marge.",
        ),
      ],
    },
    {
      title: "Coûts, valeur et attribution",
      description: "CAC, CLV, délai de récupération et modèles d'attribution.",
      minutes: 95,
      lessons: [
        {
          title: "CAC, CLV et délai de récupération",
          html: `<h3>Le coût d'acquisition</h3>
<p>Le <strong>CAC</strong> est la dépense totale de marketing et de vente pour acquérir de nouveaux clients, divisée par leur nombre. Avec 1 500 000 FCFA pour 50 clients, le CAC est de 30 000 FCFA.</p>
<h3>Le rapport CLV / CAC</h3>
<p>Un client rapporte 90 000 FCFA de marge sur sa vie (CLV) pour un CAC de 30 000 : le rapport est de 3. Un rapport proche de <strong>3 ou plus</strong> est souvent considéré comme sain ; inférieur à 1, on perd de l'argent sur chaque client acquis.</p>
<h3>Le délai de récupération</h3>
<p>C'est le temps nécessaire pour que la marge d'un client couvre son CAC. Avec une marge mensuelle de 5 000 FCFA et un CAC de 30 000 FCFA, il faut 6 mois.</p>
<ul>
<li>Un délai court libère de la trésorerie pour réinvestir.</li>
<li>Un délai long exige un financement et un risque plus élevé.</li>
</ul>`,
        },
        {
          title: "Les modèles d'attribution",
          html: `<h3>À qui revient la vente ?</h3>
<p>Un client voit souvent plusieurs points de contact avant d'acheter : publicité sur les réseaux, recherche, e-mail, visite en boutique. L'<strong>attribution</strong> répartit le mérite de la vente entre ces canaux.</p>
<h3>Principaux modèles</h3>
<ul>
<li><strong>Dernier clic</strong> : tout le mérite au dernier contact. Simple, mais favorise les canaux de fin de parcours.</li>
<li><strong>Premier clic</strong> : tout le mérite au premier contact, qui valorise la découverte.</li>
<li><strong>Linéaire</strong> : mérite réparti à parts égales.</li>
<li><strong>En position</strong> : plus de poids au premier et au dernier contact, le reste au milieu.</li>
<li><strong>Fondé sur les données</strong> : un algorithme estime la contribution réelle de chaque canal.</li>
</ul>
<h3>Précautions</h3>
<p>Aucun modèle n'est parfait. Comparez plusieurs modèles pour repérer les canaux sous-estimés, et ne coupez pas un canal de découverte simplement parce qu'il vend peu au dernier clic.</p>`,
        },
      ],
      quiz: [
        sc(
          "1 500 000 FCFA dépensés pour 50 nouveaux clients. Quel est le CAC ?",
          ["3 000 FCFA", "30 000 FCFA", "75 000 000 FCFA", "300 000 FCFA"],
          1,
        ),
        sc(
          "Une CLV de 90 000 FCFA pour un CAC de 30 000 FCFA donne un rapport CLV/CAC de...",
          ["0,33", "1", "3", "30"],
          2,
        ),
        sc(
          "Quel modèle d'attribution donne tout le mérite au dernier contact avant l'achat ?",
          ["Le dernier clic", "Le premier clic", "Le linéaire", "Le modèle en position"],
          0,
        ),
      ],
    },
    {
      title: "Piloter et prouver l'effet",
      description: "Tableau de bord, groupe témoin et arbitrage budgétaire.",
      minutes: 85,
      lessons: [
        {
          title: "Tableau de bord et cadence de pilotage",
          html: `<h3>Un seul écran pour décider</h3>
<p>Un <strong>tableau de bord</strong> rassemble les indicateurs essentiels, avec leur objectif et leur évolution. Il doit permettre de répondre à trois questions : où en sommes-nous, pourquoi, et que faisons-nous ?</p>
<h3>Composition</h3>
<ul>
<li>Cinq à dix indicateurs maximum, regroupés par objectif.</li>
<li>Comparaison avec l'objectif et avec la période précédente.</li>
<li>Découpage par canal, campagne ou segment.</li>
<li>Alertes lorsqu'un indicateur sort d'une plage acceptable.</li>
</ul>
<h3>La cadence</h3>
<ol>
<li><strong>Hebdomadaire</strong> : indicateurs de pilotage et ajustements rapides.</li>
<li><strong>Mensuelle</strong> : résultats par canal et arbitrage du budget.</li>
<li><strong>Trimestrielle</strong> : stratégie, ROI global et objectifs.</li>
</ol>
<p>Documentez les décisions prises à partir des chiffres : sans action, le tableau de bord n'est qu'un décor.</p>`,
        },
        {
          title: "Prouver l'effet avec un groupe témoin",
          html: `<h3>Corrélation n'est pas causalité</h3>
<p>Les ventes ont augmenté pendant la campagne : est-ce grâce à elle ? Peut-être aurait-il y avoir eu cette hausse de toute façon (saison, fête, bouche-à-oreille). L'<strong>incrémentalité</strong> mesure les ventes réellement dues à l'action marketing.</p>
<h3>La méthode du groupe témoin</h3>
<ol>
<li>Diviser au hasard une population comparable en deux groupes.</li>
<li>Exposer un groupe à la campagne ; l'autre (le <strong>groupe témoin</strong>) n'est pas exposé.</li>
<li>Comparer les résultats après la période.</li>
</ol>
<p>Exemple : 5 % du groupe exposé achète contre 3 % du groupe témoin. L'effet incrémental est de 2 points, soit 40 % des achats du groupe exposé attribuables à la campagne.</p>
<p>On peut aussi comparer deux zones géographiques similaires, dont une seule reçoit la campagne. Cette méthode évite de surévaluer l'effet d'un canal qui capte des ventes qui auraient eu lieu de toute façon.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle fréquence est adaptée au suivi des indicateurs de pilotage et aux ajustements rapides ?",
          ["Hebdomadaire", "Décennale", "Annuelle seulement", "Jamais"],
          0,
        ),
        sc(
          "5 % du groupe exposé achète contre 3 % du groupe témoin. Quel est l'effet incrémental en points ?",
          ["2 points", "3 points", "5 points", "8 points"],
          0,
        ),
        mc(
          "Quels éléments composent un bon tableau de bord marketing ?",
          ["Objectifs chiffrés", "Comparaison avec la période précédente", "Cent indicateurs sans hiérarchie", "Alertes sur les écarts"],
          [0, 1, 3],
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quelle formule correspond au ROI ?",
      ["(gain - coût) / coût", "chiffre d'affaires / coût", "coût / gain", "gain + coût"],
      0,
    ),
    sc(
      "Pourquoi le ROAS peut-il tromper ?",
      ["Il ignore la marge réalisée", "Il inclut la marge", "Il ne s'applique qu'aux entreprises publiques", "Il est toujours négatif"],
      0,
    ),
    sc(
      "Lequel de ces indicateurs est de vanité ?",
      ["Le nombre de mentions j'aime", "Le taux de conversion", "Le coût par lead", "Le chiffre d'affaires par canal"],
      0,
    ),
    sc(
      "Avec 1 200 000 FCFA dépensés pour 40 clients, que vaut le CAC ?",
      ["3 000 FCFA", "30 000 FCFA", "48 000 000 FCFA", "300 000 FCFA"],
      1,
    ),
    sc(
      "Un CAC de 30 000 FCFA et une marge mensuelle de 5 000 FCFA par client donnent un délai de récupération de...",
      ["3 mois", "5 mois", "6 mois", "30 mois"],
      2,
    ),
    mc(
      "Quels modèles sont des modèles d'attribution ?",
      ["Dernier clic", "Premier clic", "Linéaire", "Bilan comptable"],
      [0, 1, 2],
    ),
    vf(
      "Un groupe témoin permet d'estimer l'effet réellement dû à une campagne.",
      true,
    ),
    sc(
      "Pourquoi ne faut-il pas couper un canal de découverte qui vend peu au dernier clic ?",
      ["Il peut contribuer au début du parcours d'achat", "Il est gratuit", "Il est obligatoire", "Il n'a aucun effet"],
      0,
    ),
  ],
};

export const MKT_3_COURSES: SeedCourse[] = [
  ETUDE_MARCHE,
  PERSONAS,
  POSITIONNEMENT,
  PRICING,
  MARKETING_MIX,
  CRM_FIDELISATION,
  GROWTH_HACKING,
  MARKETING_B2B,
  MARKETING_MOBILE,
  MARKETING_SERVICES,
  ROI_MARKETING,
];
