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

const RATIOS: SeedCourse = {
  title: "Analyse financière par les ratios",
  subtitle: "Diagnostiquer la santé d'une entreprise à partir de quelques indicateurs clés",
  description:
    "Apprenez à calculer et à interpréter les principaux ratios de structure, de liquidité, de rentabilité et d'activité. Vous saurez comparer une entreprise à son secteur et formuler un diagnostic argumenté.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 270,
  price: 18000,
  compareAtPrice: 24000,
  objectives: [
    "Calculer les ratios de liquidité et d'endettement d'une entreprise",
    "Interpréter un ratio en le comparant à l'historique et au secteur",
    "Mesurer la rentabilité économique et financière",
    "Évaluer les délais de rotation des stocks, clients et fournisseurs",
    "Rédiger un diagnostic financier synthétique et argumenté",
  ],
  requirements: ["Savoir lire un bilan et un compte de résultat", "Maîtriser les pourcentages"],
  modules: [
    {
      title: "Structure financière et liquidité",
      description: "Mesurer la solidité et la capacité à payer les dettes à court terme.",
      minutes: 90,
      lessons: [
        {
          title: "Pourquoi utiliser des ratios ?",
          html: `<h3>Rendre les chiffres comparables</h3>
<p>Un ratio est un rapport entre deux grandeurs comptables. Il permet de comparer une entreprise à elle-même d'une année sur l'autre, ou à ses concurrents, indépendamment de sa taille. Dire que des dettes atteignent 50 millions n'a de sens que rapporté aux capitaux propres ou au chiffre d'affaires.</p>
<h3>Les familles de ratios</h3>
<ul>
<li><strong>Structure</strong> : poids de l'endettement et autonomie financière.</li>
<li><strong>Liquidité</strong> : capacité à honorer les échéances à court terme.</li>
<li><strong>Rentabilité</strong> : aptitude à dégager un bénéfice par rapport aux moyens engagés.</li>
<li><strong>Activité</strong> : rapidité de rotation des stocks, créances et dettes.</li>
</ul>
<h3>Précautions</h3>
<p>Un ratio isolé ne dit presque rien. Il faut le situer dans le temps, le comparer à la norme du secteur et vérifier que les bilans utilisés suivent les mêmes méthodes comptables. Un ratio alerte, mais c'est l'analyse des causes qui éclaire la décision.</p>`,
        },
        {
          title: "Autonomie financière et liquidité",
          html: `<h3>Les ratios de structure</h3>
<p>L'<strong>autonomie financière</strong> se mesure par le rapport entre les capitaux propres et le total des dettes (ou le total du passif). Plus il est élevé, moins l'entreprise dépend de ses créanciers. Les banques exigent souvent que les capitaux propres représentent au moins un tiers du total du bilan.</p>
<p>La <strong>capacité de remboursement</strong> rapporte les dettes financières à la capacité d'autofinancement : elle indique en combien d'années la dette serait remboursée. Au-delà de trois à quatre ans, les banques deviennent prudentes.</p>
<h3>Les ratios de liquidité</h3>
<ul>
<li><strong>Liquidité générale</strong> = actif circulant / dettes à court terme. Elle doit être supérieure à 1.</li>
<li><strong>Liquidité réduite</strong> = (créances + disponibilités) / dettes à court terme. Elle exclut les stocks, plus difficiles à convertir en argent.</li>
<li><strong>Liquidité immédiate</strong> = disponibilités / dettes à court terme.</li>
</ul>
<p>Un ratio trop élevé peut aussi signaler une trésorerie dormante ou des stocks excessifs.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que mesure le ratio de liquidité générale ?",
          ["La rentabilité des capitaux propres", "La rotation des stocks", "Le poids des charges de personnel", "La capacité à payer les dettes à court terme avec l'actif circulant"],
          3,
          "Il rapporte l'actif circulant aux dettes à court terme.",
        ),
        sc(
          "Quel élément est exclu du numérateur du ratio de liquidité réduite ?",
          ["Les stocks", "Les créances clients", "Les disponibilités", "Les valeurs mobilières de placement"],
          0,
          "Les stocks sont moins facilement convertibles en argent à court terme.",
        ),
        vf(
          "Un ratio calculé pour une seule année suffit pour porter un jugement fiable sur une entreprise.",
          false,
          "Il faut comparer dans le temps et avec le secteur.",
        ),
      ],
    },
    {
      title: "Rentabilité et activité",
      description: "Évaluer la performance économique et la gestion du cycle d'exploitation.",
      minutes: 90,
      lessons: [
        {
          title: "Les ratios de rentabilité",
          html: `<h3>Marge et rendement</h3>
<p>Les <strong>ratios de marge</strong> rapportent un résultat au chiffre d'affaires. La marge nette est le résultat net divisé par le chiffre d'affaires : avec 8 millions de résultat pour 100 millions de ventes, elle vaut 8 %. La marge d'exploitation utilise le résultat d'exploitation et mesure la performance du métier avant financement et impôts.</p>
<h3>Rentabilité économique et financière</h3>
<ul>
<li><strong>Rentabilité économique</strong> = résultat d'exploitation / actif économique (immobilisations + besoin en fonds de roulement). Elle juge l'efficacité des moyens engagés, quel que soit leur financement.</li>
<li><strong>Rentabilité financière</strong> = résultat net / capitaux propres. Elle intéresse les actionnaires.</li>
</ul>
<h3>L'effet de levier</h3>
<p>Si la rentabilité économique est supérieure au coût de la dette, s'endetter améliore la rentabilité financière. Dans le cas inverse, l'endettement la dégrade : c'est l'<strong>effet de massue</strong>.</p>`,
        },
        {
          title: "Les ratios d'activité et délais de rotation",
          html: `<h3>Mesurer le cycle d'exploitation</h3>
<p>Les ratios d'activité expriment, en jours, le temps nécessaire pour transformer les éléments du cycle en argent.</p>
<ul>
<li><strong>Délai clients</strong> = créances clients TTC / chiffre d'affaires TTC x 360. Il indique le nombre de jours moyen avant encaissement.</li>
<li><strong>Délai fournisseurs</strong> = dettes fournisseurs TTC / achats TTC x 360.</li>
<li><strong>Rotation des stocks</strong> = stock moyen / coût d'achat des marchandises vendues x 360.</li>
</ul>
<h3>Exemple</h3>
<p>Une entreprise a 60 millions de créances clients TTC pour 360 millions de ventes TTC : le délai clients est de 60 jours. Si elle paie ses fournisseurs à 30 jours, elle finance 30 jours d'écart avec sa propre trésorerie.</p>
<p>Réduire le délai clients ou allonger le délai fournisseurs, sans abîmer la relation commerciale, libère de la trésorerie sans emprunt.</p>`,
        },
      ],
      quiz: [
        sc(
          "Comment se calcule la rentabilité financière ?",
          ["Résultat d'exploitation / chiffre d'affaires", "Résultat net / capitaux propres", "Dettes / capitaux propres", "Actif circulant / dettes à court terme"],
          1,
        ),
        sc(
          "Des créances clients TTC de 30 millions pour 360 millions de ventes TTC donnent un délai clients de :",
          ["15 jours", "60 jours", "30 jours", "12 jours"],
          2,
          "30 / 360 x 360 = 30 jours.",
        ),
        mc(
          "Quelles actions permettent de libérer de la trésorerie dans le cycle d'exploitation ?",
          ["Réduire le délai de paiement des clients", "Accumuler davantage de stocks", "Réduire les stocks dormants", "Raccourcir le délai de paiement des fournisseurs"],
          [0, 2],
        ),
      ],
    },
    {
      title: "Interpréter et comparer",
      description: "Passer des chiffres au diagnostic argumenté.",
      minutes: 90,
      lessons: [
        {
          title: "Comparer dans le temps et dans l'espace",
          html: `<h3>Deux axes de comparaison</h3>
<p>Un ratio prend du sens lorsqu'on le compare. L'<strong>analyse temporelle</strong> suit l'évolution sur trois à cinq exercices pour repérer une tendance : une liquidité qui baisse chaque année annonce un risque même si la valeur reste supérieure à 1. L'<strong>analyse sectorielle</strong> confronte l'entreprise aux moyennes de son secteur : un commerçant de détail a naturellement des stocks élevés, alors qu'un prestataire de services en a peu.</p>
<h3>Bonnes pratiques</h3>
<ul>
<li>Comparer des entreprises de taille et de métier proches.</li>
<li>Vérifier que les méthodes comptables sont identiques.</li>
<li>Tenir compte de la saisonnalité : un bilan clos en pleine saison peut fausser les stocks.</li>
<li>Rechercher les opérations exceptionnelles qui déforment les résultats.</li>
</ul>
<p>La comparaison produit des écarts ; il reste ensuite à les expliquer par des faits concrets : prix, volumes, mix produit, politique de crédit.</p>`,
        },
        {
          title: "Construire un diagnostic financier",
          html: `<h3>Une démarche en quatre temps</h3>
<ol>
<li><strong>Rassembler</strong> les bilans et comptes de résultat de plusieurs exercices.</li>
<li><strong>Calculer</strong> un jeu restreint de ratios : un à deux par famille suffisent.</li>
<li><strong>Interpréter</strong> chaque évolution et la relier à une cause opérationnelle.</li>
<li><strong>Conclure</strong> par des forces, des faiblesses et des recommandations.</li>
</ol>
<h3>Exemple de raisonnement</h3>
<blockquote>La marge nette est stable à 6 %, mais la liquidité générale passe de 1,4 à 0,9 en deux ans. Le délai clients s'est allongé de 35 jours. L'entreprise gagne de l'argent mais l'encaisse trop tard : le risque est un problème de trésorerie, pas de rentabilité.</blockquote>
<h3>Restituer clairement</h3>
<p>Un bon diagnostic tient en une page : trois constats chiffrés, leurs causes probables et deux ou trois actions priorisées. Évitez la liste de vingt ratios sans lecture : le décideur attend une conclusion.</p>`,
        },
      ],
      quiz: [
        sc(
          "Pourquoi comparer une entreprise à la moyenne de son secteur ?",
          ["Pour calculer l'impôt dû", "Parce que chaque secteur a des structures normales différentes", "Pour éviter de calculer des ratios", "Pour masquer les écarts"],
          1,
          "Un même ratio peut être normal dans un secteur et inquiétant dans un autre.",
        ),
        vf(
          "Une liquidité générale qui baisse chaque année n'est pas préoccupante tant qu'elle reste supérieure à 1.",
          false,
          "La tendance révèle un risque avant que la norme soit franchie.",
        ),
        sc(
          "Quelle est la dernière étape d'un diagnostic financier ?",
          ["Collecter les bilans", "Calculer les ratios", "Vérifier l'orthographe", "Conclure par des forces, faiblesses et recommandations"],
          3,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Que représente l'autonomie financière ?",
      ["Le poids des capitaux propres par rapport aux dettes ou au total du bilan", "Le délai moyen de paiement des clients", "La marge sur coûts variables", "Le montant de la trésorerie disponible"],
      0,
      "Plus les capitaux propres pèsent, moins l'entreprise dépend de ses créanciers.",
    ),
    sc(
      "Quel ratio exclut les stocks pour juger la liquidité à court terme ?",
      ["Liquidité générale", "Rentabilité économique", "Liquidité réduite", "Capacité de remboursement"],
      2,
      "La liquidité réduite ne retient que les créances et les disponibilités.",
    ),
    sc(
      "Une entreprise a un résultat net de 12 millions pour 150 millions de chiffre d'affaires. Quelle est sa marge nette ?",
      ["12 %", "8 %", "15 %", "1,25 %"],
      1,
      "12 / 150 = 8 %.",
    ),
    vf(
      "Si la rentabilité économique est supérieure au coût de la dette, l'endettement améliore la rentabilité financière.",
      true,
      "C'est l'effet de levier.",
    ),
    sc(
      "Une capacité d'autofinancement de 10 millions et des dettes financières de 35 millions donnent une capacité de remboursement de :",
      ["3,5 ans", "0,29 an", "10 ans", "35 ans"],
      0,
      "35 / 10 = 3,5 ans.",
    ),
    mc(
      "Parmi ces ratios, lesquels sont des ratios d'activité ?",
      ["Délai clients", "Marge nette", "Rotation des stocks", "Liquidité immédiate"],
      [0, 2],
    ),
    sc(
      "Quel risque présente une entreprise rentable dont le délai clients s'allonge fortement ?",
      ["Un excès de bénéfices", "Une baisse mécanique des impôts", "Une hausse automatique de la marge", "Un risque de tension de trésorerie"],
      3,
    ),
    mc(
      "Quelles précautions faut-il prendre lorsqu'on compare des ratios ?",
      ["Vérifier que les méthodes comptables sont comparables", "Se limiter à une seule année", "Tenir compte de la saisonnalité", "Ignorer le secteur d'activité"],
      [0, 2],
    ),
  ],
};

const BUDGET: SeedCourse = {
  title: "Budget prévisionnel : construire et suivre son budget",
  subtitle: "Du budget des ventes au budget de trésorerie, étape par étape",
  description:
    "Une méthode pratique pour bâtir un budget annuel cohérent : ventes, achats, charges, investissements et trésorerie. Vous apprendrez aussi à suivre les réalisations et à réviser vos prévisions en cours d'année.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 180,
  objectives: [
    "Expliquer le rôle du budget dans le pilotage d'une entreprise",
    "Construire un budget des ventes à partir d'hypothèses réalistes",
    "Enchaîner les budgets d'exploitation, d'investissement et de trésorerie",
    "Calculer un budget d'encaissements et de décaissements mensuel",
    "Suivre les réalisations et réviser le budget en cours d'année",
  ],
  requirements: ["Notions de base en comptabilité", "Aisance avec un tableur"],
  modules: [
    {
      title: "Les principes du budget",
      description: "À quoi sert un budget et comment l'aborder.",
      minutes: 55,
      lessons: [
        {
          title: "Le budget, outil de prévision et de pilotage",
          html: `<h3>Chiffrer ses objectifs</h3>
<p>Un budget est la traduction chiffrée des objectifs et des actions décidées pour une période, le plus souvent l'année. Il répond à trois fonctions : <strong>prévoir</strong> les ressources nécessaires, <strong>coordonner</strong> les services autour d'objectifs communs et <strong>contrôler</strong> en comparant ensuite le réalisé au prévu.</p>
<h3>Budget, prévision, plan</h3>
<ul>
<li>La <strong>prévision</strong> estime ce qui va probablement se produire.</li>
<li>Le <strong>budget</strong> engage les responsables sur des objectifs et des moyens.</li>
<li>Le <strong>plan</strong> à moyen terme (trois à cinq ans) fixe l'orientation générale dans laquelle le budget s'inscrit.</li>
</ul>
<h3>Les conditions de réussite</h3>
<p>Un bon budget s'appuie sur la stratégie, associe les opérationnels à son élaboration et reste réaliste : un budget imposé d'en haut, déconnecté du terrain, n'est ni respecté ni utile. Il doit aussi être suffisamment simple pour être suivi chaque mois.</p>`,
        },
        {
          title: "La démarche budgétaire",
          html: `<h3>Un enchaînement logique</h3>
<p>On commence toujours par le facteur qui limite l'activité, généralement les ventes. Les autres budgets en découlent.</p>
<ol>
<li><strong>Budget des ventes</strong> : quantités multipliées par prix, mois par mois.</li>
<li><strong>Budget de production ou d'approvisionnement</strong> : déduit des ventes et des variations de stock.</li>
<li><strong>Budgets des charges</strong> : personnel, loyers, marketing, frais généraux.</li>
<li><strong>Budget des investissements</strong> : achats de matériel et leur financement.</li>
<li><strong>Budget de trésorerie</strong> : synthèse des encaissements et décaissements.</li>
<li><strong>Documents prévisionnels</strong> : compte de résultat et bilan prévisionnels.</li>
</ol>
<h3>Itérer jusqu'à l'équilibre</h3>
<p>Le premier jet est rarement acceptable : la trésorerie peut devenir négative en cours d'année. On ajuste alors les hypothèses, les délais de paiement ou le financement, puis on valide la version finale.</p>`,
        },
      ],
      quiz: [
        sc(
          "Par quel budget commence-t-on généralement la démarche budgétaire ?",
          ["Le budget de trésorerie", "Le bilan prévisionnel", "Le budget des ventes", "Le budget des investissements"],
          2,
          "Les ventes limitent le plus souvent l'activité, les autres budgets en découlent.",
        ),
        mc(
          "Quelles sont des fonctions du budget ?",
          ["Prévoir les ressources nécessaires", "Éviter toute comparaison avec le réalisé", "Coordonner les services", "Contrôler les réalisations"],
          [0, 2, 3],
        ),
        vf(
          "Un budget réussi est imposé par la direction sans consulter les responsables opérationnels.",
          false,
          "L'implication des opérationnels est une condition de réussite.",
        ),
      ],
    },
    {
      title: "Construire les budgets",
      description: "Ventes, charges et trésorerie : calculs et hypothèses.",
      minutes: 65,
      lessons: [
        {
          title: "Le budget des ventes et des charges",
          html: `<h3>Prévoir les ventes</h3>
<p>Partez de l'historique, corrigé de la saisonnalité, puis ajoutez les facteurs connus : nouveaux clients, hausse de prix, lancement de produit, action de la concurrence. Exemple : une boutique a vendu 1 200 articles l'an dernier à 5 000 F. Elle prévoit 10 % de volume en plus et aucune hausse de prix : 1 320 articles x 5 000 F = 6 600 000 F.</p>
<h3>Répartir par mois</h3>
<p>Appliquez un coefficient saisonnier : si décembre représente 15 % des ventes annuelles, il recevra 15 % de l'objectif.</p>
<h3>Les charges</h3>
<ul>
<li>Les <strong>charges variables</strong> évoluent avec l'activité (matières, commissions).</li>
<li>Les <strong>charges fixes</strong> restent stables à court terme (loyer, salaires permanents), mais peuvent progresser par paliers.</li>
</ul>
<p>Documentez chaque hypothèse : elle servira à expliquer les écarts plus tard.</p>`,
        },
        {
          title: "Le budget de trésorerie",
          html: `<h3>Passer du résultat à l'argent</h3>
<p>Une vente n'est pas encaissée le jour où elle est réalisée. Le budget de trésorerie décale donc chaque flux selon les délais de paiement. Si les clients règlent à 30 jours, les ventes de janvier sont encaissées en février.</p>
<h3>Structure du tableau</h3>
<ol>
<li>Trésorerie de début de mois.</li>
<li>+ Encaissements (clients, subventions, emprunts, apports).</li>
<li>- Décaissements (fournisseurs, salaires, impôts, investissements, remboursements).</li>
<li>= Trésorerie de fin de mois.</li>
</ol>
<h3>Exemple</h3>
<p>Début de mois : 2 000 000 F ; encaissements : 3 500 000 F ; décaissements : 4 200 000 F. Fin de mois : 2 000 000 + 3 500 000 - 4 200 000 = 1 300 000 F.</p>
<p>Repérez les mois où le solde devient négatif : il faut alors négocier des délais, un découvert ou un financement avant que le problème n'arrive.</p>`,
        },
      ],
      quiz: [
        sc(
          "Une boutique prévoit 1 000 articles vendus à 4 000 F l'unité. Quel est le budget des ventes ?",
          ["400 000 F", "4 000 000 F", "40 000 000 F", "5 000 000 F"],
          1,
        ),
        sc(
          "Pourquoi le budget de trésorerie décale-t-il les flux dans le temps ?",
          ["Pour réduire l'impôt", "Pour augmenter les ventes", "Parce que les encaissements et décaissements suivent les délais de paiement", "Parce que les charges disparaissent"],
          2,
        ),
        sc(
          "Trésorerie de début : 1 000 000 F, encaissements : 2 500 000 F, décaissements : 3 000 000 F. Trésorerie de fin ?",
          ["500 000 F", "6 500 000 F", "1 500 000 F", "-500 000 F"],
          0,
          "1 000 000 + 2 500 000 - 3 000 000 = 500 000 F.",
        ),
      ],
    },
    {
      title: "Suivre et réviser",
      description: "Comparer au réalisé et corriger le tir.",
      minutes: 60,
      lessons: [
        {
          title: "Suivre les réalisations",
          html: `<h3>Un suivi mensuel simple</h3>
<p>Chaque mois, comparez le réalisé au budget, ligne par ligne, en cumul depuis le début de l'année. Calculez l'écart en valeur et en pourcentage : écart = réalisé - budget. Pour un produit, un écart positif est favorable ; pour une charge, c'est l'inverse.</p>
<h3>Que regarder en priorité ?</h3>
<ul>
<li>Les écarts importants en valeur, pas seulement en pourcentage.</li>
<li>Les écarts qui se répètent plusieurs mois de suite.</li>
<li>Les lignes sensibles : marge, masse salariale, trésorerie.</li>
</ul>
<h3>Expliquer avant de corriger</h3>
<p>Un écart de 10 % sur les ventes peut venir du volume, du prix ou de la saisonnalité. Interrogez les responsables concernés, identifiez la cause et décidez : action corrective, ou simple décalage temporel qui se résorbera.</p>
<blockquote>Un budget qui n'est suivi que dans l'année suivante n'est plus un outil de pilotage mais un document d'archive.</blockquote>`,
        },
        {
          title: "Réviser le budget en cours d'année",
          html: `<h3>Pourquoi réviser ?</h3>
<p>Le monde change : hausse des prix des matières, perte d'un client majeur, opportunité nouvelle. Garder un budget périmé fausse le pilotage. Plusieurs méthodes existent.</p>
<ul>
<li>Le <strong>budget glissant</strong> (rolling forecast) : à chaque trimestre, on prolonge l'horizon pour toujours garder douze mois de visibilité.</li>
<li>La <strong>révision ponctuelle</strong> : après un événement majeur, on modifie les hypothèses concernées.</li>
<li>Le <strong>réatterrissage</strong> : on estime le résultat de fin d'année à partir du réalisé des mois écoulés et des prévisions restantes.</li>
</ul>
<h3>Conserver la référence</h3>
<p>Même lorsqu'on révise, on garde le budget initial pour mesurer la qualité des prévisions. On distingue donc budget initial, budget révisé et réalisé.</p>
<p>Exemple : après six mois, les ventes cumulées atteignent 3 000 000 F pour un budget de 3 300 000 F. Si la tendance se confirme, le réatterrissage annuel avoisine 6 000 000 F au lieu de 6 600 000 F.</p>`,
        },
      ],
      quiz: [
        sc(
          "Pour une charge, un écart positif (réalisé supérieur au budget) est :",
          ["Favorable", "Neutre", "Défavorable", "Sans importance"],
          2,
          "Dépenser plus que prévu est défavorable pour une charge.",
        ),
        sc(
          "Qu'est-ce qu'un budget glissant ?",
          ["Un budget supprimé en cours d'année", "Un budget sans objectifs", "Un budget réservé aux investissements", "Un budget prolongé régulièrement pour garder douze mois de visibilité"],
          3,
          "Il garde une visibilité constante en ajoutant une période à chaque révision.",
        ),
        vf(
          "Lorsqu'on révise le budget, il est préférable de supprimer le budget initial.",
          false,
          "On le conserve pour mesurer la qualité des prévisions.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quelle est la fonction de coordination du budget ?",
      ["Aligner les services sur des objectifs communs", "Supprimer les écarts", "Remplacer la comptabilité", "Calculer l'impôt"],
      0,
      "Le budget aligne les services sur des objectifs communs.",
    ),
    sc(
      "Une entreprise a vendu 800 unités l'an dernier à 2 000 F et prévoit 25 % de volume en plus au même prix. Quel est le budget des ventes ?",
      ["1 600 000 F", "2 400 000 F", "2 000 000 F", "1 200 000 F"],
      2,
      "800 x 1,25 = 1 000 unités x 2 000 F = 2 000 000 F.",
    ),
    vf(
      "Dans le budget de trésorerie, une vente de janvier payée à 30 jours est encaissée en février.",
      true,
    ),
    mc(
      "Quels éléments figurent dans les décaissements d'un budget de trésorerie ?",
      ["Paiement des fournisseurs", "Encaissements clients", "Salaires", "Remboursement d'emprunt"],
      [0, 2, 3],
    ),
    sc(
      "Pourquoi distinguer charges fixes et charges variables dans un budget ?",
      ["Parce que les charges fixes ne sont jamais comptabilisées", "Pour pouvoir anticiper leur évolution selon le niveau d'activité", "Pour réduire automatiquement les impôts", "Parce que les charges variables sont facultatives"],
      1,
    ),
    sc(
      "Que faire si le budget de trésorerie montre un solde négatif en septembre ?",
      ["Ignorer le problème", "Supprimer le budget des ventes", "Reporter le suivi à l'année suivante", "Anticiper en négociant des délais ou un financement"],
      3,
      "Anticiper permet d'éviter une rupture de trésorerie.",
    ),
    sc(
      "Après six mois, les ventes cumulées sont de 2 400 000 F pour un budget semestriel de 3 000 000 F. Quel est l'écart en pourcentage ?",
      ["-20 %", "-25 %", "+20 %", "-60 %"],
      0,
      "(2 400 000 - 3 000 000) / 3 000 000 = -20 %.",
    ),
    mc(
      "Quelles pratiques améliorent la qualité du suivi budgétaire ?",
      ["Comparer chaque mois le réalisé au budget", "Attendre la fin de l'année pour analyser", "Documenter les hypothèses", "Expliquer les écarts avec les responsables"],
      [0, 2, 3],
    ),
  ],
};

const CONTROLE_GESTION: SeedCourse = {
  title: "Contrôle de gestion : les fondamentaux",
  subtitle: "Piloter la performance avec des écarts, des responsabilités et un reporting utile",
  description:
    "Découvrez le métier de contrôleur de gestion : cycle de pilotage, calcul et interprétation des écarts, centres de responsabilité et reporting. Des exemples chiffrés vous aident à transformer les chiffres en décisions.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 300,
  price: 22000,
  objectives: [
    "Décrire le rôle et le cycle d'action du contrôle de gestion",
    "Calculer les écarts sur chiffre d'affaires entre prix et volume",
    "Décomposer l'écart sur coût de matières en prix et quantité",
    "Définir des centres de responsabilité et leurs indicateurs",
    "Concevoir un reporting mensuel orienté vers l'action",
  ],
  requirements: ["Connaître les bases de la comptabilité", "Savoir lire un budget"],
  modules: [
    {
      title: "Rôle et cycle du contrôle de gestion",
      description: "Mission, positionnement et boucle de pilotage.",
      minutes: 90,
      lessons: [
        {
          title: "La mission du contrôleur de gestion",
          html: `<h3>Éclairer la décision</h3>
<p>Le contrôle de gestion n'est pas un contrôle policier : c'est un dispositif qui aide les responsables à atteindre leurs objectifs en utilisant efficacement les ressources. On le résume souvent par trois critères : l'<strong>efficacité</strong> (atteindre les objectifs), l'<strong>efficience</strong> (au meilleur coût) et la <strong>pertinence</strong> (les objectifs sont-ils les bons ?).</p>
<h3>Les missions principales</h3>
<ul>
<li>Coordonner l'élaboration des budgets.</li>
<li>Mesurer la performance et expliquer les écarts.</li>
<li>Calculer les coûts et les marges.</li>
<li>Conseiller les managers à partir de données fiables.</li>
</ul>
<h3>Distinction avec l'audit et la comptabilité</h3>
<p>La comptabilité enregistre le passé selon des règles légales. L'audit vérifie la conformité des processus. Le contrôle de gestion regarde vers l'avenir, utilise des données internes et s'adapte aux besoins de pilotage. Son rôle est d'être un partenaire des opérationnels plutôt qu'un simple fournisseur de tableaux.</p>`,
        },
        {
          title: "Le cycle planification, pilotage, contrôle",
          html: `<h3>Une boucle d'amélioration continue</h3>
<p>Le contrôle de gestion s'exerce en boucle :</p>
<ol>
<li><strong>Fixer les objectifs</strong> à partir de la stratégie.</li>
<li><strong>Planifier et budgéter</strong> les moyens pour les atteindre.</li>
<li><strong>Piloter</strong> au quotidien en suivant des indicateurs.</li>
<li><strong>Mesurer et analyser</strong> les écarts entre réalisé et prévu.</li>
<li><strong>Corriger</strong> par des actions, ou réviser les objectifs.</li>
</ol>
<h3>Trois horizons de décision</h3>
<ul>
<li>Le niveau <strong>stratégique</strong> (plusieurs années) fixe l'orientation.</li>
<li>Le niveau <strong>tactique</strong> (annuel) traduit la stratégie en budgets.</li>
<li>Le niveau <strong>opérationnel</strong> (jour, semaine) gère les activités courantes.</li>
</ul>
<p>Le contrôle de gestion assure la cohérence entre ces niveaux : un objectif annuel doit découler de la stratégie, et un indicateur opérationnel doit contribuer à l'objectif annuel.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie l'efficience dans le triangle du contrôle de gestion ?",
          ["Atteindre les objectifs au meilleur coût", "Choisir les bons objectifs", "Respecter la loi comptable", "Augmenter le nombre de rapports"],
          0,
          "L'efficience compare les résultats obtenus aux moyens utilisés.",
        ),
        sc(
          "Quelle étape suit la mesure des écarts dans le cycle de pilotage ?",
          ["La création de la société", "La clôture des comptes", "L'embauche d'un auditeur", "Les actions correctives ou la révision des objectifs"],
          3,
        ),
        vf(
          "Le contrôle de gestion se limite à enregistrer le passé selon des règles légales.",
          false,
          "C'est le rôle de la comptabilité générale ; le contrôle de gestion est orienté vers le pilotage.",
        ),
      ],
    },
    {
      title: "L'analyse des écarts",
      description: "Décomposer un écart pour en trouver la cause.",
      minutes: 105,
      lessons: [
        {
          title: "Écart sur chiffre d'affaires : prix et volume",
          html: `<h3>Décomposer pour comprendre</h3>
<p>L'écart global sur le chiffre d'affaires est la différence entre le réalisé et le budget. Pour savoir si le problème vient de la quantité ou du prix, on le décompose.</p>
<ul>
<li><strong>Écart sur volume</strong> = (quantité réelle - quantité prévue) x prix prévu.</li>
<li><strong>Écart sur prix</strong> = (prix réel - prix prévu) x quantité réelle.</li>
</ul>
<h3>Exemple</h3>
<p>Budget : 1 000 unités à 500 F, soit 500 000 F. Réel : 1 100 unités à 480 F, soit 528 000 F. L'écart total est de +28 000 F.</p>
<ul>
<li>Volume : (1 100 - 1 000) x 500 = +50 000 F.</li>
<li>Prix : (480 - 500) x 1 100 = -22 000 F.</li>
</ul>
<p>La somme des deux (+28 000 F) redonne l'écart global. Lecture : l'équipe a vendu davantage, mais en baissant les prix ; il faut vérifier si cette remise a réellement servi à gagner des volumes rentables.</p>`,
        },
        {
          title: "Écart sur coût de matières",
          html: `<h3>Comparer au standard</h3>
<p>Pour un produit fabriqué, on fixe un coût standard : une quantité de matière par unité et un prix d'achat. L'écart sur matières est la différence entre le coût réel et le coût standard de la production réelle. Il se décompose :</p>
<ul>
<li><strong>Écart sur prix</strong> = (prix réel - prix standard) x quantité réelle achetée ou consommée.</li>
<li><strong>Écart sur quantité</strong> = (quantité réelle - quantité standard pour la production réelle) x prix standard.</li>
</ul>
<h3>Exemple</h3>
<p>Standard : 2 kg à 300 F par unité. Production : 1 000 unités, soit 2 000 kg et 600 000 F. Réel : 2 100 kg à 310 F, soit 651 000 F.</p>
<ul>
<li>Prix : (310 - 300) x 2 100 = 21 000 F défavorable.</li>
<li>Quantité : (2 100 - 2 000) x 300 = 30 000 F défavorable.</li>
</ul>
<p>Total : 51 000 F défavorable. Le premier écart interroge les achats, le second la production (pertes, rebuts).</p>`,
        },
      ],
      quiz: [
        sc(
          "Budget : 200 unités à 1 000 F. Réel : 250 unités à 1 000 F. Quel est l'écart sur volume ?",
          ["-50 000 F", "+250 000 F", "0 F", "+50 000 F"],
          3,
          "(250 - 200) x 1 000 = +50 000 F.",
        ),
        sc(
          "L'écart sur prix d'un chiffre d'affaires se calcule avec quelle quantité ?",
          ["La quantité réelle", "La quantité prévue", "La quantité moyenne", "Aucune quantité"],
          0,
        ),
        sc(
          "L'écart sur quantité de matières interroge en priorité :",
          ["La négociation avec les fournisseurs", "Les consommations et pertes à la production", "La politique de prix de vente", "La saisonnalité des ventes"],
          1,
          "Il traduit une surconsommation ou des pertes à la production.",
        ),
      ],
    },
    {
      title: "Responsabilités et reporting",
      description: "Qui pilote quoi, et comment le rendre visible.",
      minutes: 105,
      lessons: [
        {
          title: "Les centres de responsabilité",
          html: `<h3>Responsabiliser par périmètre</h3>
<p>Un centre de responsabilité est une unité dirigée par un responsable qui s'engage sur des objectifs et dispose des moyens d'agir. On distingue quatre types.</p>
<ul>
<li>Le <strong>centre de coûts</strong> : le responsable maîtrise ses dépenses (atelier, service informatique).</li>
<li>Le <strong>centre de revenus</strong> : il est jugé sur les ventes (équipe commerciale).</li>
<li>Le <strong>centre de profit</strong> : il maîtrise coûts et revenus, donc sa marge (agence, ligne de produits).</li>
<li>Le <strong>centre d'investissement</strong> : il est aussi jugé sur la rentabilité des capitaux engagés.</li>
</ul>
<h3>Le principe de contrôlabilité</h3>
<p>On ne doit juger un responsable que sur ce qu'il contrôle. Si le prix de l'énergie est fixé par le siège, l'écart correspondant ne doit pas pénaliser un chef d'atelier. Sinon, les objectifs deviennent injustes et démotivants.</p>`,
        },
        {
          title: "Concevoir un reporting utile",
          html: `<h3>Moins de chiffres, plus de sens</h3>
<p>Le reporting est la remontée périodique d'informations vers la direction. Pour être utile, il doit être <strong>fiable</strong>, <strong>rapide</strong> (disponible quelques jours après la clôture), <strong>lisible</strong> et tourné vers l'<strong>action</strong>.</p>
<h3>Contenu type d'un reporting mensuel</h3>
<ol>
<li>Les indicateurs clés : chiffre d'affaires, marge, trésorerie.</li>
<li>La comparaison au budget et à l'année précédente.</li>
<li>L'explication des principaux écarts.</li>
<li>Les actions décidées, avec responsable et échéance.</li>
</ol>
<h3>Erreurs fréquentes</h3>
<ul>
<li>Multiplier les indicateurs sans hiérarchie.</li>
<li>Livrer les chiffres trop tard pour agir.</li>
<li>Présenter des écarts sans commentaire.</li>
<li>Ne pas adapter le niveau de détail au destinataire : un directeur général veut une page, un chef de service veut le détail de son périmètre.</li>
</ul>`,
        },
      ],
      quiz: [
        sc(
          "Un responsable de centre de profit maîtrise :",
          ["Uniquement ses dépenses", "Uniquement ses ventes", "Ses coûts et ses revenus", "Uniquement les capitaux engagés"],
          2,
          "Il agit à la fois sur ses coûts et sur ses revenus.",
        ),
        vf(
          "Selon le principe de contrôlabilité, on peut juger un responsable sur des coûts qu'il ne maîtrise pas.",
          false,
        ),
        sc(
          "Quel est un défaut fréquent d'un reporting ?",
          ["Une hiérarchie claire des indicateurs", "Des écarts présentés sans commentaire", "Un délai de production court", "Des actions assorties d'échéances"],
          1,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quel critère mesure si les objectifs fixés sont les bons ?",
      ["L'efficience", "L'efficacité", "La liquidité", "La pertinence"],
      3,
      "La pertinence interroge le choix même des objectifs.",
    ),
    sc(
      "Budget : 500 unités à 200 F. Réel : 450 unités à 220 F. Quel est l'écart sur prix ?",
      ["+9 000 F", "-10 000 F", "+10 000 F", "-9 000 F"],
      0,
      "(220 - 200) x 450 = +9 000 F.",
    ),
    sc(
      "Avec les mêmes données, quel est l'écart sur volume ?",
      ["+10 000 F", "-10 000 F", "-9 000 F", "0 F"],
      1,
      "(450 - 500) x 200 = -10 000 F.",
    ),
    vf(
      "La somme de l'écart sur prix et de l'écart sur volume redonne l'écart global sur chiffre d'affaires.",
      true,
    ),
    sc(
      "Standard : 3 kg à 100 F par unité. Production réelle : 200 unités avec 650 kg consommés à 100 F. Quel est l'écart sur quantité ?",
      ["5 000 F défavorable", "5 000 F favorable", "65 000 F défavorable", "0 F"],
      0,
      "Quantité standard : 600 kg ; (650 - 600) x 100 = 5 000 F défavorable.",
    ),
    mc(
      "Quels éléments sont attendus dans un reporting mensuel utile ?",
      ["Les indicateurs clés comparés au budget", "Les écarts sans explication", "Les principaux écarts commentés", "Les actions décidées avec responsable et échéance"],
      [0, 2, 3],
    ),
    sc(
      "Une équipe commerciale jugée sur les ventes constitue un :",
      ["Centre de coûts", "Centre d'investissement", "Centre de profit", "Centre de revenus"],
      3,
      "Elle maîtrise les revenus mais pas l'ensemble des coûts.",
    ),
    sc(
      "Quel niveau de décision traduit la stratégie en budgets annuels ?",
      ["Le niveau tactique", "Le niveau opérationnel", "Le niveau quotidien", "Aucun niveau"],
      0,
      "Le niveau tactique correspond au budget annuel.",
    ),
  ],
};

const COUTS: SeedCourse = {
  title: "Calcul des coûts de revient : coûts complets et méthode ABC",
  subtitle: "Savoir ce que coûte vraiment chaque produit pour fixer ses prix et ses marges",
  description:
    "Maîtrisez la distinction entre charges directes et indirectes, la méthode des centres d'analyse, le coût de revient et la méthode ABC. Chaque notion est illustrée par un exemple chiffré à reproduire dans un tableur.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 270,
  price: 0,
  objectives: [
    "Classer les charges en directes, indirectes, fixes et variables",
    "Répartir les charges indirectes à l'aide d'unités d'œuvre",
    "Calculer un coût d'achat, de production et de revient",
    "Déterminer un résultat analytique par produit",
    "Appliquer la méthode ABC et la comparer aux coûts complets",
  ],
  requirements: ["Notions de comptabilité générale", "Savoir effectuer des divisions et des pourcentages"],
  modules: [
    {
      title: "Les notions de base du calcul des coûts",
      description: "Charges, coûts et classifications indispensables.",
      minutes: 85,
      lessons: [
        {
          title: "Charges directes, indirectes, fixes et variables",
          html: `<h3>Pourquoi calculer des coûts ?</h3>
<p>La comptabilité générale donne un résultat global, pas la rentabilité de chaque produit. La comptabilité de gestion calcule des <strong>coûts</strong> : l'ensemble des charges nécessaires pour obtenir un produit, un service ou une activité.</p>
<h3>Deux classifications croisées</h3>
<ul>
<li>Une charge est <strong>directe</strong> si on peut l'affecter à un produit sans calcul intermédiaire (la farine d'un pain précis). Elle est <strong>indirecte</strong> si elle concerne plusieurs produits (loyer de l'atelier, électricité) et doit être répartie.</li>
<li>Une charge est <strong>variable</strong> si elle évolue avec le volume d'activité (matières), <strong>fixe</strong> si elle reste stable dans une plage donnée (assurance, loyer).</li>
</ul>
<h3>Charges incorporables</h3>
<p>Tout ce qui figure en comptabilité générale n'entre pas dans les coûts : une charge exceptionnelle, comme une pénalité fiscale, est généralement exclue. À l'inverse, certains éléments supplétifs, comme la rémunération de l'exploitant individuel, peuvent être ajoutés.</p>`,
        },
        {
          title: "Les différents coûts et leur enchaînement",
          html: `<h3>Suivre le parcours du produit</h3>
<p>Un produit passe par plusieurs étapes, et à chacune on calcule un coût.</p>
<ol>
<li><strong>Coût d'achat</strong> = prix d'achat + charges d'approvisionnement (transport, douane, stockage).</li>
<li><strong>Coût de production</strong> = coût d'achat des matières consommées + main-d'œuvre directe + charges indirectes de production.</li>
<li><strong>Coût de distribution</strong> = charges de commercialisation et de livraison.</li>
<li><strong>Coût de revient</strong> = coût de production des produits vendus + coût de distribution (+ éventuellement frais généraux).</li>
</ol>
<h3>Résultat analytique</h3>
<p>Le résultat analytique d'un produit = prix de vente - coût de revient.</p>
<p>Exemple : un produit a un coût de production de 7 500 F et un coût de distribution de 500 F. Son coût de revient est de 8 000 F. Vendu 9 500 F, il dégage 1 500 F, soit environ 15,8 % du prix de vente.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle charge est typiquement indirecte pour un produit particulier ?",
          ["Le loyer de l'atelier où sont fabriqués plusieurs produits", "La matière première spécifique à ce produit", "Le logo imprimé sur ce seul produit", "L'emballage propre à ce produit"],
          0,
          "Elle est partagée entre plusieurs produits et doit être répartie.",
        ),
        sc(
          "Comment se calcule le coût de revient ?",
          ["Coût d'achat - coût de distribution", "Prix de vente - résultat", "Coût de production des produits vendus + coût de distribution", "Charges fixes seulement"],
          2,
          "Coût de revient = coût de production des produits vendus + coût de distribution.",
        ),
        vf(
          "Une charge variable reste identique quel que soit le volume produit.",
          false,
          "C'est la définition d'une charge fixe.",
        ),
      ],
    },
    {
      title: "La méthode des coûts complets",
      description: "Répartir les charges indirectes avec des centres d'analyse.",
      minutes: 95,
      lessons: [
        {
          title: "Centres d'analyse et unités d'œuvre",
          html: `<h3>Regrouper pour répartir</h3>
<p>Les charges indirectes sont regroupées dans des <strong>centres d'analyse</strong> : approvisionnement, atelier, distribution, administration. On calcule ensuite, pour chaque centre, un <strong>coût de l'unité d'œuvre</strong>, c'est-à-dire un coût par unité de mesure de l'activité du centre.</p>
<h3>Choisir une unité d'œuvre</h3>
<p>Elle doit être proportionnelle à la consommation de ressources : heure de machine pour l'atelier, kilo de matière achetée pour l'approvisionnement, 1 000 F de chiffre d'affaires pour la distribution.</p>
<h3>Exemple</h3>
<p>Le centre « atelier » supporte 600 000 F de charges indirectes et fonctionne 3 000 heures de machine. Le coût de l'unité d'œuvre est de 600 000 / 3 000 = 200 F par heure. Un produit qui utilise 5 heures de machine se voit imputer 5 x 200 = 1 000 F de charges indirectes de production.</p>
<p>Une répartition secondaire peut être nécessaire lorsque des centres auxiliaires (entretien) servent d'autres centres : on leur répartit d'abord leurs coûts.</p>`,
        },
        {
          title: "Calculer un coût de revient pas à pas",
          html: `<h3>Un exemple complet</h3>
<p>Une menuiserie fabrique une table. Données pour une table :</p>
<ul>
<li>Bois : 4 000 F (charge directe).</li>
<li>Main-d'œuvre directe : 2 500 F.</li>
<li>Atelier : 5 heures de machine à 200 F.</li>
<li>Distribution : 500 F.</li>
</ul>
<h3>Calcul</h3>
<ol>
<li>Charges indirectes de production : 5 x 200 = 1 000 F.</li>
<li>Coût de production : 4 000 + 2 500 + 1 000 = 7 500 F.</li>
<li>Coût de revient : 7 500 + 500 = 8 000 F.</li>
<li>Résultat analytique pour un prix de vente de 9 500 F : 1 500 F.</li>
</ol>
<h3>Limites de la méthode</h3>
<p>Les coûts complets donnent une vision globale utile pour les prix de vente. Mais les charges fixes y sont réparties selon un volume de production : si le volume change, le coût unitaire change sans que la gestion n'ait varié. D'où l'intérêt des méthodes complémentaires.</p>`,
        },
      ],
      quiz: [
        sc(
          "Un atelier a 450 000 F de charges indirectes et 1 500 heures de machine. Quel est le coût de l'heure ?",
          ["150 F", "450 F", "300 F", "675 F"],
          2,
          "450 000 / 1 500 = 300 F.",
        ),
        sc(
          "Pourquoi crée-t-on des centres d'analyse ?",
          ["Pour supprimer les charges indirectes", "Pour regrouper les charges indirectes avant de les répartir sur les produits", "Pour remplacer la comptabilité générale", "Pour calculer les impôts"],
          1,
          "Ils regroupent les charges indirectes avant leur imputation.",
        ),
        mc(
          "Quels éléments composent le coût de production ?",
          ["Matières consommées", "Coût de distribution", "Main-d'œuvre directe", "Charges indirectes de production"],
          [0, 2, 3],
        ),
      ],
    },
    {
      title: "Coûts variables et méthode ABC",
      description: "Aller plus loin que les coûts complets.",
      minutes: 90,
      lessons: [
        {
          title: "Le coût variable et la marge sur coût variable",
          html: `<h3>Séparer fixe et variable</h3>
<p>La méthode du coût variable (ou coût partiel) ne retient que les charges qui varient avec l'activité. Les charges fixes sont traitées globalement, sans être réparties sur les produits.</p>
<ul>
<li><strong>Marge sur coût variable</strong> (MCV) = chiffre d'affaires - charges variables.</li>
<li><strong>Taux de marge sur coût variable</strong> = MCV / chiffre d'affaires.</li>
<li><strong>Résultat</strong> = MCV - charges fixes.</li>
</ul>
<h3>Exemple</h3>
<p>Un produit se vend 10 000 F et coûte 6 000 F de charges variables : MCV de 4 000 F, soit 40 %. Avec 500 unités vendues, la MCV totale est de 2 000 000 F ; si les charges fixes sont de 1 500 000 F, le résultat est de 500 000 F.</p>
<h3>Effet de volume</h3>
<p>Avec 600 000 F de charges fixes, le coût fixe unitaire est de 600 F pour 1 000 unités et de 300 F pour 2 000 unités. Les coûts complets varient donc avec le volume, ce qui n'est pas le cas de la MCV unitaire.</p>`,
        },
        {
          title: "La méthode ABC",
          html: `<h3>Le principe</h3>
<p>La méthode ABC (Activity Based Costing) considère que ce ne sont pas les produits qui consomment directement les ressources, mais les <strong>activités</strong>, et que les produits consomment des activités. On suit trois étapes :</p>
<ol>
<li>Identifier les <strong>activités</strong> (préparer les commandes, gérer les réclamations, régler les machines).</li>
<li>Regrouper leurs coûts et choisir un <strong>inducteur de coût</strong> : le facteur qui fait varier le coût de l'activité (nombre de commandes, nombre de réglages).</li>
<li>Imputer aux produits le coût selon leur consommation d'inducteurs.</li>
</ol>
<h3>Exemple</h3>
<p>L'activité « préparation de commandes » coûte 900 000 F pour 1 800 commandes : 500 F par commande. Un produit de niche traité en 100 petites commandes absorbe 50 000 F, même s'il ne représente que peu de volume.</p>
<h3>Intérêt et limites</h3>
<p>La méthode ABC révèle des produits ou clients qui paraissent rentables en coûts complets mais mobilisent beaucoup d'activités. Elle demande en revanche une collecte de données plus lourde.</p>`,
        },
      ],
      quiz: [
        sc(
          "Comment se calcule la marge sur coût variable ?",
          ["Chiffre d'affaires + charges fixes", "Chiffre d'affaires - charges variables", "Charges variables - charges fixes", "Résultat + impôts"],
          1,
          "MCV = chiffre d'affaires - charges variables.",
        ),
        sc(
          "Dans la méthode ABC, un inducteur de coût est :",
          ["Un impôt", "Un salaire", "Le facteur qui fait varier le coût d'une activité", "Un type de produit"],
          2,
          "L'inducteur explique pourquoi le coût d'une activité varie.",
        ),
        sc(
          "Une activité coûte 600 000 F pour 1 200 commandes. Quel est le coût d'une commande ?",
          ["500 F", "720 F", "2 F", "50 F"],
          0,
          "600 000 / 1 200 = 500 F.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "La charge « timbre postal collé sur le colis d'un client unique » est :",
      ["Indirecte", "Directe", "Exceptionnelle", "Non incorporable"],
      1,
      "Elle est affectée directement à un client sans calcul intermédiaire.",
    ),
    sc(
      "Quel est le coût d'achat d'une marchandise achetée 80 000 F avec 5 000 F de transport et 3 000 F de frais de douane ?",
      ["80 000 F", "85 000 F", "88 000 F", "83 000 F"],
      2,
      "80 000 + 5 000 + 3 000 = 88 000 F.",
    ),
    sc(
      "Matières : 3 000 F, main-d'œuvre directe : 1 500 F, charges indirectes de production : 1 000 F. Quel est le coût de production ?",
      ["4 500 F", "5 500 F", "3 000 F", "6 500 F"],
      1,
    ),
    sc(
      "Avec un coût de revient de 5 500 F et un prix de vente de 7 000 F, le résultat analytique est de :",
      ["12 500 F", "5 500 F", "7 000 F", "1 500 F"],
      3,
    ),
    vf(
      "Le coût de l'unité d'œuvre d'un centre se calcule en divisant les charges du centre par le nombre d'unités d'œuvre.",
      true,
    ),
    mc(
      "Quelles sont des unités d'œuvre possibles ?",
      ["L'heure de machine", "Le kilo de matière achetée", "Le nombre de commandes préparées", "La couleur de l'emballage"],
      [0, 1, 2],
      "Une unité d'œuvre doit être proportionnelle à la consommation de ressources.",
    ),
    sc(
      "Un produit se vend 8 000 F avec 5 000 F de charges variables. Quel est son taux de marge sur coût variable ?",
      ["37,5 %", "62,5 %", "60 %", "3 %"],
      0,
      "3 000 / 8 000 = 37,5 %.",
    ),
    sc(
      "Quel est l'avantage principal de la méthode ABC ?",
      ["Elle supprime les charges fixes", "Elle évite de collecter des données", "Elle remplace la comptabilité générale", "Elle met en évidence les produits ou clients qui consomment beaucoup d'activités"],
      3,
      "Elle relie les coûts aux activités réellement consommées.",
    ),
  ],
};

const AUDIT_INTERNE: SeedCourse = {
  title: "Audit interne : méthode et pratique d'une mission",
  subtitle: "Planifier, conduire et restituer une mission d'audit du début à la fin",
  description:
    "Une formation pour comprendre le cadre de l'audit interne et conduire une mission : analyse des risques, programme de travail, tests, constats et recommandations. Vous apprendrez à rédiger un rapport clair et à suivre la mise en œuvre des actions.",
  category: "Finance et gestion",
  level: "advanced",
  minutes: 330,
  price: 30000,
  compareAtPrice: 38000,
  objectives: [
    "Définir l'audit interne et sa place dans le dispositif de contrôle",
    "Distinguer les trois lignes de maîtrise des risques",
    "Planifier une mission à partir d'une analyse des risques",
    "Concevoir un programme de travail et des tests adaptés",
    "Formuler un constat structuré et des recommandations utiles",
    "Assurer le suivi des plans d'action",
  ],
  requirements: ["Connaissances de base en comptabilité et en organisation d'entreprise", "Expérience professionnelle appréciée"],
  modules: [
    {
      title: "Le cadre de l'audit interne",
      description: "Définition, indépendance et contrôle interne.",
      minutes: 110,
      lessons: [
        {
          title: "Définition, indépendance et trois lignes",
          html: `<h3>Une assurance indépendante et objective</h3>
<p>Selon la définition de référence de la profession, l'audit interne est une activité indépendante et objective qui donne à une organisation une assurance sur le degré de maîtrise de ses opérations, lui apporte ses conseils pour les améliorer et contribue à créer de la valeur ajoutée.</p>
<h3>L'indépendance</h3>
<p>Pour rester objectif, l'auditeur interne est rattaché fonctionnellement au conseil d'administration ou au comité d'audit, et hiérarchiquement à la direction générale. Il n'audite pas une activité dont il a été responsable récemment.</p>
<h3>Le modèle des trois lignes</h3>
<ol>
<li><strong>Première ligne</strong> : les opérationnels, propriétaires des risques et des contrôles quotidiens.</li>
<li><strong>Deuxième ligne</strong> : les fonctions de gestion des risques, de conformité et de contrôle qui encadrent et surveillent.</li>
<li><strong>Troisième ligne</strong> : l'audit interne, qui évalue de façon indépendante l'ensemble du dispositif.</li>
</ol>
<p>L'audit interne ne gère pas les risques à la place des managers : il évalue et recommande.</p>`,
        },
        {
          title: "Le contrôle interne et ses composantes",
          html: `<h3>Un dispositif, pas une personne</h3>
<p>Le contrôle interne est l'ensemble des dispositifs mis en place par la direction pour obtenir une assurance raisonnable sur l'atteinte des objectifs : efficacité des opérations, fiabilité de l'information financière, conformité aux lois. Il n'offre jamais une garantie absolue, en raison de l'erreur humaine, de la collusion et du rapport coût-bénéfice.</p>
<h3>Les cinq composantes du référentiel COSO</h3>
<ul>
<li>L'<strong>environnement de contrôle</strong> : intégrité, culture, organisation, délégations.</li>
<li>L'<strong>évaluation des risques</strong> : identifier et hiérarchiser ce qui menace les objectifs.</li>
<li>Les <strong>activités de contrôle</strong> : autorisations, rapprochements, séparation des tâches.</li>
<li>L'<strong>information et la communication</strong> : données pertinentes diffusées à temps.</li>
<li>Le <strong>pilotage</strong> : surveillance continue et évaluations ponctuelles.</li>
</ul>
<h3>Un exemple de contrôle clé</h3>
<p>La <strong>séparation des tâches</strong> : la personne qui passe une commande n'est pas celle qui réceptionne la marchandise ni celle qui règle la facture. Cela limite le risque de fraude.</p>`,
        },
      ],
      quiz: [
        sc(
          "Dans le modèle des trois lignes, quelle fonction constitue la troisième ligne ?",
          ["Les opérationnels", "La conformité", "L'audit interne", "La direction générale"],
          2,
          "L'audit interne évalue de façon indépendante les deux premières lignes.",
        ),
        mc(
          "Quelles sont des composantes du référentiel COSO ?",
          ["L'environnement de contrôle", "Le pilotage", "La stratégie commerciale", "L'évaluation des risques"],
          [0, 1, 3],
        ),
        vf(
          "Le contrôle interne fournit une garantie absolue contre toute fraude.",
          false,
          "Il ne procure qu'une assurance raisonnable.",
        ),
      ],
    },
    {
      title: "Conduire une mission d'audit",
      description: "De la préparation à la collecte de preuves.",
      minutes: 110,
      lessons: [
        {
          title: "Planifier la mission et évaluer les risques",
          html: `<h3>Une mission commence avant le terrain</h3>
<p>La phase de préparation comprend la lettre de mission, la prise de connaissance du processus audité (organigrammes, procédures, données chiffrées) et des entretiens avec les responsables. L'auditeur définit alors le périmètre, les objectifs et le calendrier.</p>
<h3>Le raisonnement par les risques</h3>
<ul>
<li>Le <strong>risque inhérent</strong> existe avant tout contrôle.</li>
<li>Le <strong>risque résiduel</strong> subsiste après les contrôles en place.</li>
</ul>
<p>On évalue chaque risque selon sa probabilité et son impact, puis on concentre le travail sur les risques résiduels les plus élevés. C'est ce qui rend la mission efficace.</p>
<h3>Le programme de travail</h3>
<p>Pour chaque risque, il liste l'objectif de contrôle, le test à réaliser, l'échantillon, la source des données et l'auditeur responsable. Il est validé par le responsable d'audit avant de passer sur le terrain, et il peut évoluer si les constats l'exigent.</p>`,
        },
        {
          title: "Tests, échantillons et preuves",
          html: `<h3>Deux familles de tests</h3>
<ul>
<li>Les <strong>tests de conformité</strong> (ou de procédures) vérifient que le contrôle prévu est appliqué : une facture porte-t-elle bien deux signatures ?</li>
<li>Les <strong>tests de substance</strong> vérifient l'exactitude des données et des montants : le solde du stock correspond-il à l'inventaire physique ?</li>
</ul>
<h3>L'échantillonnage</h3>
<p>Auditer 100 % des opérations est rarement possible. On prélève un échantillon : statistique, avec des règles de tirage permettant d'extrapoler, ou raisonné, basé sur le jugement (montants élevés, périodes sensibles). Dans tous les cas, la méthode de sélection doit être documentée.</p>
<h3>Qualité des preuves</h3>
<p>Une preuve doit être suffisante, fiable, pertinente et utile. Les preuves externes (confirmation d'un tiers) sont généralement plus fiables que les preuves internes, et les preuves matérielles que les déclarations orales. Chaque test est consigné dans une feuille de travail renvoyant aux pièces examinées, afin qu'un autre auditeur puisse refaire le raisonnement.</p>`,
        },
      ],
      quiz: [
        sc(
          "Le risque résiduel est :",
          ["Le risque avant toute mesure de contrôle", "Le risque qui subsiste après les contrôles en place", "Un risque imaginaire", "Un risque sans impact"],
          1,
          "Il reste après prise en compte des contrôles existants.",
        ),
        sc(
          "Vérifier que le solde du stock correspond à l'inventaire physique est un test :",
          ["De conformité", "D'ambiance", "De substance", "De délégation"],
          2,
          "On vérifie l'exactitude d'un montant, ce qui relève d'un test de substance.",
        ),
        sc(
          "Quelle preuve est généralement la plus fiable ?",
          ["Une confirmation écrite d'un tiers indépendant", "Une déclaration orale du responsable audité", "Une rumeur", "Un souvenir"],
          0,
          "Une source externe et indépendante est moins sujette à biais.",
        ),
      ],
    },
    {
      title: "Constats, rapport et suivi",
      description: "Restituer, convaincre et obtenir des actions.",
      minutes: 110,
      lessons: [
        {
          title: "Formuler un constat solide",
          html: `<h3>La structure des quatre éléments</h3>
<p>Un constat d'audit doit être compréhensible sans explication orale. On l'organise souvent en quatre éléments.</p>
<ul>
<li>Le <strong>critère</strong> : la règle, la procédure ou la bonne pratique attendue.</li>
<li>Le <strong>constat</strong> : ce que l'on observe réellement, avec des faits chiffrés.</li>
<li>La <strong>cause</strong> : pourquoi l'écart existe.</li>
<li>La <strong>conséquence</strong> : le risque ou l'impact, financier ou non.</li>
</ul>
<h3>Exemple</h3>
<blockquote>Critère : tout paiement supérieur à 500 000 F exige deux validations. Constat : sur 40 paiements testés, 6 n'avaient qu'une signature. Cause : le logiciel ne bloque pas les paiements à validation unique. Conséquence : risque de paiement frauduleux ou erroné.</blockquote>
<h3>Rester factuel</h3>
<p>Évitez les jugements de valeur et les formules vagues. Faites valider les faits par l'audité avant le rapport : cela prépare l'adhésion aux recommandations.</p>`,
        },
        {
          title: "Rapport, recommandations et suivi",
          html: `<h3>Le rapport</h3>
<p>Le rapport final comprend une synthèse en tête (opinion globale et principaux messages), le périmètre et les objectifs, les constats classés par priorité, puis les recommandations. Il est précédé d'une réunion de clôture avec les audités et d'un projet de rapport pour recueillir leurs réponses.</p>
<h3>De bonnes recommandations</h3>
<ul>
<li>Elles traitent la <strong>cause</strong> et pas seulement le symptôme.</li>
<li>Elles sont <strong>réalistes</strong> et proportionnées au risque.</li>
<li>Elles désignent un <strong>responsable</strong> et une <strong>échéance</strong>.</li>
<li>Elles sont <strong>hiérarchisées</strong> par niveau de priorité.</li>
</ul>
<h3>Le suivi</h3>
<p>Une mission n'a de valeur que si les actions sont mises en œuvre. L'audit interne tient un tableau de suivi, relance les responsables, vérifie par un contrôle ou un test la réalité des actions déclarées terminées et rend compte au comité d'audit des recommandations en retard.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel élément d'un constat explique pourquoi l'écart existe ?",
          ["Le critère", "La cause", "La conséquence", "La synthèse"],
          1,
          "La cause explique l'origine de l'écart.",
        ),
        vf(
          "Une bonne recommandation désigne un responsable et une échéance.",
          true,
        ),
        sc(
          "Quand une action est déclarée terminée par l'audité, l'audit interne doit :",
          ["La croire sans vérification", "Supprimer le constat", "Vérifier sa réalité par un contrôle ou un test", "Changer de périmètre"],
          2,
          "Une action déclarée n'est pas forcément une action réalisée.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "À qui l'audit interne est-il rattaché fonctionnellement pour préserver son indépendance ?",
      ["Au service audité", "Au chef comptable", "Au conseil d'administration ou au comité d'audit", "À un fournisseur"],
      2,
      "Ce rattachement protège son indépendance.",
    ),
    sc(
      "Quel est le rôle de la deuxième ligne dans le modèle des trois lignes ?",
      ["Exécuter les opérations quotidiennes", "Encadrer et surveiller les risques (gestion des risques, conformité)", "Auditer de façon indépendante", "Voter les comptes"],
      1,
      "Elle encadre et surveille sans exécuter les opérations.",
    ),
    mc(
      "Quelles situations illustrent la séparation des tâches ?",
      ["La personne qui commande n'est pas celle qui règle la facture", "Un seul employé commande, réceptionne et paie", "Le réceptionnaire est distinct du payeur", "Le même responsable valide et exécute ses propres dépenses"],
      [0, 2],
    ),
    sc(
      "Pourquoi un auditeur raisonne-t-il à partir des risques ?",
      ["Pour concentrer le travail sur les zones les plus exposées", "Pour auditer chaque opération sans échantillon", "Pour éviter toute documentation", "Pour supprimer le contrôle interne"],
      0,
      "Le temps d'audit est limité, on le consacre aux zones les plus exposées.",
    ),
    sc(
      "Contrôler que chaque facture comporte bien deux signatures, comme le prévoit la procédure, est un test :",
      ["De substance", "De conformité", "De trésorerie", "De consolidation"],
      1,
      "On vérifie l'application d'une règle, c'est un test de conformité.",
    ),
    vf(
      "Un échantillon raisonné est choisi selon le jugement de l'auditeur, par exemple sur les montants les plus élevés.",
      true,
    ),
    sc(
      "Dans un constat, la phrase « sur 40 paiements testés, 6 n'avaient qu'une signature » correspond :",
      ["Au critère", "À la cause", "À la conséquence", "Au constat"],
      3,
      "Elle décrit un fait observé et chiffré.",
    ),
    sc(
      "Quelle recommandation est la mieux formulée ?",
      ["« Il faudrait améliorer les choses. »", "« Configurer le logiciel pour bloquer tout paiement sans double validation, sous la responsabilité du directeur financier, avant le 30 juin. »", "« Surveiller davantage. »", "« Changer l'équipe. »"],
      1,
      "Elle traite la cause, désigne un responsable et fixe une échéance.",
    ),
  ],
};

const TABLEAUX_BORD: SeedCourse = {
  title: "Tableaux de bord financiers : concevoir et piloter",
  subtitle: "Choisir les bons indicateurs et les présenter pour décider vite",
  description:
    "Concevez un tableau de bord financier qui sert vraiment à décider. Vous verrez comment sélectionner des indicateurs, les calculer, fixer des seuils d'alerte et les présenter lisiblement à votre direction.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 150,
  price: 12000,
  objectives: [
    "Distinguer un indicateur de résultat d'un indicateur de pilotage",
    "Sélectionner cinq à dix indicateurs financiers pertinents",
    "Calculer la marge, le délai clients et le point mort",
    "Définir des seuils d'alerte et des responsables",
    "Choisir le bon graphique pour chaque message",
  ],
  requirements: ["Notions élémentaires de comptabilité", "Utilisation courante d'un tableur"],
  modules: [
    {
      title: "Concevoir un tableau de bord",
      description: "Objectifs, destinataires et choix des indicateurs.",
      minutes: 50,
      lessons: [
        {
          title: "À quoi sert un tableau de bord ?",
          html: `<h3>Un instrument de pilotage</h3>
<p>Comme le tableau de bord d'une voiture, celui d'une entreprise permet de savoir en un coup d'œil si l'on va dans la bonne direction, à la bonne vitesse, avec assez de carburant. Il se distingue d'un rapport comptable : il est court, régulier, orienté vers l'action et construit pour un destinataire précis.</p>
<h3>Poser les bonnes questions</h3>
<ul>
<li>Pour qui ? Un dirigeant, un directeur commercial et un chef d'atelier n'ont pas les mêmes besoins.</li>
<li>Pour quelles décisions ? Chaque indicateur doit pouvoir déclencher une action.</li>
<li>À quelle fréquence ? Mensuelle pour la gestion, hebdomadaire voire quotidienne pour la trésorerie.</li>
</ul>
<h3>Règle de sobriété</h3>
<p>Un tableau de bord efficace contient en général cinq à dix indicateurs principaux. Au-delà, l'information se noie. Chaque indicateur doit être défini précisément : formule, source des données, responsable et fréquence de mise à jour.</p>`,
        },
        {
          title: "Indicateurs de résultat et de pilotage",
          html: `<h3>Deux natures d'indicateurs</h3>
<p>Un <strong>indicateur de résultat</strong> mesure ce qui s'est produit : chiffre d'affaires du mois, résultat net, marge. Il constate, mais arrive trop tard pour agir. Un <strong>indicateur de pilotage</strong> (ou avancé) mesure ce qui précède le résultat : nombre de devis envoyés, taux de transformation, carnet de commandes. Il permet d'anticiper.</p>
<h3>Choisir des indicateurs fiables</h3>
<p>Un bon indicateur est :</p>
<ul>
<li><strong>Pertinent</strong> : lié à un objectif précis.</li>
<li><strong>Mesurable</strong> avec des données disponibles et fiables.</li>
<li><strong>Compréhensible</strong> par ses utilisateurs.</li>
<li><strong>Actionnable</strong> : le responsable peut agir sur lui.</li>
<li><strong>Comparable</strong> à un objectif, à l'historique ou à une norme.</li>
</ul>
<p>Associez toujours un indicateur à une cible : un chiffre sans objectif ne dit pas si la situation est bonne ou mauvaise.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel indicateur est un indicateur de pilotage (avancé) ?",
          ["Le résultat net de l'an dernier", "Le nombre de devis envoyés ce mois-ci", "Le chiffre d'affaires de l'exercice clos", "Le total du bilan"],
          1,
          "Il précède le résultat et permet d'anticiper.",
        ),
        sc(
          "Combien d'indicateurs principaux contient en général un tableau de bord efficace ?",
          ["Cinq à dix", "Une centaine", "Un seul", "Plus de cinquante"],
          0,
          "Au-delà, l'information se noie.",
        ),
        vf(
          "Un indicateur doit être associé à une cible pour qu'on puisse juger la situation.",
          true,
        ),
      ],
    },
    {
      title: "Les indicateurs financiers clés",
      description: "Les calculs qui reviennent dans la plupart des tableaux de bord.",
      minutes: 55,
      lessons: [
        {
          title: "Marges, trésorerie et délais de paiement",
          html: `<h3>Marge brute</h3>
<p>Le <strong>taux de marge brute</strong> = (chiffre d'affaires - coût d'achat des marchandises vendues) / chiffre d'affaires. Avec 10 000 000 F de ventes et 6 500 000 F de coût d'achat, la marge brute est de 3 500 000 F, soit 35 %.</p>
<h3>Trésorerie nette</h3>
<p>C'est la différence entre les disponibilités et les dettes bancaires à court terme. On suit aussi la trésorerie prévisionnelle à 13 semaines.</p>
<h3>Délai moyen de règlement clients (DSO)</h3>
<p>Créances clients TTC / chiffre d'affaires TTC x nombre de jours. Si les créances atteignent 4 500 000 F pour 18 000 000 F de ventes annuelles, le délai est de 4,5 / 18 x 360 = 90 jours.</p>
<h3>Autres indicateurs fréquents</h3>
<ul>
<li>L'excédent brut d'exploitation (EBE) pour la performance opérationnelle.</li>
<li>Le besoin en fonds de roulement exprimé en jours de chiffre d'affaires.</li>
<li>Le taux de créances impayées.</li>
</ul>`,
        },
        {
          title: "Le point mort et la marge de sécurité",
          html: `<h3>Le point mort</h3>
<p>Le <strong>point mort</strong>, ou seuil de rentabilité, est le niveau de chiffre d'affaires pour lequel le résultat est nul. Il se calcule ainsi : charges fixes / taux de marge sur coûts variables.</p>
<p>Exemple : charges fixes de 12 000 000 F, taux de marge sur coûts variables de 40 %. Point mort = 12 000 000 / 0,40 = 30 000 000 F de chiffre d'affaires par an, soit 2 500 000 F par mois.</p>
<h3>La marge de sécurité</h3>
<p>Marge de sécurité = chiffre d'affaires réalisé - point mort. Avec 36 000 000 F de ventes, elle vaut 6 000 000 F, soit 16,7 % du chiffre d'affaires : les ventes peuvent baisser d'environ un sixième avant que l'entreprise passe en perte.</p>
<h3>Usage dans le tableau de bord</h3>
<p>Suivre chaque mois le chiffre d'affaires cumulé par rapport au point mort donne une alerte claire : tant que la courbe est sous le seuil, l'entreprise perd de l'argent.</p>`,
        },
      ],
      quiz: [
        sc(
          "Ventes : 8 000 000 F, coût d'achat des marchandises vendues : 5 600 000 F. Quel est le taux de marge brute ?",
          ["30 %", "70 %", "43 %", "2,4 %"],
          0,
          "(8 000 000 - 5 600 000) / 8 000 000 = 30 %.",
        ),
        sc(
          "Charges fixes : 6 000 000 F, taux de marge sur coûts variables : 30 %. Quel est le point mort ?",
          ["1 800 000 F", "18 000 000 F", "20 000 000 F", "6 000 000 F"],
          2,
        ),
        sc(
          "Que mesure la marge de sécurité ?",
          ["L'écart entre le chiffre d'affaires réalisé et le point mort", "Le montant de la trésorerie", "Le total des dettes", "Le délai clients"],
          0,
          "Elle indique de combien les ventes peuvent baisser avant la perte.",
        ),
      ],
    },
    {
      title: "Présenter et faire vivre le tableau de bord",
      description: "Visualiser, alerter et animer.",
      minutes: 45,
      lessons: [
        {
          title: "Choisir la bonne visualisation",
          html: `<h3>Un message par graphique</h3>
<p>La forme doit servir le message. Voici des associations courantes.</p>
<ul>
<li>L'<strong>évolution dans le temps</strong> : courbe (chiffre d'affaires mensuel, trésorerie).</li>
<li>La <strong>comparaison</strong> entre catégories : histogramme ou barres (ventes par produit).</li>
<li>La <strong>répartition</strong> d'un total : barre empilée ou secteurs avec peu de parts (structure des charges).</li>
<li>La <strong>comparaison à un objectif</strong> : jauge ou barre avec une cible visible.</li>
</ul>
<h3>Bonnes pratiques de lisibilité</h3>
<ol>
<li>Titres explicites qui énoncent la conclusion.</li>
<li>Axes qui commencent à zéro pour les barres, afin de ne pas exagérer les écarts.</li>
<li>Peu de couleurs, avec un code stable : le rouge est réservé aux alertes.</li>
<li>Toujours la période et l'unité (milliers de F, jours, pourcentage).</li>
</ol>
<p>Évitez les graphiques décoratifs en trois dimensions : ils déforment la lecture.</p>`,
        },
        {
          title: "Seuils d'alerte et animation",
          html: `<h3>Des seuils pour agir</h3>
<p>Pour chaque indicateur, fixez une zone verte (conforme), orange (vigilance) et rouge (action immédiate). Exemple pour le délai clients : vert jusqu'à 45 jours, orange de 46 à 60, rouge au-delà. Les seuils découlent des objectifs, de la capacité financière et de la norme du secteur.</p>
<h3>Associer chaque alerte à une action</h3>
<p>Une alerte sans responsable ni délai n'est qu'une information. Notez pour chaque indicateur le responsable de l'analyse et les leviers possibles : relance clients, ajustement des achats, révision des prix.</p>
<h3>Faire vivre l'outil</h3>
<ul>
<li>Tenez une réunion mensuelle courte, centrée sur les écarts et les décisions.</li>
<li>Documentez les actions décidées et suivez-les au tableau de bord suivant.</li>
<li>Revoyez les indicateurs chaque année : supprimez ceux que plus personne n'utilise.</li>
<li>Automatisez la collecte de données pour gagner du temps et limiter les erreurs.</li>
</ul>`,
        },
      ],
      quiz: [
        sc(
          "Quel graphique convient à l'évolution mensuelle de la trésorerie ?",
          ["Une courbe", "Un diagramme circulaire à vingt parts", "Un graphique en 3D", "Un tableau sans mise en forme"],
          0,
          "La courbe montre bien une évolution dans le temps.",
        ),
        vf(
          "Pour un histogramme, il est conseillé de commencer l'axe à zéro afin de ne pas exagérer les écarts.",
          true,
        ),
        sc(
          "Une alerte rouge sur le délai clients doit être associée à :",
          ["Un changement de logo", "Un responsable et une action", "Une suppression de l'indicateur", "Un graphique plus coloré"],
          1,
          "Une alerte sans responsable ni action n'est qu'une information.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Qu'est-ce qui distingue un tableau de bord d'un rapport comptable ?",
      ["Il est court, régulier et orienté vers l'action", "Il est établi une fois tous les dix ans", "Il ne contient aucun chiffre", "Il est réservé aux auditeurs externes"],
      0,
      "Il est conçu pour décider vite et agir.",
    ),
    mc(
      "Quelles qualités doit présenter un bon indicateur ?",
      ["Pertinent", "Impossible à mesurer", "Actionnable", "Comparable à une cible"],
      [0, 2, 3],
    ),
    sc(
      "Ventes : 20 000 000 F ; coût d'achat des marchandises vendues : 13 000 000 F. Quelle est la marge brute en valeur ?",
      ["7 000 000 F", "13 000 000 F", "33 000 000 F", "35 000 000 F"],
      0,
      "20 000 000 - 13 000 000 = 7 000 000 F.",
    ),
    sc(
      "Créances clients TTC : 3 000 000 F ; ventes annuelles TTC : 12 000 000 F. Quel est le délai moyen de règlement ?",
      ["25 jours", "45 jours", "60 jours", "90 jours"],
      3,
      "3 / 12 x 360 = 90 jours.",
    ),
    sc(
      "Charges fixes : 9 000 000 F ; taux de marge sur coûts variables : 45 %. Quel est le point mort ?",
      ["4 050 000 F", "20 000 000 F", "9 000 000 F", "54 000 000 F"],
      1,
      "9 000 000 / 0,45 = 20 000 000 F.",
    ),
    vf(
      "Un chiffre d'affaires cumulé inférieur au point mort signifie que l'entreprise est en perte à cette date.",
      true,
    ),
    sc(
      "Pour montrer la répartition des charges par nature, quelle forme est généralement adaptée ?",
      ["Une jauge", "Une barre empilée ou un diagramme à peu de parts", "Une courbe sans légende", "Un nuage de mots"],
      1,
      "Ces formes montrent la part de chaque composante dans un total.",
    ),
    sc(
      "Que faut-il faire d'un indicateur que plus personne n'utilise ?",
      ["Le multiplier", "Le rendre plus complexe", "Le cacher dans une annexe", "Le supprimer lors de la revue annuelle"],
      3,
    ),
  ],
};

const CONSOLIDATION: SeedCourse = {
  title: "Consolidation des comptes d'un groupe",
  subtitle: "Du périmètre aux comptes consolidés : méthodes, éliminations et écarts d'acquisition",
  description:
    "Comprenez comment un groupe de sociétés présente ses comptes comme ceux d'une entité unique. Vous verrez la détermination du périmètre, les méthodes de consolidation, les éliminations d'opérations internes et le calcul de l'écart d'acquisition et des intérêts minoritaires.",
  category: "Finance et gestion",
  level: "advanced",
  minutes: 360,
  price: 40000,
  compareAtPrice: 45000,
  objectives: [
    "Déterminer le périmètre et les pourcentages de contrôle et d'intérêt",
    "Choisir entre intégration globale et mise en équivalence",
    "Calculer un écart d'acquisition et les intérêts minoritaires",
    "Éliminer les opérations réciproques et les marges internes",
    "Expliquer la conversion des comptes d'une filiale étrangère",
  ],
  requirements: ["Solide maîtrise de la comptabilité générale", "Lecture aisée d'un bilan et d'un compte de résultat"],
  modules: [
    {
      title: "Périmètre et méthodes de consolidation",
      description: "Qui consolide quoi, et comment.",
      minutes: 120,
      lessons: [
        {
          title: "Pourquoi consolider et quel périmètre ?",
          html: `<h3>L'image fidèle d'un groupe</h3>
<p>Un groupe est un ensemble de sociétés juridiquement distinctes mais dirigées de façon unifiée. Les comptes individuels de la société mère ne montrent pas l'ensemble des actifs, des dettes et des résultats que le groupe contrôle. La <strong>consolidation</strong> remédie à cela en présentant les comptes comme si le groupe était une seule entité économique.</p>
<h3>Trois degrés de relation</h3>
<ul>
<li>Le <strong>contrôle exclusif</strong> : le pouvoir de diriger les politiques financière et opérationnelle d'une société, présumé au-delà de 50 % des droits de vote. On parle de filiale.</li>
<li>Le <strong>contrôle conjoint</strong> : partage du contrôle avec un ou plusieurs partenaires, en vertu d'un accord.</li>
<li>L'<strong>influence notable</strong> : pouvoir de participer aux décisions sans les contrôler, présumée à partir de 20 % des droits de vote. On parle d'entreprise associée.</li>
</ul>
<p>Le <strong>périmètre de consolidation</strong> liste les sociétés retenues et leur méthode de traitement.</p>`,
        },
        {
          title: "Méthodes, pourcentage de contrôle et d'intérêt",
          html: `<h3>Méthode selon la nature du lien</h3>
<ul>
<li>Le contrôle exclusif conduit à l'<strong>intégration globale</strong> : on additionne 100 % des éléments de la filiale à ceux de la mère, puis on isole la part des minoritaires.</li>
<li>L'influence notable conduit à la <strong>mise en équivalence</strong> : on ne cumule pas les actifs et dettes, on remplace la valeur des titres par la quote-part du groupe dans les capitaux propres de l'entreprise associée.</li>
<li>Le contrôle conjoint est traité selon le référentiel appliqué, par mise en équivalence ou par intégration proportionnelle.</li>
</ul>
<h3>Contrôle et intérêt</h3>
<p>Le <strong>pourcentage de contrôle</strong> mesure les droits de vote détenus, directement ou via des sociétés contrôlées. Le <strong>pourcentage d'intérêt</strong> mesure la part du groupe dans les capitaux propres, en multipliant les taux le long de la chaîne.</p>
<p>Exemple : A détient 80 % de B, et B détient 60 % de C. A contrôle B, qui contrôle C : C est donc intégrée globalement. Le pourcentage de contrôle de A sur C est de 60 %, son pourcentage d'intérêt de 80 % x 60 % = 48 %.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle méthode s'applique à une filiale sous contrôle exclusif ?",
          ["Mise en équivalence", "Intégration globale", "Aucun traitement", "Comptabilisation au coût historique seul"],
          1,
          "On intègre 100 % des éléments de la filiale, puis on isole les minoritaires.",
        ),
        sc(
          "A détient 90 % de B et B détient 50 % de C (contrôlée par B). Quel est le pourcentage d'intérêt de A dans C ?",
          ["90 %", "50 %", "140 %", "45 %"],
          3,
          "90 % x 50 % = 45 %.",
        ),
        vf(
          "L'influence notable est généralement présumée à partir de 20 % des droits de vote.",
          true,
        ),
      ],
    },
    {
      title: "Retraitements et écart d'acquisition",
      description: "Éliminer les doubles comptes et valoriser l'acquisition.",
      minutes: 120,
      lessons: [
        {
          title: "Écart d'acquisition et intérêts minoritaires",
          html: `<h3>Le calcul de l'écart d'acquisition</h3>
<p>Lorsqu'un groupe achète une société, il paie souvent plus que la valeur comptable de ses capitaux propres. On compare le prix d'acquisition à la <strong>quote-part du groupe dans la juste valeur des actifs et passifs identifiables</strong>. Le surplus est l'<strong>écart d'acquisition</strong> (goodwill).</p>
<h3>Exemple</h3>
<p>Une mère achète 80 % d'une société pour 1 000 millions de F. La juste valeur de l'actif net identifiable est de 1 000 millions. Quote-part du groupe : 800 millions. Écart d'acquisition : 1 000 - 800 = 200 millions.</p>
<h3>Intérêts minoritaires</h3>
<p>Les 20 % restants appartiennent à des tiers. À la date d'acquisition, ils représentent 20 % x 1 000 = 200 millions dans les capitaux propres consolidés. Chaque année, ils reçoivent aussi 20 % du résultat de la filiale.</p>
<h3>Suite de la vie</h3>
<p>L'écart d'acquisition est inscrit à l'actif. Selon le référentiel, il est amorti ou testé annuellement pour dépréciation ; en cas de perte de valeur, une charge est constatée au résultat consolidé.</p>`,
        },
        {
          title: "Opérations réciproques et marges internes",
          html: `<h3>Éliminer ce qui n'existe qu'à l'intérieur du groupe</h3>
<p>Une vente entre deux sociétés du groupe n'est pas une vente pour le groupe. Il faut donc éliminer :</p>
<ul>
<li>Les <strong>titres de participation</strong> de la mère contre la part correspondante des capitaux propres de la filiale.</li>
<li>Les <strong>créances et dettes réciproques</strong> (compte clients d'une société contre compte fournisseurs de l'autre).</li>
<li>Les <strong>ventes et achats internes</strong>, ainsi que les produits et charges financiers internes.</li>
<li>Les <strong>dividendes</strong> versés au sein du groupe.</li>
</ul>
<h3>La marge interne en stock</h3>
<p>Si la société A vend à la société B des marchandises de coût 600 pour 800, et que B les détient encore en stock à la clôture, le groupe n'a réalisé aucun profit : le stock est surévalué de 200 et le résultat aussi. On élimine cette marge de 200 du stock et du résultat consolidés (en tenant compte des impôts différés).</p>
<p>Lorsque B revendra les marchandises à un tiers, la marge sera alors réalisée pour le groupe.</p>`,
        },
      ],
      quiz: [
        sc(
          "Une mère achète 70 % d'une société pour 800 M F ; l'actif net identifiable vaut 1 000 M F. Quel est l'écart d'acquisition ?",
          ["100 M F", "700 M F", "300 M F", "800 M F"],
          0,
          "800 - 70 % x 1 000 = 100 M F.",
        ),
        mc(
          "Quels éléments sont éliminés en consolidation ?",
          ["Les créances et dettes réciproques", "Les ventes à des clients extérieurs", "Les dividendes internes au groupe", "Les marges internes en stock"],
          [0, 2, 3],
          "Seules les opérations internes au groupe sont éliminées.",
        ),
        sc(
          "A vend à B pour 500 des marchandises coûtant 400. B les a toutes en stock. Quelle marge interne faut-il éliminer ?",
          ["500", "400", "900", "100"],
          3,
          "500 - 400 = 100.",
        ),
      ],
    },
    {
      title: "Établir les comptes consolidés",
      description: "Résultat, capitaux propres et conversion des devises.",
      minutes: 120,
      lessons: [
        {
          title: "Capitaux propres, résultat consolidé et impôts différés",
          html: `<h3>La structure des capitaux propres consolidés</h3>
<p>Les capitaux propres consolidés se divisent en <strong>part du groupe</strong> (capital de la mère, réserves consolidées, résultat part du groupe) et <strong>intérêts minoritaires</strong>. Les réserves consolidées incluent la quote-part du groupe dans les bénéfices que les filiales ont conservés depuis leur acquisition.</p>
<h3>Le résultat consolidé</h3>
<p>Résultat consolidé = résultat de la mère + résultats des filiales (à 100 %) - éliminations et retraitements. Il se répartit entre résultat part du groupe et résultat des minoritaires. Exemple : une filiale détenue à 80 % dégage 500 ; 400 reviennent au groupe et 100 aux minoritaires.</p>
<h3>Les impôts différés</h3>
<p>Les retraitements créent des écarts temporaires entre la base comptable et la base fiscale : l'élimination d'une marge interne diminue le résultat consolidé, mais pas le résultat fiscal de la société vendeuse déjà imposé. On constate donc un <strong>impôt différé actif</strong>, qui rétablit la cohérence entre le résultat avant impôt et la charge d'impôt consolidée.</p>`,
        },
        {
          title: "Conversion des comptes des filiales étrangères",
          html: `<h3>Parler la même monnaie</h3>
<p>Pour consolider une filiale qui tient ses comptes dans une autre devise, on convertit ses états financiers dans la monnaie de consolidation. La méthode la plus répandue, dite du cours de clôture, procède ainsi :</p>
<ul>
<li>Les <strong>actifs et passifs</strong> sont convertis au <strong>cours de clôture</strong>.</li>
<li>Les <strong>produits et charges</strong> sont convertis au <strong>cours moyen</strong> de la période.</li>
<li>Les <strong>capitaux propres</strong> d'ouverture sont conservés à leur cours historique.</li>
</ul>
<h3>L'écart de conversion</h3>
<p>Ces cours différents créent un écart qui équilibre le bilan. Il n'est pas une perte ou un gain réalisé : il est enregistré dans les capitaux propres, dans une rubrique « écart de conversion », et n'affecte le résultat qu'en cas de cession de la filiale.</p>
<h3>Exemple simplifié</h3>
<p>Si la monnaie de la filiale s'est dépréciée de 5 % pendant l'exercice, la valeur de son actif net en monnaie du groupe diminue, ce qui génère un écart de conversion négatif dans les capitaux propres.</p>`,
        },
      ],
      quiz: [
        sc(
          "Une filiale détenue à 75 % dégage un résultat de 800. Quelle part revient aux intérêts minoritaires ?",
          ["600", "200", "75", "800"],
          1,
          "25 % x 800 = 200.",
        ),
        sc(
          "À quel cours convertit-on les actifs et passifs d'une filiale étrangère dans la méthode du cours de clôture ?",
          ["Au cours de clôture", "Au cours moyen", "Au cours historique", "Au cours du premier janvier de l'année précédente"],
          0,
          "Les actifs et passifs sont convertis au cours de clôture.",
        ),
        vf(
          "L'écart de conversion est enregistré en résultat dès sa constatation.",
          false,
          "Il est enregistré dans les capitaux propres.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Pourquoi consolide-t-on les comptes d'un groupe ?",
      ["Pour réduire l'impôt", "Pour présenter les comptes du groupe comme ceux d'une entité économique unique", "Pour supprimer les filiales", "Pour remplacer les comptes individuels des filiales"],
      1,
      "Les comptes consolidés montrent l'ensemble contrôlé par le groupe.",
    ),
    sc(
      "Quelle méthode s'applique à une entreprise associée sur laquelle le groupe exerce une influence notable ?",
      ["Intégration globale", "Aucune consolidation", "Mise en équivalence", "Intégration à 100 % des dettes"],
      2,
      "L'influence notable conduit à la mise en équivalence.",
    ),
    sc(
      "A détient 70 % de B ; B détient 60 % de C. Quel est le pourcentage d'intérêt de A dans C ?",
      ["60 %", "70 %", "130 %", "42 %"],
      3,
      "70 % x 60 % = 42 %.",
    ),
    sc(
      "Prix d'acquisition de 90 % d'une société : 1 200. Actif net identifiable à la juste valeur : 1 000. Quel est l'écart d'acquisition ?",
      ["300", "200", "1 200", "100"],
      0,
      "1 200 - 90 % x 1 000 = 300.",
    ),
    mc(
      "Quelles opérations sont à éliminer dans les comptes consolidés ?",
      ["Les ventes entre sociétés du groupe", "Les ventes à des clients extérieurs", "Les dettes d'une filiale envers sa mère", "Les dividendes versés par une filiale à sa mère"],
      [0, 2, 3],
    ),
    sc(
      "A vend à B pour 1 000 des produits coûtant 700. B en a revendu la moitié à l'extérieur du groupe. Quelle marge interne reste dans le stock de B ?",
      ["300", "150", "500", "0"],
      1,
      "Marge de 300, dont la moitié est encore en stock : 150.",
    ),
    vf(
      "Les intérêts minoritaires font partie des capitaux propres consolidés.",
      true,
    ),
    sc(
      "Que fait-on de l'écart de conversion résultant de la conversion d'une filiale étrangère ?",
      ["On le comptabilise immédiatement en charge", "On l'ignore", "On l'inscrit dans les capitaux propres", "On le répartit sur les fournisseurs"],
      2,
      "Il va dans les capitaux propres, pas au résultat.",
    ),
  ],
};

const PROJETS: SeedCourse = {
  title: "Rentabilité d'un projet d'investissement : VAN, TRI et délai de récupération",
  subtitle: "Décider si un investissement mérite d'être financé avec des critères rigoureux",
  description:
    "Apprenez à estimer les flux de trésorerie d'un projet, à les actualiser et à comparer les critères de décision : VAN, TRI, indice de profitabilité et délai de récupération. Vous testerez aussi la solidité de vos conclusions face au risque.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 300,
  price: 25000,
  compareAtPrice: 32000,
  objectives: [
    "Construire les flux de trésorerie d'un projet d'investissement",
    "Actualiser des flux et calculer une valeur actuelle nette",
    "Interpréter le taux de rentabilité interne et l'indice de profitabilité",
    "Calculer un délai de récupération et en connaître les limites",
    "Tester la sensibilité d'un projet à ses hypothèses principales",
  ],
  requirements: ["Notions de calcul financier (pourcentages)", "Utilisation d'un tableur recommandée"],
  modules: [
    {
      title: "Les flux de trésorerie d'un projet",
      description: "Identifier ce qui entre et sort réellement de la caisse.",
      minutes: 100,
      lessons: [
        {
          title: "Investissement initial et flux d'exploitation",
          html: `<h3>Raisonner en flux de trésorerie</h3>
<p>L'analyse d'un projet repose sur les flux de trésorerie, non sur le résultat comptable : on s'intéresse à l'argent réellement encaissé et décaissé, et à la date où cela se produit. Seuls les flux <strong>différentiels</strong> comptent, c'est-à-dire ceux qui existent à cause du projet.</p>
<h3>L'investissement initial</h3>
<p>Il inclut le prix d'achat des équipements, les frais d'installation, mais aussi l'augmentation du besoin en fonds de roulement générée par l'activité nouvelle (stocks et créances supplémentaires).</p>
<h3>Le flux annuel d'exploitation</h3>
<p>Flux = (chiffre d'affaires - charges décaissables) x (1 - taux d'impôt) + amortissement x taux d'impôt.</p>
<p>L'amortissement n'est pas un décaissement ; il intervient seulement par l'économie d'impôt qu'il procure. Exemple : CA de 3 000 000 F, charges décaissables de 1 800 000 F, amortissement de 500 000 F, impôt de 30 %. Flux = 1 200 000 x 0,7 + 500 000 x 0,3 = 840 000 + 150 000 = 990 000 F.</p>`,
        },
        {
          title: "Valeur résiduelle, BFR et flux oubliés",
          html: `<h3>La fin du projet</h3>
<p>À la dernière année, on ajoute deux flux fréquemment oubliés :</p>
<ul>
<li>La <strong>valeur résiduelle</strong> : produit net de la revente des équipements, après impôt éventuel sur la plus-value.</li>
<li>La <strong>récupération du BFR</strong> : les stocks et créances supplémentaires immobilisés pendant le projet sont libérés à son terme.</li>
</ul>
<h3>Ce qu'il ne faut pas inclure</h3>
<ul>
<li>Les <strong>coûts irrécupérables</strong> déjà dépensés (étude préalable payée) : ils ne changent pas selon la décision.</li>
<li>Les <strong>frais financiers</strong> : le coût du financement est pris en compte dans le taux d'actualisation, les compter dans les flux reviendrait à les compter deux fois.</li>
</ul>
<h3>Penser aux effets indirects</h3>
<p>Un nouveau produit peut réduire les ventes d'un produit existant (cannibalisation) : cette perte est un flux négatif imputable au projet. À l'inverse, un projet peut créer des ventes complémentaires qu'il faut intégrer.</p>`,
        },
      ],
      quiz: [
        sc(
          "Pourquoi l'amortissement apparaît-il dans la formule du flux de trésorerie ?",
          ["C'est un décaissement", "Il génère une économie d'impôt", "Il augmente le chiffre d'affaires", "Il remplace le BFR"],
          1,
          "Il réduit le bénéfice imposable, donc l'impôt payé.",
        ),
        sc(
          "Un coût d'étude déjà payé, sans lien avec la décision à prendre, est :",
          ["Un flux différentiel à inclure", "Une valeur résiduelle", "Un coût irrécupérable à exclure", "Un BFR"],
          2,
          "Il ne dépend plus de la décision à prendre.",
        ),
        vf(
          "Les frais financiers doivent être ajoutés aux flux du projet en plus du taux d'actualisation.",
          false,
          "Ils sont déjà reflétés dans le taux d'actualisation.",
        ),
      ],
    },
    {
      title: "Les critères de décision",
      description: "Actualiser, comparer, décider.",
      minutes: 100,
      lessons: [
        {
          title: "L'actualisation et la VAN",
          html: `<h3>Un franc aujourd'hui vaut plus qu'un franc demain</h3>
<p>On peut placer l'argent et le faire fructifier : 100 000 F aujourd'hui valent 110 000 F dans un an à 10 %. Inversement, 110 000 F reçus dans un an valent 100 000 F aujourd'hui. L'<strong>actualisation</strong> ramène les flux futurs à leur valeur d'aujourd'hui : valeur actuelle = flux / (1 + taux)^n.</p>
<h3>La valeur actuelle nette</h3>
<p>VAN = somme des flux actualisés - investissement initial. Règle : si la VAN est positive, le projet crée de la valeur au-delà du rendement exigé ; si elle est négative, il en détruit.</p>
<h3>Exemple</h3>
<p>Investissement de 1 000 000 F, flux de 400 000 F pendant 4 ans, taux de 10 %. Le facteur d'actualisation cumulé sur 4 ans est d'environ 3,17. VAN = 400 000 x 3,17 - 1 000 000, soit environ +268 000 F : le projet est acceptable.</p>
<p>Le taux d'actualisation reflète le coût du capital et le risque du projet : un projet plus risqué justifie un taux plus élevé.</p>`,
        },
        {
          title: "TRI, indice de profitabilité et délai de récupération",
          html: `<h3>Le taux de rentabilité interne (TRI)</h3>
<p>Le TRI est le taux d'actualisation pour lequel la VAN est nulle. Un projet est acceptable si son TRI est supérieur au taux exigé. Exemple : investir 100 pour recevoir 110 dans un an donne un TRI de 10 %.</p>
<h3>L'indice de profitabilité</h3>
<p>Indice = valeur actuelle des flux / investissement initial. Supérieur à 1, le projet est rentable. Il est utile lorsqu'on dispose d'un budget limité et qu'on veut classer les projets par rendement du capital investi.</p>
<h3>Le délai de récupération</h3>
<p>C'est le temps nécessaire pour que les flux cumulés remboursent l'investissement. Avec 1 000 000 F investis et 400 000 F de flux annuels : 800 000 F après 2 ans, puis 200 000 F manquants sur 400 000 F la troisième année, soit 2,5 ans.</p>
<p>Ce critère est simple mais il ignore les flux postérieurs à la récupération et, dans sa version simple, la valeur du temps. On l'utilise comme critère de liquidité et de risque, en complément de la VAN.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle est la valeur actuelle de 121 000 F reçus dans deux ans avec un taux de 10 % ?",
          ["100 000 F", "110 000 F", "121 000 F", "133 100 F"],
          0,
          "121 000 / 1,1^2 = 100 000 F.",
        ),
        sc(
          "Que représente le TRI ?",
          ["Le taux pour lequel la VAN est nulle", "Le taux d'inflation", "Le taux d'impôt", "Le taux de marge nette"],
          0,
          "C'est le rendement propre du projet.",
        ),
        sc(
          "Investissement de 900 000 F, flux annuels de 300 000 F. Quel est le délai de récupération simple ?",
          ["2 ans", "4 ans", "3 ans", "6 ans"],
          2,
          "900 000 / 300 000 = 3 ans.",
        ),
      ],
    },
    {
      title: "Comparer et gérer le risque",
      description: "Choisir entre projets et tester les hypothèses.",
      minutes: 100,
      lessons: [
        {
          title: "Choisir entre plusieurs projets",
          html: `<h3>Projets indépendants ou exclusifs</h3>
<p>Des projets sont <strong>indépendants</strong> si on peut tous les réaliser ; ils sont <strong>exclusifs</strong> si choisir l'un écarte l'autre (deux machines pour la même fonction). Dans le second cas, on compare.</p>
<h3>Quand la VAN et le TRI divergent</h3>
<p>Un petit projet peut avoir un TRI très élevé et une VAN modeste ; un grand projet un TRI plus faible mais une VAN supérieure. Si le but est d'accroître la richesse de l'entreprise, on retient la <strong>VAN la plus élevée</strong>, car elle mesure la valeur créée en valeur absolue.</p>
<h3>Durées de vie inégales</h3>
<p>On ne peut pas comparer directement les VAN de deux projets de durées différentes. On utilise l'<strong>annuité équivalente</strong> : la VAN divisée par le facteur d'actualisation de la durée du projet, qui donne un flux annuel comparable.</p>
<h3>Rationnement du capital</h3>
<p>Quand les fonds sont limités, on classe les projets par indice de profitabilité décroissant et on retient les meilleurs jusqu'à épuisement du budget.</p>`,
        },
        {
          title: "Analyser le risque d'un projet",
          html: `<h3>Les prévisions sont incertaines</h3>
<p>Un projet repose sur des hypothèses de ventes, de prix, de coûts et de durée. On évalue leur effet sur la VAN par plusieurs méthodes.</p>
<ul>
<li>L'<strong>analyse de sensibilité</strong> fait varier un paramètre à la fois (ventes - 10 %, coûts + 5 %) et observe la VAN. On repère les hypothèses critiques.</li>
<li>L'<strong>analyse de scénarios</strong> construit des cas cohérents (pessimiste, central, optimiste) combinant plusieurs hypothèses.</li>
<li>Le <strong>point mort du projet</strong> détermine la valeur de l'hypothèse pour laquelle la VAN s'annule.</li>
</ul>
<h3>Exemple</h3>
<p>Un projet a une VAN de +268 000 F. Si un test montre qu'une baisse de 10 % des ventes la rend négative, l'hypothèse de ventes est critique : il faut sécuriser les contrats avant d'investir.</p>
<h3>Un résultat est une aide à la décision</h3>
<p>Les critères chiffrés ne remplacent pas le jugement : alignement stratégique, risques non financiers et capacité de financement doivent aussi être pris en compte.</p>`,
        },
      ],
      quiz: [
        sc(
          "Pour deux projets exclusifs dont la VAN et le TRI divergent, que retient-on pour maximiser la richesse ?",
          ["Toujours le TRI le plus élevé", "La VAN la plus élevée", "Le projet le plus court", "Le projet le moins cher"],
          1,
          "La VAN mesure la richesse créée en valeur absolue.",
        ),
        sc(
          "Que fait une analyse de sensibilité ?",
          ["Elle supprime les risques", "Elle compare les taux d'impôt", "Elle calcule le BFR", "Elle fait varier une hypothèse à la fois pour observer l'effet sur la VAN"],
          3,
          "Elle repère les hypothèses les plus critiques.",
        ),
        vf(
          "Les critères financiers dispensent de tout jugement sur l'alignement stratégique du projet.",
          false,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Pourquoi raisonne-t-on en flux de trésorerie et non en résultat comptable ?",
      ["Parce que le résultat est toujours faux", "Parce que l'argent réellement encaissé et décaissé détermine la valeur créée", "Parce que les impôts n'existent pas", "Parce que la comptabilité est interdite"],
      1,
      "La valeur créée dépend des encaissements et décaissements réels et de leur date.",
    ),
    sc(
      "CA : 2 000 000 F ; charges décaissables : 1 200 000 F ; amortissement : 300 000 F ; impôt 30 %. Quel est le flux d'exploitation ?",
      ["800 000 F", "560 000 F", "650 000 F", "500 000 F"],
      2,
      "800 000 x 0,7 + 300 000 x 0,3 = 560 000 + 90 000 = 650 000 F.",
    ),
    mc(
      "Quels éléments sont à intégrer en fin de projet ?",
      ["La valeur résiduelle des équipements", "Les coûts d'étude déjà payés", "La récupération du BFR", "Les frais financiers passés"],
      [0, 2],
    ),
    sc(
      "Quelle est la valeur actuelle de 110 000 F reçus dans un an avec un taux de 10 % ?",
      ["99 000 F", "110 000 F", "121 000 F", "100 000 F"],
      3,
    ),
    sc(
      "Un projet avec VAN négative :",
      ["Détruit de la valeur au taux exigé", "Crée toujours de la valeur", "A un TRI supérieur au taux exigé", "A un indice de profitabilité supérieur à 1"],
      0,
      "Il rapporte moins que le rendement exigé.",
    ),
    sc(
      "Valeur actuelle des flux : 1 200 000 F ; investissement : 1 000 000 F. Quel est l'indice de profitabilité ?",
      ["0,83", "1,2", "0,2", "2,2"],
      1,
      "1 200 000 / 1 000 000 = 1,2.",
    ),
    vf(
      "Le délai de récupération simple ignore les flux postérieurs à la récupération de l'investissement.",
      true,
    ),
    sc(
      "Pour comparer deux projets exclusifs de durées de vie différentes, on utilise :",
      ["Le délai de récupération simple uniquement", "L'annuité équivalente", "Le taux d'impôt", "Le résultat comptable"],
      1,
      "Elle ramène chaque projet à un flux annuel comparable.",
    ),
  ],
};

const SEUIL: SeedCourse = {
  title: "Seuil de rentabilité et levier opérationnel",
  subtitle: "Savoir combien vendre pour ne pas perdre d'argent et mesurer son risque",
  description:
    "Calculez le seuil de rentabilité en quantités, en valeur et en date, mesurez votre marge de sécurité et comprenez l'effet de levier opérationnel. Une formation très concrète pour fixer des objectifs de vente et simuler vos décisions de prix.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 180,
  price: 8000,
  compareAtPrice: 12000,
  objectives: [
    "Séparer les charges fixes des charges variables",
    "Calculer la marge sur coût variable unitaire et le taux de marge",
    "Déterminer le seuil de rentabilité en quantités, en valeur et en date",
    "Mesurer la marge de sécurité et le levier opérationnel",
    "Simuler l'effet d'un changement de prix ou de coûts",
  ],
  requirements: ["Savoir calculer des pourcentages", "Notions de charges et de produits"],
  modules: [
    {
      title: "Charges fixes, charges variables et marge",
      description: "Les briques indispensables du calcul.",
      minutes: 55,
      lessons: [
        {
          title: "Distinguer charges fixes et variables",
          html: `<h3>Réagir ou non à l'activité</h3>
<p>Les <strong>charges variables</strong> évoluent proportionnellement au volume d'activité : matières premières, emballages, commissions des vendeurs, transport sur ventes. Les <strong>charges fixes</strong> ne dépendent pas du volume à court terme : loyer, assurances, salaires permanents, abonnements.</p>
<h3>Des charges semi-variables</h3>
<p>Certaines charges comportent les deux parties, comme un forfait téléphonique avec facturation au-delà d'un seuil. Il faut les décomposer : une part fixe et une part variable par unité.</p>
<h3>Fixe ne veut pas dire éternel</h3>
<p>Une charge est fixe dans une certaine plage d'activité. Au-delà d'un seuil, on doit louer un deuxième local ou recruter : c'est une charge fixe qui progresse par paliers. L'analyse doit toujours préciser la plage de validité.</p>
<p>Exemple : un traiteur a 4 000 000 F de charges fixes par an (loyer, salaires, assurance) et, par repas, 2 500 F de matières et 500 F de livraison, soit 3 000 F de charges variables par repas.</p>`,
        },
        {
          title: "La marge sur coût variable",
          html: `<h3>Ce qu'il reste pour couvrir les charges fixes</h3>
<p>La <strong>marge sur coût variable</strong> (MCV) est la différence entre le prix de vente et les charges variables. Par unité : MCV unitaire = prix de vente - coût variable unitaire. Le <strong>taux de marge sur coût variable</strong> = MCV / prix de vente.</p>
<h3>Exemple chiffré</h3>
<p>Un produit se vend 20 000 F et coûte 12 000 F de charges variables. MCV unitaire : 8 000 F. Taux : 8 000 / 20 000 = 40 %. Chaque unité vendue contribue donc pour 8 000 F à couvrir les charges fixes, puis au bénéfice.</p>
<h3>Une relation de résultat</h3>
<p>Résultat = MCV totale - charges fixes. Avec 800 unités vendues, la MCV est de 6 400 000 F ; si les charges fixes atteignent 4 000 000 F, le résultat est de 2 400 000 F.</p>
<p>La MCV est un meilleur outil de décision que le bénéfice unitaire calculé en coûts complets, car elle ne dépend pas de la répartition arbitraire des charges fixes.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle charge est typiquement variable pour un restaurant ?",
          ["Le loyer", "Le coût des ingrédients par plat", "L'assurance annuelle", "Le salaire du gérant"],
          1,
          "Le coût des ingrédients augmente avec le nombre de plats.",
        ),
        sc(
          "Prix de vente : 15 000 F ; charges variables : 9 000 F. Quel est le taux de marge sur coût variable ?",
          ["60 %", "6 %", "40 %", "9 %"],
          2,
          "6 000 / 15 000 = 40 %.",
        ),
        vf(
          "Une charge fixe peut progresser par paliers au-delà d'une certaine plage d'activité.",
          true,
        ),
      ],
    },
    {
      title: "Calculer le seuil de rentabilité",
      description: "En quantités, en valeur, en date.",
      minutes: 65,
      lessons: [
        {
          title: "Les formules du seuil de rentabilité",
          html: `<h3>Définition</h3>
<p>Le seuil de rentabilité (ou point mort) est le niveau d'activité pour lequel le résultat est nul : la marge sur coût variable couvre exactement les charges fixes.</p>
<ul>
<li><strong>En valeur</strong> = charges fixes / taux de marge sur coût variable.</li>
<li><strong>En quantités</strong> = charges fixes / MCV unitaire.</li>
</ul>
<h3>Exemple</h3>
<p>Charges fixes : 4 000 000 F ; prix : 20 000 F ; coût variable : 12 000 F ; MCV unitaire : 8 000 F ; taux : 40 %.</p>
<ul>
<li>Seuil en quantités : 4 000 000 / 8 000 = 500 unités.</li>
<li>Seuil en valeur : 4 000 000 / 0,40 = 10 000 000 F (soit 500 x 20 000 F).</li>
</ul>
<h3>Résultat cible</h3>
<p>Pour viser un bénéfice de 3 000 000 F, on ajoute cette cible aux charges fixes : (4 000 000 + 3 000 000) / 8 000 = 875 unités.</p>
<p>Ces calculs supposent un prix et un coût variable unitaires stables, et une seule gamme de produits.</p>`,
        },
        {
          title: "La date du seuil et la marge de sécurité",
          html: `<h3>À quelle date atteint-on le seuil ?</h3>
<p>Si l'activité est répartie régulièrement sur l'année, la date du point mort = (seuil de rentabilité / chiffre d'affaires annuel) x 12 mois ou 360 jours. Avec un seuil de 10 000 000 F et un chiffre d'affaires de 16 000 000 F : 10 / 16 x 12 = 7,5 mois, soit la mi-août. À partir de cette date, chaque vente contribue directement au bénéfice.</p>
<p>Pour une activité saisonnière, il faut utiliser les ventes cumulées mensuelles plutôt qu'une répartition linéaire.</p>
<h3>La marge de sécurité</h3>
<p>Marge de sécurité = chiffre d'affaires réalisé - seuil de rentabilité. En pourcentage : (CA - seuil) / CA.</p>
<p>Exemple : 800 unités vendues pour un seuil de 500. Marge de sécurité = 300 unités, soit 300 / 800 = 37,5 %. Les ventes peuvent diminuer de 37,5 % avant que l'activité devienne déficitaire.</p>
<p>Plus la marge de sécurité est faible, plus l'entreprise est fragile face à un ralentissement.</p>`,
        },
      ],
      quiz: [
        sc(
          "Charges fixes : 3 000 000 F ; MCV unitaire : 6 000 F. Quel est le seuil de rentabilité en quantités ?",
          ["500 unités", "18 unités", "2 000 unités", "50 unités"],
          0,
          "3 000 000 / 6 000 = 500 unités.",
        ),
        sc(
          "Pour un résultat cible de 1 000 000 F avec des charges fixes de 2 000 000 F et une MCV unitaire de 1 000 F, combien d'unités faut-il vendre ?",
          ["2 000", "1 000", "3 000", "1 500"],
          2,
          "(2 000 000 + 1 000 000) / 1 000 = 3 000.",
        ),
        sc(
          "Avec 600 unités vendues et un seuil de 450, quelle est la marge de sécurité en pourcentage des ventes ?",
          ["33 %", "75 %", "150 %", "25 %"],
          3,
          "(600 - 450) / 600 = 25 %.",
        ),
      ],
    },
    {
      title: "Levier opérationnel et simulations",
      description: "Mesurer le risque et tester les décisions.",
      minutes: 60,
      lessons: [
        {
          title: "Le levier opérationnel",
          html: `<h3>Un effet d'amplification</h3>
<p>Quand les charges fixes sont élevées, une petite variation du chiffre d'affaires entraîne une variation plus grande du résultat. Le <strong>levier opérationnel</strong> mesure cette sensibilité : levier = marge sur coût variable / résultat d'exploitation.</p>
<h3>Exemple</h3>
<p>MCV de 6 400 000 F et résultat de 2 400 000 F : levier = 2,67. Une hausse de 10 % des quantités vendues augmente donc le résultat d'environ 26,7 %. Vérification : 880 unités donnent une MCV de 7 040 000 F, soit un résultat de 3 040 000 F, +26,7 %.</p>
<h3>Une arme à double tranchant</h3>
<p>Le levier joue aussi à la baisse : une chute de 10 % des ventes réduit le résultat de 26,7 %. Une entreprise fortement chargée en coûts fixes gagne beaucoup en période de croissance, mais subit davantage en période de ralentissement. Le levier est maximal près du point mort, car le résultat y est proche de zéro.</p>`,
        },
        {
          title: "Simuler des décisions de prix et de coûts",
          html: `<h3>Tester avant de décider</h3>
<p>Le modèle du seuil de rentabilité sert à simuler l'effet d'une décision.</p>
<h3>Baisse de prix de 10 %</h3>
<p>Prix de 20 000 F à 18 000 F, coût variable inchangé à 12 000 F : la MCV passe de 8 000 F à 6 000 F. Le seuil monte de 500 à 4 000 000 / 6 000, soit environ 667 unités. Une baisse de 10 % du prix réduit la MCV de 25 % : il faudra donc vendre un tiers de plus pour compenser.</p>
<h3>Hausse des charges fixes</h3>
<p>Un nouveau loyer augmente les charges fixes de 500 000 F : le seuil monte de 500 000 / 8 000, soit 62,5 unités.</p>
<h3>Plusieurs produits</h3>
<p>Avec plusieurs produits, on calcule un taux de marge moyen pondéré par la répartition des ventes (le mix). Si le mix évolue vers les produits à faible marge, le seuil monte même si le chiffre d'affaires reste le même.</p>
<p>Ces simulations aident à décider, mais elles reposent sur des hypothèses : il faut tester plusieurs scénarios.</p>`,
        },
      ],
      quiz: [
        sc(
          "MCV : 5 000 000 F ; résultat d'exploitation : 1 000 000 F. Quel est le levier opérationnel ?",
          ["0,2", "5", "4", "6"],
          1,
          "5 000 000 / 1 000 000 = 5.",
        ),
        sc(
          "Avec un levier de 4, une hausse de 5 % des ventes en volume augmente le résultat d'environ :",
          ["5 %", "9 %", "1,25 %", "20 %"],
          3,
          "4 x 5 % = 20 %.",
        ),
        vf(
          "Le levier opérationnel amplifie aussi les baisses de chiffre d'affaires.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quelle charge est fixe pour un atelier de couture ?",
      ["Le tissu utilisé par vêtement", "Les commissions sur ventes", "Le loyer du local", "L'emballage de chaque commande"],
      2,
      "Le loyer ne dépend pas du volume produit.",
    ),
    sc(
      "Prix de vente : 25 000 F ; coût variable : 15 000 F. Quelle est la MCV unitaire ?",
      ["10 000 F", "40 000 F", "15 000 F", "25 000 F"],
      0,
      "25 000 - 15 000 = 10 000 F.",
    ),
    sc(
      "Charges fixes : 6 000 000 F ; MCV unitaire : 10 000 F. Quel est le seuil en quantités ?",
      ["60 unités", "6 000 unités", "600 unités", "16 000 unités"],
      2,
      "6 000 000 / 10 000 = 600 unités.",
    ),
    sc(
      "Charges fixes : 6 000 000 F ; taux de MCV : 25 %. Quel est le seuil en valeur ?",
      ["1 500 000 F", "6 000 000 F", "30 000 000 F", "24 000 000 F"],
      3,
      "6 000 000 / 0,25 = 24 000 000 F.",
    ),
    sc(
      "Seuil : 12 000 000 F ; chiffre d'affaires annuel régulier : 18 000 000 F. À quel moment le seuil est-il atteint ?",
      ["Au bout de 8 mois", "Au bout de 12 mois", "Au bout de 3 mois", "Au bout de 6 mois"],
      0,
      "12 / 18 x 12 = 8 mois.",
    ),
    mc(
      "Quels éléments augmentent le seuil de rentabilité ?",
      ["Une hausse des charges fixes", "Une hausse du prix de vente à coûts inchangés", "Une baisse de la MCV unitaire", "Une baisse des charges fixes"],
      [0, 2],
    ),
    vf(
      "Plus le levier opérationnel est élevé, plus le résultat est sensible aux variations du chiffre d'affaires.",
      true,
    ),
    sc(
      "Un produit vendu 10 000 F a un coût variable de 6 000 F. Le prix baisse à 9 000 F. De combien la MCV unitaire diminue-t-elle ?",
      ["De 10 %", "De 25 %", "De 50 %", "De 1 %"],
      1,
      "La MCV passe de 4 000 F à 3 000 F, soit -25 %.",
    ),
  ],
};

const SIG_CAF: SeedCourse = {
  title: "Soldes intermédiaires de gestion et capacité d'autofinancement",
  subtitle: "Lire le compte de résultat en cascade pour comprendre d'où vient la performance",
  description:
    "Découvrez comment décomposer le compte de résultat en soldes intermédiaires de gestion : marge, production, valeur ajoutée, excédent brut d'exploitation. Vous calculerez ensuite la capacité d'autofinancement et l'autofinancement pour juger la capacité d'une entreprise à financer son développement.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 210,
  price: 0,
  objectives: [
    "Calculer la marge commerciale, la production et la valeur ajoutée",
    "Déterminer l'excédent brut d'exploitation et le résultat d'exploitation",
    "Enchaîner les soldes jusqu'au résultat net",
    "Calculer la capacité d'autofinancement par deux méthodes",
    "Interpréter la CAF et l'autofinancement",
  ],
  requirements: ["Savoir lire un compte de résultat", "Connaître la distinction entre charges et produits"],
  modules: [
    {
      title: "De la marge à la valeur ajoutée",
      description: "Les premiers soldes de la cascade.",
      minutes: 70,
      lessons: [
        {
          title: "Pourquoi décomposer le compte de résultat ?",
          html: `<h3>Un résultat unique cache plusieurs réalités</h3>
<p>Le résultat net est la somme d'éléments très différents : l'activité courante, le financement, les opérations exceptionnelles, l'impôt. Un bénéfice peut venir d'une vente de terrain, sans que le métier soit rentable. Les <strong>soldes intermédiaires de gestion</strong> (SIG) distinguent ces niveaux en présentant le compte de résultat en cascade.</p>
<h3>La logique de la cascade</h3>
<ol>
<li>Activité de négoce : la marge commerciale.</li>
<li>Activité de production : la production de l'exercice.</li>
<li>Richesse créée : la valeur ajoutée.</li>
<li>Performance opérationnelle : l'excédent brut d'exploitation.</li>
<li>Résultat d'exploitation, puis résultat financier, courant, exceptionnel et net.</li>
</ol>
<p>Chaque solde répond à une question précise : l'entreprise gagne-t-elle de l'argent sur ses ventes ? Que reste-t-il après avoir rémunéré le personnel ? L'activité peut-elle financer son renouvellement ?</p>`,
        },
        {
          title: "Marge commerciale, production et valeur ajoutée",
          html: `<h3>Marge commerciale</h3>
<p>Marge commerciale = ventes de marchandises - coût d'achat des marchandises vendues (achats corrigés de la variation de stocks). Ventes de 10 000 et coût d'achat de 6 500 donnent 3 500.</p>
<h3>Production de l'exercice</h3>
<p>Production de l'exercice = production vendue + production stockée + production immobilisée. Si l'on vend pour 20 000 et que le stock de produits finis augmente de 1 000, la production est de 21 000.</p>
<h3>Valeur ajoutée</h3>
<p>Valeur ajoutée = marge commerciale + production de l'exercice - consommations de l'exercice en provenance de tiers (matières, fournitures, services extérieurs). Avec 3 500 + 21 000 - 12 000, elle atteint 12 500.</p>
<p>La valeur ajoutée mesure la richesse créée par l'entreprise elle-même. Elle se répartit ensuite entre le personnel (salaires), l'État (impôts et taxes), les prêteurs (intérêts), les actionnaires et l'entreprise elle-même (autofinancement).</p>`,
        },
      ],
      quiz: [
        sc(
          "Comment se calcule la marge commerciale ?",
          ["Ventes de marchandises - coût d'achat des marchandises vendues", "Production - charges de personnel", "Résultat net + amortissements", "Valeur ajoutée - impôts"],
          0,
          "Elle mesure le gain réalisé sur la revente de marchandises.",
        ),
        sc(
          "Production vendue : 15 000 ; production stockée : 2 000 ; production immobilisée : 500. Quelle est la production de l'exercice ?",
          ["15 000", "17 000", "13 000", "17 500"],
          3,
          "15 000 + 2 000 + 500 = 17 500.",
        ),
        vf(
          "La valeur ajoutée se calcule en soustrayant les charges de personnel de la production.",
          false,
          "On soustrait les consommations en provenance de tiers ; le personnel intervient après, pour calculer l'EBE.",
        ),
      ],
    },
    {
      title: "De l'EBE au résultat net",
      description: "Performance d'exploitation, résultat financier, exceptionnel et impôt.",
      minutes: 70,
      lessons: [
        {
          title: "L'excédent brut d'exploitation",
          html: `<h3>La performance avant politique d'investissement et de financement</h3>
<p>EBE = valeur ajoutée + subventions d'exploitation - impôts, taxes et versements assimilés - charges de personnel.</p>
<p>Avec une valeur ajoutée de 12 500, des charges de personnel de 7 000, 500 d'impôts et taxes et aucune subvention : EBE = 12 500 - 7 000 - 500 = 5 000.</p>
<h3>Pourquoi l'EBE est-il si suivi ?</h3>
<ul>
<li>Il est calculé <strong>avant</strong> les amortissements, les frais financiers et l'impôt sur les sociétés : il compare donc des entreprises ayant des politiques d'investissement et de financement différentes.</li>
<li>Il approche le flux de trésorerie généré par l'exploitation.</li>
<li>Il sert de base à de nombreux calculs, par exemple la capacité de remboursement d'une dette (dettes financières / EBE).</li>
</ul>
<h3>Résultat d'exploitation</h3>
<p>Résultat d'exploitation = EBE + autres produits et reprises - dotations aux amortissements et provisions - autres charges. Avec 1 200 de dotations, il est de 3 800.</p>`,
        },
        {
          title: "Du résultat courant au résultat net",
          html: `<h3>Les niveaux de résultat</h3>
<ul>
<li><strong>Résultat financier</strong> = produits financiers - charges financières (intérêts). Exemple : -400.</li>
<li><strong>Résultat courant avant impôt</strong> = résultat d'exploitation + résultat financier. Ici : 3 800 - 400 = 3 400.</li>
<li><strong>Résultat exceptionnel</strong> : opérations rares, comme la cession d'un équipement. Exemple : +200.</li>
<li><strong>Résultat net</strong> = résultat courant + résultat exceptionnel - participation des salariés - impôt sur les bénéfices.</li>
</ul>
<h3>Calcul de l'exemple</h3>
<p>3 400 + 200 = 3 600 avant impôt. Avec un impôt de 1 000, le résultat net ressort à 2 600.</p>
<h3>Lecture</h3>
<p>Si le résultat d'exploitation est faible mais que le résultat net est élevé grâce à une cession exceptionnelle, le bénéfice n'est pas durable. À l'inverse, un bon EBE écrasé par des charges financières traduit un endettement excessif.</p>`,
        },
      ],
      quiz: [
        sc(
          "Comment calcule-t-on l'EBE à partir de la valeur ajoutée ?",
          ["Valeur ajoutée + charges de personnel", "Valeur ajoutée - impôts - charges de personnel (+ subventions d'exploitation)", "Valeur ajoutée - dotations aux amortissements seulement", "Valeur ajoutée + dividendes"],
          1,
          "L'EBE se calcule après les charges de personnel et les impôts d'exploitation.",
        ),
        sc(
          "Valeur ajoutée : 8 000 ; charges de personnel : 5 000 ; impôts et taxes : 300 ; pas de subvention. Quel est l'EBE ?",
          ["2 700", "3 000", "2 300", "13 300"],
          0,
          "8 000 - 5 000 - 300 = 2 700.",
        ),
        sc(
          "Pourquoi l'EBE permet-il de comparer des entreprises ?",
          ["Il inclut l'impôt", "Il est calculé avant amortissements, frais financiers et impôt sur les sociétés", "Il ignore le chiffre d'affaires", "Il est toujours positif"],
          1,
          "Il est neutre vis-à-vis des choix d'investissement et de financement.",
        ),
      ],
    },
    {
      title: "La capacité d'autofinancement",
      description: "Mesurer les ressources générées par l'activité.",
      minutes: 70,
      lessons: [
        {
          title: "Calculer la CAF",
          html: `<h3>Définition</h3>
<p>La capacité d'autofinancement (CAF) représente les ressources financières potentielles générées par l'activité de l'exercice, disponibles pour rembourser des dettes, investir ou distribuer des dividendes. Elle ne tient pas compte des variations du besoin en fonds de roulement.</p>
<h3>Méthode additive à partir du résultat net</h3>
<ul>
<li>Résultat net</li>
<li>+ Dotations aux amortissements et provisions (charges non décaissées)</li>
<li>- Reprises sur amortissements et provisions (produits non encaissés)</li>
<li>+ Valeur nette comptable des éléments d'actif cédés</li>
<li>- Produits des cessions d'éléments d'actif</li>
</ul>
<p>Exemple : résultat net de 2 600 et dotations de 1 200, sans cession ni reprise : CAF = 3 800.</p>
<h3>Méthode soustractive à partir de l'EBE</h3>
<p>CAF = EBE + autres produits encaissables - autres charges décaissables - impôt. Ici : 5 000 - 400 de frais financiers + 200 de produit exceptionnel encaissable - 1 000 d'impôt = 3 800. Les deux méthodes donnent le même résultat.</p>`,
        },
        {
          title: "De la CAF à l'autofinancement",
          html: `<h3>L'autofinancement</h3>
<p>Une partie de la CAF est distribuée aux associés. Ce qui reste est l'<strong>autofinancement</strong> : autofinancement = CAF - dividendes distribués. Avec une CAF de 3 800 et 800 de dividendes, l'entreprise conserve 3 000 pour financer ses besoins.</p>
<h3>Utilisations de la CAF</h3>
<ul>
<li>Rembourser les emprunts en cours.</li>
<li>Financer de nouveaux investissements sans recourir à l'endettement.</li>
<li>Financer l'augmentation du besoin en fonds de roulement liée à la croissance.</li>
<li>Rémunérer les associés.</li>
</ul>
<h3>Interpréter</h3>
<p>Une CAF régulière et supérieure aux remboursements annuels d'emprunt montre une entreprise capable de se financer. Une CAF insuffisante contraint à s'endetter davantage ou à céder des actifs. Le ratio dettes financières / CAF indique le nombre d'années nécessaires au remboursement : au-delà de trois à quatre ans, la banque devient prudente.</p>`,
        },
      ],
      quiz: [
        sc(
          "Résultat net : 4 000 ; dotations : 1 500 ; reprises : 300 ; pas de cession. Quelle est la CAF ?",
          ["5 200", "4 000", "5 800", "2 200"],
          0,
          "4 000 + 1 500 - 300 = 5 200.",
        ),
        sc(
          "Comment se calcule l'autofinancement ?",
          ["Résultat net + impôt", "CAF - dividendes distribués", "EBE + CAF", "CAF + emprunts"],
          1,
          "L'autofinancement est la part de CAF conservée dans l'entreprise.",
        ),
        vf(
          "Les dotations aux amortissements sont ajoutées au résultat net pour calculer la CAF, car elles ne correspondent pas à un décaissement.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Pourquoi utilise-t-on les soldes intermédiaires de gestion ?",
      ["Pour supprimer le résultat net", "Pour analyser de quels niveaux d'activité provient le résultat", "Pour calculer l'impôt à la place de l'administration", "Pour remplacer le bilan"],
      1,
      "Chaque solde isole un niveau de performance.",
    ),
    sc(
      "Ventes de marchandises : 50 000 ; coût d'achat des marchandises vendues : 35 000. Marge commerciale ?",
      ["85 000", "50 000", "15 000", "35 000"],
      2,
      "50 000 - 35 000 = 15 000.",
    ),
    sc(
      "Marge commerciale : 4 000 ; production de l'exercice : 30 000 ; consommations de tiers : 20 000. Quelle est la valeur ajoutée ?",
      ["14 000", "54 000", "10 000", "6 000"],
      0,
      "4 000 + 30 000 - 20 000 = 14 000.",
    ),
    sc(
      "Valeur ajoutée : 14 000 ; charges de personnel : 9 000 ; impôts et taxes : 1 000. L'EBE est de :",
      ["24 000", "5 000", "4 000", "14 000"],
      2,
    ),
    mc(
      "Quels éléments sont des charges non décaissées ajoutées au résultat net pour obtenir la CAF ?",
      ["Dotations aux amortissements", "Salaires payés", "Dotations aux provisions", "Achats de marchandises"],
      [0, 2],
    ),
    sc(
      "CAF : 6 000 ; dividendes distribués : 1 500. Quel est l'autofinancement ?",
      ["7 500", "4 500", "1 500", "6 000"],
      1,
      "6 000 - 1 500 = 4 500.",
    ),
    vf(
      "Un résultat net élevé provenant surtout d'une cession exceptionnelle d'actif traduit nécessairement une activité courante très rentable.",
      false,
      "Il faut examiner le résultat d'exploitation pour juger l'activité courante.",
    ),
    sc(
      "Dettes financières : 12 000 ; CAF annuelle : 4 000. En combien d'années la dette peut-elle être remboursée ?",
      ["8 ans", "3 ans", "16 ans", "0,33 an"],
      1,
    ),
  ],
};

const BFR: SeedCourse = {
  title: "Fonds de roulement, BFR et équilibre financier",
  subtitle: "Comprendre pourquoi une entreprise rentable peut manquer d'argent",
  description:
    "Analysez le bilan sous l'angle fonctionnel : fonds de roulement net global, besoin en fonds de roulement et trésorerie nette. Vous apprendrez à diagnostiquer les déséquilibres et à agir sur les stocks, les clients et les fournisseurs.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 240,
  price: 15000,
  objectives: [
    "Classer les postes du bilan en emplois et ressources stables et cycliques",
    "Calculer le fonds de roulement net global",
    "Calculer le besoin en fonds de roulement en valeur et en jours de chiffre d'affaires",
    "Déterminer la trésorerie nette et interpréter les situations types",
    "Proposer des leviers pour réduire le BFR et financer la croissance",
  ],
  requirements: ["Savoir lire un bilan", "Connaître les notions de stocks, créances et dettes"],
  modules: [
    {
      title: "Le bilan fonctionnel et le fonds de roulement",
      description: "Lire le bilan selon la fonction de chaque poste.",
      minutes: 80,
      lessons: [
        {
          title: "Emplois stables, ressources stables et cycle d'exploitation",
          html: `<h3>Regrouper par fonction</h3>
<p>Le bilan fonctionnel regroupe les postes selon leur rôle dans la vie de l'entreprise, plutôt que selon leur nature comptable.</p>
<ul>
<li>Les <strong>emplois stables</strong> : immobilisations (terrains, machines, logiciels).</li>
<li>Les <strong>ressources stables</strong> : capitaux propres, amortissements et provisions, dettes financières à long terme.</li>
<li>L'<strong>actif circulant d'exploitation</strong> : stocks et créances clients.</li>
<li>Le <strong>passif circulant d'exploitation</strong> : dettes fournisseurs, dettes fiscales et sociales.</li>
<li>La <strong>trésorerie</strong> : disponibilités à l'actif, concours bancaires courants au passif.</li>
</ul>
<h3>Le principe d'équilibre</h3>
<p>Les besoins durables (machines) doivent être financés par des ressources durables (capitaux propres, emprunt à long terme). Financer une machine avec un découvert bancaire revient à rembourser à court terme une dépense qui ne se récupérera qu'en plusieurs années : un déséquilibre classique.</p>`,
        },
        {
          title: "Le fonds de roulement net global",
          html: `<h3>Définition</h3>
<p>Le fonds de roulement net global (FRNG) est l'excédent des ressources stables sur les emplois stables : FRNG = ressources stables - emplois stables. C'est la marge de sécurité financière à long terme dont dispose l'entreprise après avoir financé ses immobilisations.</p>
<h3>Exemple</h3>
<p>Ressources stables : 300 millions de F ; emplois stables (immobilisations) : 230 millions. FRNG = 300 - 230 = 70 millions.</p>
<h3>Vue par le haut du bilan ou par le bas</h3>
<p>On obtient le même résultat avec les éléments à court terme : FRNG = actif circulant total (stocks, créances, trésorerie) - dettes à court terme.</p>
<h3>Interprétation</h3>
<ul>
<li>FRNG <strong>positif</strong> : une partie de l'actif circulant est financée par des ressources durables, ce qui est rassurant.</li>
<li>FRNG <strong>négatif</strong> : des investissements durables sont financés par des ressources à court terme, ce qui est risqué, sauf cas particulier comme la grande distribution.</li>
</ul>
<p>Le FRNG seul ne suffit pas : il doit être comparé au besoin en fonds de roulement.</p>`,
        },
      ],
      quiz: [
        sc(
          "Comment se calcule le FRNG ?",
          ["Ressources stables - emplois stables", "Stocks + créances", "Dettes - capitaux propres", "Résultat net + amortissements"],
          0,
          "FRNG = ressources stables - emplois stables.",
        ),
        sc(
          "Ressources stables : 450 ; emplois stables : 520. Le FRNG est de :",
          ["70", "-70", "970", "0"],
          1,
          "450 - 520 = -70.",
        ),
        vf(
          "Financer une machine par un découvert bancaire respecte le principe d'équilibre financier.",
          false,
          "Un besoin durable doit être financé par des ressources durables.",
        ),
      ],
    },
    {
      title: "Le BFR et la trésorerie nette",
      description: "Mesurer le besoin généré par le cycle d'exploitation.",
      minutes: 80,
      lessons: [
        {
          title: "Calculer et interpréter le BFR",
          html: `<h3>Un décalage entre dépenses et encaissements</h3>
<p>Une entreprise paie ses achats, stocke, produit, puis attend l'encaissement de ses clients. Ce décalage immobilise de l'argent : c'est le <strong>besoin en fonds de roulement d'exploitation</strong>.</p>
<h3>Formule</h3>
<p>BFR d'exploitation = stocks + créances clients - dettes fournisseurs - dettes fiscales et sociales d'exploitation.</p>
<h3>Exemple</h3>
<p>Stocks : 40 ; créances clients : 60 ; dettes fournisseurs : 50. BFR = 40 + 60 - 50 = 50 millions de F.</p>
<h3>Exprimer en jours</h3>
<p>BFR en jours de chiffre d'affaires = BFR / chiffre d'affaires HT x 360. Avec 600 millions de ventes : 50 / 600 x 360 = 30 jours. Cela signifie que l'entreprise immobilise l'équivalent d'un mois de ventes dans son cycle.</p>
<h3>BFR hors exploitation</h3>
<p>On distingue le BFR hors exploitation (créances sur cessions d'immobilisations, dettes sur investissements, impôt sur les sociétés), qui ne dépend pas du cycle d'exploitation courant.</p>`,
        },
        {
          title: "La trésorerie nette et les situations types",
          html: `<h3>La relation fondamentale</h3>
<p>Trésorerie nette = FRNG - BFR = disponibilités - concours bancaires courants.</p>
<p>Exemple : FRNG de 70 et BFR de 50 : trésorerie nette de 20 millions. L'entreprise a plus de ressources durables que de besoins de cycle : l'excédent se retrouve en trésorerie.</p>
<h3>Trois situations</h3>
<ul>
<li><strong>FRNG supérieur au BFR</strong> : trésorerie positive, situation confortable (attention aux fonds dormants).</li>
<li><strong>FRNG inférieur au BFR</strong> : trésorerie négative, l'entreprise recourt au découvert ou à l'escompte : situation tendue si elle devient permanente.</li>
<li><strong>BFR négatif</strong> : cas fréquent dans la distribution ou la restauration, où les clients paient comptant et les fournisseurs plus tard. Le cycle génère de la trésorerie.</li>
</ul>
<h3>Un point d'attention</h3>
<p>Un FRNG positif ne protège pas si le BFR est encore plus élevé : le vrai diagnostic repose sur la comparaison des deux.</p>`,
        },
      ],
      quiz: [
        sc(
          "Stocks : 30 ; créances clients : 45 ; dettes fournisseurs : 35. Quel est le BFR d'exploitation ?",
          ["110", "40", "75", "35"],
          1,
          "30 + 45 - 35 = 40.",
        ),
        sc(
          "FRNG : 40 ; BFR : 60. Quelle est la trésorerie nette ?",
          ["-20", "20", "100", "-100"],
          0,
          "40 - 60 = -20.",
        ),
        sc(
          "Pourquoi le BFR est-il souvent négatif dans la grande distribution ?",
          ["Les clients paient comptant et les fournisseurs sont payés plus tard", "Les stocks sont nuls", "Il n'y a aucune dette", "Les clients paient à 90 jours"],
          0,
          "Le cycle génère alors de la trésorerie.",
        ),
      ],
    },
    {
      title: "Piloter et financer le BFR",
      description: "Leviers d'action et effet de la croissance.",
      minutes: 80,
      lessons: [
        {
          title: "Les leviers pour réduire le BFR",
          html: `<h3>Agir sur les trois composantes</h3>
<p>Réduire le BFR libère de la trésorerie sans emprunt. Trois leviers principaux existent.</p>
<ul>
<li><strong>Les clients</strong> : facturer rapidement, relancer systématiquement, proposer un escompte pour paiement anticipé, demander des acomptes, suivre les retards par client.</li>
<li><strong>Les stocks</strong> : adapter les approvisionnements aux ventes, supprimer les références dormantes, négocier des livraisons plus fréquentes et plus petites.</li>
<li><strong>Les fournisseurs</strong> : négocier des délais de paiement plus longs, dans le respect de la loi et sans fragiliser la relation.</li>
</ul>
<h3>Mesurer l'effet</h3>
<p>Avec un chiffre d'affaires de 720 millions de F, soit 2 millions par jour, réduire le délai clients de 10 jours libère environ 20 millions de F de trésorerie. L'effet est durable si le nouveau délai est maintenu.</p>
<h3>Attention aux compromis</h3>
<p>Réduire trop les stocks peut provoquer des ruptures de vente ; imposer des délais très courts aux clients peut les faire partir. Chaque levier se pèse avec son effet commercial.</p>`,
        },
        {
          title: "Croissance, financement et effet de ciseaux",
          html: `<h3>Croître consomme de la trésorerie</h3>
<p>Quand l'activité augmente, les stocks et créances augmentent plus vite que les dettes fournisseurs. Le BFR croît avec le chiffre d'affaires. Une entreprise très rentable peut manquer de trésorerie si elle croît trop vite : c'est la <strong>croissance non financée</strong>.</p>
<p>Exemple : BFR de 30 jours de chiffre d'affaires. Si les ventes passent de 600 à 900 millions de F, le BFR passe de 50 à 75 millions de F : 25 millions de F doivent être financés.</p>
<h3>L'effet de ciseaux</h3>
<p>Il apparaît quand les charges (et le BFR) augmentent plus vite que les produits, ou quand les clients paient plus lentement alors que les fournisseurs exigent un paiement plus rapide. La trésorerie se dégrade alors rapidement.</p>
<h3>Comment financer le BFR ?</h3>
<ul>
<li>Le <strong>fonds de roulement</strong> (financement durable) : à privilégier pour la partie permanente du BFR.</li>
<li>Les <strong>crédits de campagne</strong> ou le découvert autorisé pour les pics saisonniers.</li>
<li>L'<strong>affacturage</strong> ou l'escompte, qui transforment les créances en trésorerie immédiate moyennant un coût.</li>
</ul>`,
        },
      ],
      quiz: [
        sc(
          "Un chiffre d'affaires de 360 millions représente 1 million par jour. Réduire le délai clients de 15 jours libère environ :",
          ["15 millions", "360 millions", "1 million", "5 millions"],
          0,
          "15 jours x 1 million = 15 millions.",
        ),
        mc(
          "Quels leviers permettent de réduire le BFR ?",
          ["Relancer systématiquement les clients", "Augmenter les stocks dormants", "Éliminer les références à rotation très lente", "Négocier de meilleurs délais fournisseurs"],
          [0, 2, 3],
        ),
        vf(
          "Une forte croissance du chiffre d'affaires peut augmenter le BFR et créer un besoin de financement.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quel principe d'équilibre financier est généralement recommandé ?",
      ["Financer les besoins durables par des ressources durables", "Financer les machines par un découvert", "Financer les stocks uniquement par les capitaux propres", "Ne jamais avoir de dettes"],
      0,
      "On évite d'adosser un besoin durable à une ressource à court terme.",
    ),
    sc(
      "Ressources stables : 600 ; emplois stables : 480. Quel est le FRNG ?",
      ["-120", "1 080", "120", "480"],
      2,
      "600 - 480 = 120.",
    ),
    sc(
      "Stocks : 80 ; créances clients : 120 ; dettes fournisseurs : 90 ; dettes fiscales et sociales : 30. Quel est le BFR d'exploitation ?",
      ["320", "80", "140", "200"],
      1,
      "80 + 120 - 90 - 30 = 80.",
    ),
    sc(
      "BFR : 80 ; chiffre d'affaires HT : 960. Quel est le BFR en jours de chiffre d'affaires ?",
      ["30 jours", "12 jours", "80 jours", "360 jours"],
      0,
      "80 / 960 x 360 = 30 jours.",
    ),
    sc(
      "FRNG : 90 ; BFR : 60. Quelle est la trésorerie nette ?",
      ["-30", "150", "540", "30"],
      3,
      "90 - 60 = 30.",
    ),
    mc(
      "Une trésorerie nette négative persistante peut conduire à :",
      ["Un recours durable au découvert", "Un excédent de trésorerie dormante", "Un coût financier croissant", "Une réduction automatique des dettes"],
      [0, 2],
    ),
    vf(
      "Un BFR négatif signifie que le cycle d'exploitation génère de la trésorerie.",
      true,
    ),
    sc(
      "Quel levier agit sur le BFR du côté des fournisseurs ?",
      ["Raccourcir leur délai de paiement", "Négocier des délais de paiement plus longs", "Doubler les commandes", "Supprimer les contrats"],
      1,
      "Payer plus tard réduit le BFR.",
    ),
  ],
};

export const FIN_1_COURSES: SeedCourse[] = [
  RATIOS,
  BUDGET,
  CONTROLE_GESTION,
  COUTS,
  AUDIT_INTERNE,
  TABLEAUX_BORD,
  CONSOLIDATION,
  PROJETS,
  SEUIL,
  SIG_CAF,
  BFR,
];
