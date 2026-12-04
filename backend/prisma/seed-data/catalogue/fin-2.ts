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

const LEVEE_DE_FONDS: SeedCourse = {
  title: "Lever des fonds : de l'amorçage à la série A",
  subtitle: "Préparer, négocier et réussir sa première levée auprès d'investisseurs",
  description:
    "Cette formation explique comment une startup se finance auprès de business angels et de fonds de capital-risque. Vous apprendrez à préparer votre dossier, à comprendre la valorisation et la dilution, et à négocier les principaux termes d'un accord.",
  category: "Finance et gestion",
  level: "advanced",
  minutes: 300,
  price: 35000,
  compareAtPrice: 45000,
  objectives: [
    "Distinguer les étapes de financement d'une startup, de l'amorçage à la série A",
    "Préparer un pitch deck et un dossier d'investissement convaincants",
    "Calculer une dilution après une levée de fonds",
    "Comparer les types d'investisseurs et leurs attentes",
    "Repérer les clauses clés d'un term sheet",
  ],
  requirements: ["Avoir un projet ou une startup en cours de création", "Notions de base en gestion d'entreprise"],
  modules: [
    {
      title: "Les étapes et les acteurs du financement",
      description: "Les grandes phases de levée de fonds et les investisseurs qui les financent.",
      minutes: 100,
      lessons: [
        {
          title: "Du love money à la série A",
          html: `<h3>Un financement par étapes</h3>
<p>Une startup ne lève pas tout son capital d'un coup. Elle franchit des étapes, chacune correspondant à un niveau de risque et de preuve apportée.</p>
<ul>
<li><strong>Love money</strong> : les premières sommes viennent des fondateurs, de la famille et des proches.</li>
<li><strong>Pré-amorçage et amorçage (seed)</strong> : on finance un prototype et les premiers clients, souvent via des business angels.</li>
<li><strong>Série A</strong> : la traction est démontrée (revenus récurrents, croissance), et un fonds de capital-risque finance le passage à l'échelle.</li>
<li><strong>Séries B et suivantes</strong> : accélération et expansion à de nouveaux marchés.</li>
</ul>
<p>Plus l'entreprise avance, plus les montants augmentent et plus le risque perçu diminue. Chaque tour doit donner assez de trésorerie pour atteindre le jalon suivant, généralement sur 12 à 24 mois.</p>`,
        },
        {
          title: "Business angels, fonds et accélérateurs",
          html: `<h3>Qui finance quoi ?</h3>
<p>Chaque investisseur a ses motivations, son horizon et son ticket moyen. Bien choisir, c'est éviter de perdre du temps avec des acteurs qui n'investissent pas à votre stade.</p>
<ul>
<li><strong>Les business angels</strong> sont des particuliers qui investissent leurs fonds personnels et apportent souvent un réseau et des conseils.</li>
<li><strong>Les fonds de capital-risque</strong> gèrent l'argent d'autres investisseurs et visent de fortes sorties, ce qui impose une croissance rapide.</li>
<li><strong>Les accélérateurs et incubateurs</strong> offrent un accompagnement, parfois quelques fonds, en échange d'une petite part du capital.</li>
<li><strong>Les institutions de développement</strong> peuvent apporter dons, prêts d'honneur ou garanties.</li>
</ul>
<blockquote>Un investisseur ne finance pas seulement une idée : il parie sur une équipe capable de l'exécuter.</blockquote>
<p>Renseignez-vous sur les participations passées d'un investisseur avant de le contacter.</p>`,
        },
      ],
      quiz: [
        sc(
          "À quelle étape un fonds de capital-risque intervient-il typiquement pour financer le passage à l'échelle ?",
          ["Love money", "Série A", "Pré-amorçage", "Création de la société"],
          1,
        ),
        sc(
          "Qui sont les business angels ?",
          ["Des banques commerciales", "Des particuliers qui investissent leur argent personnel", "Des agents de l'État", "Des fournisseurs de la startup"],
          1,
        ),
        vf(
          "Chaque tour de financement doit permettre d'atteindre le jalon suivant de l'entreprise.",
          true,
          "Le montant levé est dimensionné pour couvrir généralement 12 à 24 mois d'activité.",
        ),
      ],
    },
    {
      title: "Valorisation, dilution et pitch",
      description: "Calculer ce que coûte une levée et convaincre les investisseurs.",
      minutes: 100,
      lessons: [
        {
          title: "Valorisation et dilution",
          html: `<h3>Pre-money, post-money</h3>
<p>La <strong>valorisation pre-money</strong> est la valeur de l'entreprise avant l'arrivée des fonds. La <strong>post-money</strong> est égale à la pre-money plus le montant levé.</p>
<p>La part de l'investisseur se calcule ainsi : <strong>montant investi divisé par la valorisation post-money</strong>.</p>
<h3>Un exemple chiffré</h3>
<p>Une startup est valorisée 400 millions XOF avant levée et elle lève 100 millions XOF. La post-money est de 500 millions. L'investisseur détient 100 / 500, soit 20 % du capital. Les fondateurs, qui détenaient 100 %, passent à 80 % : c'est la <strong>dilution</strong>.</p>
<p>Diluer n'est pas une perte en soi : 80 % d'une entreprise bien financée peut valoir davantage que 100 % d'une entreprise sans moyens. L'essentiel est de garder assez de parts pour rester motivé après plusieurs tours.</p>`,
        },
        {
          title: "Pitch deck et dossier d'investissement",
          html: `<h3>Un pitch court et structuré</h3>
<p>Le pitch deck présente votre histoire en une dizaine de diapositives. Les investisseurs le parcourent souvent en quelques minutes : chaque page doit avoir un message clair.</p>
<ol>
<li>Le problème et la taille du marché concerné.</li>
<li>La solution et ce qui la différencie.</li>
<li>Le modèle économique : comment l'entreprise gagne de l'argent.</li>
<li>La traction : clients, revenus, croissance mesurée.</li>
<li>L'équipe et ses compétences complémentaires.</li>
<li>Les prévisions financières et l'usage des fonds.</li>
<li>Le montant demandé.</li>
</ol>
<h3>Le dossier complémentaire</h3>
<p>Prévoyez un plan financier, un tableau de capital (cap table) et vos documents juridiques. Préparer cette <strong>data room</strong> à l'avance montre votre rigueur et accélère la décision. Entraînez-vous à présenter ce dossier à voix haute devant des mentors avant de rencontrer les investisseurs.</p>`,
        },
      ],
      quiz: [
        sc(
          "Une startup valorisée 400 M XOF avant levée lève 100 M XOF. Quelle est sa valorisation post-money ?",
          ["300 M XOF", "400 M XOF", "500 M XOF", "600 M XOF"],
          2,
        ),
        sc(
          "Dans ce même exemple, quelle part du capital détient l'investisseur ?",
          ["10 %", "25 %", "20 %", "40 %"],
          2,
          "100 / 500 = 20 %.",
        ),
        mc(
          "Quels éléments figurent classiquement dans un pitch deck ?",
          ["Le problème adressé", "La traction", "La liste des mots de passe de l'entreprise", "L'usage prévu des fonds"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Négocier et conclure",
      description: "Les clauses d'un term sheet et les erreurs à éviter.",
      minutes: 100,
      lessons: [
        {
          title: "Lire un term sheet",
          html: `<h3>Une lettre d'intention non contraignante</h3>
<p>Le <strong>term sheet</strong> résume les conditions principales de l'investissement avant la rédaction des contrats définitifs. Il engage peu juridiquement, mais fixe l'esprit de l'accord.</p>
<h3>Les clauses à examiner</h3>
<ul>
<li><strong>La valorisation</strong> et le montant investi.</li>
<li><strong>La préférence de liquidation</strong> : l'investisseur est remboursé en priorité en cas de vente ou de liquidation.</li>
<li><strong>L'anti-dilution</strong> : protège l'investisseur si un tour ultérieur se fait à une valorisation plus basse.</li>
<li><strong>Le vesting</strong> : les parts des fondateurs s'acquièrent progressivement, afin de garantir leur engagement.</li>
<li><strong>La gouvernance</strong> : sièges au conseil, décisions soumises à accord préalable.</li>
</ul>
<p>Faites toujours relire ces documents par un avocat spécialisé avant de signer. Une clause mal comprise aujourd'hui peut peser lourd lors d'un futur tour de financement ou d'une vente de l'entreprise.</p>`,
        },
        {
          title: "Négociation et erreurs fréquentes",
          html: `<h3>Négocier plus que le prix</h3>
<p>Se focaliser sur la seule valorisation est une erreur courante. Une valorisation élevée avec des clauses très protectrices pour l'investisseur peut vous être défavorable à la sortie.</p>
<h3>Les erreurs à éviter</h3>
<ul>
<li>Commencer à chercher des fonds quand il ne reste que quelques semaines de trésorerie.</li>
<li>Contacter trop peu d'investisseurs : prévoyez une liste ciblée et un processus mené en parallèle.</li>
<li>Surévaluer son entreprise, ce qui peut bloquer le tour suivant.</li>
<li>Négliger la transparence : cacher un problème est découvert lors de la vérification préalable (due diligence).</li>
<li>Choisir un investisseur uniquement pour son chèque, sans tenir compte de la relation.</li>
</ul>
<p>Souvenez-vous que vous vivrez plusieurs années avec vos investisseurs. Une bonne entente et des valeurs partagées comptent autant que le montant. Prenez le temps d'échanger avec d'autres fondateurs que cet investisseur a déjà accompagnés.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie la préférence de liquidation ?",
          ["L'investisseur vend ses parts avant les fondateurs", "L'investisseur est remboursé en priorité en cas de vente ou de liquidation", "Les fondateurs reçoivent un salaire supplémentaire", "L'entreprise rembourse ses dettes bancaires en premier"],
          1,
        ),
        sc(
          "Le vesting des fondateurs sert à :",
          ["Réduire les impôts", "Fixer le prix des produits", "Déterminer la couleur du logo", "Acquérir leurs parts progressivement pour garantir leur engagement"],
          3,
        ),
        vf(
          "Le term sheet est un contrat définitif qui remplace tous les autres documents juridiques.",
          false,
          "C'est un résumé des conditions principales, généralement non contraignant, avant les contrats définitifs.",
        ),
      ],
    },
  ],
  exam: [
    sc("Quelle étape suit généralement l'amorçage dans le financement d'une startup ?", ["Le love money", "La série A", "La faillite", "La cotation à l'ouverture"], 1),
    sc("Quelle est la formule de la valorisation post-money ?", ["Pre-money moins le montant levé", "Pre-money multipliée par deux", "Pre-money plus le montant levé", "Montant levé divisé par la part cédée moins un"], 2),
    sc("Une startup valorisée 900 M XOF en pre-money lève 100 M XOF. Quelle part détient le nouvel investisseur ?", ["10 %", "11 %", "9 %", "15 %"], 0, "100 / 1000 = 10 %."),
    vf("La dilution des fondateurs est toujours une mauvaise chose pour l'entreprise.", false, "Détenir moins de parts d'une entreprise mieux financée peut valoir plus."),
    mc("Quels acteurs peuvent financer une startup en phase d'amorçage ?", ["Les business angels", "Les accélérateurs", "Les institutions de développement", "Les concurrents directs sans aucun accord"], [0, 1, 2]),
    sc("Quelle clause protège l'investisseur si un tour ultérieur a lieu à une valorisation plus basse ?", ["Le vesting", "Le pitch", "La gouvernance", "L'anti-dilution"], 3),
    sc("Pourquoi préparer une data room à l'avance ?", ["Pour retarder la décision", "Pour montrer sa rigueur et accélérer la vérification préalable", "Pour éviter de rédiger un plan financier", "Pour cacher les informations négatives"], 1),
    vf("Il est recommandé de commencer la recherche de fonds quand il reste très peu de trésorerie.", false, "Une levée prend plusieurs mois : il faut s'y prendre en avance."),
  ],
};

const PLAN_FINANCIER: SeedCourse = {
  title: "Plan financier d'une startup : prévisions et seuil de rentabilité",
  subtitle: "Construire des prévisions crédibles sur trois ans, étape par étape",
  description:
    "Apprenez à traduire une idée de projet en chiffres : hypothèses de ventes, compte de résultat prévisionnel, plan de trésorerie et besoin de financement. Une méthode pratique pour convaincre banquiers et investisseurs.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 270,
  price: 22500,
  objectives: [
    "Formuler des hypothèses de ventes réalistes et documentées",
    "Construire un compte de résultat prévisionnel sur trois ans",
    "Calculer le seuil de rentabilité d'une activité",
    "Établir un plan de trésorerie mensuel",
    "Déterminer le besoin de financement initial",
  ],
  requirements: ["Comprendre les notions de chiffre d'affaires et de charges", "Savoir utiliser un tableur"],
  modules: [
    {
      title: "Hypothèses et compte de résultat prévisionnel",
      description: "Partir du marché pour estimer ventes, coûts et résultat.",
      minutes: 90,
      lessons: [
        {
          title: "Construire ses hypothèses de ventes",
          html: `<h3>Partir du réel, pas de l'espoir</h3>
<p>Un plan financier crédible repose sur des hypothèses explicites. Le chiffre d'affaires se calcule en multipliant des quantités par des prix, et chaque élément doit être justifié.</p>
<ul>
<li><strong>Le prix de vente</strong> : comparé à la concurrence et à la disposition à payer des clients.</li>
<li><strong>Le volume</strong> : nombre de clients touchés, taux de conversion, fréquence d'achat.</li>
<li><strong>La saisonnalité</strong> : certaines activités vendent davantage à certaines périodes.</li>
</ul>
<h3>Deux approches</h3>
<p>L'approche <strong>descendante</strong> part de la taille du marché et d'une part visée, ce qui est souvent trop optimiste. L'approche <strong>ascendante</strong> part de la capacité réelle (nombre de visites commerciales, de points de vente, d'heures disponibles) et s'avère plus crédible.</p>
<p>Prévoyez trois scénarios : prudent, central et ambitieux.</p>`,
        },
        {
          title: "Charges, marge et résultat prévisionnel",
          html: `<h3>Distinguer les types de charges</h3>
<p>Les <strong>charges variables</strong> évoluent avec l'activité (matières premières, commissions, emballages). Les <strong>charges fixes</strong> existent même sans vente (loyer, salaires, assurances, abonnements).</p>
<h3>De la marge au résultat</h3>
<ol>
<li>Chiffre d'affaires moins charges variables égale la <strong>marge sur coûts variables</strong>.</li>
<li>Marge sur coûts variables moins charges fixes égale le <strong>résultat d'exploitation</strong>.</li>
<li>On retire ensuite les intérêts et l'impôt pour obtenir le résultat net.</li>
</ol>
<p>Exemple : une boulangerie vend 5 000 000 XOF par mois, avec 2 000 000 de charges variables et 2 500 000 de charges fixes. Sa marge est de 3 000 000 et son résultat d'exploitation de 500 000 XOF.</p>
<p>Détaillez les trois premières années, avec une montée en charge réaliste des ventes et des recrutements.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle approche part de la capacité réelle de l'entreprise pour estimer les ventes ?",
          ["L'approche ascendante", "L'approche descendante", "L'approche spéculative", "L'approche comptable"],
          0,
        ),
        sc(
          "Lequel de ces coûts est un exemple de charge fixe ?",
          ["Les matières premières", "Les commissions sur vente", "Le loyer du local", "L'emballage par produit"],
          2,
        ),
        sc(
          "Une activité réalise 5 M XOF de ventes, 2 M de charges variables et 2,5 M de charges fixes. Quel est son résultat d'exploitation ?",
          ["500 000 XOF", "3 000 000 XOF", "2 500 000 XOF", "0 XOF"],
          0,
          "5 000 000 - 2 000 000 - 2 500 000 = 500 000.",
        ),
      ],
    },
    {
      title: "Seuil de rentabilité et trésorerie",
      description: "Savoir à partir de quand l'activité gagne de l'argent et comment elle encaisse.",
      minutes: 90,
      lessons: [
        {
          title: "Le seuil de rentabilité",
          html: `<h3>Le point où l'on ne perd plus d'argent</h3>
<p>Le <strong>seuil de rentabilité</strong> est le niveau de chiffre d'affaires pour lequel le résultat est nul : la marge couvre exactement les charges fixes.</p>
<p>Formule : <strong>charges fixes divisées par le taux de marge sur coûts variables</strong>.</p>
<h3>Exemple</h3>
<p>Une activité a 2 500 000 XOF de charges fixes mensuelles et un taux de marge de 60 % (la marge représente 60 % du chiffre d'affaires). Le seuil est de 2 500 000 / 0,60, soit environ 4 166 667 XOF de ventes par mois.</p>
<h3>Usages</h3>
<ul>
<li>Fixer un objectif de ventes minimal.</li>
<li>Tester l'effet d'une baisse de prix ou d'une hausse de loyer.</li>
<li>Estimer la date du point mort, c'est-à-dire le mois où les ventes dépassent ce seuil.</li>
</ul>`,
        },
        {
          title: "Le plan de trésorerie et le besoin de financement",
          html: `<h3>Bénéfice n'est pas trésorerie</h3>
<p>Une entreprise rentable peut manquer de liquidités si ses clients paient tard ou si elle doit acheter du stock avant de vendre. Le <strong>plan de trésorerie</strong> suit mois par mois les encaissements et les décaissements réels.</p>
<h3>Construire le plan</h3>
<ol>
<li>Listez les encaissements en tenant compte des délais de paiement des clients.</li>
<li>Listez les décaissements : fournisseurs, salaires, loyers, remboursements d'emprunts, impôts.</li>
<li>Calculez le solde mensuel, puis la trésorerie cumulée.</li>
</ol>
<h3>Le besoin de financement</h3>
<p>Le point le plus bas de la trésorerie cumulée indique le montant à financer, auquel on ajoute une <strong>marge de sécurité</strong>, souvent de 10 à 20 %. Ce montant détermine la taille de la levée ou du crédit demandé.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle formule donne le seuil de rentabilité ?",
          ["Charges fixes divisées par le taux de marge sur coûts variables", "Chiffre d'affaires moins charges fixes", "Charges variables multipliées par le prix", "Résultat net divisé par le nombre de clients"],
          0,
        ),
        sc(
          "Avec 2 M XOF de charges fixes et un taux de marge de 50 %, quel est le seuil de rentabilité ?",
          ["1 M XOF", "2 M XOF", "6 M XOF", "4 M XOF"],
          3,
          "2 000 000 / 0,50 = 4 000 000.",
        ),
        vf(
          "Une entreprise rentable ne peut jamais connaître de problème de trésorerie.",
          false,
          "Des délais de paiement longs ou des achats de stock peuvent créer des tensions de trésorerie.",
        ),
      ],
    },
    {
      title: "Présenter et défendre son plan",
      description: "Rendre son plan lisible, testé et convaincant.",
      minutes: 90,
      lessons: [
        {
          title: "Tester son plan : scénarios et sensibilité",
          html: `<h3>Un plan est un outil, pas une prophétie</h3>
<p>Aucune prévision ne se réalise exactement. L'objectif est de comprendre quelles variables menacent le plus votre équilibre et de préparer des réponses.</p>
<h3>L'analyse de sensibilité</h3>
<p>On fait varier une hypothèse à la fois, par exemple le prix de vente (moins 10 %), le volume (moins 20 %) ou les délais de paiement (30 jours de plus), et l'on observe l'effet sur le résultat et la trésorerie.</p>
<ul>
<li>Identifiez les hypothèses qui font le plus bouger les résultats.</li>
<li>Définissez des seuils d'alerte et des actions correctives (réduire les coûts, reporter un recrutement).</li>
<li>Gardez le scénario prudent comme base de la demande de financement.</li>
</ul>
<p>Des investisseurs apprécient un porteur capable de dire : voici ce qui peut mal tourner et voici comment j'y réponds.</p>`,
        },
        {
          title: "Indicateurs clés et présentation aux financeurs",
          html: `<h3>Les indicateurs à montrer</h3>
<p>Quelques chiffres bien choisis valent mieux qu'un tableur illisible. Selon votre modèle, présentez :</p>
<ul>
<li>Le <strong>chiffre d'affaires</strong> et sa croissance annuelle.</li>
<li>La <strong>marge brute</strong> et le résultat d'exploitation.</li>
<li>Le <strong>coût d'acquisition client</strong> et la valeur d'un client sur sa durée de vie.</li>
<li>Le <strong>burn rate</strong> : la trésorerie consommée chaque mois.</li>
<li>Le <strong>runway</strong> : le nombre de mois pendant lesquels la trésorerie suffit.</li>
</ul>
<h3>Le runway en pratique</h3>
<p>Avec 12 000 000 XOF en caisse et un burn rate de 2 000 000 XOF par mois, le runway est de 6 mois.</p>
<p>Joignez toujours la liste de vos hypothèses principales : un financeur veut pouvoir les discuter.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que consiste à faire une analyse de sensibilité ?",
          ["Supprimer toutes les charges", "Faire varier une hypothèse pour mesurer l'effet sur les résultats", "Doubler le prix de vente", "Calculer l'impôt sur les sociétés"],
          1,
        ),
        sc(
          "Avec 12 M XOF de trésorerie et un burn rate de 2 M XOF par mois, quel est le runway ?",
          ["2 mois", "10 mois", "24 mois", "6 mois"],
          3,
        ),
        mc(
          "Quels indicateurs sont utiles à présenter à des financeurs ?",
          ["Le chiffre d'affaires et sa croissance", "Le burn rate", "Le nombre de collaborateurs ayant un compte sur les réseaux sociaux", "Le runway"],
          [0, 1, 3],
        ),
      ],
    },
  ],
  exam: [
    sc("Pourquoi l'approche ascendante est-elle souvent plus crédible pour estimer les ventes ?", ["Elle suppose toujours une grande part de marché", "Elle part de la capacité réelle de l'entreprise", "Elle ignore les prix", "Elle évite de faire des hypothèses"], 1),
    sc("Quelle charge varie directement avec le volume produit ?", ["Le loyer", "L'assurance annuelle", "Les matières premières", "Le salaire du gérant fixe"], 2),
    sc("Marge sur coûts variables moins charges fixes donne :", ["Le chiffre d'affaires", "Le résultat d'exploitation", "La trésorerie cumulée", "Le besoin en fonds de roulement"], 1),
    sc("Charges fixes de 1,5 M XOF et taux de marge de 30 % : quel est le seuil de rentabilité ?", ["5 M XOF", "450 000 XOF", "1,8 M XOF", "3 M XOF"], 0, "1 500 000 / 0,30 = 5 000 000."),
    vf("Le plan de trésorerie tient compte des délais de paiement des clients.", true, "Il suit les encaissements et décaissements réels, pas seulement les ventes facturées."),
    sc("Comment détermine-t-on le besoin de financement à partir du plan de trésorerie ?", ["Par le point le plus bas de la trésorerie cumulée, plus une marge de sécurité", "Par le chiffre d'affaires de la dernière année", "Par le nombre d'employés", "Par le résultat net de la première année"], 0),
    mc("Que gagne-t-on à faire une analyse de sensibilité ?", ["Identifier les hypothèses critiques", "Définir des seuils d'alerte", "Prévoir des actions correctives", "Garantir que le plan se réalisera exactement"], [0, 1, 2]),
    sc("Le burn rate désigne :", ["Les bénéfices distribués aux associés", "La trésorerie consommée chaque mois", "Le taux d'impôt", "La marge brute annuelle"], 1),
  ],
};

const CREDIT_BANCAIRE: SeedCourse = {
  title: "Obtenir un crédit bancaire pour son entreprise",
  subtitle: "Comprendre le raisonnement du banquier et monter un dossier solide",
  description:
    "Découvrez les différents crédits professionnels, le calcul des mensualités et les critères d'analyse d'une banque. Vous apprendrez à constituer un dossier, à proposer des garanties adaptées et à négocier les conditions.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 210,
  price: 0,
  objectives: [
    "Distinguer crédit d'investissement, crédit de trésorerie et découvert",
    "Calculer l'intérêt et la mensualité d'un emprunt simple",
    "Expliquer les critères d'analyse d'un banquier",
    "Constituer un dossier de demande de crédit complet",
    "Comparer des offres à l'aide du taux effectif global",
  ],
  requirements: ["Avoir une activité ou un projet d'entreprise", "Savoir faire des pourcentages"],
  modules: [
    {
      title: "Les types de crédits professionnels",
      description: "Quel crédit pour quel besoin.",
      minutes: 70,
      lessons: [
        {
          title: "Investissement, exploitation et découvert",
          html: `<h3>Adapter la durée du crédit à la durée du besoin</h3>
<p>Une règle d'or de la finance : on finance un besoin long par une ressource longue, et un besoin court par une ressource courte.</p>
<ul>
<li><strong>Le crédit d'investissement</strong> finance un bien durable (machine, véhicule, local). Sa durée suit celle de vie du bien, souvent de 2 à 7 ans, voire davantage pour l'immobilier.</li>
<li><strong>Le crédit de trésorerie</strong> finance un besoin ponctuel (achat de stock, décalage de paiements) sur quelques mois.</li>
<li><strong>Le découvert autorisé</strong> permet de passer des creux de trésorerie de quelques jours, mais il est coûteux.</li>
<li><strong>Le crédit-bail (leasing)</strong> permet d'utiliser un équipement en payant des loyers, avec une option d'achat à terme.</li>
</ul>
<p>Financer une machine avec un découvert est dangereux : le coût est élevé et la banque peut le réduire à tout moment.</p>`,
        },
        {
          title: "Intérêts, mensualités et coût du crédit",
          html: `<h3>Le calcul de base</h3>
<p>Le <strong>taux d'intérêt</strong> est le prix de l'argent emprunté. Pour un prêt remboursé in fine, l'intérêt annuel vaut le capital multiplié par le taux.</p>
<p>Exemple : 10 000 000 XOF à 8 % par an coûtent 800 000 XOF d'intérêts la première année.</p>
<h3>Un prêt amortissable</h3>
<p>Dans un prêt amortissable, chaque mensualité contient une part de capital et une part d'intérêts. Au début, la part d'intérêts est plus forte, car le capital restant dû est élevé.</p>
<h3>Le coût global</h3>
<ul>
<li>Les <strong>frais de dossier</strong> et l'<strong>assurance emprunteur</strong> s'ajoutent aux intérêts.</li>
<li>Le <strong>taux effectif global (TEG)</strong> intègre ces frais et permet de comparer des offres.</li>
</ul>
<p>Comparez toujours le TEG, pas seulement le taux nominal affiché.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel financement convient le mieux à l'achat d'une machine utilisée pendant plusieurs années ?",
          ["Un découvert", "Un crédit d'investissement", "Un report de salaires", "Un crédit de quelques jours"],
          1,
        ),
        sc(
          "Quel est l'intérêt de la première année pour 10 M XOF empruntés à 8 % remboursés in fine ?",
          ["80 000 XOF", "8 000 000 XOF", "800 000 XOF", "1 800 000 XOF"],
          2,
        ),
        vf(
          "Le TEG permet de comparer des offres de crédit en intégrant les frais.",
          true,
        ),
      ],
    },
    {
      title: "L'analyse du banquier et les garanties",
      description: "Ce que regarde la banque avant d'accorder un crédit.",
      minutes: 70,
      lessons: [
        {
          title: "Comment la banque analyse une demande",
          html: `<h3>Les « 5 C » du crédit</h3>
<p>Un banquier évalue d'abord si vous pourrez rembourser grâce à votre activité, pas grâce à la garantie.</p>
<ul>
<li><strong>Caractère</strong> : la fiabilité et la réputation du dirigeant.</li>
<li><strong>Capacité</strong> : les flux de trésorerie générés par l'activité pour rembourser.</li>
<li><strong>Capital</strong> : l'apport personnel et les fonds propres.</li>
<li><strong>Collatéral</strong> : les garanties offertes en cas de défaillance.</li>
<li><strong>Conditions</strong> : le contexte du marché et l'usage du prêt.</li>
</ul>
<h3>Le ratio de couverture</h3>
<p>La banque compare la capacité d'autofinancement annuelle aux annuités à rembourser. Si l'activité dégage 6 000 000 XOF par an et que les annuités atteignent 3 000 000, la couverture est de 2 fois, ce qui rassure.</p>`,
        },
        {
          title: "Garanties et apport personnel",
          html: `<h3>Pourquoi des garanties ?</h3>
<p>Les garanties réduisent la perte de la banque en cas d'impayé. Elles ne remplacent pas un projet viable, mais elles peuvent débloquer un accord.</p>
<h3>Les principales garanties</h3>
<ul>
<li><strong>L'hypothèque</strong> : garantie sur un bien immobilier.</li>
<li><strong>Le nantissement</strong> : garantie sur du matériel, un fonds de commerce, un compte ou un dépôt à terme.</li>
<li><strong>La caution personnelle</strong> : un tiers s'engage à payer si l'emprunteur ne le peut pas.</li>
<li><strong>La garantie d'un fonds ou d'un organisme</strong> : certaines institutions garantissent une partie du crédit aux PME.</li>
</ul>
<h3>L'apport</h3>
<p>Un apport personnel, souvent de 20 à 30 % du projet, montre l'engagement du dirigeant. Prévoyez aussi une assurance sur les biens financés et, si possible, sur la vie du dirigeant.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que mesure le critère « capacité » dans les 5 C du crédit ?",
          ["La taille du bureau", "La capacité de l'activité à générer des flux pour rembourser", "Le nombre de clients sur les réseaux", "La réputation du fournisseur"],
          1,
        ),
        sc(
          "Qu'est-ce qu'une hypothèque ?",
          ["Une garantie sur un bien immobilier", "Un type de découvert", "Un impôt sur les bénéfices", "Une assurance santé"],
          0,
        ),
        mc(
          "Quelles sont des garanties possibles pour un crédit professionnel ?",
          ["La caution personnelle", "Le nantissement d'un fonds de commerce", "Un abonnement téléphonique", "L'hypothèque sur un immeuble"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Monter son dossier et négocier",
      description: "Présenter une demande complète et discuter les conditions.",
      minutes: 70,
      lessons: [
        {
          title: "Constituer le dossier de demande",
          html: `<h3>Un dossier clair et complet</h3>
<p>Un dossier bien préparé fait gagner du temps et inspire confiance. Le banquier doit comprendre le projet en quelques pages.</p>
<ol>
<li>Une <strong>présentation du dirigeant et de l'entreprise</strong> : parcours, activité, marché.</li>
<li>L'<strong>objet du crédit</strong> : devis ou factures proforma des équipements à financer.</li>
<li>Le <strong>plan de financement</strong> : emplois (ce que l'on achète) et ressources (apport, crédit, subventions).</li>
<li>Les <strong>états financiers</strong> des deux ou trois derniers exercices, pour une entreprise existante.</li>
<li>Les <strong>prévisions</strong> de résultat et de trésorerie, avec le remboursement du crédit intégré.</li>
<li>Les <strong>documents légaux</strong> : statuts, immatriculation, pièces d'identité.</li>
</ol>
<p>Montrez que vos comptes bancaires sont bien tenus : des flux réguliers et peu de rejets rassurent.</p>`,
        },
        {
          title: "Négocier les conditions et gérer le remboursement",
          html: `<h3>Ce qui se négocie</h3>
<ul>
<li>Le <strong>taux</strong> et les frais de dossier.</li>
<li>La <strong>durée</strong> : plus elle est longue, plus la mensualité baisse, mais plus le coût total augmente.</li>
<li>Le <strong>différé</strong> : une période de démarrage pendant laquelle on ne rembourse que les intérêts, ou rien.</li>
<li>Les <strong>garanties</strong> demandées et leur étendue.</li>
<li>Les <strong>pénalités</strong> en cas de remboursement anticipé.</li>
</ul>
<h3>Après l'accord</h3>
<p>Respecter les échéances est essentiel : chaque retard dégrade votre relation avec la banque. Si un problème de trésorerie survient, prévenez votre banquier tôt et proposez un rééchelonnement, plutôt que d'attendre l'impayé.</p>
<p>Mettez en concurrence au moins deux ou trois établissements, y compris des institutions de microfinance, selon la taille du projet.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que contient un plan de financement ?",
          ["Seulement le nom des clients", "Les emplois et les ressources du projet", "La liste des concurrents", "Les menus de la cantine"],
          1,
        ),
        sc(
          "Allonger la durée d'un crédit a généralement pour effet :",
          ["De réduire la mensualité mais d'augmenter le coût total", "D'augmenter la mensualité et de réduire le coût total", "De supprimer les intérêts", "De supprimer le besoin de garantie"],
          0,
        ),
        vf(
          "En cas de difficulté de trésorerie, il vaut mieux attendre l'impayé avant de contacter son banquier.",
          false,
          "Prévenir tôt permet de négocier un rééchelonnement.",
        ),
      ],
    },
  ],
  exam: [
    sc("Quel principe doit guider le choix d'un financement ?", ["Une ressource longue pour un besoin long", "Le découvert pour tous les besoins", "Le taux le plus élevé", "Aucun plan de remboursement"], 0),
    sc("Quel crédit permet d'utiliser un équipement contre des loyers avec option d'achat ?", ["Le découvert", "Le crédit de trésorerie", "Le crédit-bail", "Le prêt familial"], 2),
    sc("Dans un prêt amortissable, la part d'intérêts de la mensualité est :", ["Nulle", "Plus forte au début", "Plus forte à la fin", "Toujours identique à la part de capital"], 1),
    vf("Il suffit de comparer le taux nominal affiché pour choisir la meilleure offre.", false, "Les frais et l'assurance modifient le coût réel, d'où l'intérêt du TEG."),
    mc("Parmi les « 5 C » du crédit, on trouve :", ["Le caractère", "La capacité", "Le collatéral", "Le cinéma"], [0, 1, 2]),
    sc("Une activité dégage 6 M XOF par an et les annuités sont de 3 M XOF. Quel est le ratio de couverture ?", ["0,5 fois", "2 fois", "3 fois", "9 fois"], 1, "6 / 3 = 2."),
    sc("Quel document justifie l'objet précis du crédit demandé ?", ["Un devis ou une facture proforma", "Un abonnement internet", "Un tract publicitaire", "Une carte de visite"], 0),
    sc("Quel est l'effet d'un différé de remboursement ?", ["Il supprime la dette", "Il offre une période de démarrage sans remboursement du capital", "Il réduit le taux à zéro", "Il remplace l'apport personnel"], 1),
  ],
};

const MICROFINANCE: SeedCourse = {
  title: "Microfinance et inclusion financière",
  subtitle: "Microcrédit, épargne de proximité et tontines : financer les petites activités",
  description:
    "Cette formation présente le fonctionnement de la microfinance : ses clients, ses produits, ses méthodes de prêt et ses risques. Elle s'adresse aux futurs agents de crédit, aux entrepreneurs et à toute personne intéressée par l'inclusion financière.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 180,
  price: 0,
  objectives: [
    "Définir la microfinance et l'inclusion financière",
    "Distinguer microcrédit, micro-épargne et microassurance",
    "Expliquer le principe du groupe solidaire et du prêt progressif",
    "Évaluer la capacité de remboursement d'un petit emprunteur",
    "Identifier les risques d'une institution de microfinance",
  ],
  requirements: ["Aucun prérequis particulier"],
  modules: [
    {
      title: "Comprendre la microfinance",
      description: "Origines, clients et produits de la microfinance.",
      minutes: 60,
      lessons: [
        {
          title: "Pourquoi la microfinance existe",
          html: `<h3>Combler un vide</h3>
<p>Les banques classiques exigent souvent des garanties, des justificatifs de revenus et des montants minimum que les petits commerçants, artisans et agriculteurs ne peuvent pas fournir. Beaucoup travaillent dans l'économie informelle.</p>
<p>La <strong>microfinance</strong> propose des services financiers de petite taille à ces publics exclus du système bancaire. On parle d'<strong>inclusion financière</strong> lorsque chacun a accès à des services utiles et abordables : épargne, crédit, paiement, assurance.</p>
<h3>Un repère historique</h3>
<p>Le Bangladeshi Muhammad Yunus a popularisé le microcrédit avec la Grameen Bank dans les années 1970-1980. Il a reçu le prix Nobel de la paix en 2006.</p>
<p>Aujourd'hui, la microfinance prend des formes variées : associations, coopératives d'épargne et de crédit, sociétés de microfinance.</p>`,
        },
        {
          title: "Les produits de la microfinance",
          html: `<h3>Plusieurs services, pas seulement du crédit</h3>
<ul>
<li><strong>Le microcrédit</strong> : prêts de faible montant pour financer une activité (stock, outil, intrants agricoles), remboursés par petites échéances fréquentes.</li>
<li><strong>La micro-épargne</strong> : comptes accessibles dès de petites sommes, souvent essentiels pour les clients qui veulent sécuriser leur argent.</li>
<li><strong>La microassurance</strong> : couverture simple et peu chère contre la maladie, le décès ou les mauvaises récoltes.</li>
<li><strong>Les transferts et paiements</strong> : envoi d'argent à la famille, souvent via mobile money.</li>
</ul>
<h3>Le crédit n'est pas toujours la solution</h3>
<p>Beaucoup de clients ont d'abord besoin d'un endroit sûr pour épargner afin de faire face aux imprévus. Un crédit mal adapté peut aggraver l'endettement d'un ménage.</p>
<p>Les taux sont plus élevés que ceux des banques, car le coût de gestion de nombreux petits prêts est important.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que désigne l'inclusion financière ?",
          ["L'accès de tous à des services financiers utiles et abordables", "Le fait de n'avoir que des prêts", "La fermeture des banques", "L'impôt sur l'épargne"],
          0,
        ),
        sc(
          "Qui a reçu le prix Nobel de la paix en 2006 pour son action en microcrédit ?",
          ["Kofi Annan", "Muhammad Yunus", "Nelson Mandela", "Wangari Maathai"],
          1,
        ),
        vf(
          "Les taux de la microfinance sont généralement plus élevés que ceux des banques à cause du coût de gestion des petits prêts.",
          true,
        ),
      ],
    },
    {
      title: "Méthodes de prêt et analyse du client",
      description: "Groupe solidaire, prêts progressifs et évaluation de la capacité de remboursement.",
      minutes: 60,
      lessons: [
        {
          title: "Le groupe solidaire et le prêt progressif",
          html: `<h3>Remplacer la garantie matérielle</h3>
<p>Les petits emprunteurs n'ont ni titre foncier ni bien à hypothéquer. Les institutions utilisent donc d'autres mécanismes.</p>
<ul>
<li><strong>Le groupe solidaire</strong> : quelques emprunteurs se connaissent et se portent garants moralement les uns des autres. La pression sociale et l'entraide favorisent le remboursement.</li>
<li><strong>Le prêt progressif</strong> : le premier crédit est petit. Si le client rembourse bien, il obtient un montant plus élevé au cycle suivant.</li>
<li><strong>Les échéances fréquentes</strong> : remboursement hebdomadaire ou mensuel, pour détecter vite les difficultés.</li>
<li><strong>L'épargne préalable ou de garantie</strong> : le client épargne une partie du montant avant ou pendant le prêt.</li>
</ul>
<p>Le <strong>prêt individuel</strong> existe aussi, pour les clients plus établis, avec une analyse plus poussée et parfois une garantie.</p>`,
        },
        {
          title: "Évaluer la capacité de remboursement",
          html: `<h3>Visiter l'activité</h3>
<p>L'agent de crédit se rend sur le lieu de travail du client. Il observe le stock, la clientèle et les habitudes de vente, puis établit un budget simple de l'activité et du ménage.</p>
<h3>Le calcul de base</h3>
<ol>
<li>Estimez les ventes mensuelles et les coûts de l'activité.</li>
<li>Calculez le bénéfice de l'activité.</li>
<li>Retirez les dépenses du ménage (nourriture, scolarité, loyer).</li>
<li>Le reste, la <strong>capacité de remboursement</strong>, doit couvrir les échéances avec une marge.</li>
</ol>
<p>Exemple : une commerçante gagne 120 000 XOF par mois, ses dépenses familiales sont de 70 000. Il lui reste 50 000. Une échéance de 20 000 est confortable, une de 55 000 ne l'est pas.</p>
<p>On vérifie aussi les <strong>autres dettes</strong> du client pour éviter le surendettement.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel mécanisme repose sur l'entraide et la pression sociale entre emprunteurs ?",
          ["Le groupe solidaire", "Le découvert", "Le crédit-bail", "L'hypothèque"],
          0,
        ),
        sc(
          "Que signifie un prêt progressif ?",
          ["Le taux baisse chaque mois", "Le montant du prêt augmente au cycle suivant si le client rembourse bien", "Le client rembourse tout à la fin", "La banque finance 100 % sans analyse"],
          1,
        ),
        sc(
          "Une commerçante gagne 120 000 XOF, ses dépenses familiales sont de 70 000 XOF. Quelle est sa capacité de remboursement mensuelle brute ?",
          ["190 000 XOF", "70 000 XOF", "50 000 XOF", "120 000 XOF"],
          2,
        ),
      ],
    },
    {
      title: "Gestion des risques et impact",
      description: "Risques des institutions, protection des clients et mesure de l'impact.",
      minutes: 60,
      lessons: [
        {
          title: "Les risques d'une institution de microfinance",
          html: `<h3>Principaux risques</h3>
<ul>
<li><strong>Le risque de crédit</strong> : des clients ne remboursent pas. On le suit avec le <strong>portefeuille à risque (PAR)</strong>, la part des encours en retard de plus de 30 jours.</li>
<li><strong>Le risque de liquidité</strong> : l'institution ne dispose pas de fonds pour rembourser les épargnants ou financer les nouveaux prêts.</li>
<li><strong>Le risque opérationnel</strong> : fraude, erreurs, vol d'espèces, notamment dans des agences éloignées.</li>
<li><strong>Le risque de surendettement</strong> des clients, qui cumulent des prêts auprès de plusieurs prêteurs.</li>
</ul>
<h3>Les remèdes</h3>
<p>Un bon suivi des retards, des contrôles internes, un plafonnement du crédit selon les revenus et la consultation d'une centrale des risques réduisent ces menaces. Les institutions sont aussi supervisées par les autorités de régulation financière.</p>`,
        },
        {
          title: "Protection des clients et mesure de l'impact",
          html: `<h3>Des principes de protection</h3>
<p>Le financement de populations fragiles impose des règles éthiques :</p>
<ul>
<li><strong>Transparence</strong> : le taux, les frais et le calendrier sont expliqués clairement.</li>
<li><strong>Pas de surendettement</strong> : on prête selon la capacité réelle.</li>
<li><strong>Recouvrement respectueux</strong> : pas de harcèlement ni de menaces.</li>
<li><strong>Confidentialité</strong> des données personnelles.</li>
</ul>
<h3>Mesurer l'impact</h3>
<p>Une institution ne se juge pas seulement à son remboursement. On observe aussi l'évolution des revenus des clients, la création d'emplois, la scolarisation des enfants ou l'amélioration du logement.</p>
<p>La viabilité financière reste nécessaire : une institution qui perd de l'argent disparaît et laisse ses clients sans service. L'objectif est un équilibre entre mission sociale et durabilité. Les institutions sérieuses publient leurs indicateurs de performance sociale et financière.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que mesure le portefeuille à risque (PAR) ?",
          ["Le nombre de clients épargnants", "La part des encours en retard de remboursement", "Le taux de change", "Le bénéfice de l'agent"],
          1,
        ),
        mc(
          "Quels sont des principes de protection des clients ?",
          ["La transparence sur les taux et frais", "Le recouvrement par la menace", "Le prêt selon la capacité réelle", "La confidentialité des données"],
          [0, 2, 3],
        ),
        vf(
          "Une institution de microfinance peut ignorer sa viabilité financière si elle a une mission sociale.",
          false,
          "Sans équilibre financier, elle ne pourrait plus servir ses clients.",
        ),
      ],
    },
  ],
  exam: [
    sc("Pourquoi les banques classiques excluent-elles souvent les petits commerçants informels ?", ["Parce qu'ils n'ont pas d'argent à déposer", "Parce que les exigences de garanties et de justificatifs sont difficiles à remplir", "Parce que la loi l'interdit", "Parce que les petits prêts sont gratuits"], 1),
    mc("Quels services relèvent de la microfinance ?", ["Le microcrédit", "La micro-épargne", "La microassurance", "L'exploitation minière"], [0, 1, 2]),
    sc("Le principal intérêt de la fréquence rapprochée des échéances est de :", ["Compliquer le remboursement", "Détecter vite les difficultés", "Augmenter les frais", "Éviter toute visite"], 1),
    sc("Quel mécanisme remplace souvent la garantie matérielle en microfinance ?", ["La caution solidaire d'un groupe", "L'hypothèque systématique", "La saisie des vêtements", "Le dépôt d'un bien immobilier de grande valeur"], 0),
    vf("Un client qui rembourse bien peut obtenir un prêt plus élevé au cycle suivant.", true),
    sc("Quelle est la première étape pour évaluer la capacité de remboursement ?", ["Estimer les ventes et coûts de l'activité", "Fixer le taux d'intérêt", "Choisir le logo de l'institution", "Contacter un concurrent"], 0),
    sc("Quel risque correspond à l'absence de fonds pour rembourser les épargnants ?", ["Le risque de liquidité", "Le risque de change uniquement", "Le risque politique", "Le risque climatique"], 0),
    vf("L'impact de la microfinance se mesure uniquement par le taux de remboursement.", false, "On observe aussi les revenus, l'emploi, l'éducation et les conditions de vie."),
  ],
};

const BOURSE_BRVM: SeedCourse = {
  title: "Découvrir la bourse : actions, obligations et BRVM",
  subtitle: "Comprendre les marchés financiers et passer son premier ordre",
  description:
    "Une introduction accessible aux marchés financiers : actions, obligations, fonctionnement d'une bourse et rôle des intermédiaires. La formation s'appuie sur l'exemple de la BRVM pour montrer comment investir en zone UEMOA.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 240,
  price: 12500,
  compareAtPrice: 18000,
  objectives: [
    "Expliquer le rôle d'une bourse de valeurs",
    "Distinguer action et obligation",
    "Décrire comment passer un ordre via une société de gestion et d'intermédiation",
    "Comprendre dividendes, plus-values et risques",
    "Construire une approche de long terme diversifiée",
  ],
  requirements: ["Aucune connaissance boursière préalable", "Notions de pourcentage"],
  modules: [
    {
      title: "Le fonctionnement d'une bourse",
      description: "À quoi sert une bourse et qui y intervient.",
      minutes: 80,
      lessons: [
        {
          title: "Le rôle d'une bourse de valeurs",
          html: `<h3>Un marché pour financer et pour investir</h3>
<p>Une <strong>bourse de valeurs</strong> est un marché organisé où s'échangent des titres financiers. Elle remplit deux fonctions complémentaires.</p>
<ul>
<li>Pour les entreprises et les États : lever des capitaux sans passer uniquement par les banques.</li>
<li>Pour les épargnants : placer leur argent et pouvoir revendre leurs titres facilement.</li>
</ul>
<h3>Marché primaire et marché secondaire</h3>
<p>Sur le <strong>marché primaire</strong>, une entreprise émet de nouveaux titres et reçoit l'argent des investisseurs. Sur le <strong>marché secondaire</strong>, les investisseurs s'échangent des titres déjà émis, et l'entreprise n'encaisse rien.</p>
<h3>L'exemple de la BRVM</h3>
<p>La Bourse Régionale des Valeurs Mobilières, dont le siège est à Abidjan, sert les huit pays de l'UEMOA. Elle est commune à la région, avec ses propres indices de marché.</p>`,
        },
        {
          title: "Les intermédiaires et le passage d'un ordre",
          html: `<h3>On n'achète pas directement en bourse</h3>
<p>Un particulier passe par un intermédiaire agréé : en zone UEMOA, une <strong>société de gestion et d'intermédiation (SGI)</strong>. Elle ouvre un compte-titres, reçoit les ordres et les transmet au marché.</p>
<h3>Les étapes</h3>
<ol>
<li>Ouvrir un compte-titres auprès d'une SGI et l'alimenter.</li>
<li>Choisir le titre, la quantité et le type d'ordre.</li>
<li>L'ordre est transmis et exécuté si un vendeur accepte votre prix.</li>
<li>Les titres sont inscrits sur votre compte.</li>
</ol>
<h3>Types d'ordres</h3>
<ul>
<li><strong>Ordre à cours limité</strong> : vous fixez le prix maximum d'achat ou minimum de vente.</li>
<li><strong>Ordre au marché</strong> : exécuté au meilleur prix disponible.</li>
</ul>
<p>Des frais de courtage et des taxes s'appliquent, à prendre en compte dans votre rendement.</p>`,
        },
      ],
      quiz: [
        sc(
          "Sur quel marché une entreprise reçoit-elle de l'argent lors de l'émission de nouveaux titres ?",
          ["Le marché secondaire", "Le marché primaire", "Le marché noir", "Le marché des changes uniquement"],
          1,
        ),
        sc(
          "En zone UEMOA, par quel intermédiaire un particulier passe-t-il pour acheter des titres cotés ?",
          ["Une société de gestion et d'intermédiation (SGI)", "Un notaire", "Une assurance auto", "Un opérateur téléphonique"],
          0,
        ),
        vf(
          "Un ordre à cours limité permet de fixer le prix maximum d'achat.",
          true,
        ),
      ],
    },
    {
      title: "Actions et obligations",
      description: "Deux grandes familles de titres, leurs rendements et leurs risques.",
      minutes: 80,
      lessons: [
        {
          title: "L'action : devenir actionnaire",
          html: `<h3>Une part de propriété</h3>
<p>Acheter une <strong>action</strong>, c'est devenir copropriétaire d'une fraction d'une entreprise. L'actionnaire peut espérer deux sources de gain.</p>
<ul>
<li>Le <strong>dividende</strong> : une part du bénéfice versée aux actionnaires, si l'entreprise décide d'en distribuer.</li>
<li>La <strong>plus-value</strong> : le gain réalisé si l'on revend l'action plus cher qu'on ne l'a achetée.</li>
</ul>
<h3>Le risque</h3>
<p>Le cours d'une action varie selon les résultats de l'entreprise, le contexte économique et la confiance des investisseurs. Aucune garantie n'existe : on peut perdre une partie, voire la totalité de son capital.</p>
<p>Exemple : vous achetez 10 actions à 5 000 XOF et vous recevez 300 XOF de dividende par action. Si le cours reste stable, votre rendement est de 300 / 5 000, soit 6 %.</p>
<p>Un actionnaire est payé après les créanciers en cas de faillite.</p>`,
        },
        {
          title: "L'obligation : prêter à un émetteur",
          html: `<h3>Un titre de dette</h3>
<p>Acheter une <strong>obligation</strong>, c'est prêter de l'argent à une entreprise ou à un État pour une durée définie. L'émetteur promet de verser des intérêts périodiques, le <strong>coupon</strong>, puis de rembourser le <strong>nominal</strong> à l'échéance.</p>
<h3>Exemple</h3>
<p>Une obligation de nominal 10 000 XOF avec un coupon de 6 % verse 600 XOF par an, puis rembourse 10 000 XOF à l'échéance.</p>
<h3>Actions ou obligations ?</h3>
<ul>
<li>L'obligation offre un revenu plus prévisible et un risque généralement plus faible, avec un gain en général plus limité.</li>
<li>L'action offre un potentiel de gain plus grand, mais avec un risque de perte plus élevé.</li>
</ul>
<p>Les États de la zone UEMOA émettent régulièrement des obligations souscrites par des investisseurs de la région. Le risque dépend de la solidité de l'émetteur.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que reçoit un actionnaire lorsque l'entreprise distribue une partie de ses bénéfices ?",
          ["Un coupon", "Un nominal", "Un dividende", "Un découvert"],
          2,
        ),
        sc(
          "Une obligation de nominal 10 000 XOF avec un coupon de 6 % verse chaque année :",
          ["6 000 XOF", "600 XOF", "60 XOF", "10 600 XOF"],
          1,
        ),
        vf(
          "Acheter une action garantit de ne jamais perdre son capital.",
          false,
          "Le cours varie et l'on peut perdre une partie ou la totalité de la mise.",
        ),
      ],
    },
    {
      title: "Investir avec méthode",
      description: "Risque, diversification et horizon de placement.",
      minutes: 80,
      lessons: [
        {
          title: "Risque, rendement et diversification",
          html: `<h3>Pas de rendement sans risque</h3>
<p>Plus un placement peut rapporter, plus il comporte de risques. Votre choix dépend de votre <strong>horizon de placement</strong> (quand aurez-vous besoin de cet argent ?) et de votre tolérance à la perte.</p>
<h3>La diversification</h3>
<p>Ne pas mettre tous ses œufs dans le même panier : répartir son argent entre plusieurs titres, secteurs et types d'actifs réduit l'effet d'une mauvaise surprise sur un seul émetteur.</p>
<ul>
<li>Combinez actions et obligations.</li>
<li>Répartissez entre plusieurs secteurs (banque, télécoms, agro-industrie, services).</li>
<li>Investissez progressivement, par versements réguliers.</li>
</ul>
<blockquote>N'investissez que de l'argent dont vous n'avez pas besoin à court terme, après avoir constitué une épargne de précaution.</blockquote>
<p>Évitez de vous endetter pour investir en bourse.</p>`,
        },
        {
          title: "Lire l'information et éviter les pièges",
          html: `<h3>S'informer avant d'acheter</h3>
<p>Les sociétés cotées publient leurs résultats et des communiqués. Avant d'investir, lisez :</p>
<ul>
<li>Les <strong>résultats annuels</strong> : chiffre d'affaires, bénéfice, dettes.</li>
<li>La <strong>politique de dividende</strong> de l'entreprise.</li>
<li>Les <strong>actualités</strong> du secteur et les perspectives de croissance.</li>
</ul>
<h3>Un indicateur simple : le PER</h3>
<p>Le <strong>PER</strong> (price earnings ratio) est égal au cours de l'action divisé par le bénéfice par action. Un cours de 6 000 XOF avec un bénéfice par action de 600 XOF donne un PER de 10 : il faut dix années de bénéfices pour égaler le cours.</p>
<h3>Les pièges courants</h3>
<ul>
<li>Suivre des rumeurs ou des promesses de gains rapides.</li>
<li>Acheter par peur de manquer une opportunité.</li>
<li>Vendre en panique à la première baisse.</li>
<li>Concentrer tout son capital sur un seul titre.</li>
</ul>`,
        },
      ],
      quiz: [
        sc(
          "Quelle règle réduit le risque lié à un seul émetteur ?",
          ["La diversification", "L'endettement", "Le placement de tout le capital sur un titre", "Les rumeurs"],
          0,
        ),
        sc(
          "Un cours de 6 000 XOF et un bénéfice par action de 600 XOF donnent un PER de :",
          ["0,1", "100", "6", "10"],
          3,
        ),
        mc(
          "Quels sont des pièges courants de l'investisseur débutant ?",
          ["Suivre des rumeurs", "Vendre en panique à la première baisse", "Étudier les résultats publiés", "Concentrer tout son capital sur un seul titre"],
          [0, 1, 3],
        ),
      ],
    },
  ],
  exam: [
    sc("Quelle fonction remplit une bourse pour les entreprises ?", ["Elle leur permet de lever des capitaux", "Elle fixe leurs salaires", "Elle remplace la comptabilité", "Elle finance uniquement les particuliers"], 0),
    sc("Où sont échangés les titres déjà émis entre investisseurs ?", ["Sur le marché primaire", "Sur le marché secondaire", "Chez le notaire", "Au guichet d'une administration"], 1),
    sc("Quel est le siège de la BRVM ?", ["Dakar", "Lomé", "Abidjan", "Bamako"], 2),
    vf("Un coupon est la part du bénéfice versée aux actionnaires.", false, "Le coupon est l'intérêt d'une obligation ; la part du bénéfice est le dividende."),
    sc("Vous achetez 10 actions à 5 000 XOF et recevez 300 XOF de dividende par action. Quel est le rendement du dividende ?", ["3 %", "5 %", "6 %", "10 %"], 2, "300 / 5 000 = 6 %."),
    mc("Quelles affirmations sur les obligations sont exactes ?", ["Elles sont des titres de dette", "Elles versent un coupon", "L'émetteur rembourse le nominal à l'échéance", "L'obligataire devient copropriétaire de l'entreprise"], [0, 1, 2]),
    sc("Quel type d'ordre fixe le prix maximum d'achat ?", ["Ordre à cours limité", "Ordre de virement", "Ordre de mission", "Ordre de grandeur"], 0),
    vf("Il est prudent d'emprunter pour investir tout son capital sur un seul titre.", false, "L'endettement et la concentration multiplient le risque de perte."),
  ],
};

const IMMOBILIER: SeedCourse = {
  title: "Investir dans l'immobilier locatif",
  subtitle: "Analyser la rentabilité, financer l'achat et gérer son bien",
  description:
    "Apprenez à évaluer un projet d'investissement locatif : calcul de rentabilité, choix de l'emplacement, montage du financement et gestion courante. Des exemples chiffrés vous aident à éviter les erreurs les plus fréquentes.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 270,
  price: 27000,
  objectives: [
    "Calculer la rentabilité brute et nette d'un bien locatif",
    "Évaluer un emplacement et la demande locative",
    "Estimer le budget total d'une acquisition, frais compris",
    "Construire un plan de financement avec apport et crédit",
    "Gérer la location, les impayés et l'entretien",
  ],
  requirements: ["Notions de pourcentage", "Un projet d'achat ou d'investissement, même à long terme"],
  modules: [
    {
      title: "Choisir et évaluer un bien",
      description: "Emplacement, demande et calcul de la rentabilité.",
      minutes: 90,
      lessons: [
        {
          title: "L'emplacement et la demande locative",
          html: `<h3>L'emplacement prime sur tout</h3>
<p>Un bien se choisit d'abord pour son quartier. Vous pouvez rénover une maison, mais vous ne pouvez pas la déplacer. Un bon emplacement garantit une demande régulière de locataires et protège la valeur à la revente.</p>
<h3>Les critères à vérifier</h3>
<ul>
<li><strong>L'accessibilité</strong> : routes, transports, proximité du travail.</li>
<li><strong>Les services</strong> : écoles, commerces, centres de santé, marchés.</li>
<li><strong>Les réseaux</strong> : eau, électricité et internet fiables.</li>
<li><strong>Le profil des locataires</strong> : étudiants, familles, cadres ou commerçants.</li>
<li><strong>Le projet du quartier</strong> : nouvelles infrastructures ou nuisances prévues.</li>
</ul>
<p>Visitez le quartier à différentes heures et interrogez des habitants et des agents immobiliers. Comparez les loyers pratiqués pour des biens équivalents avant de fixer le vôtre.</p>`,
        },
        {
          title: "Calculer la rentabilité",
          html: `<h3>Rentabilité brute</h3>
<p>La <strong>rentabilité brute</strong> se calcule ainsi : <strong>loyers annuels divisés par le prix d'achat, multiplié par 100</strong>.</p>
<p>Exemple : un appartement acheté 30 000 000 XOF est loué 250 000 XOF par mois, soit 3 000 000 XOF par an. La rentabilité brute est de 3 / 30, soit 10 %.</p>
<h3>Rentabilité nette</h3>
<p>Elle tient compte des charges : taxes foncières, assurance, entretien, frais de gestion, périodes de vacance locative.</p>
<p>Si ces charges représentent 600 000 XOF par an, le revenu net est de 2 400 000 XOF. Sur un coût d'acquisition de 31 000 000 XOF (frais inclus), la rentabilité nette est d'environ 7,7 %.</p>
<ul>
<li>Intégrez toujours les <strong>frais de notaire et d'enregistrement</strong> dans le coût d'achat.</li>
<li>Prévoyez une <strong>vacance locative</strong> prudente d'un à deux mois par an.</li>
</ul>`,
        },
      ],
      quiz: [
        sc(
          "Quel critère est considéré comme le plus important dans le choix d'un bien locatif ?",
          ["La couleur de la façade", "L'emplacement", "Le nom du propriétaire précédent", "La saison d'achat"],
          1,
        ),
        sc(
          "Un bien acheté 30 M XOF rapporte 3 M XOF de loyers annuels. Quelle est sa rentabilité brute ?",
          ["3 %", "9 %", "30 %", "10 %"],
          3,
        ),
        vf(
          "Pour calculer la rentabilité nette, on ignore la taxe foncière et l'entretien.",
          false,
          "La rentabilité nette déduit justement les charges.",
        ),
      ],
    },
    {
      title: "Financer et acquérir",
      description: "Budget total, apport, crédit et sécurité juridique.",
      minutes: 90,
      lessons: [
        {
          title: "Budget total et plan de financement",
          html: `<h3>Au-delà du prix affiché</h3>
<p>Le coût réel d'un achat dépasse le prix de vente. Additionnez toutes les dépenses pour ne pas être surpris.</p>
<ul>
<li>Le <strong>prix du bien</strong>.</li>
<li>Les <strong>frais d'acte</strong> : droits d'enregistrement, frais de notaire, frais de mutation.</li>
<li>Les <strong>travaux</strong> et l'ameublement éventuel.</li>
<li>Les <strong>frais de dossier bancaire</strong> et les garanties.</li>
</ul>
<h3>Le plan de financement</h3>
<p>Les ressources sont l'<strong>apport personnel</strong> (souvent 20 à 30 %) et le <strong>crédit immobilier</strong>. Le taux d'endettement, c'est-à-dire la part des revenus consacrée aux remboursements, est limité par la banque, fréquemment à environ un tiers des revenus.</p>
<p>Les loyers attendus peuvent aider à rembourser le crédit, mais les banques n'en retiennent souvent qu'une partie, par prudence.</p>`,
        },
        {
          title: "Sécuriser l'acquisition",
          html: `<h3>Vérifier avant de payer</h3>
<p>Dans beaucoup de pays, les litiges fonciers sont fréquents. Ne payez jamais sans avoir vérifié la situation juridique du bien.</p>
<ol>
<li>Exigez un <strong>titre de propriété</strong> en règle (titre foncier ou équivalent) et vérifiez-le auprès du service compétent.</li>
<li>Contrôlez l'<strong>identité du vendeur</strong> et son droit de vendre, y compris l'accord des co-héritiers ou des époux si nécessaire.</li>
<li>Recherchez les <strong>charges et hypothèques</strong> existantes sur le bien.</li>
<li>Passez par un <strong>notaire</strong> pour l'acte de vente et l'enregistrement.</li>
<li>Faites <strong>inspecter le bâtiment</strong> : structure, toiture, plomberie, électricité.</li>
</ol>
<blockquote>Un prix très bas sans papiers clairs est rarement une bonne affaire.</blockquote>
<p>Conservez tous les documents originaux dans un lieu sûr et gardez des copies numériques.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel élément fait partie du coût réel d'acquisition en plus du prix de vente ?",
          ["Les frais d'acte", "Le loyer à venir", "Le salaire du vendeur", "L'impôt du voisin"],
          0,
        ),
        sc(
          "À quoi correspond le taux d'endettement ?",
          ["Au pourcentage de loyers impayés", "À la part des revenus consacrée aux remboursements", "Au taux de change", "Au prix du mètre carré"],
          1,
        ),
        mc(
          "Que faut-il vérifier avant d'acheter un bien ?",
          ["Le titre de propriété", "L'existence d'hypothèques", "Le droit de vendre du vendeur", "La couleur des rideaux"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Gérer son bien locatif",
      description: "Bail, impayés, entretien et optimisation.",
      minutes: 90,
      lessons: [
        {
          title: "Le bail et la sélection du locataire",
          html: `<h3>Un contrat écrit</h3>
<p>Un <strong>bail écrit</strong> protège les deux parties. Il précise le montant du loyer, la date de paiement, la durée, la caution, les charges et les conditions de résiliation.</p>
<h3>Choisir un bon locataire</h3>
<ul>
<li>Demandez une pièce d'identité et des justificatifs de revenus.</li>
<li>Vérifiez que le loyer ne dépasse pas environ un tiers des revenus du locataire.</li>
<li>Contactez d'anciens propriétaires pour connaître ses habitudes de paiement.</li>
</ul>
<h3>Le dépôt de garantie</h3>
<p>Il couvre les loyers impayés ou les dégradations éventuelles. Réalisez un <strong>état des lieux</strong> d'entrée et de sortie contradictoire, avec photos, afin d'éviter les litiges.</p>
<p>Respectez la réglementation locale sur les loyers, les préavis et les expulsions : agir en dehors du cadre légal expose le propriétaire à des sanctions.</p>`,
        },
        {
          title: "Entretien, impayés et performance",
          html: `<h3>Entretenir pour préserver la valeur</h3>
<p>Prévoyez chaque année un budget d'entretien, souvent de 1 à 2 % de la valeur du bien. Un logement bien entretenu se loue plus vite, plus cher et garde ses locataires plus longtemps.</p>
<h3>Prévenir et gérer les impayés</h3>
<ul>
<li>Fixez des règles claires dès le premier jour.</li>
<li>Relancez rapidement, d'abord à l'amiable, puis par courrier formel.</li>
<li>Proposez si possible un échéancier avant d'engager une procédure.</li>
<li>Envisagez une assurance contre les loyers impayés si elle existe.</li>
</ul>
<h3>Mesurer la performance</h3>
<p>Chaque année, comparez loyers encaissés, charges et rentabilité nette au plan initial. Décidez ensuite de réviser le loyer, de réaliser des travaux, ou de vendre.</p>
<p>Déléguer à une agence coûte généralement un pourcentage des loyers, mais libère du temps si vous avez plusieurs biens.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel document décrit l'état du logement à l'entrée du locataire ?",
          ["Le relevé de compte", "L'état des lieux", "Le bilan comptable", "La facture d'eau"],
          1,
        ),
        sc(
          "Quelle est la première démarche conseillée face à un retard de loyer ?",
          ["Changer les serrures immédiatement", "Relancer rapidement à l'amiable", "Couper l'eau", "Ne rien faire pendant un an"],
          1,
        ),
        vf(
          "Un budget d'entretien annuel aide à préserver la valeur du bien.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc("Quelle formule donne la rentabilité brute ?", ["Loyers annuels divisés par le prix d'achat", "Prix d'achat divisé par les loyers mensuels", "Charges divisées par les loyers", "Apport divisé par le crédit"], 0),
    sc("Un bien acheté 20 M XOF est loué 100 000 XOF par mois. Quelle est sa rentabilité brute ?", ["5 %", "6 %", "12 %", "1,2 %"], 1, "1 200 000 / 20 000 000 = 6 %."),
    sc("Pourquoi intégrer les frais de notaire dans le coût d'achat ?", ["Pour calculer une rentabilité réaliste", "Pour réduire les loyers", "Pour éviter de signer", "Ils sont toujours nuls"], 0),
    vf("Il faut prévoir une vacance locative dans ses calculs de rentabilité.", true, "Un logement peut rester vide entre deux locataires."),
    sc("Quel est l'avantage principal de passer par un notaire ?", ["Il fixe le loyer", "Il sécurise l'acte de vente et son enregistrement", "Il garantit un locataire", "Il finance l'achat"], 1),
    mc("Quels critères d'emplacement favorisent la demande locative ?", ["Accès aux transports", "Écoles et commerces proches", "Eau et électricité fiables", "Absence totale de route"], [0, 1, 2]),
    sc("Pourquoi réaliser un état des lieux contradictoire ?", ["Pour augmenter le loyer", "Pour éviter des litiges sur l'état du logement", "Pour payer moins d'impôts", "Pour remplacer le bail"], 1),
    vf("Un prix très inférieur au marché sans titre de propriété clair est forcément une bonne affaire.", false, "L'absence de papiers expose à des litiges et à la perte de l'investissement."),
  ],
};

const FINTECH_MOBILE_MONEY: SeedCourse = {
  title: "Fintech et mobile money : comprendre la finance numérique en Afrique",
  subtitle: "Paiements mobiles, agents, néobanques et modèles économiques des fintechs",
  description:
    "Cette formation explique comment le mobile money et les fintechs transforment l'accès aux services financiers sur le continent. Vous verrez l'écosystème, les modèles de revenus, la réglementation et les risques de fraude.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 195,
  price: 0,
  objectives: [
    "Expliquer le fonctionnement du mobile money et le rôle des agents",
    "Décrire l'écosystème des fintechs et leurs principaux services",
    "Comprendre les modèles de revenus d'une fintech",
    "Citer les principes de réglementation et de sécurité",
    "Reconnaître les fraudes courantes et s'en protéger",
  ],
  requirements: ["Utiliser un téléphone mobile au quotidien"],
  modules: [
    {
      title: "Le mobile money, de A à Z",
      description: "Comment fonctionne un portefeuille mobile.",
      minutes: 65,
      lessons: [
        {
          title: "Principe et acteurs du mobile money",
          html: `<h3>Un compte dans le téléphone</h3>
<p>Le <strong>mobile money</strong> permet de stocker de la valeur, d'envoyer de l'argent et de payer depuis un téléphone, sans compte bancaire. Un utilisateur dépose de l'espèces chez un agent, qui crédite son portefeuille électronique.</p>
<h3>Les acteurs</h3>
<ul>
<li><strong>L'opérateur ou l'émetteur</strong> : opérateur télécom ou fintech, qui gère le service (par exemple Orange Money, MTN MoMo, Wave).</li>
<li><strong>Les agents</strong> : commerçants qui font les dépôts et retraits contre une commission.</li>
<li><strong>Les utilisateurs</strong> : particuliers et entreprises.</li>
<li><strong>La banque partenaire</strong> : elle conserve dans un compte de cantonnement l'équivalent de la monnaie électronique émise.</li>
<li><strong>Le régulateur</strong> : banque centrale et autorités de télécommunications.</li>
</ul>
<p>M-Pesa, lancé au Kenya en 2007, est l'un des premiers grands succès du modèle.</p>`,
        },
        {
          title: "Services et cas d'usage",
          html: `<h3>Bien plus qu'un transfert</h3>
<p>Le mobile money a commencé par les envois d'argent entre proches. Il s'est élargi à de nombreux usages.</p>
<ul>
<li><strong>Les transferts</strong> entre particuliers, y compris de la ville vers le village.</li>
<li><strong>Le paiement de factures</strong> : eau, électricité, scolarité, abonnements.</li>
<li><strong>Le paiement chez les commerçants</strong>, avec un code ou un QR code.</li>
<li><strong>Les salaires et paiements en masse</strong> pour les entreprises.</li>
<li><strong>L'épargne et le micro-crédit</strong> proposés avec des partenaires bancaires.</li>
<li><strong>Les transferts internationaux</strong> grâce à des accords entre opérateurs.</li>
</ul>
<h3>Pourquoi cela change la vie</h3>
<p>Les transactions sont rapides, disponibles à toute heure et sans déplacement coûteux. Pour un petit commerçant, accepter le mobile money évite de manipuler et de sécuriser de grosses sommes en espèces.</p>`,
        },
      ],
      quiz: [
        sc(
          "Comment un utilisateur alimente-t-il généralement son portefeuille mobile money ?",
          ["En déposant de l'espèces chez un agent", "En envoyant un courrier postal", "En changeant de téléphone", "En attendant un virement automatique du gouvernement"],
          0,
        ),
        sc(
          "Où est conservée la contrepartie de la monnaie électronique émise ?",
          ["Chez l'agent", "Sur le téléphone de l'utilisateur", "Dans un compte de cantonnement en banque", "Dans une caisse du régulateur"],
          2,
        ),
        vf(
          "Le mobile money permet d'effectuer des paiements sans compte bancaire.",
          true,
        ),
      ],
    },
    {
      title: "L'écosystème des fintechs",
      description: "Nouveaux acteurs, services et modèles économiques.",
      minutes: 65,
      lessons: [
        {
          title: "Les grandes familles de fintechs",
          html: `<h3>La technologie au service de la finance</h3>
<p>Une <strong>fintech</strong> est une entreprise qui utilise la technologie pour proposer des services financiers plus simples, rapides ou accessibles.</p>
<ul>
<li><strong>Paiements</strong> : passerelles de paiement en ligne, agrégateurs et portefeuilles mobiles.</li>
<li><strong>Crédit numérique</strong> : prêts de petite taille accordés via un score établi à partir de données d'usage du téléphone ou de transactions.</li>
<li><strong>Transferts internationaux</strong> : envois de diaspora moins chers et plus rapides.</li>
<li><strong>Néobanques</strong> : comptes et cartes gérés par application.</li>
<li><strong>Insurtech</strong> : assurance vendue et gérée numériquement.</li>
<li><strong>Investissement</strong> : épargne et placement par application.</li>
</ul>
<p>Beaucoup de fintechs travaillent avec des banques ou des opérateurs, plutôt que de les concurrencer directement. Ces partenariats leur donnent accès à la clientèle des opérateurs et à la licence des banques.</p>`,
        },
        {
          title: "Comment une fintech gagne de l'argent",
          html: `<h3>Les sources de revenus</h3>
<ul>
<li><strong>Les commissions</strong> sur chaque transaction : transfert, paiement, retrait.</li>
<li><strong>Les frais de service</strong> : tenue de compte, cartes, abonnements pour les entreprises.</li>
<li><strong>Les intérêts</strong> sur les crédits accordés ou la marge sur les produits d'épargne.</li>
<li><strong>Le change</strong> : marge sur les conversions de devises.</li>
<li><strong>Les données et services annexes</strong>, dans le respect de la vie privée.</li>
</ul>
<h3>Le défi de l'équilibre</h3>
<p>Les frais par transaction sont faibles : le modèle exige un <strong>grand volume</strong> d'utilisateurs actifs. Les coûts à maîtriser sont la sécurité, le service client, le réseau d'agents et la conformité.</p>
<p>Une fintech doit aussi ajuster ses commissions : trop élevées, elles découragent les clients ; trop basses, elles ne couvrent plus les coûts.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que désigne le terme « néobanque » ?",
          ["Une banque physique ancienne", "Un compte bancaire géré principalement par application", "Un impôt numérique", "Un réseau d'agents ruraux uniquement"],
          1,
        ),
        sc(
          "Quelle source de revenus est la plus classique pour une fintech de paiement ?",
          ["Les commissions sur les transactions", "La vente de terrains", "Les amendes", "Les subventions obligatoires"],
          0,
        ),
        mc(
          "Quelles sont des familles de fintechs ?",
          ["Les passerelles de paiement", "Le crédit numérique", "L'insurtech", "L'élevage de bétail"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Réglementation, sécurité et fraude",
      description: "Cadre légal, protection des clients et bons réflexes.",
      minutes: 65,
      lessons: [
        {
          title: "Réglementation et protection des clients",
          html: `<h3>Un secteur encadré</h3>
<p>Comme les fonds des clients sont en jeu, les autorités encadrent l'activité. Dans la zone UEMOA, la banque centrale (BCEAO) délivre l'autorisation d'émettre de la monnaie électronique. Ailleurs, des règles équivalentes existent.</p>
<h3>Principales règles</h3>
<ul>
<li><strong>La connaissance du client (KYC)</strong> : vérification de l'identité à l'ouverture d'un compte.</li>
<li><strong>La lutte contre le blanchiment et le financement du terrorisme</strong> : surveillance des transactions suspectes, plafonds selon le niveau de vérification.</li>
<li><strong>La sécurisation des fonds</strong> : l'argent des clients est isolé de celui de l'opérateur.</li>
<li><strong>La protection des données</strong> personnelles.</li>
<li><strong>La transparence des tarifs</strong> et la gestion des réclamations.</li>
</ul>
<p>Ces règles protègent les clients et la confiance, condition de la réussite de tout service financier.</p>`,
        },
        {
          title: "Reconnaître et éviter les fraudes",
          html: `<h3>Les arnaques fréquentes</h3>
<ul>
<li><strong>L'usurpation d'agent</strong> : un faux agent du service client appelle pour obtenir votre code secret.</li>
<li><strong>Le faux gain</strong> : un message annonce un prix ou un transfert reçu par erreur et demande de renvoyer l'argent.</li>
<li><strong>L'hameçonnage</strong> : un faux lien vous invite à saisir vos identifiants.</li>
<li><strong>L'échange de carte SIM</strong> : un fraudeur prend le contrôle de votre numéro.</li>
</ul>
<h3>Les bons réflexes</h3>
<ol>
<li>Ne communiquez <strong>jamais votre code secret</strong>, même à une personne se disant de l'opérateur.</li>
<li>Vérifiez le numéro et le nom du bénéficiaire avant de confirmer.</li>
<li>Utilisez uniquement les applications officielles.</li>
<li>Signalez rapidement toute fraude au service client et bloquez votre ligne.</li>
</ol>
<p>Un opérateur sérieux ne demandera jamais votre code secret.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie KYC ?",
          ["Une monnaie numérique", "La connaissance du client, soit la vérification de son identité", "Un type de carte SIM", "Un impôt sur les transferts"],
          1,
        ),
        sc(
          "Un inconnu se disant du service client vous demande votre code secret. Que faites-vous ?",
          ["Vous le donnez pour régler un problème", "Vous refusez et signalez la tentative", "Vous l'envoyez par SMS", "Vous le publiez sur un réseau social"],
          1,
        ),
        vf(
          "Un message annonçant un transfert reçu par erreur et demandant de renvoyer l'argent peut être une arnaque.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc("Que permet le mobile money ?", ["Stocker et envoyer de la valeur depuis un téléphone", "Fabriquer des billets", "Remplacer le réseau électrique", "Annuler toutes les dettes"], 0),
    sc("Quel est le rôle d'un agent mobile money ?", ["Effectuer des dépôts et retraits contre commission", "Fixer le taux directeur", "Émettre des actions", "Superviser les banques"], 0),
    sc("En quelle année M-Pesa a-t-il été lancé au Kenya ?", ["1997", "2007", "2015", "2020"], 1),
    vf("Les fonds des clients sont isolés de l'argent de l'opérateur pour les sécuriser.", true),
    sc("Qu'est-ce qu'une fintech ?", ["Une entreprise qui propose des services financiers grâce à la technologie", "Une banque d'État uniquement", "Un impôt local", "Un type de monnaie"], 0),
    mc("Quelles sont des sources de revenus d'une fintech ?", ["Commissions de transaction", "Marge de change", "Intérêts sur les crédits", "Vente forcée du code secret des clients"], [0, 1, 2]),
    sc("Pourquoi les fintechs de paiement ont-elles besoin d'un grand volume d'utilisateurs ?", ["Parce que chaque commission est faible", "Parce que la loi l'exige", "Parce que les agents sont gratuits", "Parce que les serveurs sont infinis"], 0),
    sc("Quelle est la règle de sécurité la plus importante ?", ["Ne jamais communiquer son code secret", "Partager son code avec ses proches", "Utiliser le même code partout", "Cliquer sur tous les liens reçus"], 0),
  ],
};

const ASSURANCE: SeedCourse = {
  title: "Assurance : comprendre, choisir et gérer ses contrats",
  subtitle: "Protéger ses biens, sa santé et son activité sans payer pour rien",
  description:
    "Une formation pratique pour comprendre le principe de mutualisation des risques, lire un contrat et choisir les bonnes couvertures. Elle aborde l'assurance des particuliers comme celle des entreprises, avec la déclaration d'un sinistre.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 210,
  price: 14000,
  objectives: [
    "Expliquer le principe de mutualisation des risques",
    "Distinguer les principales assurances de personnes et de biens",
    "Lire un contrat : garanties, exclusions, franchise et plafond",
    "Évaluer les besoins d'un ménage ou d'une petite entreprise",
    "Déclarer un sinistre et suivre son indemnisation",
  ],
  requirements: ["Aucune connaissance préalable"],
  modules: [
    {
      title: "Les principes de l'assurance",
      description: "Risque, prime et mutualisation.",
      minutes: 70,
      lessons: [
        {
          title: "Risque, prime et mutualisation",
          html: `<h3>Partager les pertes</h3>
<p>Un <strong>risque</strong> est un événement incertain pouvant causer un dommage : incendie, accident, maladie, vol. L'<strong>assurance</strong> permet à un grand nombre de personnes de verser chacune une petite somme, la <strong>prime</strong> ou cotisation, pour indemniser celles qui subissent un sinistre.</p>
<h3>La mutualisation</h3>
<p>Grâce à la loi des grands nombres, l'assureur peut prévoir la fréquence des sinistres et fixer des primes adaptées. Une perte qui serait ruineuse pour une personne devient supportable pour la communauté.</p>
<h3>Les conditions d'un risque assurable</h3>
<ul>
<li>L'événement est <strong>incertain</strong> : ni certain ni déjà survenu.</li>
<li>Il ne dépend <strong>pas uniquement de la volonté</strong> de l'assuré.</li>
<li>Il peut être <strong>mesuré</strong> statistiquement.</li>
</ul>
<p>Un incendie volontaire n'est donc pas assurable.</p>`,
        },
        {
          title: "Les acteurs et le vocabulaire",
          html: `<h3>Qui est qui ?</h3>
<ul>
<li><strong>L'assureur</strong> : la compagnie qui garantit le risque contre une prime.</li>
<li><strong>Le souscripteur</strong> : celui qui signe le contrat et paie.</li>
<li><strong>L'assuré</strong> : la personne ou le bien couvert.</li>
<li><strong>Le bénéficiaire</strong> : celui qui reçoit l'indemnité ou le capital, en assurance décès par exemple.</li>
<li><strong>Le courtier ou l'agent</strong> : intermédiaire qui conseille et place le contrat.</li>
</ul>
<h3>Mots-clés d'un contrat</h3>
<ul>
<li>La <strong>garantie</strong> : le risque couvert.</li>
<li>La <strong>franchise</strong> : somme restant à la charge de l'assuré en cas de sinistre.</li>
<li>Le <strong>plafond</strong> : montant maximal remboursé.</li>
<li>L'<strong>exclusion</strong> : situation non couverte.</li>
</ul>
<p>Dans la zone CIMA, qui regroupe de nombreux pays africains francophones, un code commun encadre les contrats.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que paie l'assuré pour être couvert ?",
          ["Une prime", "Un coupon", "Un dividende", "Un nominal"],
          0,
        ),
        sc(
          "Quelle est la franchise ?",
          ["Le montant maximal remboursé", "La somme restant à la charge de l'assuré en cas de sinistre", "La commission de l'agent", "La durée du contrat"],
          1,
        ),
        vf(
          "Un incendie volontaire provoqué par l'assuré est un risque assurable.",
          false,
          "Un risque assurable ne doit pas dépendre uniquement de la volonté de l'assuré.",
        ),
      ],
    },
    {
      title: "Les principales assurances",
      description: "Assurances de personnes, de biens et de responsabilité.",
      minutes: 70,
      lessons: [
        {
          title: "Assurances de personnes",
          html: `<h3>Protéger la personne</h3>
<ul>
<li><strong>L'assurance maladie complémentaire</strong> rembourse tout ou partie des frais de santé, en plus des régimes obligatoires.</li>
<li><strong>L'assurance décès</strong> verse un capital aux bénéficiaires désignés, ce qui protège la famille.</li>
<li><strong>L'assurance invalidité et incapacité</strong> compense la perte de revenus après un accident ou une maladie grave.</li>
<li><strong>L'assurance vie épargne</strong> combine une épargne à long terme et une protection.</li>
<li><strong>L'assurance scolaire ou éducation</strong> garantit le financement des études des enfants.</li>
</ul>
<h3>Comment choisir</h3>
<p>Les priorités dépendent de votre situation. Une personne qui fait vivre sa famille aura besoin en priorité d'une couverture décès et santé. Désignez toujours clairement vos bénéficiaires et mettez-les à jour à chaque changement familial. Relisez aussi les exclusions de chaque contrat de santé, notamment pour les maladies préexistantes.</p>`,
        },
        {
          title: "Assurances de biens et de responsabilité",
          html: `<h3>Protéger le patrimoine</h3>
<ul>
<li><strong>L'assurance habitation</strong> couvre l'incendie, les dégâts des eaux et le vol.</li>
<li><strong>L'assurance automobile</strong> : la <strong>responsabilité civile</strong> est obligatoire. Elle indemnise les dommages causés aux tiers. Les options (tous risques, vol, bris de glace) couvrent aussi votre véhicule.</li>
<li><strong>L'assurance transport de marchandises</strong> protège les produits en cours d'acheminement.</li>
<li><strong>L'assurance multirisque professionnelle</strong> couvre les locaux, le matériel et le stock d'une entreprise.</li>
<li><strong>La responsabilité civile professionnelle</strong> couvre les dommages causés à des clients par votre activité.</li>
</ul>
<h3>Assurance agricole</h3>
<p>Certains pays proposent des assurances indicielles : l'indemnité est versée selon un indice, comme la pluviométrie, sans expertise champ par champ. Cela protège les agriculteurs des sécheresses et accélère l'indemnisation après un aléa climatique.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle assurance auto est obligatoire dans la plupart des pays ?",
          ["Tous risques", "Bris de glace", "Responsabilité civile", "Vol uniquement"],
          2,
        ),
        sc(
          "Quelle assurance verse un capital aux bénéficiaires désignés en cas de décès ?",
          ["L'assurance décès", "L'assurance habitation", "La multirisque professionnelle", "L'assurance transport"],
          0,
        ),
        mc(
          "Que couvre généralement une multirisque professionnelle ?",
          ["Les locaux", "Le matériel", "Le stock", "Les sautes d'humeur des clients"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Choisir son contrat et gérer un sinistre",
      description: "Lire les conditions, comparer et être indemnisé.",
      minutes: 70,
      lessons: [
        {
          title: "Lire et comparer des contrats",
          html: `<h3>Ne pas choisir sur la seule prime</h3>
<p>Un contrat peu cher peut cacher des exclusions importantes ou des plafonds bas. Comparez les garanties, pas seulement le prix.</p>
<h3>Points à vérifier</h3>
<ul>
<li>Les <strong>risques couverts</strong> et les <strong>exclusions</strong> : guerre, négligence grave, activités non déclarées.</li>
<li>Le <strong>plafond</strong> et la <strong>franchise</strong> : une franchise élevée réduit la prime mais augmente votre part en cas de sinistre.</li>
<li>Le <strong>délai de carence</strong> : période après la souscription pendant laquelle la garantie ne joue pas encore.</li>
<li>La <strong>valeur assurée</strong> : un bien sous-évalué sera mal remboursé (règle proportionnelle).</li>
<li>Les <strong>délais de déclaration</strong> et de remboursement.</li>
</ul>
<h3>Déclarer sincèrement</h3>
<p>Toute fausse déclaration, même par omission, peut entraîner la nullité du contrat ou une réduction de l'indemnité.</p>`,
        },
        {
          title: "Déclarer un sinistre",
          html: `<h3>Réagir vite et méthodiquement</h3>
<ol>
<li><strong>Limiter les dégâts</strong> : couper l'eau, mettre les biens à l'abri. L'assuré doit prendre les mesures raisonnables.</li>
<li><strong>Prévenir l'assureur</strong> dans le délai prévu au contrat, souvent de quelques jours. En cas de vol, déposez aussi plainte.</li>
<li><strong>Constituer le dossier</strong> : photos, factures, devis, constat, témoignages.</li>
<li><strong>Accueillir l'expert</strong> mandaté par l'assureur, qui évalue les dommages.</li>
<li><strong>Recevoir l'indemnité</strong> après accord, déduction faite de la franchise.</li>
</ol>
<h3>En cas de désaccord</h3>
<p>Vous pouvez demander une contre-expertise, saisir le service de réclamation de l'assureur, puis une autorité de médiation ou de contrôle.</p>
<p>Conservez vos factures et photos d'objets de valeur avant tout sinistre : elles prouvent leur existence et leur prix.</p>`,
        },
      ],
      quiz: [
        sc(
          "Qu'est-ce que le délai de carence ?",
          ["La période après la souscription pendant laquelle la garantie ne joue pas encore", "La durée de remboursement du sinistre", "Le délai pour fermer son compte bancaire", "Le temps d'attente de l'expert"],
          0,
        ),
        sc(
          "Quelle est la première démarche après un sinistre ?",
          ["Détruire les preuves", "Limiter les dégâts puis prévenir l'assureur", "Attendre un an", "Vendre le bien endommagé"],
          1,
        ),
        vf(
          "Une fausse déclaration à la souscription peut entraîner la nullité du contrat.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc("Quel principe permet à l'assurance de fonctionner ?", ["La mutualisation des risques", "La spéculation", "Le hasard pur", "La fraude organisée"], 0),
    sc("Quelle condition doit remplir un risque assurable ?", ["Être déjà survenu", "Être certain", "Être incertain et mesurable", "Dépendre de la seule volonté de l'assuré"], 2),
    sc("Qui est le bénéficiaire d'une assurance décès ?", ["La personne désignée pour recevoir le capital", "L'assureur", "Le courtier", "Le médecin"], 0),
    vf("Une franchise élevée réduit généralement la prime mais augmente la part à la charge de l'assuré.", true),
    sc("Quelle assurance couvre les dommages causés à des tiers avec un véhicule ?", ["La responsabilité civile", "Le bris de glace", "La garantie vol", "L'assurance scolaire"], 0),
    mc("Quels éléments doit-on comparer entre deux contrats ?", ["Les exclusions", "Le plafond", "La franchise", "La couleur du logo de l'assureur"], [0, 1, 2]),
    sc("Que fait l'expert mandaté par l'assureur ?", ["Évalue les dommages", "Rédige le contrat", "Vend de nouvelles polices", "Fixe les impôts"], 0),
    vf("Il est inutile de conserver des factures d'objets de valeur avant un sinistre.", false, "Elles prouvent l'existence et la valeur des biens lors de l'indemnisation."),
  ],
};

const EVALUATION_ENTREPRISE: SeedCourse = {
  title: "Évaluer une entreprise : méthodes de valorisation",
  subtitle: "Patrimoine, rendement, multiples et flux actualisés pour donner un prix à une société",
  description:
    "Cette formation présente les principales méthodes pour estimer la valeur d'une entreprise lors d'une vente, d'une levée de fonds ou d'une transmission. Vous apprendrez à les appliquer sur des exemples chiffrés et à en comprendre les limites.",
  category: "Finance et gestion",
  level: "advanced",
  minutes: 330,
  price: 40000,
  compareAtPrice: 45000,
  objectives: [
    "Expliquer pourquoi et quand on valorise une entreprise",
    "Calculer un actif net corrigé",
    "Appliquer une méthode par les multiples",
    "Actualiser des flux de trésorerie futurs",
    "Passer de la valeur d'entreprise à la valeur des capitaux propres",
    "Critiquer une valorisation et en déterminer une fourchette",
  ],
  requirements: ["Savoir lire un bilan et un compte de résultat", "Connaître les notions de taux et de pourcentage"],
  modules: [
    {
      title: "Fondements et approche patrimoniale",
      description: "Pourquoi valoriser, et la valeur issue du patrimoine.",
      minutes: 110,
      lessons: [
        {
          title: "Pourquoi et comment valoriser",
          html: `<h3>Plusieurs situations, plusieurs valeurs</h3>
<p>On valorise une entreprise pour une cession, une entrée d'investisseur, une transmission familiale, une fusion, un litige entre associés ou un calcul fiscal. Il n'existe pas une valeur unique : elle dépend du contexte, de l'acheteur et de ses attentes.</p>
<h3>Valeur d'entreprise et valeur des capitaux propres</h3>
<p>La <strong>valeur d'entreprise</strong> mesure l'ensemble de l'activité, financée par les actionnaires et les prêteurs. La <strong>valeur des capitaux propres</strong>, celle qui revient aux actionnaires, s'obtient en retirant la dette nette.</p>
<p>Formule : <strong>valeur des capitaux propres = valeur d'entreprise - dette nette</strong>, la dette nette étant les dettes financières moins la trésorerie.</p>
<h3>Trois grandes familles</h3>
<ul>
<li>L'approche <strong>patrimoniale</strong> : ce que l'entreprise possède.</li>
<li>L'approche par les <strong>comparables</strong> : ce que valent des entreprises semblables.</li>
<li>L'approche par les <strong>flux futurs</strong> : ce que l'entreprise rapportera.</li>
</ul>`,
        },
        {
          title: "L'actif net corrigé",
          html: `<h3>Repartir du bilan, mais à la valeur de marché</h3>
<p>La méthode patrimoniale part des capitaux propres comptables, puis corrige les postes dont la valeur réelle diffère de la valeur comptable. Elle convient aux sociétés détenant surtout des actifs : immobilier, holding, entreprise en liquidation.</p>
<h3>Les corrections usuelles</h3>
<ul>
<li>Réévaluer les <strong>terrains et immeubles</strong> à leur valeur de marché.</li>
<li>Déprécier les <strong>stocks invendables</strong> et les <strong>créances douteuses</strong>.</li>
<li>Retirer les <strong>actifs fictifs</strong> sans valeur de revente, comme certains frais immobilisés.</li>
<li>Tenir compte des <strong>dettes cachées</strong> : litiges, impôts latents.</li>
</ul>
<p>Exemple : les capitaux propres comptables sont de 100 M XOF. Un terrain vaut 40 M de plus que sa valeur comptable et 10 M de créances sont irrécupérables. L'actif net corrigé est de 100 + 40 - 10 = 130 M XOF.</p>
<p>Limite : cette méthode ignore la capacité de l'entreprise à générer des bénéfices.</p>`,
        },
      ],
      quiz: [
        sc(
          "Comment passe-t-on de la valeur d'entreprise à la valeur des capitaux propres ?",
          ["En ajoutant la dette nette", "En retirant la dette nette", "En multipliant par deux", "En retirant uniquement les impôts"],
          1,
        ),
        sc(
          "Capitaux propres comptables de 100 M XOF, plus-value latente de 40 M XOF sur un terrain et 10 M XOF de créances irrécupérables : quel est l'actif net corrigé ?",
          ["130 M XOF", "150 M XOF", "110 M XOF", "90 M XOF"],
          0,
        ),
        vf(
          "Il existe une valeur unique et universelle pour chaque entreprise, quelle que soit la situation.",
          false,
          "La valeur dépend du contexte, de l'acheteur et de ses objectifs.",
        ),
      ],
    },
    {
      title: "Comparables et multiples",
      description: "Valoriser par comparaison avec le marché.",
      minutes: 110,
      lessons: [
        {
          title: "Les multiples de valorisation",
          html: `<h3>Le principe de la comparaison</h3>
<p>On observe le prix auquel se sont vendues ou se négocient des entreprises similaires, puis on rapporte ce prix à un indicateur financier : c'est un <strong>multiple</strong>. On l'applique ensuite à l'entreprise évaluée.</p>
<h3>Multiples courants</h3>
<ul>
<li><strong>Valeur d'entreprise / EBITDA</strong> : l'EBITDA est l'excédent brut d'exploitation, avant amortissements, intérêts et impôts.</li>
<li><strong>Valeur d'entreprise / chiffre d'affaires</strong> : utilisé pour les entreprises en forte croissance non rentables.</li>
<li><strong>PER</strong> : cours divisé par le bénéfice par action.</li>
</ul>
<h3>Exemple</h3>
<p>Des entreprises comparables se vendent environ 5 fois leur EBITDA. Votre entreprise a un EBITDA de 60 M XOF. Sa valeur d'entreprise est estimée à 5 x 60 = 300 M XOF. Avec une dette nette de 80 M, la valeur des capitaux propres est de 220 M XOF.</p>`,
        },
        {
          title: "Choisir de bons comparables",
          html: `<h3>La qualité du résultat dépend de l'échantillon</h3>
<p>Un multiple n'a de sens que si les entreprises comparées se ressemblent vraiment.</p>
<ul>
<li><strong>Même secteur</strong> et même modèle économique.</li>
<li><strong>Taille similaire</strong> en chiffre d'affaires et en rentabilité.</li>
<li><strong>Croissance et risque</strong> comparables.</li>
<li><strong>Même zone géographique</strong> ou un contexte économique proche.</li>
<li><strong>Données récentes</strong> : des transactions anciennes reflètent un autre marché.</li>
</ul>
<h3>Ajustements et prudence</h3>
<p>Une société non cotée est moins liquide qu'une société cotée : on applique souvent une <strong>décote d'illiquidité</strong>. À l'inverse, une <strong>prime de contrôle</strong> peut s'ajouter si l'on rachète la majorité.</p>
<p>Disposer de peu de comparables fiables est fréquent dans les marchés émergents : il faut alors croiser avec d'autres méthodes plutôt que d'en retenir une seule.</p>`,
        },
      ],
      quiz: [
        sc(
          "Des comparables se vendent 5 fois l'EBITDA. Votre entreprise a un EBITDA de 60 M XOF. Quelle est sa valeur d'entreprise estimée ?",
          ["12 M XOF", "65 M XOF", "300 M XOF", "360 M XOF"],
          2,
        ),
        sc(
          "Avec une valeur d'entreprise de 300 M XOF et une dette nette de 80 M XOF, quelle est la valeur des capitaux propres ?",
          ["380 M XOF", "220 M XOF", "300 M XOF", "80 M XOF"],
          1,
        ),
        mc(
          "Quels critères rendent des entreprises comparables ?",
          ["Même secteur", "Taille similaire", "Données récentes", "Même couleur de logo"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Flux de trésorerie actualisés",
      description: "La méthode fondée sur la valeur actuelle des flux futurs.",
      minutes: 110,
      lessons: [
        {
          title: "Actualisation et valeur actuelle",
          html: `<h3>Un franc demain vaut moins qu'un franc aujourd'hui</h3>
<p>L'argent d'aujourd'hui peut être placé et rapporter ; il existe aussi un risque de ne pas recevoir l'argent promis. On <strong>actualise</strong> donc les flux futurs avec un taux.</p>
<p>Formule : <strong>valeur actuelle = flux / (1 + taux) puissance n</strong>, où n est le nombre d'années.</p>
<h3>Exemple</h3>
<p>Un flux de 110 M XOF reçu dans un an, actualisé à 10 %, vaut aujourd'hui 110 / 1,10 = 100 M XOF.</p>
<h3>Le taux d'actualisation</h3>
<p>Il reflète le rendement exigé par les apporteurs de capitaux, en fonction du risque. On le calcule souvent comme un <strong>coût moyen pondéré du capital</strong>. Plus l'entreprise est risquée, plus le taux est élevé et plus la valeur baisse.</p>
<p>Dans les pays où les taux sont élevés ou l'environnement incertain, le taux d'actualisation retenu est généralement plus haut.</p>`,
        },
        {
          title: "La méthode DCF et sa valeur terminale",
          html: `<h3>Les étapes du DCF</h3>
<p>La méthode des flux de trésorerie actualisés (<strong>DCF</strong>, discounted cash flow) valorise l'entreprise par la somme des flux disponibles futurs.</p>
<ol>
<li>Prévoir les <strong>flux de trésorerie disponibles</strong> sur 5 à 10 ans.</li>
<li>Estimer une <strong>valeur terminale</strong> pour la période après l'horizon explicite.</li>
<li>Choisir le <strong>taux d'actualisation</strong>.</li>
<li>Actualiser et additionner pour obtenir la valeur d'entreprise.</li>
<li>Retirer la dette nette pour la valeur des capitaux propres.</li>
</ol>
<h3>La valeur terminale</h3>
<p>Avec une croissance perpétuelle g, elle vaut : flux de l'année suivante divisé par (taux - g). Par exemple, 50 / (0,12 - 0,02) = 500 M XOF.</p>
<h3>Attention</h3>
<p>La valeur terminale pèse souvent plus de la moitié du résultat : de petites variations du taux ou de la croissance modifient fortement la valeur. Faites toujours une analyse de sensibilité.</p>`,
        },
      ],
      quiz: [
        sc(
          "Un flux de 110 M XOF reçu dans un an, actualisé à 10 %, vaut aujourd'hui :",
          ["99 M XOF", "110 M XOF", "121 M XOF", "100 M XOF"],
          3,
        ),
        sc(
          "Quel est l'effet d'une hausse du taux d'actualisation sur la valeur calculée ?",
          ["Elle la diminue", "Elle l'augmente", "Elle ne change rien", "Elle la rend infinie"],
          0,
        ),
        vf(
          "Dans un DCF, la valeur terminale peut représenter une part importante de la valeur totale.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc("Quelle relation relie valeur d'entreprise et valeur des capitaux propres ?", ["Capitaux propres = valeur d'entreprise - dette nette", "Capitaux propres = valeur d'entreprise + dette nette", "Capitaux propres = valeur d'entreprise x 2", "Aucune relation"], 0),
    sc("À quel type d'entreprise la méthode patrimoniale convient-elle particulièrement ?", ["Une société détenant surtout des actifs, comme de l'immobilier", "Une start-up sans actifs", "Un restaurant éphémère", "Une société sans aucun bilan"], 0),
    sc("Quelle est la dette nette ?", ["Les dettes financières moins la trésorerie", "Les dettes financières plus la trésorerie", "Le chiffre d'affaires moins les charges", "Les capitaux propres moins les stocks"], 0),
    vf("Un multiple ne s'applique raisonnablement qu'à des entreprises comparables.", true),
    sc("EBITDA de 40 M XOF et multiple de 6 : quelle valeur d'entreprise obtient-on ?", ["46 M XOF", "34 M XOF", "240 M XOF", "6,7 M XOF"], 2, "6 x 40 = 240."),
    mc("Quels ajustements peuvent s'appliquer à une société non cotée ?", ["Une décote d'illiquidité", "Une prime de contrôle en cas de rachat de la majorité", "Un doublement automatique du prix", "Aucun contrôle"], [0, 1]),
    sc("Avec une valeur terminale calculée par flux suivant / (taux - g), que se passe-t-il si g se rapproche du taux ?", ["La valeur terminale devient très élevée", "La valeur terminale devient nulle", "Le taux disparaît", "La dette baisse"], 0),
    vf("Il est recommandé de croiser plusieurs méthodes pour établir une fourchette de valeur.", true, "Chaque méthode a ses limites : on retient une fourchette cohérente."),
  ],
};

const FINANCEMENT_ALTERNATIF: SeedCourse = {
  title: "Financer sa PME sans lever de fonds : leasing, affacturage et subventions",
  subtitle: "Panorama des financements alternatifs pour développer son activité",
  description:
    "Toutes les entreprises n'ont pas besoin d'investisseurs. Cette formation passe en revue le crédit-bail, l'affacturage, les subventions, les prêts d'honneur, le financement participatif et l'autofinancement, avec des critères pour choisir.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 225,
  price: 17500,
  objectives: [
    "Lister les sources de financement disponibles pour une PME",
    "Comparer crédit-bail et achat à crédit",
    "Expliquer le fonctionnement de l'affacturage",
    "Identifier subventions, prêts d'honneur et dispositifs d'appui",
    "Choisir la combinaison de financements la plus adaptée",
  ],
  requirements: ["Gérer ou envisager de créer une petite entreprise", "Notions de trésorerie"],
  modules: [
    {
      title: "Cartographier ses besoins et ses ressources",
      description: "Identifier ce qu'il faut financer et avec quoi.",
      minutes: 75,
      lessons: [
        {
          title: "Besoins de financement et autofinancement",
          html: `<h3>Définir le besoin avant de chercher l'argent</h3>
<p>On distingue deux grands besoins. Le <strong>besoin d'investissement</strong> finance des biens durables : machines, véhicules, local, logiciel. Le <strong>besoin en fonds de roulement</strong> finance le décalage entre les dépenses (achats, salaires) et les encaissements des clients.</p>
<h3>L'autofinancement d'abord</h3>
<p>Réinvestir ses bénéfices est la ressource la moins coûteuse et la plus indépendante. Elle évite les intérêts et la dilution du capital.</p>
<ul>
<li>Constituez des réserves plutôt que de tout distribuer.</li>
<li>Négociez des délais de paiement avec les fournisseurs.</li>
<li>Réduisez les stocks dormants et accélérez les encaissements.</li>
</ul>
<p>La limite de l'autofinancement est sa lenteur : il peut ne pas suffire pour saisir rapidement une opportunité. Il est alors judicieux de le combiner avec une dette ou un financement externe.</p>`,
        },
        {
          title: "Les familles de ressources",
          html: `<h3>Fonds propres, dettes et quasi-fonds propres</h3>
<ul>
<li><strong>Les fonds propres</strong> : apports des associés, bénéfices réinvestis, entrée d'investisseurs. Ils ne se remboursent pas, mais donnent droit au capital.</li>
<li><strong>Les dettes</strong> : crédits bancaires, microcrédits, crédits fournisseurs. Elles se remboursent avec intérêts, sans céder de parts.</li>
<li><strong>Les quasi-fonds propres</strong> : prêts d'honneur ou prêts participatifs, parfois accordés sans garantie à l'entrepreneur et qui renforcent sa crédibilité auprès des banques.</li>
<li><strong>Les aides non remboursables</strong> : subventions et concours de projets.</li>
</ul>
<h3>L'effet de levier</h3>
<p>Emprunter peut accroître la rentabilité pour l'actionnaire si le projet rapporte plus que le coût de la dette. Mais si l'activité déçoit, les échéances restent dues : le risque augmente.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que finance le besoin en fonds de roulement ?",
          ["L'achat d'un terrain", "Le décalage entre dépenses et encaissements", "L'achat d'un brevet à vie", "La construction d'un siège"],
          1,
        ),
        sc(
          "Quel avantage présente l'autofinancement ?",
          ["Il est toujours rapide", "Il n'entraîne ni intérêts ni dilution", "Il impose des garanties", "Il est gratuit pour tous les projets"],
          1,
        ),
        vf(
          "Une subvention est une aide généralement non remboursable.",
          true,
        ),
      ],
    },
    {
      title: "Leasing, affacturage et crédit fournisseur",
      description: "Financer équipements et créances clients.",
      minutes: 75,
      lessons: [
        {
          title: "Le crédit-bail ou leasing",
          html: `<h3>Utiliser sans acheter d'emblée</h3>
<p>Dans un <strong>crédit-bail</strong>, une société de leasing achète l'équipement choisi par l'entreprise et le lui loue pour une durée fixe. À la fin, l'entreprise peut lever l'option d'achat pour une valeur résiduelle, restituer le bien ou renouveler.</p>
<h3>Avantages</h3>
<ul>
<li>Financement souvent proche de 100 % du bien, sans gros apport.</li>
<li>Le bien sert de garantie : moins de caution exigée.</li>
<li>Les loyers sont généralement déductibles comme des charges, selon la fiscalité locale.</li>
</ul>
<h3>Limites</h3>
<ul>
<li>Le coût total est généralement plus élevé qu'un achat comptant.</li>
<li>Le contrat engage sur une durée, avec des pénalités en cas de rupture.</li>
<li>L'entreprise n'est propriétaire qu'à la fin, si elle lève l'option.</li>
</ul>
<p>Ce mode convient aux équipements qui peuvent évoluer vite, comme les véhicules ou le matériel informatique.</p>`,
        },
        {
          title: "Affacturage et escompte",
          html: `<h3>Transformer les factures en trésorerie</h3>
<p>Un client qui paie à 60 ou 90 jours immobilise votre argent. L'<strong>affacturage</strong> (factoring) consiste à céder vos factures à une société d'affacturage, le factor, qui vous avance rapidement une grande partie du montant, par exemple 80 à 90 %.</p>
<h3>Le déroulement</h3>
<ol>
<li>Vous livrez et facturez votre client.</li>
<li>Vous cédez la facture au factor, qui avance les fonds.</li>
<li>Le client paie le factor à l'échéance.</li>
<li>Le factor vous verse le solde, moins ses commissions.</li>
</ol>
<h3>Coûts et points d'attention</h3>
<p>Le service est facturé par une commission et des intérêts. Il convient aux entreprises qui facturent des clients solides, comme des grandes entreprises ou des administrations.</p>
<p>L'<strong>escompte</strong> bancaire est une technique proche : la banque avance le montant d'un effet de commerce avant son échéance, contre des agios.</p>`,
        },
      ],
      quiz: [
        sc(
          "Dans un crédit-bail, qui achète l'équipement au départ ?",
          ["Le client final de l'entreprise", "La société de leasing", "L'État", "Le fournisseur de l'entreprise"],
          1,
        ),
        sc(
          "Que fait un factor ?",
          ["Il avance rapidement une grande partie du montant des factures cédées", "Il fabrique les produits", "Il fixe les prix de vente", "Il recrute les employés"],
          0,
        ),
        mc(
          "Quels sont des avantages du crédit-bail ?",
          ["Peu ou pas d'apport", "Le bien sert de garantie", "Loyers souvent déductibles", "Il est toujours moins cher qu'un achat comptant"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Aides, prêts d'honneur et crowdfunding",
      description: "Dispositifs d'appui et financement par la foule.",
      minutes: 75,
      lessons: [
        {
          title: "Subventions, concours et prêts d'honneur",
          html: `<h3>Les aides publiques et associatives</h3>
<ul>
<li><strong>Les subventions et les concours d'entrepreneurs</strong> apportent des fonds non remboursables. Elles sont attribuées sur dossier, selon des critères : secteur, impact social ou environnemental, emplois créés.</li>
<li><strong>Les prêts d'honneur</strong> sont accordés à la personne, sans intérêt ni garantie, pour renforcer son apport personnel. Ils facilitent ensuite l'accès au crédit bancaire.</li>
<li><strong>Les fonds de garantie</strong> couvrent une part du risque de la banque pour les PME.</li>
<li><strong>Les programmes de bailleurs et d'ONG</strong> financent souvent l'agriculture, l'énergie ou l'emploi des jeunes.</li>
</ul>
<h3>Réussir un dossier</h3>
<p>Lisez attentivement les critères d'éligibilité, répondez exactement à l'appel, chiffrez l'impact et respectez les délais.</p>
<p>Une aide ne finance rarement 100 % du projet : prévoyez un cofinancement et gardez de la trésorerie pour attendre le versement.</p>`,
        },
        {
          title: "Le financement participatif",
          html: `<h3>Faire financer son projet par la foule</h3>
<p>Le <strong>crowdfunding</strong> consiste à collecter de petites sommes auprès de nombreux contributeurs via une plateforme en ligne. Il existe trois grandes formes.</p>
<ul>
<li><strong>Le don avec ou sans contrepartie</strong> : les contributeurs reçoivent un produit ou un remerciement, mais pas de capital.</li>
<li><strong>Le prêt participatif</strong> : les contributeurs prêtent et sont remboursés avec intérêts.</li>
<li><strong>L'investissement en capital</strong> : ils deviennent actionnaires.</li>
</ul>
<h3>Les clés du succès</h3>
<ol>
<li>Présentez une histoire claire avec une vidéo courte.</li>
<li>Mobilisez d'abord votre entourage : les premiers contributeurs rassurent les autres.</li>
<li>Fixez un objectif réaliste et des contreparties attractives.</li>
<li>Communiquez régulièrement pendant la campagne.</li>
</ol>
<p>Beaucoup de plateformes appliquent le principe du tout ou rien : si l'objectif n'est pas atteint, les contributeurs sont remboursés.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que caractérise un prêt d'honneur ?",
          ["Il est accordé à la personne, sans intérêt ni garantie", "Il est toujours supérieur à 100 M XOF", "Il impose une hypothèque", "Il est réservé aux grandes entreprises cotées"],
          0,
        ),
        sc(
          "Dans un financement participatif en don avec contrepartie, que reçoit le contributeur ?",
          ["Des actions de l'entreprise", "Un produit ou un remerciement", "Un siège au conseil", "Un coupon d'obligation"],
          1,
        ),
        vf(
          "Dans une campagne de crowdfunding tout ou rien, les contributeurs sont remboursés si l'objectif n'est pas atteint.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc("Quelle ressource est la moins coûteuse et la plus indépendante ?", ["L'autofinancement", "Le découvert", "Le crédit-bail", "L'affacturage"], 0),
    sc("Quel besoin finance l'achat d'une machine ?", ["Le besoin d'investissement", "Le besoin en fonds de roulement uniquement", "Le besoin de loisirs", "Le besoin social"], 0),
    sc("À la fin d'un crédit-bail, l'entreprise peut :", ["Lever l'option d'achat, restituer le bien ou renouveler", "Obligatoirement tout racheter", "Seulement détruire le bien", "Annuler les loyers payés"], 0),
    vf("L'affacturage permet de recevoir rapidement une partie du montant de ses factures.", true),
    mc("Quelles sont des formes de financement participatif ?", ["Le don avec contrepartie", "Le prêt participatif", "L'investissement en capital", "La vente forcée de stocks"], [0, 1, 2]),
    sc("Quel est le risque de l'effet de levier de la dette ?", ["Les échéances restent dues si l'activité déçoit", "La dette disparaît", "Les intérêts deviennent négatifs", "Le capital est automatiquement augmenté"], 0),
    sc("Pourquoi prévoir un cofinancement lorsqu'on obtient une subvention ?", ["Parce qu'elle ne finance que rarement 100 % du projet", "Parce qu'elle est toujours interdite", "Parce qu'elle impose un taux élevé", "Parce qu'elle remplace le bilan"], 0),
    vf("Il suffit de lire le titre d'un appel à projets sans consulter les critères d'éligibilité.", false, "Les critères d'éligibilité déterminent la recevabilité du dossier."),
  ],
};

const FINANCE_ISLAMIQUE: SeedCourse = {
  title: "Finance islamique : principes et produits",
  subtitle: "Comprendre les contrats, les interdits et les produits de la finance conforme à la charia",
  description:
    "Une introduction aux principes de la finance islamique et à ses principaux produits : murabaha, ijara, moudaraba, moucharaka et sukuk. Vous verrez en quoi elle diffère de la finance conventionnelle et comment elle se développe en Afrique.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 195,
  price: 20000,
  objectives: [
    "Expliquer les principes fondamentaux de la finance islamique",
    "Distinguer riba, gharar et maysir",
    "Décrire le fonctionnement de la murabaha et de l'ijara",
    "Comparer moudaraba et moucharaka",
    "Expliquer ce qu'est un sukuk",
  ],
  requirements: ["Notions de base sur le crédit et l'épargne"],
  modules: [
    {
      title: "Les principes fondateurs",
      description: "Interdits, partage des risques et lien avec l'économie réelle.",
      minutes: 65,
      lessons: [
        {
          title: "Riba, gharar et maysir",
          html: `<h3>Des règles éthiques</h3>
<p>La finance islamique repose sur des principes issus de la loi islamique (charia). Elle interdit certaines pratiques jugées injustes.</p>
<ul>
<li><strong>Le riba</strong> : l'intérêt prélevé sur un prêt d'argent. Tout gain doit provenir d'une activité réelle et d'un risque partagé, pas du simple prêt d'argent.</li>
<li><strong>Le gharar</strong> : l'incertitude excessive ou l'ambiguïté d'un contrat. Les termes (prix, objet, délai) doivent être clairs.</li>
<li><strong>Le maysir</strong> : le jeu de hasard et la spéculation pure.</li>
<li>Les <strong>activités illicites</strong> (haram) : alcool, porc, armement, jeux d'argent, etc., ne peuvent pas être financées.</li>
</ul>
<h3>Ce qui est encouragé</h3>
<p>La <strong>justice</strong> dans les échanges, le <strong>partage des profits et des pertes</strong>, le lien avec des actifs réels et la solidarité, notamment par la zakat, aumône obligatoire.</p>`,
        },
        {
          title: "Banque islamique et banque conventionnelle",
          html: `<h3>Une différence de logique</h3>
<p>Une banque conventionnelle prête de l'argent et perçoit un intérêt. Une banque islamique agit plutôt comme partenaire commercial : elle achète un bien pour le revendre, le loue, ou investit avec son client.</p>
<h3>Différences principales</h3>
<ul>
<li><strong>Source de revenu</strong> : marge sur une vente, loyer ou part de profit, plutôt qu'un intérêt.</li>
<li><strong>Lien avec l'économie réelle</strong> : chaque financement s'adosse à un actif ou à une activité.</li>
<li><strong>Partage du risque</strong> : certains contrats font supporter une partie des pertes à la banque.</li>
<li><strong>Supervision religieuse</strong> : un comité de conformité (Sharia board) valide les produits.</li>
</ul>
<h3>Une clientèle variée</h3>
<p>Ces produits attirent aussi des clients non musulmans, séduits par l'éthique et la transparence. Plusieurs pays africains, dont le Sénégal, la Côte d'Ivoire, le Niger et le Soudan, ont développé des services de finance islamique.</p>`,
        },
      ],
      quiz: [
        sc(
          "Comment appelle-t-on l'intérêt prélevé sur un prêt d'argent en finance islamique ?",
          ["Le zakat", "Le riba", "Le sukuk", "Le gharar"],
          1,
        ),
        sc(
          "Que désigne le gharar ?",
          ["Un impôt", "Un bien immobilier", "L'incertitude excessive ou l'ambiguïté dans un contrat", "Une prime d'assurance"],
          2,
        ),
        vf(
          "En finance islamique, chaque financement doit s'adosser à un actif ou à une activité réelle.",
          true,
        ),
      ],
    },
    {
      title: "Les contrats de financement",
      description: "Murabaha, ijara, moudaraba et moucharaka.",
      minutes: 65,
      lessons: [
        {
          title: "Murabaha et ijara",
          html: `<h3>La murabaha : vente avec marge connue</h3>
<p>Le client souhaite acquérir un bien, par exemple un véhicule. La banque l'achète auprès du fournisseur, puis le revend au client à un prix majoré d'une marge connue et convenue, payable en plusieurs échéances.</p>
<p>Exemple : la banque achète un véhicule à 8 000 000 XOF et le revend 9 000 000 XOF payables sur 24 mois. Le prix et la marge sont fixés au départ et n'évoluent pas.</p>
<h3>L'ijara : la location</h3>
<p>La banque achète un bien et le loue au client pour une durée définie, contre un loyer. Dans l'<strong>ijara wa iqtina</strong>, la propriété est transférée à la fin, ce qui se rapproche du crédit-bail.</p>
<h3>Points communs</h3>
<ul>
<li>La banque est propriétaire du bien pendant une période, et en supporte les risques.</li>
<li>Les prix sont connus et fixés à l'avance, ce qui limite le gharar.</li>
</ul>`,
        },
        {
          title: "Moudaraba et moucharaka",
          html: `<h3>Deux contrats de partenariat</h3>
<p>Ces contrats reposent sur le partage des profits, selon un pourcentage fixé à l'avance.</p>
<ul>
<li><strong>La moudaraba</strong> : une partie, le bailleur de fonds (rabb al-mal), apporte tout le capital, l'autre, l'entrepreneur (moudarib), apporte son travail. Les profits sont partagés selon un ratio convenu. En cas de perte financière, le bailleur de fonds supporte la perte du capital, l'entrepreneur perdant son travail, sauf faute ou négligence de sa part.</li>
<li><strong>La moucharaka</strong> : les deux parties apportent des capitaux et peuvent participer à la gestion. Les profits sont partagés selon un ratio convenu, et les pertes proportionnellement aux apports.</li>
</ul>
<h3>Comparaison</h3>
<p>Dans la moucharaka, les deux parties investissent de l'argent. Dans la moudaraba, un seul apporte le capital. Ces contrats conviennent bien au financement de projets commerciaux et agricoles.</p>
<p>Un profit ne peut pas être garanti d'avance : seul un pourcentage du profit réel est partagé.</p>`,
        },
      ],
      quiz: [
        sc(
          "Dans une murabaha, que fait la banque ?",
          ["Elle prête de l'argent à intérêt", "Elle achète le bien puis le revend au client avec une marge connue", "Elle ne paie rien", "Elle prend la moitié des bénéfices à vie"],
          1,
        ),
        sc(
          "Dans une moudaraba, qui apporte le capital ?",
          ["Le bailleur de fonds seul", "L'entrepreneur seul", "Les deux à parts égales obligatoirement", "Personne"],
          0,
        ),
        mc(
          "Quelles affirmations sur la moucharaka sont correctes ?",
          ["Les deux parties apportent des capitaux", "Les profits sont partagés selon un ratio convenu", "Les pertes sont partagées selon les apports", "Le profit est garanti à l'avance"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Sukuk, épargne et développement",
      description: "Titres conformes à la charia, produits d'épargne et perspectives.",
      minutes: 65,
      lessons: [
        {
          title: "Les sukuk",
          html: `<h3>Un titre adossé à des actifs</h3>
<p>Un <strong>sukuk</strong> est un certificat représentant une part de propriété dans un actif ou un projet. Contrairement à une obligation classique, qui est une créance donnant droit à un intérêt, le sukuk donne droit à une part des revenus de l'actif sous-jacent.</p>
<h3>Comment cela fonctionne</h3>
<ol>
<li>Un émetteur, souvent un État ou une entreprise, identifie un actif ou un projet (route, bâtiment, centrale).</li>
<li>Une structure dédiée émet les sukuk et collecte l'argent des investisseurs.</li>
<li>Les revenus de l'actif, par exemple des loyers, sont reversés aux porteurs.</li>
<li>À l'échéance, l'actif est racheté ou les titres sont remboursés selon les termes.</li>
</ol>
<h3>Intérêt pour les États africains</h3>
<p>Plusieurs États de la zone UEMOA ont émis des sukuk souverains pour financer des infrastructures, en attirant de nouveaux investisseurs.</p>
<p>Les structures varient (ijara, moudaraba, moucharaka) ; elles doivent être validées par un comité de conformité.</p>`,
        },
        {
          title: "Épargne, assurance et perspectives",
          html: `<h3>Des produits adaptés</h3>
<ul>
<li><strong>Le compte courant</strong> : sans rémunération garantie.</li>
<li><strong>Le compte d'investissement</strong> : l'argent est investi en moudaraba et le client reçoit une part du profit réalisé, qui n'est pas garantie.</li>
<li><strong>Le takaful</strong> : assurance mutuelle islamique, où les participants contribuent à un fonds qui indemnise ceux qui subissent un sinistre, ce qui évite l'incertitude et la spéculation de l'assurance classique.</li>
<li><strong>Les fonds éthiques</strong> : investissements dans des entreprises sélectionnées selon des critères religieux et financiers.</li>
</ul>
<h3>Défis et perspectives</h3>
<p>Le secteur a besoin de cadres réglementaires adaptés, de compétences combinant finance et droit musulman, et d'une meilleure standardisation des contrats. Son potentiel est important pour l'inclusion financière de populations qui évitent les produits à intérêt.</p>`,
        },
      ],
      quiz: [
        sc(
          "En quoi un sukuk diffère-t-il d'une obligation classique ?",
          ["Il représente une part dans un actif et donne droit à ses revenus", "Il verse un intérêt garanti sur un prêt", "Il n'a aucun support", "Il est interdit à tous"],
          0,
        ),
        sc(
          "Qu'est-ce que le takaful ?",
          ["Un impôt religieux", "Une assurance mutuelle islamique", "Un type de crédit à intérêt", "Un jeu de hasard"],
          1,
        ),
        vf(
          "Dans un compte d'investissement islamique, le profit est garanti d'avance.",
          false,
          "Le client reçoit une part du profit réel, qui n'est pas garantie.",
        ),
      ],
    },
  ],
  exam: [
    sc("Quel principe interdit l'intérêt sur un prêt d'argent ?", ["L'interdiction du riba", "L'interdiction du takaful", "L'interdiction du sukuk", "L'interdiction de la zakat"], 0),
    sc("Quel terme désigne le jeu de hasard et la spéculation pure ?", ["Murabaha", "Ijara", "Maysir", "Zakat"], 2),
    sc("Dans l'exemple de murabaha, la banque achète 8 M XOF et revend 9 M XOF. Quelle est la marge ?", ["1 M XOF", "8 M XOF", "9 M XOF", "17 M XOF"], 0),
    vf("L'ijara correspond à une location d'un bien contre un loyer.", true),
    mc("Quels contrats reposent sur le partage des profits ?", ["La moudaraba", "La moucharaka", "La murabaha uniquement", "Le riba"], [0, 1]),
    sc("Qui supporte la perte du capital dans une moudaraba, sauf faute de l'entrepreneur ?", ["Le bailleur de fonds", "L'entrepreneur seul sur ses biens", "L'État", "Le fournisseur"], 0),
    sc("Quel est le rôle du comité de conformité d'une banque islamique ?", ["Valider la conformité des produits à la charia", "Fixer les taux d'intérêt", "Recruter les clients", "Collecter la taxe foncière"], 0),
    vf("Les produits de la finance islamique sont réservés exclusivement aux musulmans.", false, "Ils attirent aussi des clients non musulmans pour leur éthique et leur transparence."),
  ],
};

export const FIN_2_COURSES: SeedCourse[] = [
  LEVEE_DE_FONDS,
  PLAN_FINANCIER,
  CREDIT_BANCAIRE,
  MICROFINANCE,
  BOURSE_BRVM,
  IMMOBILIER,
  FINTECH_MOBILE_MONEY,
  ASSURANCE,
  EVALUATION_ENTREPRISE,
  FINANCEMENT_ALTERNATIF,
  FINANCE_ISLAMIQUE,
];
