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

const GESTION_STOCK: SeedCourse = {
  title: "Gestion de stock et inventaire pour commerces et PME",
  subtitle: "Éviter les ruptures et les surstocks grâce à des règles simples et des indicateurs fiables",
  description:
    "Une formation pratique pour tenir ses stocks avec méthode : fiches de stock, inventaires, point de commande et valorisation. Vous apprendrez à réduire les pertes, à immobiliser moins de trésorerie et à suivre la rotation de vos articles.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 180,
  price: 12000,
  compareAtPrice: 16000,
  objectives: [
    "Distinguer les différents types de stock et leur rôle dans l'activité",
    "Tenir une fiche de stock et réaliser un inventaire fiable",
    "Calculer un stock de sécurité et un point de commande",
    "Valoriser un stock selon les méthodes CMUP et premier entré, premier sorti",
    "Calculer la rotation et le taux de rupture pour piloter les achats",
  ],
  requirements: ["Aucune connaissance préalable en gestion", "Savoir effectuer des calculs simples"],
  modules: [
    {
      title: "Comprendre le stock",
      description: "Pourquoi on stocke, ce que cela coûte et comment suivre les mouvements.",
      minutes: 60,
      lessons: [
        {
          title: "Le rôle et le coût du stock",
          html: `<h3>Pourquoi garder du stock ?</h3>
<p>Le stock est un tampon entre les achats et les ventes. Il permet de servir le client immédiatement, d'obtenir de meilleurs prix en achetant en plus grande quantité et de se protéger des retards de livraison.</p>
<h3>Les grandes familles de stock</h3>
<ul>
<li><strong>Marchandises</strong> : produits achetés pour être revendus en l'état.</li>
<li><strong>Matières premières et fournitures</strong> : éléments transformés ou consommés par l'activité.</li>
<li><strong>Produits finis</strong> : biens fabriqués, prêts à être vendus.</li>
</ul>
<h3>Un coût souvent sous-estimé</h3>
<p>Un stock immobilise de l'argent qui ne peut pas être utilisé ailleurs. S'y ajoutent le loyer de l'espace de stockage, l'assurance, la casse, le vol et la péremption.</p>
<blockquote>Un produit qui dort en réserve est de la trésorerie gelée.</blockquote>
<p>L'objectif n'est donc pas d'avoir beaucoup de stock, mais d'avoir le bon niveau : assez pour ne pas manquer de produits, pas trop pour ne pas étouffer la trésorerie.</p>`,
        },
        {
          title: "Fiches de stock et inventaire",
          html: `<h3>La fiche de stock</h3>
<p>Chaque article dispose d'une fiche qui retrace ses mouvements. On y note la date, la référence du document (bon de réception, bon de sortie), la quantité entrée, la quantité sortie et le stock restant.</p>
<p>Formule de base : <strong>stock final = stock initial + entrées - sorties</strong>.</p>
<h3>L'inventaire physique</h3>
<p>L'inventaire consiste à compter ce qui se trouve réellement en rayon ou en magasin, puis à comparer avec le stock théorique de la fiche. La différence s'appelle l'<strong>écart d'inventaire</strong>.</p>
<h3>Bonnes pratiques</h3>
<ol>
<li>Ranger le magasin avant de compter, un article par emplacement.</li>
<li>Faire compter par deux personnes, dont une qui ne gère pas le stock au quotidien.</li>
<li>Arrêter ou noter tous les mouvements pendant le comptage.</li>
<li>Rechercher la cause de chaque écart important avant d'ajuster la fiche.</li>
</ol>
<p>Un inventaire annuel est un minimum ; les articles de forte valeur méritent un contrôle plus fréquent.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle formule donne le stock final d'un article ?",
          ["Stock initial - entrées + sorties", "Stock initial + entrées - sorties", "Entrées + sorties", "Stock initial x sorties"],
          1,
        ),
        sc(
          "Que représente l'écart d'inventaire ?",
          [
            "La différence entre le stock réel compté et le stock théorique des fiches",
            "Le bénéfice réalisé sur les ventes",
            "Le prix d'achat moyen d'un article",
            "Le délai de livraison du fournisseur",
          ],
          0,
        ),
        mc(
          "Quels éléments font partie du coût de possession d'un stock ?",
          ["Le loyer de l'espace de stockage", "La casse et la péremption", "L'argent immobilisé", "Le salaire du client"],
          [0, 1, 2],
          "Le client n'est pas un coût de possession du stock.",
        ),
      ],
    },
    {
      title: "Piloter les approvisionnements",
      description: "Savoir quand commander et comment valoriser ce que l'on détient.",
      minutes: 60,
      lessons: [
        {
          title: "Stock de sécurité et point de commande",
          html: `<h3>Éviter la rupture</h3>
<p>Entre le moment où l'on commande et celui où la marchandise arrive, on continue de vendre. Il faut donc déclencher la commande avant que le stock soit épuisé.</p>
<h3>Le stock de sécurité</h3>
<p>C'est une réserve minimale qui absorbe les imprévus : vente plus forte que prévu ou livraison en retard. Plus le fournisseur est irrégulier, plus ce stock doit être élevé.</p>
<h3>Le point de commande</h3>
<p><strong>Point de commande = consommation moyenne par jour x délai de livraison (en jours) + stock de sécurité</strong>.</p>
<p>Exemple : on vend 10 sacs de riz par jour, le fournisseur livre en 5 jours et on garde 20 sacs de sécurité. Point de commande = 10 x 5 + 20 = 70 sacs. Dès que le stock tombe à 70, on passe commande.</p>
<h3>Quelle quantité commander ?</h3>
<p>Il faut arbitrer entre commander souvent, ce qui augmente les frais de passation, et commander beaucoup, ce qui augmente le coût de possession. La capacité de stockage et la durée de conservation fixent aussi des limites.</p>`,
        },
        {
          title: "Valoriser son stock : CMUP et premier entré, premier sorti",
          html: `<h3>Pourquoi valoriser ?</h3>
<p>Un même article est souvent acheté à des prix différents au fil du temps. Pour connaître la valeur du stock et le coût de ce qui a été vendu, il faut choisir une méthode.</p>
<h3>Le coût moyen unitaire pondéré (CMUP)</h3>
<p>Après chaque entrée, on recalcule un prix moyen : <strong>CMUP = (valeur du stock + valeur des entrées) / (quantité en stock + quantité entrée)</strong>.</p>
<p>Exemple : 100 unités à 500 XOF en stock, puis 100 unités à 600 XOF achetées. CMUP = (50 000 + 60 000) / 200 = 550 XOF.</p>
<h3>Premier entré, premier sorti (PEPS ou FIFO)</h3>
<p>On suppose que les unités les plus anciennes sont vendues en premier. Les sorties sont donc valorisées au prix des premiers lots, et le stock restant au prix des derniers achats.</p>
<p>La méthode PEPS correspond à la réalité physique des produits périssables : on écoule d'abord les lots les plus anciens.</p>`,
        },
      ],
      quiz: [
        sc(
          "Un commerçant vend 8 unités par jour, le délai de livraison est de 6 jours et le stock de sécurité de 12 unités. Quel est le point de commande ?",
          ["48 unités", "60 unités", "20 unités", "96 unités"],
          1,
          "8 x 6 + 12 = 60.",
        ),
        sc(
          "Quel est le CMUP après avoir ajouté 100 unités à 600 XOF à un stock de 100 unités à 500 XOF ?",
          ["500 XOF", "600 XOF", "550 XOF", "1 100 XOF"],
          2,
        ),
        vf(
          "Plus le fournisseur est irrégulier dans ses délais, plus le stock de sécurité doit être élevé.",
          true,
          "La réserve sert justement à absorber les retards de livraison.",
        ),
      ],
    },
    {
      title: "Fiabilité, pertes et indicateurs",
      description: "Contrôler les écarts et suivre la performance du stock.",
      minutes: 60,
      lessons: [
        {
          title: "Réduire les pertes et classer ses articles",
          html: `<h3>Les sources de perte</h3>
<p>Les écarts de stock proviennent de la casse, de la péremption, du vol, des erreurs de saisie ou de livraison et des sorties non enregistrées. La <strong>démarque inconnue</strong> désigne les pertes dont on ne connaît pas la cause.</p>
<h3>Des règles de contrôle simples</h3>
<ul>
<li>Aucune sortie sans bon de sortie signé.</li>
<li>Réception de chaque livraison avec comptage et comparaison au bon de commande.</li>
<li>Séparation des tâches : celui qui commande n'est pas celui qui reçoit.</li>
<li>Magasin fermé à clé, accès limité.</li>
</ul>
<h3>L'inventaire tournant</h3>
<p>Au lieu d'un grand comptage annuel, on compte chaque semaine quelques références. Les erreurs sont détectées plus vite.</p>
<h3>La classification ABC</h3>
<p>En général, une minorité d'articles, environ 20 %, représente la majorité de la valeur du stock, environ 80 %. Ces articles de classe A sont surveillés de près ; les classes B et C demandent un contrôle plus léger.</p>`,
        },
        {
          title: "Rotation, couverture et rupture",
          html: `<h3>La rotation du stock</h3>
<p>Elle indique combien de fois le stock est renouvelé sur une période : <strong>rotation = coût d'achat des marchandises vendues / stock moyen</strong>.</p>
<p>Exemple : 6 000 000 XOF de marchandises vendues pour un stock moyen de 1 000 000 XOF donnent une rotation de 6 fois par an.</p>
<h3>La couverture</h3>
<p>Elle exprime la durée pendant laquelle le stock peut satisfaire la demande : <strong>couverture en jours = 365 / rotation</strong>. Avec 6 rotations, la couverture est d'environ 61 jours.</p>
<h3>Le taux de rupture</h3>
<p>C'est la part des demandes ou des jours où un article n'était pas disponible. Une rupture sur un produit phare fait perdre des ventes et peut faire perdre des clients.</p>
<h3>Lire les indicateurs</h3>
<p>Une rotation faible signale un surstock ou des articles qui ne se vendent pas. Une rotation très élevée peut cacher des ruptures fréquentes. Il faut suivre les deux indicateurs ensemble.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel est l'intérêt principal de l'inventaire tournant ?",
          [
            "Supprimer toute fiche de stock",
            "Détecter les erreurs plus vite grâce à des comptages réguliers",
            "Augmenter les prix de vente",
            "Éviter de recevoir les livraisons",
          ],
          1,
        ),
        sc(
          "Quelle est la rotation d'un stock moyen de 2 000 000 XOF pour 10 000 000 XOF de marchandises vendues au coût d'achat ?",
          ["5 fois", "0,2 fois", "20 fois", "8 fois"],
          0,
        ),
        vf(
          "Une rotation très faible peut signaler un surstock ou des articles qui ne se vendent pas.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quel est le principal inconvénient d'un stock trop important ?",
      ["Il immobilise de la trésorerie et expose à la casse ou à la péremption", "Il supprime tout risque de rupture", "Il réduit le loyer", "Il augmente automatiquement les ventes"],
      0,
    ),
    sc(
      "Un stock initial de 40 unités reçoit 25 entrées et enregistre 30 sorties. Quel est le stock final ?",
      ["95", "35", "45", "15"],
      1,
      "40 + 25 - 30 = 35.",
    ),
    sc(
      "Avec une vente de 5 unités par jour, un délai de 10 jours et un stock de sécurité de 15, quel est le point de commande ?",
      ["50", "65", "15", "75"],
      1,
    ),
    mc(
      "Quelles pratiques réduisent les pertes de stock ?",
      ["Exiger un bon de sortie signé", "Compter les livraisons à la réception", "Laisser le magasin ouvert à tous", "Séparer commande et réception"],
      [0, 1, 3],
    ),
    sc(
      "Quelle méthode suppose que les unités les plus anciennes sont sorties en premier ?",
      ["Le CMUP", "Le PEPS (FIFO)", "La classification ABC", "L'inventaire tournant"],
      1,
    ),
    vf(
      "Dans la classification ABC, les articles de classe A représentent en général une grande part de la valeur du stock.",
      true,
      "Ils sont peu nombreux mais concentrent l'essentiel de la valeur.",
    ),
    sc(
      "Avec une rotation de 12 par an, quelle est la couverture approximative du stock ?",
      ["12 jours", "Environ 30 jours", "Environ 90 jours", "365 jours"],
      1,
      "365 / 12 est proche de 30.",
    ),
    sc(
      "Quelle situation un faible taux de rupture couplé à une rotation correcte indique-t-il ?",
      ["Un stock bien dimensionné", "Une fraude certaine", "Un manque de clients", "Une erreur de TVA"],
      0,
    ),
  ],
};

const ACHATS: SeedCourse = {
  title: "Achats et relations fournisseurs : bien acheter pour sa PME",
  subtitle: "Exprimer son besoin, choisir, négocier et suivre ses fournisseurs",
  description:
    "Apprenez à structurer la fonction achats d'une petite structure : définir le besoin, comparer les offres, négocier et contrôler les livraisons. Vous repartirez avec des outils concrets pour acheter moins cher et plus sûr.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 200,
  price: 18000,
  objectives: [
    "Rédiger une expression de besoin claire et mesurable",
    "Comparer des fournisseurs avec une grille de notation pondérée",
    "Raisonner en coût total de possession plutôt qu'en prix d'achat seul",
    "Préparer une négociation avec une alternative crédible",
    "Contrôler une livraison et une facture par le rapprochement à trois documents",
  ],
  requirements: ["Avoir déjà passé des commandes dans une entreprise ou une association", "Notions de base en calcul de pourcentages"],
  modules: [
    {
      title: "Du besoin au choix du fournisseur",
      description: "Définir précisément ce que l'on achète et sélectionner avec méthode.",
      minutes: 70,
      lessons: [
        {
          title: "Exprimer et qualifier son besoin",
          html: `<h3>Acheter commence avant la commande</h3>
<p>Beaucoup d'achats coûteux viennent d'un besoin mal défini. Avant de contacter un fournisseur, il faut savoir précisément quoi, combien, pour quand et avec quel niveau de qualité.</p>
<h3>Le contenu d'une expression de besoin</h3>
<ul>
<li>La <strong>nature</strong> du produit ou du service et son usage.</li>
<li>La <strong>quantité</strong> et la fréquence des commandes.</li>
<li>Les <strong>critères de qualité</strong> mesurables : dimensions, normes, durée de vie.</li>
<li>Le <strong>délai</strong> et le lieu de livraison.</li>
<li>Le <strong>budget</strong> disponible.</li>
</ul>
<h3>Distinguer besoin et solution</h3>
<p>Dire « il me faut un camion » est une solution ; dire « je dois livrer 2 tonnes par semaine à 50 km » est un besoin. Le second laisse place à des options moins chères, comme la location ou la sous-traitance.</p>
<p>Un cahier des charges, même d'une page, évite les malentendus et permet de comparer des offres équivalentes.</p>`,
        },
        {
          title: "Rechercher et sélectionner les fournisseurs",
          html: `<h3>Élargir le choix</h3>
<p>Demander un seul devis ne permet pas de savoir si le prix est correct. Pour un achat important, on consulte au moins trois fournisseurs : producteurs locaux, grossistes, importateurs, plateformes.</p>
<h3>Des critères au-delà du prix</h3>
<ul>
<li>Qualité constante et conformité aux spécifications.</li>
<li>Fiabilité des délais.</li>
<li>Conditions de paiement proposées.</li>
<li>Solidité financière et références auprès d'autres clients.</li>
<li>Service après-vente et disponibilité.</li>
</ul>
<h3>La grille de notation pondérée</h3>
<p>On attribue un poids à chaque critère selon son importance, puis une note de 1 à 5 à chaque fournisseur. La note finale est la somme des notes multipliées par les poids.</p>
<p>Exemple : prix pondéré à 40 %, qualité à 35 %, délai à 25 %. Une note de 4 en prix, 3 en qualité et 5 en délai donne 4 x 0,40 + 3 x 0,35 + 5 x 0,25 = 3,9.</p>
<p>Cette méthode rend le choix transparent et défendable.</p>`,
        },
      ],
      quiz: [
        sc(
          "Laquelle de ces phrases exprime un besoin plutôt qu'une solution ?",
          ["Il me faut un camion neuf", "Je dois livrer 2 tonnes par semaine à 50 km", "Achetez la marque la plus connue", "Prenez le fournisseur habituel"],
          1,
        ),
        sc(
          "Combien de fournisseurs consulte-t-on au minimum pour un achat important ?",
          ["Un seul", "Deux, dont l'ancien", "Au moins trois", "Aucun, le prix catalogue suffit"],
          2,
        ),
        sc(
          "Poids : prix 50 %, délai 50 %. Un fournisseur obtient 4 en prix et 2 en délai. Quelle est sa note finale ?",
          ["3", "6", "2", "4"],
          0,
          "4 x 0,5 + 2 x 0,5 = 3.",
        ),
      ],
    },
    {
      title: "Négocier et contractualiser",
      description: "Raisonner en coût global, préparer sa négociation et sécuriser la commande.",
      minutes: 65,
      lessons: [
        {
          title: "Coût total de possession et préparation de la négociation",
          html: `<h3>Le prix n'est qu'une partie du coût</h3>
<p>Le <strong>coût total de possession</strong> additionne le prix d'achat, le transport, les frais d'installation, la maintenance, la consommation d'énergie et le coût d'élimination ou de remplacement.</p>
<p>Exemple : un groupe électrogène moins cher à l'achat mais qui consomme davantage de carburant peut coûter plus cher sur trois ans.</p>
<h3>Préparer la négociation</h3>
<ol>
<li>Connaître le prix du marché grâce aux devis comparés.</li>
<li>Fixer son objectif, son prix limite et les contreparties possibles.</li>
<li>Identifier sa <strong>meilleure alternative</strong> si l'accord échoue : un autre fournisseur, un autre produit.</li>
<li>Lister les leviers hors prix : volume, durée, délai de paiement, livraison gratuite.</li>
</ol>
<p>Plus l'alternative est solide, plus la position de négociation est forte. On négocie rarement mieux qu'on ne s'est préparé.</p>`,
        },
        {
          title: "Le bon de commande et les conditions du contrat",
          html: `<h3>Formaliser chaque commande</h3>
<p>Le bon de commande transforme l'accord en engagement écrit. Il évite les litiges sur ce qui a été convenu.</p>
<h3>Mentions essentielles</h3>
<ul>
<li>Identité des parties et date.</li>
<li>Désignation précise, quantité et prix unitaire.</li>
<li>Délai et lieu de livraison.</li>
<li>Conditions de paiement : acompte, paiement à réception, à 30 jours.</li>
<li>Pénalités de retard et conditions de retour ou de garantie.</li>
</ul>
<h3>Les conditions de paiement</h3>
<p>Un délai de paiement de 30 jours plutôt qu'à la commande améliore la trésorerie, car on peut vendre avant de payer. À l'inverse, un acompte élevé augmente le risque si le fournisseur ne livre pas.</p>
<h3>Pour les achats récurrents</h3>
<p>Un contrat-cadre fixe les prix et les règles sur une période, par exemple un an, et chaque commande y fait référence. Il sécurise l'approvisionnement et réduit le temps de négociation.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que comprend le coût total de possession en plus du prix d'achat ?",
          ["Seulement la TVA", "Le transport, la maintenance, la consommation et l'élimination", "Uniquement la marge du fournisseur", "Rien d'autre"],
          1,
        ),
        sc(
          "Que signifie disposer d'une bonne alternative avant de négocier ?",
          ["On peut refuser un accord défavorable en se tournant ailleurs", "On doit accepter la première offre", "On n'a plus besoin de comparer", "On évite d'écrire la commande"],
          0,
        ),
        mc(
          "Quelles mentions figurent normalement sur un bon de commande ?",
          ["Désignation, quantité et prix unitaire", "Délai et lieu de livraison", "Conditions de paiement", "La couleur préférée de l'acheteur"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Réceptionner, payer et évaluer",
      description: "Contrôler ce que l'on reçoit et piloter la relation dans la durée.",
      minutes: 65,
      lessons: [
        {
          title: "Réception et rapprochement à trois documents",
          html: `<h3>Contrôler avant de payer</h3>
<p>Payer une facture sans vérifier la livraison expose à des pertes. Le <strong>rapprochement à trois documents</strong> compare le bon de commande, le bon de livraison et la facture.</p>
<h3>Les points à vérifier</h3>
<ul>
<li>Les quantités livrées correspondent-elles à la commande ?</li>
<li>La qualité est-elle conforme : emballage intact, date de péremption, références ?</li>
<li>Les prix facturés sont-ils ceux du bon de commande ?</li>
<li>Les calculs et la TVA de la facture sont-ils exacts ?</li>
</ul>
<h3>En cas d'écart</h3>
<p>On note les réserves sur le bon de livraison en présence du livreur, on photographie si nécessaire, et on informe le fournisseur par écrit rapidement. Un écart signalé tardivement est difficile à faire reconnaître.</p>
<p>Si possible, la personne qui réceptionne ne doit pas être celle qui autorise le paiement : cette séparation des tâches limite les fraudes.</p>`,
        },
        {
          title: "Évaluer ses fournisseurs et gérer les risques",
          html: `<h3>Mesurer la performance</h3>
<p>Une fois par trimestre ou par an, on évalue chaque fournisseur important avec des indicateurs simples.</p>
<ul>
<li><strong>Taux de livraison à l'heure</strong> : livraisons dans les délais / livraisons totales.</li>
<li><strong>Taux de conformité</strong> : lots acceptés sans réserve / lots reçus.</li>
<li>Réactivité en cas de problème.</li>
<li>Évolution des prix.</li>
</ul>
<h3>Le risque de dépendance</h3>
<p>S'appuyer sur un seul fournisseur pour un produit critique est risqué : grève, faillite ou hausse brutale de prix peuvent bloquer l'activité. On limite ce risque en qualifiant un second fournisseur de secours.</p>
<h3>Une relation gagnant-gagnant</h3>
<p>Payer à l'heure, prévoir ses commandes et partager ses prévisions améliore le service reçu. Un fournisseur bien traité donne souvent la priorité à ses clients fiables lorsque la marchandise est rare.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quels documents le rapprochement à trois documents compare-t-il ?",
          ["Devis, contrat de travail et relevé bancaire", "Bon de commande, bon de livraison et facture", "Facture, bilan et budget", "Reçu de caisse, inventaire et planning"],
          1,
        ),
        sc(
          "Un fournisseur a livré 18 lots sur 20 dans les délais. Quel est son taux de livraison à l'heure ?",
          ["80 %", "90 %", "18 %", "98 %"],
          1,
        ),
        vf(
          "Il est préférable que la personne qui réceptionne la marchandise soit aussi celle qui autorise le paiement.",
          false,
          "La séparation des tâches limite les risques de fraude.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Pourquoi rédiger un cahier des charges, même court ?",
      ["Pour comparer des offres équivalentes et éviter les malentendus", "Pour augmenter le prix", "Pour supprimer les devis", "Pour éviter de payer"],
      0,
    ),
    sc(
      "Une grille pondérée donne : prix 40 %, qualité 60 %. Un fournisseur a 5 en prix et 3 en qualité. Quelle est sa note ?",
      ["3,8", "4,0", "4,2", "8"],
      0,
      "5 x 0,4 + 3 x 0,6 = 3,8.",
    ),
    sc(
      "Deux machines : A coûte 100 à l'achat et 40 par an d'exploitation, B coûte 130 à l'achat et 25 par an. Sur 4 ans, laquelle est la moins chère ?",
      ["A, car elle coûte 260", "B, car elle coûte 230", "Elles coûtent pareil", "On ne peut pas comparer"],
      1,
      "A : 100 + 160 = 260 ; B : 130 + 100 = 230.",
    ),
    mc(
      "Quels leviers de négociation existent en dehors du prix unitaire ?",
      ["Le volume commandé", "Le délai de paiement", "La livraison incluse", "La météo"],
      [0, 1, 2],
    ),
    vf(
      "Un délai de paiement de 30 jours améliore généralement la trésorerie de l'acheteur par rapport à un paiement à la commande.",
      true,
    ),
    sc(
      "Que faire si la marchandise livrée présente des dégâts ?",
      ["Signer sans rien dire", "Noter les réserves sur le bon de livraison et prévenir le fournisseur par écrit", "Attendre un mois", "Payer puis oublier"],
      1,
    ),
    sc(
      "Quel risque présente la dépendance à un seul fournisseur pour un produit critique ?",
      ["Aucun risque", "Une rupture d'approvisionnement ou une hausse de prix subie", "Un excès de qualité", "Une baisse des impôts"],
      1,
    ),
    sc(
      "À quoi sert un contrat-cadre ?",
      ["À fixer prix et règles sur une période pour plusieurs commandes", "À remplacer la facture", "À supprimer la livraison", "À payer sans contrôle"],
      0,
    ),
  ],
};

const PLAN_TRESORERIE: SeedCourse = {
  title: "Plan de trésorerie prévisionnel pour PME",
  subtitle: "Prévoir ses encaissements et décaissements pour ne jamais être pris au dépourvu",
  description:
    "Construisez un plan de trésorerie mois par mois, identifiez les mois de tension et préparez des solutions avant qu'elles ne deviennent urgentes. La formation s'appuie sur des exemples chiffrés adaptés aux petites entreprises.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 210,
  price: 22500,
  compareAtPrice: 28000,
  objectives: [
    "Distinguer résultat comptable et trésorerie",
    "Construire un tableau de trésorerie mensuel avec décalages de paiement",
    "Calculer le besoin en fonds de roulement et en comprendre les causes",
    "Choisir des solutions de financement ou d'amélioration adaptées à un déficit",
    "Suivre l'écart entre prévu et réalisé et bâtir des scénarios",
  ],
  requirements: ["Notions de base en comptabilité ou en gestion", "Savoir utiliser un tableur ou calculer à la main"],
  modules: [
    {
      title: "Construire le plan de trésorerie",
      description: "Les principes et la mécanique du tableau mois par mois.",
      minutes: 75,
      lessons: [
        {
          title: "Résultat et trésorerie : deux réalités différentes",
          html: `<h3>Un bénéfice ne remplit pas la caisse</h3>
<p>Le résultat comptable compte une vente dès qu'elle est facturée, même si le client paie dans deux mois. La trésorerie ne compte que l'argent réellement encaissé ou décaissé.</p>
<p>Une entreprise rentable peut donc manquer de liquidités : c'est la principale cause de défaillance des jeunes entreprises. On dit qu'elle fait de la croissance « à crédit ».</p>
<h3>Les flux à suivre</h3>
<ul>
<li><strong>Encaissements</strong> : ventes réglées, acomptes, subventions, apports, emprunts reçus.</li>
<li><strong>Décaissements</strong> : achats, salaires, loyers, impôts, remboursements d'emprunts, investissements.</li>
</ul>
<h3>Hors résultat mais dans la trésorerie</h3>
<p>Le remboursement du capital d'un emprunt et l'achat d'un équipement sortent de l'argent sans être des charges du mois. À l'inverse, l'amortissement est une charge qui ne fait sortir aucun argent.</p>
<blockquote>Le résultat mesure la performance, la trésorerie mesure la survie.</blockquote>`,
        },
        {
          title: "Bâtir le tableau mois par mois",
          html: `<h3>La structure du tableau</h3>
<p>On crée une colonne par mois, sur 6 à 12 mois. Chaque colonne reprend : trésorerie de début de mois, encaissements, décaissements, puis trésorerie de fin de mois.</p>
<p><strong>Trésorerie de fin = trésorerie de début + encaissements - décaissements</strong>. Le solde de fin d'un mois devient le solde de début du suivant.</p>
<h3>Tenir compte des décalages</h3>
<p>Une vente de mars payée à 30 jours est encaissée en avril. Un achat de matières payé à 60 jours sort en mai. Il faut placer chaque flux dans le mois du paiement réel et non de la facture.</p>
<h3>Attention à la TVA</h3>
<p>Si l'entreprise est assujettie à la TVA, les encaissements et décaissements se calculent toutes taxes comprises, et la TVA à reverser à l'administration est un décaissement à prévoir.</p>
<h3>Rester prudent</h3>
<p>On retient des hypothèses de vente réalistes, voire légèrement basses, et on prévoit des retards de paiement clients.</p>`,
        },
      ],
      quiz: [
        sc(
          "Pourquoi une entreprise bénéficiaire peut-elle manquer de trésorerie ?",
          ["Parce que les ventes sont encaissées avec retard alors que les dépenses sont payées", "Parce que le bénéfice est interdit", "Parce que la TVA n'existe pas", "Parce qu'elle a trop de clients"],
          0,
        ),
        sc(
          "Une entreprise commence le mois avec 500 000 XOF, encaisse 300 000 et décaisse 450 000. Quelle est sa trésorerie de fin de mois ?",
          ["350 000 XOF", "250 000 XOF", "1 250 000 XOF", "750 000 XOF"],
          0,
          "500 000 + 300 000 - 450 000 = 350 000.",
        ),
        vf(
          "L'amortissement est une charge comptable qui ne provoque aucune sortie d'argent.",
          true,
        ),
      ],
    },
    {
      title: "Anticiper les tensions et financer",
      description: "Comprendre le besoin en fonds de roulement et choisir des solutions.",
      minutes: 70,
      lessons: [
        {
          title: "Le besoin en fonds de roulement",
          html: `<h3>Une avance permanente</h3>
<p>Le <strong>besoin en fonds de roulement</strong> (BFR) est l'argent que l'entreprise doit avancer pour faire tourner son cycle d'exploitation : elle achète et stocke avant d'être payée par ses clients.</p>
<p>Formule usuelle : <strong>BFR = stocks + créances clients - dettes fournisseurs</strong>.</p>
<p>Exemple : stocks de 2 000 000, créances clients de 3 000 000 et dettes fournisseurs de 1 500 000 donnent un BFR de 3 500 000 XOF.</p>
<h3>Ce qui le fait grossir</h3>
<ul>
<li>Des clients qui paient tard.</li>
<li>Des stocks trop importants.</li>
<li>Des fournisseurs payés comptant.</li>
<li>Une forte croissance des ventes, qui augmente stocks et créances.</li>
</ul>
<h3>Comment le réduire</h3>
<p>Relancer les clients, demander des acomptes, réduire les stocks dormants et négocier des délais fournisseurs. Chaque jour gagné libère de l'argent sans emprunt.</p>`,
        },
        {
          title: "Combler un déficit de trésorerie",
          html: `<h3>Agir d'abord sur les flux</h3>
<p>Avant de chercher un financement externe, on agit sur ce qui dépend de l'entreprise : facturer plus vite, relancer systématiquement, étaler certaines dépenses, reporter un investissement non urgent.</p>
<h3>Les financements de court terme</h3>
<ul>
<li><strong>Découvert autorisé</strong> : souple mais coûteux, à réserver aux creux ponctuels.</li>
<li><strong>Escompte ou avance sur facture</strong> : la banque ou une société avance le montant d'une créance avant l'échéance.</li>
<li><strong>Crédit fournisseur</strong> : obtenir un délai de paiement plus long.</li>
</ul>
<h3>Le financement long</h3>
<p>Si le besoin est durable, par exemple un BFR en hausse permanente, il faut un financement durable : apport en capital, prêt à moyen terme. Financer un besoin permanent avec un découvert est une erreur classique.</p>
<blockquote>On finance un besoin durable avec des ressources durables.</blockquote>
<p>Plus on anticipe, plus les conditions négociées avec la banque sont favorables.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle formule exprime le BFR usuel ?",
          ["Stocks + créances clients - dettes fournisseurs", "Stocks - créances clients + dettes fournisseurs", "Ventes - achats", "Capital + emprunts"],
          0,
        ),
        sc(
          "Stocks de 1 000 000, créances clients de 2 500 000, dettes fournisseurs de 1 200 000 XOF. Quel est le BFR ?",
          ["2 300 000 XOF", "4 700 000 XOF", "300 000 XOF", "1 300 000 XOF"],
          0,
        ),
        mc(
          "Quelles actions réduisent le besoin en fonds de roulement ?",
          ["Relancer rapidement les clients", "Réduire les stocks dormants", "Négocier des délais de paiement fournisseurs", "Accorder 90 jours à tous les clients"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Piloter et sécuriser",
      description: "Suivre les écarts et préparer plusieurs scénarios.",
      minutes: 65,
      lessons: [
        {
          title: "Suivre l'écart entre prévu et réalisé",
          html: `<h3>Un plan vivant</h3>
<p>Un plan de trésorerie n'est utile que s'il est mis à jour. Chaque mois, on ajoute une ligne « réalisé » à côté de la ligne « prévu » et on calcule l'écart.</p>
<p><strong>Écart = réalisé - prévu</strong>. Un écart négatif sur les encaissements ou positif sur les décaissements doit être expliqué.</p>
<h3>Chercher les causes</h3>
<ul>
<li>Ventes inférieures aux hypothèses ?</li>
<li>Clients plus lents à payer ?</li>
<li>Dépenses non prévues ?</li>
<li>Erreur de calendrier ?</li>
</ul>
<h3>Réviser les prévisions</h3>
<p>Après chaque clôture, on corrige les mois suivants avec ce que l'on a appris. Cette pratique, appelée prévision glissante, maintient toujours un horizon de 6 à 12 mois.</p>
<h3>Un rythme adapté</h3>
<p>Pour une petite entreprise fragile, un suivi hebdomadaire des flux importants est recommandé. Une revue mensuelle suffit lorsque la situation est stable.</p>`,
        },
        {
          title: "Scénarios et seuil d'alerte",
          html: `<h3>Prévoir plusieurs futurs</h3>
<p>Une seule prévision est rarement exacte. On construit trois scénarios :</p>
<ul>
<li><strong>Central</strong> : l'hypothèse la plus probable.</li>
<li><strong>Pessimiste</strong> : ventes en baisse de 20 % et clients payant avec 15 jours de retard.</li>
<li><strong>Optimiste</strong> : ventes supérieures aux attentes, mais attention au BFR qui augmentera.</li>
</ul>
<h3>Le test de résistance</h3>
<p>On regarde combien de mois l'entreprise tient dans le scénario pessimiste. Si le solde devient négatif dès le deuxième mois, il faut agir tout de suite : réserve, ligne de crédit négociée à l'avance, réduction des coûts variables.</p>
<h3>Le seuil d'alerte</h3>
<p>On fixe un niveau minimal de trésorerie, par exemple l'équivalent de deux semaines de charges fixes. Lorsqu'on s'en approche, un plan d'action déjà préparé se déclenche.</p>
<p>Négocier une ligne de crédit en période favorable coûte moins cher que la chercher en urgence.</p>`,
        },
      ],
      quiz: [
        sc(
          "Comment calcule-t-on l'écart de trésorerie ?",
          ["Réalisé - prévu", "Prévu x réalisé", "Prévu + réalisé", "Prévu / 12"],
          0,
        ),
        sc(
          "Quel est l'intérêt du scénario pessimiste ?",
          ["Tester la résistance de l'entreprise et préparer des solutions", "Décourager l'équipe", "Éviter de faire des prévisions", "Réduire les impôts"],
          0,
        ),
        vf(
          "Il est plus avantageux de négocier une ligne de crédit avant d'en avoir un besoin urgent.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quelle affirmation est exacte ?",
      ["Résultat et trésorerie sont toujours identiques", "On peut être rentable et manquer de trésorerie", "La trésorerie ne concerne que les banques", "Un bénéfice garantit des liquidités"],
      1,
    ),
    sc(
      "Une vente de juin payée à 60 jours est encaissée en...",
      ["juin", "juillet", "août", "septembre"],
      2,
    ),
    sc(
      "Début de mois : -100 000 XOF. Encaissements 400 000, décaissements 250 000. Quelle trésorerie en fin de mois ?",
      ["50 000 XOF", "-250 000 XOF", "550 000 XOF", "150 000 XOF"],
      0,
      "-100 000 + 400 000 - 250 000 = 50 000.",
    ),
    mc(
      "Quels flux sortent de l'argent sans être des charges du mois ?",
      ["Remboursement du capital d'un emprunt", "Achat d'un équipement", "Salaires du mois", "Amortissement"],
      [0, 1],
      "Le salaire est une charge ; l'amortissement n'est pas une sortie d'argent.",
    ),
    sc(
      "Quelle solution convient à un besoin de financement durable ?",
      ["Un découvert permanent", "Un apport en capital ou un prêt à moyen terme", "Retarder les paiements indéfiniment", "Ne rien faire"],
      1,
    ),
    vf(
      "Une forte croissance des ventes peut augmenter le BFR et mettre la trésorerie sous tension.",
      true,
      "Stocks et créances clients augmentent avec l'activité.",
    ),
    sc(
      "Que fait-on lorsque l'on pratique une prévision glissante ?",
      ["On garde le même plan toute l'année", "On met à jour les mois à venir après chaque clôture", "On supprime les écarts", "On arrête de prévoir"],
      1,
    ),
    sc(
      "Quel seuil d'alerte est cohérent pour une petite entreprise ?",
      ["Zéro franc", "Un niveau égal à environ deux semaines de charges fixes", "Dix fois le chiffre d'affaires", "Aucun seuil"],
      1,
    ),
  ],
};

const FINANCE_ASSOCIATION: SeedCourse = {
  title: "Gestion financière d'une association",
  subtitle: "Budget, contrôle interne et transparence pour les petites structures à but non lucratif",
  description:
    "Une formation accessible pour les trésoriers et responsables d'associations : tenir les comptes, protéger la caisse et rendre compte aux membres et aux partenaires. Les exemples sont tirés de la vie courante des associations locales.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 150,
  price: 0,
  objectives: [
    "Distinguer but non lucratif et absence de gestion rigoureuse",
    "Construire un budget annuel à partir des activités prévues",
    "Tenir un livre de caisse et un livre de banque",
    "Appliquer la double signature et le rapprochement bancaire",
    "Présenter un rapport financier clair à l'assemblée générale",
  ],
  requirements: ["Faire partie ou intervenir dans une association", "Aucune connaissance comptable préalable"],
  modules: [
    {
      title: "Les bases financières d'une association",
      description: "Ressources, budget et suivi des opérations.",
      minutes: 50,
      lessons: [
        {
          title: "But non lucratif, ressources et dépenses",
          html: `<h3>Non lucratif ne veut pas dire sans excédent</h3>
<p>Une association ne distribue pas ses bénéfices à ses membres. Elle peut cependant dégager un excédent, qui est réinvesti dans son objet : actions, équipements, réserves pour les mauvaises années.</p>
<h3>Les sources de ressources</h3>
<ul>
<li><strong>Cotisations</strong> des membres.</li>
<li><strong>Dons</strong> de particuliers ou d'entreprises.</li>
<li><strong>Subventions</strong> de l'État, des collectivités ou de partenaires.</li>
<li><strong>Recettes d'activités</strong> : prestations, ventes, événements.</li>
</ul>
<h3>Les principales dépenses</h3>
<p>Les dépenses d'activité (matériel, transport, formation), les frais de fonctionnement (loyer, communication, comptabilité) et éventuellement les salaires.</p>
<p>Les ressources affectées à un usage précis, comme un don pour un puits, doivent servir à cet usage et être suivies séparément. Les détourner trahit la confiance du donateur.</p>`,
        },
        {
          title: "Le budget annuel et le suivi de caisse",
          html: `<h3>Partir des activités</h3>
<p>On liste d'abord les activités prévues pour l'année, puis on chiffre pour chacune les dépenses et les ressources attendues. Le budget total est la somme de ces blocs, auxquels on ajoute les frais de fonctionnement.</p>
<h3>Un budget équilibré et prudent</h3>
<p>Mieux vaut prévoir des ressources que l'on est sûr d'obtenir. Une subvention non encore signée ne doit pas être comptée comme acquise.</p>
<h3>Livre de caisse et livre de banque</h3>
<p>Deux cahiers, ou fichiers, permettent de suivre l'argent. Pour chaque opération, on note la date, le libellé, la pièce justificative, l'entrée ou la sortie et le solde.</p>
<ul>
<li>Le livre de caisse retrace les espèces.</li>
<li>Le livre de banque retrace les mouvements du compte.</li>
</ul>
<p>Le solde du livre de caisse doit toujours être égal à l'argent réellement présent. Un comptage régulier, en présence de deux personnes, le vérifie.</p>`,
        },
      ],
      quiz: [
        sc(
          "Qu'est-ce qui caractérise le but non lucratif d'une association ?",
          ["Elle ne peut jamais avoir d'excédent", "Elle ne distribue pas ses bénéfices à ses membres", "Elle ne paie jamais de dépenses", "Elle n'a pas besoin de comptes"],
          1,
        ),
        mc(
          "Quelles sont des ressources habituelles d'une association ?",
          ["Cotisations", "Dons", "Subventions", "Bénéfices distribués aux membres"],
          [0, 1, 2],
        ),
        vf(
          "On peut compter dans le budget une subvention non encore signée comme si elle était acquise.",
          false,
          "La prudence impose de ne retenir que les ressources certaines.",
        ),
      ],
    },
    {
      title: "Protéger l'argent : le contrôle interne",
      description: "Des règles simples pour éviter erreurs et détournements.",
      minutes: 50,
      lessons: [
        {
          title: "Séparation des tâches et double signature",
          html: `<h3>Pourquoi un contrôle interne ?</h3>
<p>Dans une petite association, une seule personne tient souvent la caisse, signe les chèques et tient les comptes. C'est confortable, mais risqué : une erreur ou un détournement peut passer inaperçu pendant longtemps.</p>
<h3>La séparation des tâches</h3>
<p>Autant que possible, on répartit les fonctions entre plusieurs personnes : celui qui engage la dépense, celui qui paie et celui qui enregistre ou contrôle ne sont pas les mêmes.</p>
<h3>La double signature</h3>
<p>Les retraits et les virements supérieurs à un certain seuil exigent deux signatures, par exemple le président et le trésorier. Le seuil est fixé par le règlement intérieur.</p>
<h3>Autres règles utiles</h3>
<ul>
<li>Aucune dépense sans pièce justificative.</li>
<li>Plafond de caisse : on dépose en banque le surplus d'espèces.</li>
<li>Pas de chèque signé en blanc.</li>
<li>Les dépenses importantes sont approuvées par le bureau.</li>
</ul>`,
        },
        {
          title: "Le rapprochement bancaire",
          html: `<h3>Comparer deux sources</h3>
<p>Le rapprochement bancaire consiste à comparer le livre de banque tenu par l'association au relevé envoyé par la banque. Les deux soldes sont rarement identiques à une date donnée.</p>
<h3>Pourquoi des différences ?</h3>
<ul>
<li>Un chèque émis mais pas encore encaissé par le bénéficiaire.</li>
<li>Un dépôt enregistré mais pas encore crédité.</li>
<li>Des frais ou intérêts bancaires que l'association n'a pas encore notés.</li>
<li>Une erreur de saisie.</li>
</ul>
<h3>La méthode</h3>
<ol>
<li>Pointer chaque ligne du relevé avec le livre de banque.</li>
<li>Lister les opérations non pointées de chaque côté.</li>
<li>Corriger le livre pour les frais et les erreurs.</li>
<li>Vérifier que, après ajustements, les deux soldes concordent.</li>
</ol>
<p>Effectué chaque mois par une personne autre que celle qui enregistre les opérations, ce contrôle détecte rapidement les anomalies.</p>`,
        },
      ],
      quiz: [
        sc(
          "Pourquoi sépare-t-on les tâches de dépense, de paiement et d'enregistrement ?",
          ["Pour réduire le risque d'erreur ou de détournement non détecté", "Pour rendre la gestion plus lente sans raison", "Pour augmenter les frais", "Pour éviter les pièces justificatives"],
          0,
        ),
        sc(
          "Quelle différence est une cause normale d'écart entre livre de banque et relevé ?",
          ["Un chèque émis non encore encaissé", "Le nombre de membres", "La couleur du carnet", "Le nom du président"],
          0,
        ),
        sc(
          "Que doit-on faire du surplus d'espèces dépassant le plafond de caisse ?",
          ["Le garder au bureau", "Le déposer en banque", "Le distribuer", "Le détruire"],
          1,
        ),
      ],
    },
    {
      title: "Rendre compte et rester crédible",
      description: "Rapport financier, assemblée générale et relation avec les bailleurs.",
      minutes: 50,
      lessons: [
        {
          title: "Le rapport financier annuel",
          html: `<h3>Un document pour tous</h3>
<p>À la fin de l'exercice, le trésorier prépare un rapport financier compréhensible par des non-spécialistes. Il rend compte de l'utilisation de l'argent confié à l'association.</p>
<h3>Contenu minimal</h3>
<ul>
<li>Le <strong>compte d'emploi des ressources</strong> : ce qui a été reçu et ce qui a été dépensé, par grande catégorie.</li>
<li>Le <strong>solde de trésorerie</strong> en début et en fin d'exercice, en banque et en caisse.</li>
<li>La comparaison avec le <strong>budget</strong> prévu et l'explication des écarts.</li>
<li>La situation des ressources affectées à des projets précis.</li>
<li>Les engagements restant à régler et les créances à recevoir.</li>
</ul>
<h3>Clarté avant tout</h3>
<p>Quelques tableaux simples et des commentaires courts valent mieux qu'un long dossier technique. Les chiffres doivent s'accorder avec les livres et avec les relevés bancaires.</p>`,
        },
        {
          title: "Assemblée générale et transparence",
          html: `<h3>Le pouvoir des membres</h3>
<p>L'assemblée générale est l'organe où les membres approuvent les comptes, élisent le bureau et votent les grandes orientations. Les statuts précisent la date, la convocation et le quorum.</p>
<h3>Bien préparer l'assemblée</h3>
<ol>
<li>Envoyer la convocation et l'ordre du jour dans le délai prévu.</li>
<li>Mettre le rapport financier à disposition avant la séance.</li>
<li>Présenter les comptes, répondre aux questions et soumettre l'approbation au vote.</li>
<li>Rédiger un procès-verbal signé.</li>
</ol>
<h3>La transparence envers les partenaires</h3>
<p>Les bailleurs et donateurs exigent souvent un rapport spécifique. Une association qui publie ses comptes, répond vite et reconnaît ses erreurs gagne en confiance et obtient plus facilement des financements renouvelés.</p>
<p>Conserver les pièces comptables plusieurs années, comme la loi ou le bailleur le demande, protège l'association en cas de contrôle.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que montre un compte d'emploi des ressources ?",
          ["Ce qui a été reçu et dépensé par catégorie", "Les opinions des membres", "Le nombre de réunions", "Le salaire du président uniquement"],
          0,
        ),
        sc(
          "Quel organe approuve les comptes de l'association ?",
          ["Le fournisseur", "L'assemblée générale", "La banque", "Le livreur"],
          1,
        ),
        vf(
          "Le rapport financier doit être compréhensible pour des personnes qui ne sont pas spécialistes.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Que devient un excédent dans une association ?",
      ["Il est réparti entre les membres", "Il est réinvesti dans son objet ou mis en réserve", "Il est interdit", "Il est reversé aux fournisseurs"],
      1,
    ),
    sc(
      "Un don reçu pour construire un puits doit...",
      ["Servir au loyer du bureau", "Être utilisé pour le puits et suivi séparément", "Être partagé entre les membres", "Rester inutilisé"],
      1,
    ),
    vf(
      "Un budget doit retenir uniquement des ressources dont l'obtention est raisonnablement certaine.",
      true,
    ),
    sc(
      "Le solde du livre de caisse est de 120 000 XOF ; le comptage physique trouve 100 000 XOF. Que faut-il faire ?",
      ["Ignorer l'écart", "Rechercher l'origine de l'écart de 20 000 XOF et le documenter", "Ajouter 20 000 de sa poche sans rien dire", "Brûler le livre"],
      1,
    ),
    mc(
      "Quelles règles renforcent le contrôle interne ?",
      ["Double signature au-dessus d'un seuil", "Pièce justificative pour chaque dépense", "Chèques signés en blanc", "Rapprochement bancaire mensuel"],
      [0, 1, 3],
    ),
    sc(
      "Qui devrait idéalement faire le rapprochement bancaire ?",
      ["La personne qui enregistre les opérations", "Une autre personne que celle qui enregistre", "Le fournisseur", "Aucune personne"],
      1,
      "L'indépendance renforce la détection des anomalies.",
    ),
    sc(
      "Quel document consigne les décisions prises en assemblée générale ?",
      ["Le bon de caisse", "Le procès-verbal", "Le relevé bancaire", "Le devis"],
      1,
    ),
    sc(
      "Pourquoi comparer le réalisé au budget dans le rapport financier ?",
      ["Pour expliquer les écarts et améliorer les prévisions", "Pour cacher les dépenses", "Pour supprimer le budget", "Pour augmenter les cotisations automatiquement"],
      0,
    ),
  ],
};

const COOPERATIVE: SeedCourse = {
  title: "Gérer une coopérative : gouvernance, finances et ristournes",
  subtitle: "Faire fonctionner une coopérative agricole ou de services de façon démocratique et rentable",
  description:
    "Cette formation présente les principes coopératifs et leur traduction concrète : parts sociales, collecte, commercialisation groupée, répartition des excédents et gouvernance. Elle s'adresse aux responsables et membres de coopératives, notamment agricoles.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 240,
  price: 25000,
  compareAtPrice: 32000,
  objectives: [
    "Énoncer les principes coopératifs et leur sens pratique",
    "Expliquer le rôle des parts sociales et des réserves",
    "Organiser une collecte et une vente groupée avec un suivi financier clair",
    "Calculer une ristourne répartie au prorata des opérations des membres",
    "Répartir les rôles entre assemblée, conseil d'administration et contrôle",
    "Prévenir et traiter les conflits au sein de la coopérative",
  ],
  requirements: ["Connaître le fonctionnement général d'un groupement ou d'une association", "Notions de calcul de pourcentages"],
  modules: [
    {
      title: "Principes et fondements coopératifs",
      description: "Ce qui distingue une coopérative d'une société de capitaux.",
      minutes: 80,
      lessons: [
        {
          title: "Les principes de la coopération",
          html: `<h3>Une entreprise de personnes</h3>
<p>Une coopérative est une entreprise détenue et contrôlée par ses membres, qui sont à la fois propriétaires et utilisateurs de ses services : achat groupé d'intrants, vente en commun, épargne, transformation.</p>
<h3>Les principes reconnus au niveau international</h3>
<ul>
<li><strong>Adhésion volontaire et ouverte</strong> à tous ceux qui acceptent les responsabilités.</li>
<li><strong>Pouvoir démocratique exercé par les membres</strong> : un membre, une voix.</li>
<li><strong>Participation économique des membres</strong> : ils contribuent au capital et en contrôlent l'usage.</li>
<li><strong>Autonomie et indépendance</strong> vis-à-vis des tiers.</li>
<li><strong>Éducation, formation et information</strong>.</li>
<li><strong>Coopération entre coopératives</strong>.</li>
<li><strong>Engagement envers la communauté</strong>.</li>
</ul>
<h3>Une règle essentielle</h3>
<p>Le droit de vote ne dépend pas du capital détenu. Un petit producteur pèse autant qu'un gros dans les décisions.</p>`,
        },
        {
          title: "Capital, parts sociales et réserves",
          html: `<h3>Le capital coopératif</h3>
<p>Chaque membre souscrit une ou plusieurs <strong>parts sociales</strong>. Elles constituent le capital de la coopérative. Contrairement à des actions, leur valeur reste nominale : elles ne s'apprécient pas avec le succès de l'entreprise.</p>
<h3>À quoi sert le capital ?</h3>
<p>À financer les premiers investissements, le fonds de roulement et la garantie auprès des banques. Plus le capital est solide, plus la coopérative est crédible.</p>
<h3>Les réserves</h3>
<p>Une partie des excédents est mise en réserve. Les réserves appartiennent à la coopérative et ne sont pas distribuées aux membres. Elles servent à couvrir les années difficiles, à investir et à renforcer l'autonomie financière.</p>
<h3>Le cadre juridique</h3>
<p>Dans l'espace OHADA, les sociétés coopératives relèvent d'un acte uniforme spécifique, qui fixe les règles de constitution, de gouvernance et de répartition des excédents. Les statuts de chaque coopérative précisent ces règles de façon détaillée.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel principe coopératif régit le droit de vote ?",
          ["Une part, une voix", "Un membre, une voix", "Le plus riche décide", "Le directeur décide seul"],
          1,
        ),
        sc(
          "Que se passe-t-il généralement avec la valeur d'une part sociale quand la coopérative réussit ?",
          ["Elle augmente fortement comme une action", "Elle reste nominale", "Elle devient nulle", "Elle double chaque année"],
          1,
        ),
        mc(
          "Quels sont parmi ces éléments des principes coopératifs ?",
          ["Adhésion volontaire et ouverte", "Autonomie et indépendance", "Éducation et formation", "Vote proportionnel à la fortune"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Gestion économique et ristournes",
      description: "Collecter, vendre, suivre l'argent et partager les excédents.",
      minutes: 80,
      lessons: [
        {
          title: "Collecte et commercialisation groupée",
          html: `<h3>L'intérêt du groupement</h3>
<p>En vendant ensemble, les producteurs obtiennent de meilleurs prix, accèdent à des acheteurs plus importants et réduisent leurs frais de transport. Il faut cependant une organisation rigoureuse.</p>
<h3>Le circuit de la collecte</h3>
<ol>
<li>Pesée et contrôle de qualité à la réception, devant le producteur.</li>
<li>Remise d'un bon de dépôt indiquant quantité et qualité.</li>
<li>Stockage identifié par lot.</li>
<li>Vente au meilleur prix, de préférence après comparaison d'offres.</li>
<li>Paiement aux membres selon la quantité et la qualité apportées.</li>
</ol>
<h3>Le paiement en deux temps</h3>
<p>Un <strong>acompte</strong> est souvent versé à la livraison, calculé prudemment. Le <strong>solde</strong> est payé après la vente, une fois déduits les frais de transport, de stockage et de gestion.</p>
<h3>Transparence</h3>
<p>Chaque membre doit pouvoir consulter les prix de vente et les frais déduits. C'est la meilleure protection contre les soupçons et les conflits.</p>`,
        },
        {
          title: "Excédents et ristournes",
          html: `<h3>Pas de dividendes classiques</h3>
<p>Dans une coopérative, les excédents ne sont pas répartis selon le capital détenu. Ils sont répartis en fonction de l'activité de chaque membre avec la coopérative : c'est la <strong>ristourne</strong>.</p>
<h3>Le principe</h3>
<p>Après avoir couvert les charges et alimenté les réserves légales et statutaires, le reste de l'excédent peut être redistribué au prorata des opérations réalisées par chaque membre.</p>
<h3>Exemple chiffré</h3>
<p>Excédent distribuable : 600 000 XOF. Le membre A a livré 3 000 kg, B 2 000 kg et C 1 000 kg, soit 6 000 kg au total.</p>
<ul>
<li>A reçoit 3 000 / 6 000 x 600 000 = 300 000 XOF.</li>
<li>B reçoit 200 000 XOF.</li>
<li>C reçoit 100 000 XOF.</li>
</ul>
<h3>Arbitrer entre ristourne et réserves</h3>
<p>Tout distribuer affaiblit la coopérative ; tout garder décourage les membres. L'assemblée générale arbitre sur proposition du conseil d'administration.</p>`,
        },
      ],
      quiz: [
        sc(
          "Comment la ristourne est-elle répartie ?",
          ["Selon le capital détenu", "Selon l'activité de chaque membre avec la coopérative", "Au hasard", "Uniquement aux administrateurs"],
          1,
        ),
        sc(
          "Excédent de 400 000 XOF, membre ayant livré 1 000 kg sur 8 000 kg au total. Quelle est sa ristourne ?",
          ["50 000 XOF", "100 000 XOF", "8 000 XOF", "400 000 XOF"],
          0,
          "1 000 / 8 000 x 400 000 = 50 000.",
        ),
        vf(
          "Un acompte versé à la livraison est calculé prudemment, car le prix final dépend de la vente.",
          true,
        ),
      ],
    },
    {
      title: "Gouvernance et vie démocratique",
      description: "Répartir les rôles et traiter les conflits.",
      minutes: 80,
      lessons: [
        {
          title: "Assemblée, conseil d'administration et contrôle",
          html: `<h3>Trois niveaux complémentaires</h3>
<p>La bonne gouvernance repose sur une séparation claire des rôles, formalisée dans les statuts.</p>
<ul>
<li><strong>L'assemblée générale</strong> : organe suprême, composé de tous les membres. Elle élit les administrateurs, approuve les comptes, vote le budget et les grandes décisions.</li>
<li><strong>Le conseil d'administration</strong> : il définit les orientations, supervise la direction et rend compte à l'assemblée.</li>
<li><strong>Le comité de surveillance ou de contrôle</strong> : il vérifie la régularité de la gestion et l'exactitude des comptes, de façon indépendante du conseil.</li>
</ul>
<h3>La direction exécutive</h3>
<p>Le gérant ou directeur applique les décisions au quotidien. Il ne se contrôle pas lui-même et ne décide pas seul des investissements importants.</p>
<h3>Mandats et renouvellement</h3>
<p>Des mandats limités dans le temps et une alternance des responsables évitent la concentration du pouvoir et favorisent l'implication de nouvelles personnes.</p>`,
        },
        {
          title: "Prévenir et traiter les conflits",
          html: `<h3>Les causes fréquentes</h3>
<p>Les conflits naissent souvent d'un manque d'information : prix de vente ignorés, retards de paiement, favoritisme perçu dans l'accès aux services, décisions prises sans consultation.</p>
<h3>Prévenir</h3>
<ul>
<li>Publier les comptes et les prix de vente.</li>
<li>Appliquer les mêmes règles à tous, y compris aux dirigeants.</li>
<li>Tenir des assemblées régulières avec comptes rendus écrits.</li>
<li>Former les élus à leurs responsabilités.</li>
</ul>
<h3>Traiter</h3>
<ol>
<li>Écouter les parties séparément, puis ensemble.</li>
<li>Se référer aux statuts et au règlement intérieur, qui sont la règle commune.</li>
<li>Faire appel à un médiateur respecté si nécessaire.</li>
<li>Consigner la solution trouvée et vérifier son application.</li>
</ol>
<p>Une sanction prévue par les statuts, appliquée avec équité, protège l'ensemble du groupe.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel organe vérifie de façon indépendante la régularité de la gestion ?",
          ["Le comité de surveillance", "Le livreur", "Le client", "Le concurrent"],
          0,
        ),
        sc(
          "Quelle cause fréquente de conflit peut-on prévenir par la transparence ?",
          ["La météo", "L'ignorance des prix de vente et des comptes", "La couleur des sacs", "La longueur des statuts"],
          1,
        ),
        vf(
          "Le gérant peut décider seul des investissements importants sans informer le conseil.",
          false,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Qu'est-ce qui distingue une coopérative d'une société de capitaux sur le vote ?",
      ["Chaque membre dispose d'une voix quel que soit son apport", "Les voix dépendent des parts détenues", "Seul le gérant vote", "Le vote est interdit"],
      0,
    ),
    sc(
      "À quoi servent principalement les réserves ?",
      ["À être distribuées immédiatement", "À couvrir les années difficiles et financer des investissements", "À payer des primes au gérant", "À rien"],
      1,
    ),
    mc(
      "Quelles étapes font partie du circuit de collecte ?",
      ["Pesée et contrôle de qualité", "Bon de dépôt remis au producteur", "Stockage identifié par lot", "Paiement sans aucun justificatif"],
      [0, 1, 2],
    ),
    sc(
      "Excédent de 900 000 XOF ; membre A : 4 500 kg, total : 15 000 kg. Quelle est la ristourne de A ?",
      ["270 000 XOF", "300 000 XOF", "450 000 XOF", "90 000 XOF"],
      0,
      "4 500 / 15 000 = 0,3 ; 0,3 x 900 000 = 270 000.",
    ),
    vf(
      "La ristourne est répartie au prorata de l'activité des membres avec la coopérative.",
      true,
    ),
    sc(
      "Quel organe élit les administrateurs ?",
      ["L'assemblée générale", "Le comité de surveillance seul", "Le fournisseur principal", "La banque"],
      0,
    ),
    sc(
      "Quelle mesure prévient le mieux les conflits liés à la collecte ?",
      ["Cacher les prix de vente", "Publier les prix de vente et les frais déduits", "Payer seulement les dirigeants", "Supprimer les assemblées"],
      1,
    ),
    sc(
      "Quel document est la règle commune de référence en cas de conflit ?",
      ["Les statuts et le règlement intérieur", "Une rumeur", "Un contrat de location", "Une facture"],
      0,
    ),
  ],
};

const TONTINES: SeedCourse = {
  title: "Tontines et épargne collective : organiser et sécuriser son groupe",
  subtitle: "Faire fonctionner une tontine équitable et préparer le passage vers des services financiers formels",
  description:
    "La tontine est un outil d'épargne et d'entraide très répandu. Cette formation explique les différents modèles, les règles qui évitent les conflits, le suivi des cotisations et les étapes pour aller plus loin avec une coopérative d'épargne ou une institution de microfinance.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 100,
  objectives: [
    "Décrire le fonctionnement d'une tontine rotative et d'une tontine avec caisse",
    "Calculer le montant du pot et la durée d'un cycle",
    "Rédiger un règlement intérieur clair pour le groupe",
    "Tenir un cahier de suivi des cotisations et des tours",
    "Identifier les risques de défaut et les moyens de les limiter",
  ],
  requirements: ["Aucune connaissance préalable", "Avoir déjà entendu parler des tontines ou y avoir participé"],
  modules: [
    {
      title: "Comprendre la tontine",
      description: "Les principes, les modèles et les calculs de base.",
      minutes: 35,
      lessons: [
        {
          title: "La tontine rotative",
          html: `<h3>Le principe</h3>
<p>Un groupe de personnes se réunit à intervalles réguliers, chaque membre verse la même cotisation et la totalité est remise à un seul membre à chaque tour. Le cycle s'achève lorsque tous les membres ont reçu le pot une fois.</p>
<h3>Un calcul simple</h3>
<p><strong>Pot = cotisation x nombre de membres</strong>. Avec 10 membres et 20 000 XOF par réunion, chaque tour distribue 200 000 XOF. Le cycle dure 10 réunions.</p>
<p>Chaque membre aura versé 200 000 XOF au total et reçu 200 000 XOF : il n'y a ni gain ni intérêt dans une tontine rotative simple.</p>
<h3>L'ordre de passage</h3>
<p>Il peut être tiré au sort, négocié selon les besoins urgents ou fixé par ordre d'inscription. Recevoir tôt revient à obtenir un crédit sans intérêt que l'on rembourse ensuite par ses cotisations. Recevoir tard revient à épargner.</p>
<p>Le point fort de la tontine est la discipline d'épargne imposée par le groupe et la confiance entre ses membres.</p>`,
        },
        {
          title: "Variantes et rôle de la caisse",
          html: `<h3>La tontine avec caisse de solidarité</h3>
<p>En plus de la cotisation du pot, chaque membre verse une petite somme dans une caisse commune. Elle sert à aider un membre confronté à un événement grave : maladie, deuil, naissance.</p>
<h3>La tontine à enchères</h3>
<p>Certains groupes attribuent le pot à celui qui accepte de verser la plus forte somme supplémentaire au profit du groupe. Le membre pressé paie donc un « intérêt ». Les montants récoltés peuvent alimenter un fonds commun partagé en fin de cycle.</p>
<h3>L'épargne et le crédit internes</h3>
<p>Les groupes d'épargne plus structurés prêtent à leurs membres à partir de la caisse, avec un taux d'intérêt décidé ensemble. Les intérêts accroissent l'épargne du groupe.</p>
<h3>Choisir le modèle</h3>
<ul>
<li>Objectif de discipline d'épargne : tontine rotative simple.</li>
<li>Objectif d'entraide : ajouter une caisse de solidarité.</li>
<li>Objectif de crédit : groupe d'épargne et de prêt interne.</li>
</ul>`,
        },
      ],
      quiz: [
        sc(
          "Dix membres cotisent 15 000 XOF par réunion dans une tontine rotative. Quel est le montant du pot ?",
          ["15 000 XOF", "100 000 XOF", "150 000 XOF", "1 500 000 XOF"],
          2,
        ),
        sc(
          "À quoi sert la caisse de solidarité ?",
          ["À aider un membre confronté à un événement grave", "À payer le président", "À acheter des cadeaux au hasard", "À remplacer le pot"],
          0,
        ),
        vf(
          "Dans une tontine rotative simple, chaque membre reçoit en tout autant qu'il a versé.",
          true,
        ),
      ],
    },
    {
      title: "Règles, suivi et sécurité",
      description: "Bien tenir le groupe et limiter les défauts.",
      minutes: 35,
      lessons: [
        {
          title: "Le règlement intérieur et le cahier de suivi",
          html: `<h3>Écrire les règles</h3>
<p>La plupart des conflits de tontine viennent de règles non écrites. Un règlement simple, lu et approuvé par tous, évite les disputes.</p>
<h3>Que contient-il ?</h3>
<ul>
<li>Montant et date limite de la cotisation.</li>
<li>Mode de fixation de l'ordre de passage.</li>
<li>Pénalité en cas de retard, par exemple un montant fixe par jour.</li>
<li>Règles en cas d'absence, de décès ou de départ d'un membre.</li>
<li>Rôle du responsable et du contrôleur.</li>
</ul>
<h3>Le cahier de suivi</h3>
<p>Un tableau avec les membres en lignes et les réunions en colonnes permet de pointer chaque cotisation. On note aussi qui a reçu le pot et à quelle date.</p>
<p>Le cahier est lu à voix haute à chaque réunion, et deux personnes différentes sont chargées de la collecte et du contrôle.</p>
<blockquote>Ce qui est écrit et partagé évite les malentendus.</blockquote>`,
        },
        {
          title: "Limiter les risques de défaut",
          html: `<h3>Le risque principal</h3>
<p>Le plus grand danger est le membre qui a déjà reçu le pot et cesse ensuite de cotiser. Les derniers bénéficiaires du cycle sont alors perdants.</p>
<h3>Moyens de prévention</h3>
<ul>
<li>Choisir des membres connus et stables, avec une activité régulière.</li>
<li>Faire passer en dernier les membres les moins connus.</li>
<li>Exiger un garant, une caution ou un dépôt de garantie.</li>
<li>Limiter la taille du pot à ce que le groupe peut supporter.</li>
<li>Conserver les cotisations en lieu sûr et non chez une seule personne.</li>
</ul>
<h3>Sécuriser l'argent</h3>
<p>L'argent détenu par un trésorier peut être volé ou détourné. Déposer le fonds de caisse sur un compte en banque ou auprès d'une institution agréée, à la double signature, réduit ce risque.</p>
<h3>En cas de défaut</h3>
<p>On applique le règlement : rappel, pénalité, mobilisation du garant, puis éventuellement exclusion et remboursement échelonné.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle est la cause fréquente de conflits dans une tontine ?",
          ["Des règles non écrites", "Une règle écrite et approuvée", "Un cahier de suivi", "Un contrôleur"],
          0,
        ),
        sc(
          "Quel membre représente le plus grand risque de défaut en cours de cycle ?",
          ["Celui qui a déjà reçu le pot", "Celui qui n'a pas encore reçu", "Le contrôleur", "Aucun"],
          0,
        ),
        mc(
          "Quels moyens limitent le risque de défaut ?",
          ["Exiger un garant", "Faire passer les membres peu connus en dernier", "Cacher les règles", "Déposer les fonds sur un compte sécurisé"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Du groupe informel vers la finance formelle",
      description: "Aller plus loin quand les besoins augmentent.",
      minutes: 30,
      lessons: [
        {
          title: "Les limites de la tontine",
          html: `<h3>Des atouts réels</h3>
<p>La tontine est accessible, sans frais bancaires, fondée sur la confiance et adaptée aux revenus irréguliers. Elle fait partie de la culture financière de nombreuses communautés.</p>
<h3>Des limites à connaître</h3>
<ul>
<li><strong>Taille limitée</strong> : le pot dépasse rarement quelques centaines de milliers de francs.</li>
<li><strong>Sécurité</strong> : l'argent n'est pas protégé en cas de vol, de fraude ou de mauvaise gestion.</li>
<li><strong>Pas de rendement</strong> : l'épargne ne rapporte pas d'intérêt, alors que l'inflation réduit son pouvoir d'achat.</li>
<li><strong>Pas de recours légal</strong> si un membre disparaît avec l'argent.</li>
<li><strong>Flexibilité réduite</strong> : on ne peut pas retirer son épargne à tout moment.</li>
</ul>
<h3>Quand envisager autre chose ?</h3>
<p>Lorsque les besoins deviennent plus grands, par exemple financer un fonds de commerce, un équipement agricole ou des frais de scolarité élevés, il faut combiner la tontine avec des produits financiers formels.</p>`,
        },
        {
          title: "Aller plus loin avec une institution financière",
          html: `<h3>Les options</h3>
<ul>
<li><strong>Coopératives d'épargne et de crédit</strong> et <strong>institutions de microfinance</strong> : comptes d'épargne, crédits adaptés aux petits montants, parfois crédit de groupe.</li>
<li><strong>Comptes bancaires</strong> pour déposer les fonds du groupe.</li>
<li><strong>Services de paiement mobile</strong> pour collecter les cotisations à distance.</li>
</ul>
<h3>Vérifier la fiabilité</h3>
<p>On s'assure que l'institution est agréée par l'autorité de régulation du pays, on demande les conditions écrites et on compare les frais et les taux.</p>
<h3>Une stratégie progressive</h3>
<ol>
<li>Continuer la tontine pour la discipline.</li>
<li>Ouvrir un compte de groupe ou individuel pour sécuriser une partie de l'épargne.</li>
<li>Utiliser le crédit d'une institution pour un projet précis, en comparant le coût total.</li>
<li>Constituer une épargne de précaution équivalente à quelques mois de dépenses.</li>
</ol>`,
        },
      ],
      quiz: [
        sc(
          "Quelle est une limite de la tontine informelle ?",
          ["Elle est protégée par un recours légal systématique", "L'argent n'est pas protégé en cas de fraude", "Elle exige un compte bancaire", "Elle verse de gros intérêts"],
          1,
        ),
        sc(
          "Que doit-on vérifier avant de confier son épargne à une institution ?",
          ["Qu'elle est agréée par l'autorité de régulation", "Qu'elle a un beau logo", "Qu'elle est ouverte le dimanche seulement", "Qu'elle n'a pas de conditions écrites"],
          0,
        ),
        vf(
          "L'inflation réduit le pouvoir d'achat d'une épargne qui ne rapporte aucun intérêt.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Combien de réunions dure un cycle complet d'une tontine rotative de 12 membres ?",
      ["6", "12", "24", "1"],
      1,
    ),
    sc(
      "Quel est le pot pour 8 membres cotisant 25 000 XOF ?",
      ["25 000 XOF", "100 000 XOF", "200 000 XOF", "8 000 XOF"],
      2,
    ),
    sc(
      "Recevoir le pot dans les premiers tours équivaut à...",
      ["Un crédit sans intérêt remboursé par les cotisations suivantes", "Un don", "Une amende", "Un impôt"],
      0,
    ),
    mc(
      "Que contient un bon règlement intérieur ?",
      ["Montant et date de cotisation", "Pénalité de retard", "Règles en cas de départ d'un membre", "L'interdiction d'écrire quoi que ce soit"],
      [0, 1, 2],
    ),
    vf(
      "Il est préférable de confier tout l'argent de la tontine à une seule personne sans contrôle.",
      false,
      "Une collecte et un contrôle assurés par deux personnes différentes réduisent le risque.",
    ),
    sc(
      "Quel membre place-t-on de préférence en dernier dans l'ordre de passage ?",
      ["Le moins connu du groupe", "Le plus ancien", "Le trésorier", "Le plus riche"],
      0,
    ),
    sc(
      "Quelle étape vient d'abord dans une stratégie progressive vers la finance formelle ?",
      ["Continuer la tontine pour la discipline et sécuriser une partie de l'épargne", "Tout retirer et cacher à la maison", "Emprunter le maximum", "Arrêter d'épargner"],
      0,
    ),
    sc(
      "À quoi sert une tontine à enchères ?",
      ["Le membre pressé verse un supplément au profit du groupe pour recevoir le pot plus tôt", "Elle supprime les cotisations", "Elle garantit un intérêt bancaire", "Elle remplace l'État"],
      0,
    ),
  ],
};

const FINANCE_ISLAMIQUE: SeedCourse = {
  title: "Finance islamique : principes, produits et pratiques",
  subtitle: "Comprendre la mourabaha, l'ijara, la moudaraba, la moucharaka et les sukuk",
  description:
    "Cette formation présente les règles éthiques qui fondent la finance islamique et la manière dont elles se traduisent en produits concrets : vente à marge, location, partenariat et titres adossés à des actifs. Elle clarifie aussi la gouvernance charia et la zakat.",
  category: "Finance et gestion",
  level: "advanced",
  minutes: 240,
  price: 30000,
  objectives: [
    "Expliquer l'interdiction du riba, du gharar et du maysir",
    "Décrire le fonctionnement d'un financement par mourabaha et par ijara",
    "Différencier la moudaraba de la moucharaka, notamment pour le partage des pertes",
    "Expliquer le principe d'un sukuk et d'une assurance takaful",
    "Présenter le rôle du comité de conformité charia et le calcul de base de la zakat",
  ],
  requirements: ["Notions de base en banque ou en finance", "Savoir calculer un pourcentage"],
  modules: [
    {
      title: "Les principes de la finance islamique",
      description: "Les interdits et les règles éthiques qui structurent les contrats.",
      minutes: 80,
      lessons: [
        {
          title: "Riba, gharar et maysir",
          html: `<h3>Une finance adossée à l'économie réelle</h3>
<p>La finance islamique repose sur des règles tirées du droit musulman. Elle cherche à lier chaque financement à une activité ou à un actif réel et à partager équitablement les risques.</p>
<h3>Les trois grands interdits</h3>
<ul>
<li><strong>Le riba</strong> : tout intérêt ou gain prélevé sur un prêt d'argent en contrepartie du seul passage du temps. Ainsi, le prêt à intérêt classique est exclu.</li>
<li><strong>Le gharar</strong> : l'incertitude excessive sur l'objet, le prix ou le délai d'un contrat. Le contrat doit être clair et connu des parties.</li>
<li><strong>Le maysir</strong> : le jeu de hasard et la spéculation pure.</li>
</ul>
<h3>Des activités exclues</h3>
<p>On ne finance pas les activités jugées illicites, comme l'alcool, le porc ou les jeux d'argent.</p>
<h3>Une idée centrale</h3>
<p>L'argent ne doit pas créer de l'argent par lui-même. Le gain doit venir d'un échange de biens, d'un service rendu ou de la participation au risque d'une activité.</p>`,
        },
        {
          title: "Partage des risques et adossement à un actif",
          html: `<h3>Qui supporte le risque ?</h3>
<p>Dans la banque conventionnelle, l'emprunteur doit rembourser capital et intérêts quoi qu'il arrive. Dans la finance islamique, le financeur participe au risque de l'opération, soit en étant propriétaire du bien, soit en partageant les profits et les pertes.</p>
<h3>L'adossement à un actif</h3>
<p>Un financement est lié à un bien identifié : immeuble, véhicule, marchandise, machine. La banque achète ou détient l'actif avant de le vendre ou de le louer à son client, ce qui crée une activité commerciale réelle.</p>
<h3>Honnêteté et transparence</h3>
<ul>
<li>Le prix, la marge et les échéances sont connus dès la signature.</li>
<li>Les pénalités de retard ne peuvent pas être gardées par la banque comme revenu ; elles sont généralement reversées à des œuvres de bienfaisance.</li>
<li>Les contrats évitent les clauses obscures ou unilatérales.</li>
</ul>
<h3>Un choix éthique</h3>
<p>Ces principes séduisent aussi des clients non musulmans, attirés par une finance plus transparente et proche de l'économie réelle.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que désigne le riba ?",
          ["Un jeu de hasard", "Un intérêt prélevé sur un prêt d'argent", "Une assurance", "Un impôt"],
          1,
        ),
        sc(
          "Que condamne l'interdiction du gharar ?",
          ["L'incertitude excessive dans un contrat", "Le commerce de marchandises", "La location", "Le salariat"],
          0,
        ),
        vf(
          "Dans la finance islamique, un financement est en principe lié à un actif ou à une activité réelle.",
          true,
        ),
      ],
    },
    {
      title: "Les grands produits",
      description: "Vente, location et partenariats : fonctionnement et exemples chiffrés.",
      minutes: 80,
      lessons: [
        {
          title: "Mourabaha et ijara",
          html: `<h3>La mourabaha : vente avec marge connue</h3>
<p>Le client demande à la banque d'acheter un bien précis. La banque l'achète au fournisseur, puis le revend au client à un prix égal au coût d'achat majoré d'une marge convenue, payable en une fois ou par échéances.</p>
<p>Exemple : la banque achète un véhicule à 8 000 000 XOF et le revend à 8 800 000 XOF payables sur 22 mois. La marge de 800 000 XOF est fixée à l'avance et ne change pas, même en cas de retard.</p>
<h3>L'ijara : la location</h3>
<p>La banque achète un bien et le loue à son client pour une durée et un loyer fixés. Elle reste propriétaire pendant la durée du contrat et supporte les risques liés à la propriété.</p>
<p>Dans l'<strong>ijara wa iqtina</strong>, le contrat prévoit un transfert de propriété au client à l'échéance, par vente ou donation, sans que cela soit une condition cachée.</p>
<h3>Différence avec un crédit</h3>
<p>Dans les deux cas, la banque détient d'abord un bien réel, ce qui sépare ces contrats d'un simple prêt d'argent.</p>`,
        },
        {
          title: "Moudaraba, moucharaka, sukuk et takaful",
          html: `<h3>La moudaraba</h3>
<p>Un partenaire apporte le capital (<em>rabb al-mal</em>), l'autre apporte le travail et l'expertise (<em>moudarib</em>). Les profits sont partagés selon un pourcentage convenu. En cas de perte financière, c'est l'apporteur de capital qui la supporte, et le gestionnaire perd son travail, sauf faute ou négligence de sa part.</p>
<h3>La moucharaka</h3>
<p>Plusieurs partenaires apportent du capital, et éventuellement du travail. Les profits sont répartis selon un ratio convenu, mais les <strong>pertes sont partagées proportionnellement aux apports en capital</strong>.</p>
<h3>Les sukuk</h3>
<p>Ce sont des certificats qui donnent à leur détenteur un droit sur un actif ou sur les revenus d'une activité, et non une simple créance sur de l'argent prêté. Ils servent à lever des fonds auprès d'investisseurs, y compris pour des États.</p>
<h3>Le takaful</h3>
<p>Assurance mutuelle fondée sur la solidarité : les participants versent des contributions à un fonds commun qui indemnise ceux qui subissent un sinistre.</p>`,
        },
      ],
      quiz: [
        sc(
          "Dans une mourabaha, comment est fixée la marge de la banque ?",
          ["Elle varie selon les retards", "Elle est convenue à l'avance et reste fixe", "Elle est décidée après la vente", "Elle n'existe pas"],
          1,
        ),
        sc(
          "Dans une moudaraba, qui supporte la perte financière en l'absence de faute du gestionnaire ?",
          ["Le gestionnaire", "L'apporteur de capital", "L'État", "Le fournisseur"],
          1,
        ),
        sc(
          "Dans une moucharaka, comment les pertes sont-elles réparties ?",
          ["À parts égales quel que soit l'apport", "Proportionnellement aux apports en capital", "Uniquement par le plus petit associé", "Elles sont ignorées"],
          1,
        ),
      ],
    },
    {
      title: "Gouvernance, zakat et pratique",
      description: "Conformité, obligation caritative et usage dans la région.",
      minutes: 80,
      lessons: [
        {
          title: "Le comité de conformité charia et l'audit",
          html: `<h3>Garantir la conformité</h3>
<p>Une institution financière islamique se dote d'un <strong>comité de conformité charia</strong>, composé de savants du droit musulman spécialisés en transactions financières. Il approuve les produits, les contrats et les procédures avant leur lancement.</p>
<h3>Ses missions</h3>
<ul>
<li>Valider la conformité des contrats types.</li>
<li>Examiner les opérations en cours et les rapports d'audit.</li>
<li>Se prononcer sur la destination des revenus non conformes, qui sont purifiés en étant versés à des œuvres sociales.</li>
<li>Rendre un avis publié dans le rapport annuel.</li>
</ul>
<h3>Deux niveaux de contrôle</h3>
<p>Le contrôle de conformité interne vérifie l'application quotidienne ; l'audit externe indépendant contrôle les comptes. Les normes de référence sont publiées par des organismes internationaux spécialisés.</p>
<h3>Risque de réputation</h3>
<p>Une institution découverte en non-conformité perd la confiance de ses clients. La rigueur de la gouvernance fait donc partie de sa crédibilité commerciale.</p>`,
        },
        {
          title: "La zakat et le développement en Afrique de l'Ouest",
          html: `<h3>La zakat</h3>
<p>La zakat est une obligation religieuse de redistribution. Elle est due par une personne dont la richesse dépasse un seuil minimal, le <em>nisab</em>, détenue pendant une année lunaire.</p>
<p>Le taux usuel sur l'épargne et les liquidités est de <strong>2,5 %</strong>. Exemple : pour une épargne éligible de 4 000 000 XOF, la zakat est de 100 000 XOF.</p>
<p>Elle est destinée à des catégories de bénéficiaires précises, notamment les pauvres et les personnes endettées dans le besoin.</p>
<h3>Une présence croissante dans la région</h3>
<p>Plusieurs pays d'Afrique de l'Ouest comptent des banques islamiques, des fenêtres islamiques de banques conventionnelles, des coopératives et des produits d'assurance takaful. Des États de la région ont aussi émis des sukuk pour financer des infrastructures.</p>
<h3>Défis de développement</h3>
<ul>
<li>Cadre réglementaire encore adapté au modèle conventionnel.</li>
<li>Manque de personnel formé.</li>
<li>Besoin de sensibilisation des clients et de standardisation des contrats.</li>
</ul>`,
        },
      ],
      quiz: [
        sc(
          "Quel est le rôle du comité de conformité charia ?",
          ["Approuver produits et contrats avant lancement", "Fixer le prix du pain", "Recruter le personnel d'accueil", "Gérer la comptabilité à la place de l'audit"],
          0,
        ),
        sc(
          "Quel est le taux usuel de la zakat sur l'épargne éligible ?",
          ["1 %", "2,5 %", "10 %", "25 %"],
          1,
        ),
        sc(
          "Quelle est la zakat pour 2 000 000 XOF d'épargne éligible au taux de 2,5 % ?",
          ["25 000 XOF", "50 000 XOF", "500 000 XOF", "5 000 XOF"],
          1,
          "2 000 000 x 0,025 = 50 000.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Lequel de ces éléments n'est pas autorisé en finance islamique ?",
      ["La vente avec marge connue", "Le prêt d'argent rémunéré par un intérêt", "La location d'un bien", "Le partenariat sur profits et pertes"],
      1,
    ),
    mc(
      "Quels sont les trois interdits majeurs présentés dans la formation ?",
      ["Riba", "Gharar", "Maysir", "Ijara"],
      [0, 1, 2],
    ),
    sc(
      "La banque achète un équipement à 5 000 000 XOF et le revend à 5 500 000 XOF payables en 10 mensualités. Quelle est la marge ?",
      ["50 000 XOF", "500 000 XOF", "550 000 XOF", "5 000 000 XOF"],
      1,
    ),
    vf(
      "Dans une ijara, la banque reste propriétaire du bien pendant la durée de la location.",
      true,
    ),
    sc(
      "Qui supporte la perte financière dans une moudaraba sans faute du gestionnaire ?",
      ["Le gestionnaire", "Le fournisseur", "L'apporteur de capital", "Le client final"],
      2,
    ),
    sc(
      "Dans une moucharaka, A apporte 70 % du capital et B 30 %. La perte est de 1 000 000 XOF. Quelle part supporte A ?",
      ["300 000 XOF", "500 000 XOF", "700 000 XOF", "1 000 000 XOF"],
      2,
    ),
    sc(
      "Un sukuk donne à son détenteur...",
      ["Un droit sur un actif ou sur ses revenus", "Un prêt à intérêt garanti", "Un droit de vote à vie", "Une exemption d'impôt"],
      0,
    ),
    sc(
      "Que fait le takaful ?",
      ["Il fonctionne comme une assurance mutuelle fondée sur la solidarité", "Il prête à intérêt", "Il remplace la zakat", "Il finance les jeux de hasard"],
      0,
    ),
  ],
};

const PROJET_FINANCE: SeedCourse = {
  title: "Gérer un projet financé par un bailleur : budget, justificatifs et rapports",
  subtitle: "Respecter les règles du financement, de la convention au rapport final",
  description:
    "Cette formation guide les chefs de projet et gestionnaires d'ONG à travers le cycle d'un financement : cadre logique, budget, dépenses éligibles, achats, pièces justificatives, rapports narratif et financier, audit et clôture.",
  category: "Finance et gestion",
  level: "advanced",
  minutes: 210,
  price: 0,
  objectives: [
    "Relier objectifs, activités et lignes budgétaires dans un cadre logique",
    "Identifier les dépenses éligibles et les pièces justificatives exigées",
    "Suivre l'exécution budgétaire et traiter les écarts par avenant",
    "Appliquer les règles d'achat prévues par la convention",
    "Préparer les rapports financiers, l'audit et la clôture du projet",
  ],
  requirements: ["Avoir participé à un projet ou à une action associative", "Notions de base en budget"],
  modules: [
    {
      title: "Du financement à la convention",
      description: "Comprendre le cycle, le cadre logique et le budget.",
      minutes: 70,
      lessons: [
        {
          title: "Le cycle d'un financement et le cadre logique",
          html: `<h3>Le parcours d'une demande</h3>
<p>Le financement par un bailleur suit généralement les étapes suivantes : appel à propositions, note conceptuelle, proposition complète, évaluation, négociation, signature de la convention, mise en œuvre, rapports, clôture.</p>
<h3>Le cadre logique</h3>
<p>Il résume la logique du projet dans un tableau : objectif général, objectifs spécifiques, résultats attendus, activités, indicateurs, sources de vérification et hypothèses.</p>
<ul>
<li>Les <strong>activités</strong> produisent des résultats.</li>
<li>Les <strong>résultats</strong> contribuent à l'objectif spécifique.</li>
<li>Les <strong>indicateurs</strong> mesurent ce qui a été atteint, avec une valeur de départ et une cible.</li>
<li>Les <strong>hypothèses</strong> sont les conditions extérieures nécessaires au succès.</li>
</ul>
<h3>Pourquoi c'est important pour les finances</h3>
<p>Chaque dépense doit pouvoir se rattacher à une activité du cadre logique. Une dépense sans lien avec le projet risque d'être refusée par le bailleur.</p>`,
        },
        {
          title: "Construire un budget de projet",
          html: `<h3>Un budget par activité</h3>
<p>Le budget traduit les activités en coûts. On détaille chaque ligne : quantité, unité, coût unitaire et total. Par exemple, 4 ateliers x 25 participants x 3 000 XOF de restauration.</p>
<h3>Coûts directs et coûts indirects</h3>
<ul>
<li><strong>Coûts directs</strong> : directement liés au projet (salaires de l'équipe, matériel, formations, déplacements).</li>
<li><strong>Coûts indirects</strong> : frais généraux de la structure (direction, comptabilité, loyer), souvent plafonnés à un pourcentage des coûts directs, par exemple 7 % à 10 %.</li>
</ul>
<p>Exemple : avec 10 000 000 XOF de coûts directs et un taux de 7 %, les coûts indirects maximum sont de 700 000 XOF.</p>
<h3>Bonnes pratiques</h3>
<ol>
<li>Utiliser des prix réalistes, issus de devis.</li>
<li>Prévoir l'inflation et les variations de change si le financement est en devise.</li>
<li>Indiquer la contribution propre et les cofinancements.</li>
<li>Conserver le budget approuvé comme référence.</li>
</ol>`,
        },
      ],
      quiz: [
        sc(
          "Que mesurent les indicateurs d'un cadre logique ?",
          ["Ce qui a été atteint par rapport à une valeur de départ et une cible", "Le nombre de chaises", "La couleur du logo", "Le salaire du directeur"],
          0,
        ),
        sc(
          "Avec 5 000 000 XOF de coûts directs et un plafond de coûts indirects de 8 %, quel est le maximum de coûts indirects ?",
          ["40 000 XOF", "400 000 XOF", "4 000 000 XOF", "625 000 XOF"],
          1,
        ),
        mc(
          "Quels éléments sont des coûts directs ?",
          ["Salaires de l'équipe projet", "Matériel acheté pour le projet", "Loyer général de la structure", "Formations prévues par le projet"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Mise en œuvre et contrôle",
      description: "Dépenses éligibles, achats, justificatifs et suivi budgétaire.",
      minutes: 70,
      lessons: [
        {
          title: "Éligibilité des dépenses et pièces justificatives",
          html: `<h3>Une dépense éligible</h3>
<p>Pour être remboursée ou acceptée par le bailleur, une dépense doit répondre à plusieurs conditions : être prévue au budget, nécessaire à l'activité, engagée pendant la période de la convention, réellement payée et justifiée.</p>
<h3>Dépenses souvent inéligibles</h3>
<ul>
<li>Achats effectués avant la date de début ou après la date de fin.</li>
<li>Amendes, pénalités et frais financiers de découvert.</li>
<li>Dépenses sans justificatif.</li>
<li>Dépassements non autorisés d'une ligne budgétaire.</li>
</ul>
<h3>Le dossier de justification</h3>
<p>Pour chaque dépense, on conserve : la facture ou le reçu au nom de la structure, le bon de commande, la preuve de paiement, le bon de livraison ou le rapport d'activité, et, selon le montant, les devis comparés.</p>
<h3>Classement</h3>
<p>Un classement par ligne budgétaire et par date, avec un numéro de référence unique, permet de retrouver chaque pièce rapidement lors d'une vérification. Les pièces se conservent pendant la durée exigée par la convention, souvent plusieurs années.</p>`,
        },
        {
          title: "Suivi budgétaire, achats et avenants",
          html: `<h3>Le suivi mensuel</h3>
<p>On compare chaque mois le budget approuvé, les dépenses réalisées et les engagements. Le <strong>taux d'exécution</strong> se calcule ainsi : dépenses réalisées / budget de la ligne.</p>
<p>Exemple : 3 000 000 XOF dépensés sur une ligne de 5 000 000 donnent 60 %. Si le projet est à mi-parcours, cela signale un retard ou une économie à expliquer.</p>
<h3>Règles d'achat</h3>
<p>La convention fixe des seuils : au-dessous, un devis ou des achats directs ; au-dessus, plusieurs devis ; pour les montants élevés, un appel d'offres. Il faut les appliquer et documenter le choix.</p>
<h3>Les modifications</h3>
<ul>
<li>Une réallocation légère entre lignes, dans la limite d'un pourcentage autorisé, peut être possible sans accord préalable.</li>
<li>Un changement important (activités, durée, budget) nécessite un <strong>avenant</strong> approuvé par écrit avant la dépense.</li>
</ul>
<p>Demander l'accord en amont évite qu'une dépense soit rejetée après coup.</p>`,
        },
      ],
      quiz: [
        sc(
          "Laquelle de ces dépenses est généralement inéligible ?",
          ["Une dépense prévue, justifiée et payée pendant la période", "Une dépense effectuée avant le début de la convention", "Un salaire de l'équipe projet prévu au budget", "Une formation inscrite aux activités"],
          1,
        ),
        sc(
          "Une ligne budgétaire de 4 000 000 XOF a déjà dépensé 1 000 000 XOF. Quel est le taux d'exécution ?",
          ["10 %", "25 %", "40 %", "75 %"],
          1,
        ),
        vf(
          "Un changement important du projet nécessite un avenant approuvé avant d'engager la dépense.",
          true,
        ),
      ],
    },
    {
      title: "Rapports, audit et clôture",
      description: "Rendre compte, se faire auditer et terminer proprement.",
      minutes: 70,
      lessons: [
        {
          title: "Rapports narratif et financier",
          html: `<h3>Deux rapports complémentaires</h3>
<p>Le <strong>rapport narratif</strong> décrit ce qui a été fait, les résultats obtenus par rapport aux indicateurs, les difficultés et les leçons apprises. Le <strong>rapport financier</strong> présente les dépenses par ligne budgétaire.</p>
<h3>La cohérence entre les deux</h3>
<p>Les montants dépensés doivent correspondre aux activités réalisées. Si un atelier est indiqué dans le rapport financier, il doit apparaître dans le rapport narratif avec ses participants et ses résultats.</p>
<h3>Le tableau budget et réalisé</h3>
<ul>
<li>Budget approuvé par ligne.</li>
<li>Dépenses de la période et dépenses cumulées.</li>
<li>Solde disponible.</li>
<li>Écarts en pourcentage, avec une explication pour les écarts significatifs.</li>
</ul>
<h3>Respect des délais</h3>
<p>Les rapports intermédiaires conditionnent souvent le versement de la tranche suivante. Un rapport en retard peut bloquer le financement : le calendrier des rapports figure dans la convention et doit être suivi comme une échéance de projet.</p>`,
        },
        {
          title: "Audit, clôture et leçons apprises",
          html: `<h3>L'audit du projet</h3>
<p>De nombreux bailleurs exigent un audit externe indépendant des comptes du projet. L'auditeur vérifie que les dépenses sont réelles, éligibles, justifiées et conformes aux règles d'achat. Il émet une opinion et peut formuler des recommandations.</p>
<h3>Préparer l'audit</h3>
<ol>
<li>Classer toutes les pièces par ligne budgétaire.</li>
<li>Rapprocher le grand livre du projet avec les relevés bancaires.</li>
<li>Vérifier l'application des procédures d'achat.</li>
<li>Désigner un interlocuteur pour répondre aux questions.</li>
</ol>
<h3>La clôture</h3>
<p>On règle les dernières factures, on établit le rapport final, on rembourse le <strong>reliquat</strong> non dépensé si la convention l'exige, et on conserve les archives. Les actifs achetés sur le projet sont affectés selon les règles de la convention.</p>
<h3>Capitaliser</h3>
<p>Une réunion de bilan sur ce qui a bien fonctionné et ce qui doit être amélioré renforce les futures demandes de financement.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que décrit le rapport narratif ?",
          ["Les activités réalisées, les résultats et les difficultés", "Uniquement les montants", "Uniquement le budget initial", "La liste des fournisseurs"],
          0,
        ),
        sc(
          "Que devient en général le reliquat non dépensé à la clôture ?",
          ["Il est remboursé ou affecté selon la convention", "Il est gardé sans en parler", "Il est distribué en primes", "Il disparaît"],
          0,
        ),
        vf(
          "Un rapport intermédiaire en retard peut retarder le versement de la tranche suivante.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quel document résume objectifs, résultats, activités, indicateurs et hypothèses d'un projet ?",
      ["Le cadre logique", "Le bon de livraison", "Le relevé bancaire", "Le contrat de bail"],
      0,
    ),
    sc(
      "Avec 12 000 000 XOF de coûts directs et un plafond de 10 % pour les coûts indirects, quel est le maximum de coûts indirects ?",
      ["120 000 XOF", "1 200 000 XOF", "10 000 000 XOF", "600 000 XOF"],
      1,
    ),
    mc(
      "Quelles conditions une dépense éligible doit-elle généralement remplir ?",
      ["Être prévue au budget", "Être engagée pendant la période de la convention", "Être justifiée", "Être payée sans aucune preuve"],
      [0, 1, 2],
    ),
    sc(
      "Que faut-il pour modifier de façon importante les activités et le budget ?",
      ["Rien du tout", "Un avenant approuvé par écrit", "Une réunion informelle", "Un nouveau compte bancaire"],
      1,
    ),
    sc(
      "Une ligne de 8 000 000 XOF a dépensé 6 000 000 XOF. Quel est le taux d'exécution ?",
      ["60 %", "75 %", "133 %", "25 %"],
      1,
    ),
    vf(
      "Les rapports financier et narratif doivent être cohérents entre eux.",
      true,
      "Chaque dépense doit correspondre à une activité réalisée.",
    ),
    sc(
      "Que vérifie surtout un audit de projet ?",
      ["Que les dépenses sont réelles, éligibles et justifiées", "La popularité du projet", "La couleur des rapports", "Le nombre de bénéficiaires uniquement"],
      0,
    ),
    sc(
      "Pourquoi classer les pièces par ligne budgétaire avec un numéro unique ?",
      ["Pour retrouver rapidement chaque justificatif lors d'une vérification", "Pour augmenter le budget", "Pour éviter l'audit", "Pour supprimer le rapport"],
      0,
    ),
  ],
};

const MICROFINANCE: SeedCourse = {
  title: "Microfinance et crédit de proximité : analyser, accorder, suivre",
  subtitle: "Comprendre le métier d'une institution de microfinance et évaluer une demande de crédit",
  description:
    "Une formation pour agents de crédit, gestionnaires de caisses villageoises et entrepreneurs qui souhaitent comprendre la microfinance : crédit de groupe, analyse de la capacité de remboursement, taux, portefeuille à risque et recouvrement.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 210,
  price: 15500,
  objectives: [
    "Expliquer le rôle de la microfinance dans l'inclusion financière",
    "Différencier crédit individuel et crédit de groupe avec caution solidaire",
    "Analyser une demande de crédit à l'aide des critères classiques",
    "Calculer une capacité de remboursement et une mensualité simple",
    "Mesurer le portefeuille à risque et organiser le suivi des impayés",
  ],
  requirements: ["Notions de base en calcul financier", "Connaissance générale du fonctionnement d'une banque"],
  modules: [
    {
      title: "Le métier de la microfinance",
      description: "Clients, produits et fonctionnement général.",
      minutes: 70,
      lessons: [
        {
          title: "À qui s'adresse la microfinance ?",
          html: `<h3>Une réponse à l'exclusion bancaire</h3>
<p>Beaucoup de petits commerçants, d'artisans et d'agriculteurs n'ont pas accès aux banques : revenus irréguliers, absence de garanties formelles, petits montants peu rentables pour une banque classique. La microfinance leur propose des services adaptés.</p>
<h3>Les services proposés</h3>
<ul>
<li><strong>Épargne</strong> : comptes accessibles avec de faibles dépôts.</li>
<li><strong>Crédit</strong> : petits prêts pour le fonds de roulement ou un équipement.</li>
<li><strong>Services complémentaires</strong> : transferts, micro-assurance, formation.</li>
</ul>
<h3>Les acteurs</h3>
<p>Institutions de microfinance, coopératives d'épargne et de crédit, caisses villageoises, associations. Elles sont encadrées par une autorité de régulation qui accorde l'agrément et contrôle leur solidité.</p>
<h3>Un équilibre délicat</h3>
<p>L'institution doit rester viable en couvrant ses coûts, qui sont élevés pour de petits montants, tout en restant abordable pour ses clients.</p>`,
        },
        {
          title: "Crédit individuel et crédit de groupe",
          html: `<h3>Le crédit individuel</h3>
<p>Il est accordé à un client sur la base de son activité, de sa capacité de remboursement et, si possible, de garanties : caution d'un tiers, nantissement d'un équipement ou de stocks.</p>
<h3>Le crédit de groupe</h3>
<p>Un petit groupe de personnes, souvent de 5 à 30, emprunte ensemble. Chaque membre reçoit son propre prêt, mais le groupe se porte garant collectivement : c'est la <strong>caution solidaire</strong>.</p>
<h3>Pourquoi cela fonctionne</h3>
<ul>
<li>La pression sociale encourage le remboursement.</li>
<li>Les membres se connaissent et choisissent des partenaires fiables.</li>
<li>Les coûts de gestion sont partagés.</li>
</ul>
<h3>Les limites</h3>
<p>Un membre en difficulté peut mettre le groupe sous pression. Un défaut peut conduire à des tensions, et les besoins de chaque membre ne sont pas toujours identiques. Les crédits individuels sont plus adaptés aux clients dont l'activité grandit.</p>
<h3>Progressivité</h3>
<p>Beaucoup d'institutions commencent par un petit montant, puis augmentent les prêts pour les clients qui remboursent bien.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie la caution solidaire ?",
          ["Le groupe se porte garant collectivement des prêts de ses membres", "Chaque membre ne répond que de lui-même", "La banque rembourse à la place du groupe", "Le crédit est gratuit"],
          0,
        ),
        sc(
          "Pourquoi les banques classiques excluent-elles souvent les petits clients ?",
          ["Petits montants coûteux à gérer et absence de garanties formelles", "Parce qu'ils ont trop de garanties", "Parce que la loi l'interdit", "Parce qu'ils ne veulent pas épargner"],
          0,
        ),
        vf(
          "Les institutions de microfinance sont en principe encadrées par une autorité de régulation.",
          true,
        ),
      ],
    },
    {
      title: "Analyser une demande de crédit",
      description: "Les critères, la capacité de remboursement et la mensualité.",
      minutes: 70,
      lessons: [
        {
          title: "Les critères classiques d'analyse",
          html: `<h3>Les 5 C du crédit</h3>
<ul>
<li><strong>Caractère</strong> : honnêteté et historique de remboursement de l'emprunteur, réputation dans la communauté.</li>
<li><strong>Capacité</strong> : revenus suffisants pour rembourser.</li>
<li><strong>Capital</strong> : apport personnel et patrimoine.</li>
<li><strong>Collatéral</strong> : garanties offertes.</li>
<li><strong>Conditions</strong> : objet du crédit, contexte économique et saisonnalité de l'activité.</li>
</ul>
<h3>La visite sur le terrain</h3>
<p>L'agent de crédit se rend sur le lieu d'activité, observe les stocks, interroge les voisins et fournisseurs et reconstitue les ventes et les charges, car les clients tiennent rarement des comptes complets.</p>
<h3>Objet du crédit</h3>
<p>Un crédit pour un besoin productif, comme acheter du stock ou une machine, génère des revenus pour rembourser. Un crédit pour des dépenses de consommation importante est plus risqué.</p>
<h3>Documenter la décision</h3>
<p>Le dossier explique les chiffres, les risques et la recommandation, de façon à ce que le comité de crédit décide sur des bases solides.</p>`,
        },
        {
          title: "Capacité de remboursement et mensualité",
          html: `<h3>Calculer le revenu disponible</h3>
<p>On part des ventes mensuelles, on retire les achats et charges de l'activité, puis les dépenses du ménage. Le reste est le <strong>revenu net disponible</strong>.</p>
<p>Exemple : ventes de 600 000 XOF, achats et charges de 400 000, dépenses du ménage de 120 000. Revenu disponible : 80 000 XOF.</p>
<h3>Règle de prudence</h3>
<p>La mensualité ne doit pas dépasser une fraction du revenu disponible, souvent 50 % à 70 %. Avec 80 000 XOF de revenu disponible et un plafond de 60 %, la mensualité maximale est de 48 000 XOF.</p>
<h3>La mensualité simple</h3>
<p>Pour une estimation rapide avec un taux d'intérêt sur le capital initial : <strong>mensualité = (capital + intérêts totaux) / nombre de mois</strong>.</p>
<p>Exemple : 300 000 XOF sur 6 mois avec 18 000 XOF d'intérêts totaux. Mensualité = 318 000 / 6 = 53 000 XOF.</p>
<h3>Vigilance</h3>
<p>Il faut aussi tenir compte des autres dettes du client, car un surendettement conduit à l'impayé.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que mesure le critère « capacité » dans les 5 C du crédit ?",
          ["La capacité à rembourser grâce aux revenus", "La taille du bureau", "Le nom de l'agent", "La couleur du dossier"],
          0,
        ),
        sc(
          "Un client a 100 000 XOF de revenu disponible et un plafond de mensualité de 50 %. Quelle est la mensualité maximale ?",
          ["25 000 XOF", "50 000 XOF", "100 000 XOF", "150 000 XOF"],
          1,
        ),
        sc(
          "Capital de 240 000 XOF sur 6 mois avec 12 000 XOF d'intérêts totaux. Quelle est la mensualité simple ?",
          ["42 000 XOF", "40 000 XOF", "252 000 XOF", "2 000 XOF"],
          0,
          "(240 000 + 12 000) / 6 = 42 000.",
        ),
      ],
    },
    {
      title: "Suivre le portefeuille et gérer les impayés",
      description: "Indicateurs de risque, relance et restructuration.",
      minutes: 70,
      lessons: [
        {
          title: "Le portefeuille à risque",
          html: `<h3>Mesurer la qualité du portefeuille</h3>
<p>Le <strong>portefeuille à risque à 30 jours</strong> (PAR 30) est l'indicateur de référence : <strong>PAR 30 = encours des crédits ayant au moins une échéance impayée depuis plus de 30 jours / encours total de crédits</strong>.</p>
<p>Exemple : encours total de 100 000 000 XOF, dont 6 000 000 XOF liés à des crédits en retard de plus de 30 jours. PAR 30 = 6 %.</p>
<h3>Interpréter</h3>
<p>Un PAR 30 supérieur à environ 5 % est généralement considéré comme un signal d'alerte dans le secteur. Plus il augmente, plus l'institution doit provisionner, c'est-à-dire mettre de côté de l'argent pour couvrir les pertes probables.</p>
<h3>Le taux d'intérêt effectif</h3>
<p>Le taux affiché n'est pas toujours le coût réel : frais de dossier, assurance, épargne obligatoire et remboursement en capital décroissant modifient le coût. Il faut présenter clairement le coût total au client.</p>
<h3>Protection des clients</h3>
<p>Transparence des tarifs et pratiques de recouvrement respectueuses font partie des bonnes pratiques du secteur.</p>`,
        },
        {
          title: "Relance, restructuration et prévention",
          html: `<h3>Agir dès le premier retard</h3>
<p>Plus on attend, plus la récupération est difficile. Dès le premier jour de retard, un rappel est effectué par téléphone ou par visite.</p>
<h3>Une escalade progressive</h3>
<ol>
<li>Rappel amical et compréhension de la cause du retard.</li>
<li>Rappel formel écrit avec une nouvelle date limite.</li>
<li>Visite de l'agent ou du responsable, mobilisation du groupe ou de la caution.</li>
<li>Solution adaptée ou procédure de recouvrement prévue au contrat.</li>
</ol>
<h3>Le rééchelonnement</h3>
<p>Si le problème est temporaire, on peut allonger la durée ou différer des échéances. Cette solution est réservée aux clients de bonne foi, dont l'activité reste viable, et doit être encadrée pour ne pas masquer les pertes.</p>
<h3>Prévenir plutôt que guérir</h3>
<ul>
<li>Analyse sérieuse avant l'octroi.</li>
<li>Suivi régulier des clients, surtout lors des périodes de saison difficile.</li>
<li>Limitation du risque de concentration sur un secteur.</li>
</ul>`,
        },
      ],
      quiz: [
        sc(
          "Encours total de 50 000 000 XOF, dont 2 000 000 XOF en retard de plus de 30 jours. Quel est le PAR 30 ?",
          ["2 %", "4 %", "25 %", "40 %"],
          1,
        ),
        sc(
          "Quand faut-il commencer à relancer un client en retard ?",
          ["Dès le premier jour de retard", "Après six mois", "Jamais", "Lorsque l'encours a doublé"],
          0,
        ),
        vf(
          "Le rééchelonnement est une solution réservée aux clients de bonne foi dont l'activité reste viable.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quel service n'est généralement pas proposé par la microfinance ?",
      ["Épargne", "Crédit de petits montants", "Émission de la monnaie nationale", "Micro-assurance"],
      2,
    ),
    sc(
      "Dans un crédit de groupe, qui garantit les prêts ?",
      ["Le groupe collectivement", "Un inconnu", "La mairie automatiquement", "Personne"],
      0,
    ),
    mc(
      "Quels sont des C parmi les 5 C du crédit ?",
      ["Caractère", "Capacité", "Collatéral", "Couleur"],
      [0, 1, 2],
    ),
    sc(
      "Revenu disponible : 150 000 XOF ; plafond : 60 %. Mensualité maximale ?",
      ["60 000 XOF", "90 000 XOF", "150 000 XOF", "9 000 XOF"],
      1,
    ),
    sc(
      "Capital de 600 000 XOF sur 12 mois, intérêts totaux de 60 000 XOF. Quelle est la mensualité simple ?",
      ["50 000 XOF", "55 000 XOF", "60 000 XOF", "5 000 XOF"],
      1,
      "(600 000 + 60 000) / 12 = 55 000.",
    ),
    vf(
      "Un crédit pour un besoin productif génère en principe des revenus pour rembourser.",
      true,
    ),
    sc(
      "Que signifie un PAR 30 en hausse ?",
      ["La qualité du portefeuille se dégrade", "L'institution a plus de clients heureux", "Les impayés diminuent", "Les taux baissent"],
      0,
    ),
    sc(
      "Quel est le meilleur moment pour relancer un impayé ?",
      ["Le plus tôt possible", "Après un an", "Jamais", "Seulement par voie judiciaire d'emblée"],
      0,
    ),
  ],
};

const MOBILE_MONEY: SeedCourse = {
  title: "Mobile money et paiements numériques pour petits commerces",
  subtitle: "Encaisser, payer et suivre son argent en sécurité avec son téléphone",
  description:
    "Cette formation montre comment utiliser le mobile money dans la gestion quotidienne d'une petite activité : encaisser des clients, payer des fournisseurs, séparer argent personnel et professionnel, se protéger des arnaques et suivre ses frais.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 150,
  price: 5000,
  objectives: [
    "Expliquer le fonctionnement du mobile money et des agents",
    "Encaisser et payer avec un compte mobile de façon sûre",
    "Reconnaître les arnaques courantes et protéger son code secret",
    "Séparer les transactions personnelles et professionnelles",
    "Calculer l'impact des frais et rapprocher son historique avec son cahier de caisse",
  ],
  requirements: ["Posséder ou savoir utiliser un téléphone mobile", "Aucune connaissance financière préalable"],
  modules: [
    {
      title: "Comprendre le mobile money",
      description: "Principe, acteurs et services.",
      minutes: 50,
      lessons: [
        {
          title: "Comment fonctionne le mobile money",
          html: `<h3>Un compte dans le téléphone</h3>
<p>Le mobile money est un service qui permet de conserver de l'argent électronique, d'en envoyer et d'en recevoir avec un simple téléphone, sans compte bancaire. Il est fourni par un opérateur de téléphonie ou une société de services financiers.</p>
<h3>Les acteurs</h3>
<ul>
<li><strong>L'opérateur</strong> qui gère la plateforme et les comptes.</li>
<li><strong>Les agents</strong> : points de vente où l'on dépose ou retire des espèces.</li>
<li><strong>Les clients</strong> : particuliers et commerçants.</li>
</ul>
<h3>Les opérations courantes</h3>
<ol>
<li><strong>Dépôt</strong> : on remet des espèces à l'agent, qui crédite le compte.</li>
<li><strong>Transfert</strong> : envoi d'argent à un autre numéro.</li>
<li><strong>Paiement</strong> : règlement d'un commerçant ou d'une facture.</li>
<li><strong>Retrait</strong> : conversion de l'argent électronique en espèces.</li>
</ol>
<h3>Atouts</h3>
<p>Rapidité, disponibilité à toute heure, preuve de transaction et réduction du risque de transporter des espèces.</p>`,
        },
        {
          title: "Frais, plafonds et niveaux de compte",
          html: `<h3>Des frais à connaître</h3>
<p>Selon les opérateurs, certaines opérations sont gratuites, comme le dépôt, et d'autres payantes, comme le retrait ou le transfert vers un autre réseau. Les barèmes dépendent du montant.</p>
<h3>Les plafonds</h3>
<p>Les autorités de régulation fixent des limites sur le montant des transactions, le solde maximal et le total mensuel, qui sont plus élevés pour les comptes dont l'identité est complètement vérifiée.</p>
<h3>L'impact sur la marge</h3>
<p>Pour un commerçant, les frais réduisent le bénéfice. Exemple : si l'on paie 1 % de frais sur 2 000 000 XOF de retraits dans le mois, cela représente 20 000 XOF.</p>
<h3>Bonnes pratiques</h3>
<ul>
<li>Consulter le barème avant d'effectuer une opération importante.</li>
<li>Garder le reçu SMS ou l'écran de confirmation.</li>
<li>Faire vérifier son identité pour accéder à des plafonds plus élevés.</li>
<li>Regrouper les retraits pour limiter les frais lorsque le tarif est forfaitaire.</li>
</ul>`,
        },
      ],
      quiz: [
        sc(
          "Qu'est-ce que le mobile money ?",
          ["Un service permettant de stocker et transférer de l'argent électronique avec un téléphone", "Un type de téléphone", "Un jeu en ligne", "Un impôt"],
          0,
        ),
        sc(
          "Quel acteur permet de déposer ou retirer des espèces ?",
          ["L'agent", "Le fabricant du téléphone", "Le voisin au hasard", "Le journaliste"],
          0,
        ),
        sc(
          "Quels frais représentent 1,5 % de 1 000 000 XOF de retraits ?",
          ["1 500 XOF", "15 000 XOF", "150 000 XOF", "1 500 000 XOF"],
          1,
        ),
      ],
    },
    {
      title: "Sécurité et bonnes pratiques",
      description: "Se protéger des fraudes.",
      minutes: 50,
      lessons: [
        {
          title: "Protéger son compte",
          html: `<h3>Le code secret est personnel</h3>
<p>Le code PIN est la clé de votre compte. Personne ne doit le connaître : ni un agent, ni un proche, ni un prétendu employé de l'opérateur. Un vrai conseiller ne demandera jamais votre code.</p>
<h3>Règles de base</h3>
<ul>
<li>Choisir un code difficile à deviner : pas de date de naissance ni de suite simple comme 1234.</li>
<li>Ne jamais noter le code sur le téléphone ou sur la carte SIM.</li>
<li>Changer le code régulièrement et immédiatement en cas de doute.</li>
<li>Verrouiller le téléphone par un code ou une empreinte.</li>
</ul>
<h3>En cas de perte ou de vol</h3>
<ol>
<li>Appeler immédiatement l'opérateur pour bloquer la ligne et le compte.</li>
<li>Demander un duplicata de la carte SIM.</li>
<li>Vérifier les dernières transactions et signaler toute opération suspecte.</li>
</ol>
<p>Plus la déclaration est rapide, plus les chances de limiter les pertes sont grandes.</p>`,
        },
        {
          title: "Reconnaître les arnaques courantes",
          html: `<h3>Les scénarios classiques</h3>
<ul>
<li><strong>Le faux message de gain</strong> : on annonce un prix, mais il faut d'abord payer des frais.</li>
<li><strong>Le faux conseiller</strong> qui demande votre code pour « débloquer » le compte.</li>
<li><strong>L'erreur de transfert</strong> : un inconnu prétend avoir envoyé de l'argent par erreur et demande de le renvoyer, alors qu'il s'agit d'une fraude ou d'un faux SMS.</li>
<li><strong>Le faux agent</strong> qui demande de valider une opération sur votre téléphone.</li>
</ul>
<h3>Les bons réflexes</h3>
<ol>
<li>Ne jamais donner son code, même à quelqu'un de convaincant.</li>
<li>Vérifier son solde directement sur le téléphone, pas seulement avec le SMS reçu.</li>
<li>Prendre le temps de réfléchir ; la pression et l'urgence sont des signaux d'alarme.</li>
<li>Vérifier le numéro du destinataire avant de confirmer un transfert.</li>
</ol>
<h3>Signaler</h3>
<p>Signalez la tentative à l'opérateur : cela aide à protéger les autres utilisateurs.</p>`,
        },
      ],
      quiz: [
        sc(
          "Un vrai conseiller de l'opérateur vous demande-t-il votre code PIN ?",
          ["Oui, pour débloquer le compte", "Non, jamais", "Seulement par SMS", "Uniquement la nuit"],
          1,
        ),
        sc(
          "Que faire en cas de vol du téléphone ?",
          ["Attendre une semaine", "Appeler immédiatement l'opérateur pour bloquer la ligne et le compte", "Publier son code", "Ne rien faire"],
          1,
        ),
        mc(
          "Quels signaux doivent alerter ?",
          ["Une demande de code PIN", "Un gain à débloquer contre des frais", "Une pression et une urgence excessives", "Un reçu officiel de l'opérateur reçu après une opération de votre part"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Intégrer le mobile money à la gestion",
      description: "Encaisser, séparer et suivre.",
      minutes: 50,
      lessons: [
        {
          title: "Séparer argent personnel et argent professionnel",
          html: `<h3>Un mélange coûteux</h3>
<p>Beaucoup de petits commerçants utilisent un seul compte pour leurs dépenses de famille et celles de leur activité. Ils ne savent plus si l'activité gagne de l'argent.</p>
<h3>La solution</h3>
<ul>
<li>Utiliser un numéro ou un compte distinct pour l'activité, si possible un compte marchand.</li>
<li>Se verser une rémunération régulière depuis le compte professionnel vers le compte personnel.</li>
<li>Ne pas payer les dépenses de la famille avec l'argent de l'activité.</li>
</ul>
<h3>Encaisser</h3>
<p>Affichez clairement le numéro ou le code de paiement. Vérifiez la réception du message de confirmation avant de remettre la marchandise, et ne vous fiez pas à la simple capture d'écran du client.</p>
<h3>Avantages</h3>
<p>Un historique de transactions propre aide à évaluer ses ventes réelles et peut servir de preuve de revenus lors d'une demande de crédit auprès d'une institution financière.</p>`,
        },
        {
          title: "Suivre ses opérations et rapprocher son cahier",
          html: `<h3>Un cahier de caisse enrichi</h3>
<p>Pour chaque journée, on note les ventes en espèces et par mobile money, les dépenses et les frais. On y ajoute la référence de la transaction pour les paiements électroniques.</p>
<h3>Le rapprochement hebdomadaire</h3>
<ol>
<li>Télécharger ou consulter l'historique du compte mobile.</li>
<li>Pointer chaque encaissement avec une vente du cahier.</li>
<li>Pointer chaque paiement avec une dépense.</li>
<li>Expliquer les écarts : frais non notés, erreurs, retraits personnels.</li>
</ol>
<h3>Calculer le solde</h3>
<p><strong>Solde du compte = solde initial + encaissements - paiements - frais</strong>. Si le solde réel diffère, il y a une erreur ou une opération non enregistrée.</p>
<h3>Exemple</h3>
<p>Solde initial de 100 000 XOF, encaissements de 250 000, paiements de 180 000, frais de 2 000 : solde attendu de 168 000 XOF.</p>
<p>Ce suivi régulier permet de détecter rapidement les anomalies et de piloter la trésorerie.</p>`,
        },
      ],
      quiz: [
        sc(
          "Pourquoi séparer argent personnel et argent professionnel ?",
          ["Pour savoir si l'activité est rentable", "Pour payer plus de frais", "Pour éviter de tenir un cahier", "Pour cacher des ventes"],
          0,
        ),
        sc(
          "Solde initial de 50 000 XOF, encaissements de 120 000, paiements de 90 000 et frais de 1 000. Quel est le solde attendu ?",
          ["79 000 XOF", "81 000 XOF", "261 000 XOF", "29 000 XOF"],
          0,
          "50 000 + 120 000 - 90 000 - 1 000 = 79 000.",
        ),
        vf(
          "Il suffit de croire la capture d'écran du client pour confirmer un paiement.",
          false,
          "Il faut vérifier le message de confirmation ou le solde sur son propre téléphone.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quelle opération convertit l'argent électronique en espèces ?",
      ["Le retrait", "Le dépôt", "Le virement automatique", "La recharge de crédit"],
      0,
    ),
    sc(
      "Quelle est la meilleure pratique pour le code PIN ?",
      ["Le partager avec un proche", "Le garder secret et difficile à deviner", "L'écrire sur la SIM", "Utiliser 1234"],
      1,
    ),
    vf(
      "Un agent peut légitimement vous demander votre code PIN pour valider une opération.",
      false,
      "Le code PIN ne se communique à personne.",
    ),
    mc(
      "Que faire en cas de pression pour agir immédiatement lors d'un appel suspect ?",
      ["Raccrocher et vérifier auprès de l'opérateur", "Donner son code vite", "Ne pas confirmer sans vérifier le numéro", "Signaler la tentative"],
      [0, 2, 3],
    ),
    sc(
      "Frais de 0,8 % sur 5 000 000 XOF de retraits. Quel montant ?",
      ["4 000 XOF", "40 000 XOF", "400 000 XOF", "8 000 XOF"],
      1,
    ),
    sc(
      "Que montre un cahier de caisse enrichi des références mobile money ?",
      ["Les ventes, dépenses et frais avec leurs preuves", "Seulement les rêves du commerçant", "Rien d'utile", "La météo"],
      0,
    ),
    sc(
      "Solde initial de 200 000 XOF, encaissements de 300 000, paiements de 400 000 et frais de 3 000. Solde attendu ?",
      ["97 000 XOF", "103 000 XOF", "197 000 XOF", "-97 000 XOF"],
      0,
    ),
    sc(
      "Quel avantage offre un historique mobile money bien tenu ?",
      ["Il peut servir de preuve de revenus lors d'une demande de crédit", "Il supprime tous les impôts", "Il remplace le stock", "Il élimine les frais"],
      0,
    ),
  ],
};

export const FIN_4_COURSES: SeedCourse[] = [
  GESTION_STOCK,
  ACHATS,
  PLAN_TRESORERIE,
  FINANCE_ASSOCIATION,
  COOPERATIVE,
  TONTINES,
  FINANCE_ISLAMIQUE,
  PROJET_FINANCE,
  MICROFINANCE,
  MOBILE_MONEY,
];
