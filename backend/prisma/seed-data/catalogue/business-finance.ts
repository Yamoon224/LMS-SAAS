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

const COMPTABILITE: SeedCourse = {
  title: "Comptabilité pour non-comptables",
  subtitle: "Comprendre la partie double, le compte de résultat et le bilan sans jargon",
  description:
    "Une introduction concrète à la comptabilité d'entreprise : enregistrer les opérations, comprendre la partie double et lire les deux grands états de synthèse. Idéale pour les entrepreneurs, les managers et toute personne qui doit dialoguer avec un comptable.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 240,
  price: 15000,
  compareAtPrice: 20000,
  objectives: [
    "Expliquer le rôle de la comptabilité et ses principaux utilisateurs",
    "Distinguer actif, passif, charges et produits",
    "Enregistrer une opération en partie double",
    "Calculer un résultat à partir des produits et des charges",
    "Décrire la structure d'un bilan et le rôle de l'amortissement",
  ],
  requirements: ["Aucune connaissance comptable préalable", "Savoir effectuer des calculs simples"],
  modules: [
    {
      title: "Les fondements de la comptabilité",
      description: "À quoi sert la comptabilité et quels sont ses éléments de base.",
      minutes: 75,
      lessons: [
        {
          title: "À quoi sert la comptabilité ?",
          html: `<h3>La mémoire chiffrée de l'entreprise</h3>
<p>La comptabilité enregistre, classe et résume toutes les opérations qui ont une valeur monétaire : ventes, achats, salaires, emprunts, investissements. Elle répond à une obligation légale, mais c'est aussi un outil de pilotage.</p>
<h3>Qui utilise les chiffres ?</h3>
<ul>
<li><strong>Le dirigeant</strong> pour décider, fixer ses prix et mesurer sa performance.</li>
<li><strong>Les banques</strong> pour apprécier la capacité de remboursement.</li>
<li><strong>L'administration fiscale</strong> pour calculer les impôts dus.</li>
<li><strong>Les associés et investisseurs</strong> pour suivre la valeur de leur participation.</li>
<li><strong>Les fournisseurs</strong> pour décider d'accorder ou non un crédit.</li>
</ul>
<h3>Les principes de base</h3>
<p>Chaque opération doit être justifiée par une pièce (facture, reçu, relevé), enregistrée à sa date et dans la bonne période. On parle de <strong>prudence</strong> : on enregistre une perte probable, mais on n'anticipe pas un gain incertain.</p>`,
        },
        {
          title: "Actif, passif, charges et produits",
          html: `<h3>Quatre notions essentielles</h3>
<p>Toute la comptabilité repose sur quatre familles d'éléments.</p>
<ul>
<li><strong>L'actif</strong> : ce que l'entreprise possède ou ce qu'on lui doit (matériel, stocks, créances clients, argent en banque).</li>
<li><strong>Le passif</strong> : ce que l'entreprise doit (dettes) ainsi que les capitaux apportés par les propriétaires.</li>
<li><strong>Les charges</strong> : les coûts consommés pendant la période (achats, loyers, salaires, électricité).</li>
<li><strong>Les produits</strong> : les richesses gagnées pendant la période (ventes, prestations de services).</li>
</ul>
<h3>Deux équations à retenir</h3>
<ol>
<li><strong>Actif = Passif</strong> : tout ce que possède l'entreprise est financé par des capitaux propres ou par des dettes.</li>
<li><strong>Résultat = Produits - Charges</strong> : un solde positif est un bénéfice, un solde négatif une perte.</li>
</ol>
<p>Attention : acheter une machine n'est pas une charge de l'année, c'est un bien qui entre à l'actif. Seule sa consommation progressive deviendra une charge.</p>`,
        },
      ],
      quiz: [
        sc(
          "Lequel de ces utilisateurs s'intéresse en priorité à la capacité de remboursement d'une entreprise ?",
          ["Le client occasionnel", "Le banquier", "Le concurrent", "Le livreur"],
          1,
        ),
        sc(
          "Quelle égalité est toujours vérifiée dans un bilan ?",
          ["Actif = Passif", "Actif = Charges", "Passif = Produits", "Charges = Produits"],
          0,
        ),
        vf(
          "L'achat d'une machine est une charge qui réduit entièrement le résultat de l'année d'achat.",
          false,
          "La machine entre à l'actif ; seul son amortissement est une charge annuelle.",
        ),
      ],
    },
    {
      title: "La partie double et le plan comptable",
      description: "Enregistrer une opération en débit et en crédit dans les bons comptes.",
      minutes: 85,
      lessons: [
        {
          title: "Le principe de la partie double",
          html: `<h3>Une opération, deux écritures</h3>
<p>Chaque opération a deux aspects : une origine et une destination. La partie double enregistre les deux. Le total des montants inscrits au <strong>débit</strong> est toujours égal au total des montants inscrits au <strong>crédit</strong>.</p>
<h3>Exemple : achat de marchandises payé par virement</h3>
<ul>
<li>Débit du compte « Achats de marchandises » : 200 000</li>
<li>Crédit du compte « Banque » : 200 000</li>
</ul>
<p>L'entreprise a consommé un coût et son argent en banque a diminué.</p>
<h3>Comment choisir débit ou crédit ?</h3>
<p>Le débit n'est ni « bon » ni « mauvais » : c'est la colonne de gauche d'un compte. En général, les comptes de charges et les comptes d'actif augmentent au débit, tandis que les comptes de produits, de dettes et de capitaux augmentent au crédit.</p>
<p><strong>Vérification utile :</strong> si la somme des débits ne correspond pas à celle des crédits, l'écriture est déséquilibrée et doit être corrigée.</p>`,
        },
        {
          title: "Les comptes et le plan comptable",
          html: `<h3>Ranger les opérations par famille</h3>
<p>Un compte regroupe toutes les opérations de même nature. Pour que toutes les entreprises parlent le même langage, les comptes sont numérotés dans un <strong>plan comptable</strong>. Dans l'espace OHADA, le plan SYSCOHADA organise les comptes en classes.</p>
<ul>
<li><strong>Classes 1 à 5</strong> : les comptes de bilan (capitaux, immobilisations, stocks, tiers, trésorerie).</li>
<li><strong>Classe 6</strong> : les charges des activités ordinaires.</li>
<li><strong>Classe 7</strong> : les produits des activités ordinaires.</li>
</ul>
<h3>Les documents du quotidien</h3>
<ol>
<li>Le <strong>journal</strong> enregistre les écritures dans l'ordre chronologique.</li>
<li>Le <strong>grand livre</strong> regroupe les écritures compte par compte.</li>
<li>La <strong>balance</strong> liste tous les comptes avec leurs totaux et permet de vérifier l'équilibre.</li>
</ol>
<p>Les comptes de tiers (clients, fournisseurs) permettent de suivre ce qu'on vous doit et ce que vous devez.</p>`,
        },
      ],
      quiz: [
        sc(
          "Dans la partie double, que doit-on toujours constater ?",
          ["Un débit supérieur au crédit", "Un total des débits égal au total des crédits", "Un crédit supérieur au débit", "Un seul compte utilisé"],
          1,
        ),
        sc(
          "Quel document enregistre les écritures dans l'ordre chronologique ?",
          ["La balance", "Le grand livre", "Le journal", "Le bilan"],
          2,
        ),
        mc(
          "Dans le plan SYSCOHADA, quelles classes concernent le compte de résultat ? (plusieurs réponses)",
          ["Classe 6", "Classe 2", "Classe 7", "Classe 5"],
          [0, 2],
        ),
      ],
    },
    {
      title: "Les états de synthèse",
      description: "Lire le compte de résultat et le bilan, comprendre l'amortissement.",
      minutes: 80,
      lessons: [
        {
          title: "Le compte de résultat",
          html: `<h3>Mesurer la performance d'une période</h3>
<p>Le compte de résultat récapitule les produits et les charges d'un exercice, généralement de douze mois. Il répond à la question : l'entreprise a-t-elle gagné ou perdu de l'argent ?</p>
<h3>Exemple simplifié</h3>
<ul>
<li>Ventes de marchandises : 5 000 000</li>
<li>Achats de marchandises : 3 000 000</li>
<li>Loyers : 600 000</li>
<li>Salaires : 900 000</li>
<li>Autres charges : 200 000</li>
</ul>
<p>Total des produits : 5 000 000. Total des charges : 4 700 000. Résultat : <strong>300 000</strong> de bénéfice.</p>
<h3>Lire les soldes intermédiaires</h3>
<p>Le compte de résultat est souvent présenté par étapes, par exemple la marge commerciale (ventes moins coût d'achat des marchandises vendues), puis l'excédent brut d'exploitation, et enfin le résultat net. Chaque étape montre où se crée ou se perd la valeur.</p>
<p><strong>Rappel :</strong> un bénéfice comptable n'est pas de l'argent disponible. Une vente non encore encaissée figure déjà dans les produits.</p>`,
        },
        {
          title: "Le bilan et les amortissements",
          html: `<h3>Une photographie à une date donnée</h3>
<p>Le bilan présente le patrimoine de l'entreprise à la clôture de l'exercice. À gauche, l'<strong>actif</strong> : immobilisations, stocks, créances, trésorerie. À droite, le <strong>passif</strong> : capitaux propres et dettes. Les deux totaux sont toujours égaux.</p>
<h3>L'amortissement</h3>
<p>Un matériel dure plusieurs années. Plutôt que de comptabiliser tout son coût la première année, on le répartit sur sa durée d'utilisation : c'est l'<strong>amortissement</strong>.</p>
<p><strong>Exemple :</strong> un véhicule acheté 6 000 000 et amorti sur 5 ans, de manière linéaire, génère une charge d'amortissement de 1 200 000 par an.</p>
<h3>Pourquoi amortir ?</h3>
<ul>
<li>Pour rattacher le coût du bien aux années pendant lesquelles il sert.</li>
<li>Pour présenter à l'actif une valeur réaliste du bien.</li>
</ul>
<p>L'amortissement est une charge calculée : il ne correspond à aucun décaissement dans l'année.</p>`,
        },
      ],
      quiz: [
        sc(
          "Une entreprise a 8 000 000 de produits et 7 200 000 de charges. Quel est son résultat ?",
          ["Perte de 800 000", "Bénéfice de 15 200 000", "Bénéfice de 800 000", "Résultat nul"],
          2,
        ),
        sc(
          "Un bien de 3 000 000 est amorti linéairement sur 5 ans. Quelle est la charge annuelle ?",
          ["300 000", "600 000", "1 500 000", "3 000 000"],
          1,
        ),
        vf(
          "L'amortissement correspond à un décaissement de trésorerie chaque année.",
          false,
          "C'est une charge calculée : l'argent a été dépensé lors de l'achat.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quelle est la formule du résultat d'un exercice ?",
      ["Charges - Produits", "Actif - Passif", "Produits - Charges", "Ventes + Achats"],
      2,
    ),
    sc(
      "Un loyer payé pour le mois en cours est enregistré comme :",
      ["Une charge", "Un produit", "Une immobilisation", "Un capital"],
      0,
    ),
    mc(
      "Quels éléments figurent à l'actif d'un bilan ? (plusieurs réponses)",
      ["Les stocks", "Les dettes fournisseurs", "Les créances clients", "L'argent en banque"],
      [0, 2, 3],
    ),
    sc(
      "Pour une vente de 100 000 encaissée en espèces, quelle écriture est correcte ?",
      [
        "Un seul compte est modifié",
        "Débit de la caisse et crédit du compte de ventes",
        "Débit du compte de ventes et crédit de la caisse",
        "Aucune écriture n'est nécessaire",
      ],
      1,
      "La caisse augmente (débit) et un produit est constaté (crédit).",
    ),
    vf(
      "Un bénéfice comptable signifie toujours que l'entreprise dispose du même montant en trésorerie.",
      false,
      "Les ventes à crédit sont des produits sans encaissement immédiat.",
    ),
    sc(
      "Que permet de vérifier la balance ?",
      ["L'équilibre des débits et des crédits", "Le niveau des stocks", "Le nombre de clients", "Le prix de vente"],
      0,
    ),
    sc(
      "À quoi sert l'amortissement ?",
      [
        "À payer les fournisseurs",
        "À augmenter le capital",
        "À encaisser les créances",
        "À répartir le coût d'un bien sur sa durée d'utilisation",
      ],
      3,
    ),
    vf("Dans un bilan, le total de l'actif est toujours égal au total du passif.", true),
  ],
};

const FINANCES_PERSONNELLES: SeedCourse = {
  title: "Finances personnelles : budget, épargne et dettes",
  subtitle: "Reprendre le contrôle de son argent et construire sa sécurité financière",
  description:
    "Apprenez à établir un budget réaliste, à constituer une épargne de précaution et à gérer vos dettes intelligemment. Une formation pratique, avec des méthodes simples applicables quel que soit votre niveau de revenu.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 180,
  price: 0,
  objectives: [
    "Établir un budget mensuel à partir de ses revenus et dépenses réelles",
    "Distinguer dépenses fixes, variables et besoins prioritaires",
    "Constituer une épargne de précaution adaptée à sa situation",
    "Comparer les méthodes de remboursement de dettes",
    "Fixer des objectifs financiers précis et mesurables",
  ],
  requirements: ["Connaître ses revenus mensuels approximatifs"],
  modules: [
    {
      title: "Construire son budget",
      description: "Faire le point sur ses flux d'argent et répartir ses revenus.",
      minutes: 60,
      lessons: [
        {
          title: "Connaître ses revenus et ses dépenses",
          html: `<h3>Commencer par les faits</h3>
<p>Un budget n'est pas une punition : c'est une carte de votre argent. Avant de planifier, il faut savoir ce qui entre et ce qui sort réellement.</p>
<h3>Méthode en trois étapes</h3>
<ol>
<li>Listez tous vos <strong>revenus réguliers</strong> du mois (salaire, activité, aides) et, pour les revenus irréguliers, retenez une moyenne prudente.</li>
<li>Relevez vos dépenses sur deux ou trois mois à partir de vos relevés, de votre mobile money et de vos reçus.</li>
<li>Classez-les en <strong>dépenses fixes</strong> (loyer, transport, scolarité), <strong>variables</strong> (alimentation, électricité, téléphone) et <strong>occasionnelles</strong> (fêtes, réparations).</li>
</ol>
<h3>Ce qu'on découvre souvent</h3>
<ul>
<li>De petites dépenses quotidiennes qui pèsent lourd sur un mois.</li>
<li>Des abonnements ou services oubliés.</li>
<li>Des dépenses occasionnelles qui reviennent chaque année et qu'on pourrait anticiper.</li>
</ul>
<p><strong>À retenir :</strong> ce que vous ne mesurez pas, vous ne pouvez pas le piloter.</p>`,
        },
        {
          title: "Répartir son argent : la règle 50/30/20",
          html: `<h3>Un repère simple</h3>
<p>La règle 50/30/20 propose une répartition indicative du revenu net :</p>
<ul>
<li><strong>50 % pour les besoins</strong> : logement, nourriture, transport, santé, scolarité.</li>
<li><strong>30 % pour les envies</strong> : sorties, loisirs, vêtements non essentiels.</li>
<li><strong>20 % pour l'épargne et le remboursement des dettes</strong>.</li>
</ul>
<p>Ce n'est pas une loi. Si vos besoins représentent 70 % de vos revenus, adaptez les proportions et cherchez progressivement à les améliorer.</p>
<h3>Se payer en premier</h3>
<p>Le meilleur réflexe consiste à mettre de côté sa part d'épargne <strong>dès la réception du revenu</strong>, plutôt que d'épargner ce qui reste en fin de mois, car il reste rarement quelque chose.</p>
<h3>Faire vivre le budget</h3>
<ol>
<li>Fixez une enveloppe pour chaque catégorie variable.</li>
<li>Faites un point rapide chaque semaine.</li>
<li>Révisez le budget chaque mois selon la réalité.</li>
</ol>`,
        },
      ],
      quiz: [
        sc(
          "Quelle est la première étape pour construire un budget ?",
          ["Acheter une application", "Réduire toutes les dépenses de moitié", "Contracter un crédit", "Relever ses revenus et dépenses réels"],
          3,
        ),
        sc(
          "Selon la règle 50/30/20, à quoi servent les 20 % ?",
          ["Aux loisirs", "À l'épargne et au remboursement des dettes", "Au loyer", "Aux cadeaux"],
          1,
        ),
        vf("« Se payer en premier » signifie épargner avant de dépenser le reste.", true),
      ],
    },
    {
      title: "Épargner pour se protéger",
      description: "Épargne de précaution, objectifs et effet du temps sur l'argent.",
      minutes: 60,
      lessons: [
        {
          title: "L'épargne de précaution",
          html: `<h3>Un coussin contre les imprévus</h3>
<p>Une panne, une maladie, une perte de revenu : sans réserve, on s'endette ou on vend en urgence. L'épargne de précaution est une somme disponible rapidement, destinée uniquement aux imprévus.</p>
<h3>Quel montant viser ?</h3>
<p>Le repère courant est de <strong>trois à six mois de dépenses essentielles</strong>. Si vos revenus sont irréguliers ou si vous avez des personnes à charge, visez plutôt le haut de la fourchette.</p>
<h3>Où la placer ?</h3>
<ul>
<li>Sur un support <strong>sûr</strong> et <strong>disponible</strong> (compte d'épargne, compte séparé).</li>
<li>Séparée de votre compte courant pour résister à la tentation.</li>
<li>Pas dans un placement risqué ou bloqué : ici la sécurité compte plus que le rendement.</li>
</ul>
<h3>Comment la constituer</h3>
<ol>
<li>Commencez par un premier palier, par exemple un mois de dépenses.</li>
<li>Programmez un versement automatique à chaque revenu.</li>
<li>Reconstituez la réserve après chaque utilisation.</li>
</ol>`,
        },
        {
          title: "Fixer ses objectifs et profiter du temps",
          html: `<h3>Donner un but à l'épargne</h3>
<p>On épargne plus facilement pour un projet précis. Un bon objectif est <strong>spécifique, chiffré et daté</strong> : « 600 000 pour la rentrée scolaire dans 12 mois », donc 50 000 par mois.</p>
<h3>Court, moyen et long terme</h3>
<ul>
<li><strong>Court terme</strong> (moins de 2 ans) : fête, voyage, équipement. Placement sûr.</li>
<li><strong>Moyen terme</strong> (2 à 7 ans) : apport pour un terrain, formation.</li>
<li><strong>Long terme</strong> : retraite, projets de vie.</li>
</ul>
<h3>L'effet des intérêts composés</h3>
<p>Les intérêts composés signifient que les intérêts produisent eux-mêmes des intérêts. Avec 100 000 placés à 5 % par an, vous avez 105 000 après un an, puis 110 250 après deux ans : les 5 250 de la deuxième année incluent les intérêts des 5 000 de la première.</p>
<p>Plus on commence tôt, plus l'effet est important, même avec de petits montants.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel est le repère courant pour une épargne de précaution ?",
          ["Une semaine de dépenses", "Trois à six mois de dépenses essentielles", "Dix ans de revenus", "Aucune réserve"],
          1,
        ),
        sc(
          "Quel objectif d'épargne est bien formulé ?",
          ["Mettre un peu d'argent de côté", "Essayer d'épargner un jour", "Épargner 600 000 en 12 mois pour la rentrée", "Dépenser moins"],
          2,
        ),
        mc(
          "Quelles qualités doit avoir un placement d'épargne de précaution ? (plusieurs réponses)",
          ["Sécurité", "Disponibilité rapide", "Rendement très élevé à tout prix", "Blocage sur 10 ans"],
          [0, 1],
        ),
      ],
    },
    {
      title: "Maîtriser ses dettes",
      description: "Distinguer les types d'endettement et choisir une stratégie de remboursement.",
      minutes: 60,
      lessons: [
        {
          title: "Bonne dette, mauvaise dette",
          html: `<h3>Toutes les dettes ne se valent pas</h3>
<p>Emprunter pour acquérir un actif qui génère des revenus ou prend de la valeur (outil de travail, formation, local) peut être raisonnable. Emprunter pour consommer (loisirs, achats d'impulsion) à un taux élevé l'est rarement.</p>
<h3>Les points à examiner avant d'emprunter</h3>
<ul>
<li><strong>Le coût total</strong> : taux, frais de dossier, assurance, pas seulement la mensualité.</li>
<li><strong>La capacité de remboursement</strong> : on recommande souvent que l'ensemble des mensualités ne dépasse pas environ un tiers du revenu.</li>
<li><strong>Le prêteur</strong> : banque, institution de microfinance agréée, ou prêteur informel dont les taux peuvent être très élevés.</li>
<li><strong>Le contrat</strong> : lisez les pénalités de retard et de remboursement anticipé.</li>
</ul>
<h3>Signaux d'alerte</h3>
<p>Emprunter pour rembourser un autre prêt, ne payer que le minimum, ou cacher ses dettes à son entourage : il est temps de réagir et de demander conseil.</p>`,
        },
        {
          title: "Rembourser intelligemment",
          html: `<h3>Deux stratégies éprouvées</h3>
<p>Quand on a plusieurs dettes, on paie le minimum sur toutes, puis on concentre l'effort supplémentaire sur une seule.</p>
<ul>
<li><strong>La méthode avalanche</strong> : on commence par la dette au taux le plus élevé. C'est la plus économique en intérêts.</li>
<li><strong>La méthode boule de neige</strong> : on commence par la plus petite dette. Elle donne des victoires rapides qui motivent.</li>
</ul>
<h3>Exemple</h3>
<p>Vous avez une dette de 50 000 à 2 % par mois et une de 200 000 à 1 % par mois. La méthode avalanche cible d'abord la première, car son taux est supérieur.</p>
<h3>Étapes pratiques</h3>
<ol>
<li>Listez chaque dette : montant, taux, mensualité.</li>
<li>Contactez le créancier en cas de difficulté : un rééchelonnement est souvent possible.</li>
<li>Évitez de contracter de nouvelles dettes pendant le plan.</li>
<li>Une fois une dette soldée, réaffectez sa mensualité à la suivante.</li>
</ol>`,
        },
      ],
      quiz: [
        sc(
          "Quelle méthode de remboursement commence par la dette au taux le plus élevé ?",
          ["Boule de neige", "Avalanche", "Report", "Rotation"],
          1,
        ),
        sc(
          "Que faut-il examiner en priorité avant d'emprunter ?",
          ["Seulement la mensualité", "La couleur du contrat", "Le coût total et la capacité de remboursement", "Le nom du conseiller"],
          2,
        ),
        vf("Emprunter pour rembourser un autre prêt est un signal d'alerte.", true),
      ],
    },
  ],
  exam: [
    sc(
      "Pourquoi relever ses dépenses réelles sur plusieurs mois ?",
      ["Pour connaître la situation réelle avant de planifier", "Pour réduire ses revenus", "Pour contracter un prêt", "Pour impressionner son entourage"],
      0,
    ),
    sc("Une dépense de loyer est :", ["Occasionnelle", "Variable", "Fixe", "Une épargne"], 2),
    mc(
      "Quelles pratiques aident à épargner régulièrement ? (plusieurs réponses)",
      ["Se payer en premier", "Programmer un versement automatique", "Épargner uniquement ce qui reste en fin de mois", "Avoir un objectif chiffré et daté"],
      [0, 1, 3],
    ),
    sc(
      "Quel est le montant de 100 000 placés à 5 % par an en intérêts composés après deux ans ?",
      ["110 000", "105 000", "110 250", "120 000"],
      2,
    ),
    vf(
      "L'épargne de précaution doit être investie dans des placements risqués pour rapporter plus.",
      false,
      "Elle doit rester sûre et disponible.",
    ),
    sc(
      "Quel repère est souvent cité pour l'ensemble des mensualités de dettes ?",
      ["Environ un tiers du revenu", "90 % du revenu", "Aucune limite", "Le double du revenu"],
      0,
    ),
    sc(
      "Quelle méthode donne des victoires rapides en soldant d'abord la plus petite dette ?",
      ["Avalanche", "Boule de neige", "Découvert", "Capitalisation"],
      1,
    ),
    vf("Un bon objectif d'épargne est spécifique, chiffré et daté.", true),
  ],
};

const INVESTISSEMENT: SeedCourse = {
  title: "Bases de l'investissement",
  subtitle: "Comprendre le risque, le rendement et construire un portefeuille diversifié",
  description:
    "Découvrez les grands types de placements (épargne, obligations, actions, immobilier), le lien entre risque et rendement, et les principes d'un investissement durable. Vous apprendrez aussi à repérer les promesses irréalistes et les arnaques courantes.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 270,
  price: 25000,
  objectives: [
    "Expliquer la relation entre risque et rendement",
    "Comparer épargne, obligations, actions et immobilier",
    "Appliquer la diversification pour réduire le risque",
    "Calculer l'effet des intérêts composés et de l'inflation",
    "Repérer les signaux d'une arnaque financière",
  ],
  requirements: ["Disposer d'un budget équilibré", "Avoir constitué une épargne de précaution"],
  modules: [
    {
      title: "Risque, rendement et temps",
      description: "Les notions qui gouvernent tout placement.",
      minutes: 85,
      lessons: [
        {
          title: "Risque et rendement",
          html: `<h3>Pas de rendement sans risque</h3>
<p>Le <strong>rendement</strong> est le gain d'un placement exprimé en pourcentage du capital investi. Le <strong>risque</strong> est la possibilité que le résultat soit différent de celui attendu, notamment de perdre une partie du capital.</p>
<p>En règle générale, plus un placement peut rapporter, plus il est risqué. Un compte d'épargne rapporte peu mais préserve le capital ; une action peut rapporter beaucoup, mais sa valeur varie fortement.</p>
<h3>Les formes de risque</h3>
<ul>
<li><strong>Le risque de perte en capital</strong> : la valeur baisse.</li>
<li><strong>Le risque de liquidité</strong> : difficulté à vendre rapidement sans perdre.</li>
<li><strong>Le risque de défaut</strong> : l'emprunteur ne rembourse pas.</li>
<li><strong>Le risque d'inflation</strong> : l'argent perd du pouvoir d'achat.</li>
</ul>
<p><strong>Principe de prudence :</strong> une promesse de rendement élevé et garanti est incompatible avec la logique financière. Méfiez-vous.</p>`,
        },
        {
          title: "Le temps, l'inflation et les intérêts composés",
          html: `<h3>Le temps, allié de l'investisseur</h3>
<p>Avec les intérêts composés, les gains s'ajoutent au capital et produisent à leur tour des gains. Un repère pratique, la <strong>règle de 72</strong> : divisez 72 par le taux annuel pour estimer le nombre d'années nécessaires pour doubler son capital. À 6 % par an, il faut environ 12 ans.</p>
<h3>L'inflation, adversaire silencieux</h3>
<p>L'inflation est la hausse générale des prix. Si vos économies rapportent 2 % alors que les prix augmentent de 4 %, votre pouvoir d'achat diminue de façon réelle, même si le montant affiché grandit. Le rendement réel est approximativement le rendement affiché moins l'inflation.</p>
<h3>L'horizon de placement</h3>
<ul>
<li>Argent nécessaire dans moins de 2 ans : placements sûrs.</li>
<li>Horizon de plusieurs années : on peut accepter plus de variations.</li>
</ul>
<p>Plus l'horizon est long, plus on a le temps d'absorber les baisses temporaires.</p>`,
        },
      ],
      quiz: [
        sc(
          "En règle générale, que signifie un rendement potentiel plus élevé ?",
          ["Un risque nul", "Un risque généralement plus élevé", "Une garantie de gain", "Un placement toujours liquide"],
          1,
        ),
        sc(
          "Selon la règle de 72, en combien d'années double un capital placé à 6 % par an ?",
          ["6 ans", "8 ans", "12 ans", "72 ans"],
          2,
        ),
        vf(
          "Si l'inflation dépasse le taux de rendement, le pouvoir d'achat de l'épargne diminue.",
          true,
        ),
      ],
    },
    {
      title: "Les grandes classes d'actifs",
      description: "Comprendre ce que l'on achète quand on investit.",
      minutes: 95,
      lessons: [
        {
          title: "Épargne, obligations et actions",
          html: `<h3>Trois logiques différentes</h3>
<ul>
<li><strong>L'épargne</strong> (compte, dépôt à terme) : vous prêtez à une banque, le capital est généralement protégé, le rendement est faible.</li>
<li><strong>Les obligations</strong> : vous prêtez à un État ou à une entreprise qui s'engage à vous verser des intérêts puis à vous rembourser à l'échéance. Le risque dépend de la solidité de l'émetteur.</li>
<li><strong>Les actions</strong> : vous achetez une part du capital d'une entreprise. Vous participez aux bénéfices (dividendes) et à la hausse éventuelle de la valeur, mais vous supportez aussi les baisses.</li>
</ul>
<h3>En pratique</h3>
<p>Dans l'espace UEMOA, la Bourse Régionale des Valeurs Mobilières (BRVM), basée à Abidjan, permet d'acheter des actions et des obligations par l'intermédiaire de sociétés de gestion et d'intermédiation agréées.</p>
<h3>Les fonds</h3>
<p>Un fonds de placement rassemble l'argent de nombreux épargnants et l'investit dans un panier de titres, ce qui donne accès à la diversification avec de petites sommes.</p>`,
        },
        {
          title: "Immobilier et autres placements réels",
          html: `<h3>L'immobilier</h3>
<p>Acheter un terrain, un logement ou un local à louer est un placement très répandu. Ses avantages : un bien tangible, des revenus locatifs possibles, une valeur souvent soutenue à long terme. Ses limites :</p>
<ul>
<li>Un capital de départ important.</li>
<li>Une faible liquidité : vendre peut prendre des mois.</li>
<li>Des frais (entretien, taxes, vacance locative) et des risques juridiques si les titres de propriété ne sont pas sécurisés.</li>
</ul>
<h3>Rentabilité locative brute</h3>
<p>Elle se calcule ainsi : loyer annuel divisé par le prix d'achat. Un bien acheté 20 000 000 et loué 1 800 000 par an offre une rentabilité brute de 9 %. Pour la rentabilité nette, il faut retirer les charges.</p>
<h3>Placer dans son propre projet</h3>
<p>Financer son activité (matériel, stock, formation) est aussi un investissement, avec un risque de concentration : ne mettez pas toutes vos économies dans une seule affaire.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que représente une action ?",
          ["Un prêt à une entreprise", "Un dépôt bancaire", "Une part du capital d'une entreprise", "Une assurance"],
          2,
        ),
        sc(
          "Un bien acheté 10 000 000 et loué 800 000 par an a une rentabilité brute de :",
          ["8 %", "80 %", "1,25 %", "12 %"],
          0,
        ),
        mc(
          "Quelles sont des limites de l'immobilier ? (plusieurs réponses)",
          ["Un capital de départ souvent élevé", "Une liquidité faible", "Une vente toujours immédiate", "Des frais d'entretien et de taxes"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Construire et protéger son portefeuille",
      description: "Diversifier, investir régulièrement et éviter les pièges.",
      minutes: 90,
      lessons: [
        {
          title: "Diversification et investissement régulier",
          html: `<h3>Ne pas mettre tous ses œufs dans le même panier</h3>
<p>La <strong>diversification</strong> consiste à répartir son argent entre plusieurs placements, secteurs et zones géographiques. Quand l'un baisse, un autre peut tenir bon : le risque global diminue sans supprimer le potentiel de gain.</p>
<h3>L'allocation d'actifs</h3>
<p>Elle dépend de votre <strong>profil</strong> : horizon, tolérance à la perte, stabilité des revenus. Un profil prudent privilégie l'épargne et les obligations ; un profil dynamique accepte une part plus forte d'actions.</p>
<h3>Investir régulièrement</h3>
<p>Plutôt que de placer une grosse somme à un moment précis, vous pouvez investir un montant fixe chaque mois. Vous achetez davantage quand les prix sont bas et moins quand ils sont hauts, ce qui lisse votre prix moyen d'achat et limite le stress de choisir le « bon moment ».</p>
<h3>Les frais</h3>
<p>Des frais annuels de 3 % au lieu de 1 % réduisent fortement le résultat sur dix ans. Comparez toujours les frais avant de souscrire.</p>`,
        },
        {
          title: "Reconnaître les arnaques financières",
          html: `<h3>Les signaux d'alerte</h3>
<p>Les arnaques d'investissement se ressemblent. Méfiez-vous si l'on vous propose :</p>
<ul>
<li><strong>Des rendements garantis et très élevés</strong> (par exemple 20 % par mois).</li>
<li><strong>Une pression pour décider vite</strong> : « offre valable aujourd'hui seulement ».</li>
<li><strong>Des gains payés grâce au parrainage</strong> plutôt qu'à une activité réelle.</li>
<li><strong>Un manque de transparence</strong> sur l'activité, les dirigeants ou l'autorisation officielle.</li>
</ul>
<h3>Le schéma de Ponzi</h3>
<p>Les anciens investisseurs sont payés avec l'argent des nouveaux, sans activité réelle. Le système s'effondre dès que les entrées ralentissent.</p>
<h3>Réflexes de protection</h3>
<ol>
<li>Vérifiez que l'intermédiaire est agréé auprès de l'autorité de régulation.</li>
<li>Demandez des documents écrits et lisez-les.</li>
<li>Ne placez jamais d'argent dont vous avez besoin à court terme.</li>
<li>Prenez du temps et consultez une personne indépendante.</li>
</ol>`,
        },
      ],
      quiz: [
        sc(
          "Que vise la diversification ?",
          ["Supprimer tout risque", "Réduire le risque global en répartissant l'argent", "Augmenter les frais", "Placer sur un seul titre"],
          1,
        ),
        sc(
          "Quel est un signal d'alerte typique d'une arnaque ?",
          ["Un agrément officiel vérifiable", "Un contrat détaillé", "Un rendement garanti et très élevé", "Des frais clairement affichés"],
          2,
        ),
        vf(
          "Dans un schéma de Ponzi, les anciens investisseurs sont payés avec l'argent des nouveaux.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Qu'est-ce que le rendement réel approximatif ?",
      ["Le rendement affiché moins l'inflation", "Le rendement affiché plus l'inflation", "Le capital investi", "Le montant des frais"],
      0,
    ),
    sc(
      "Que reçoit un obligataire en principe ?",
      ["Une part du capital de l'entreprise", "Des intérêts puis le remboursement à l'échéance", "Un bien immobilier", "Une assurance-vie"],
      1,
    ),
    mc(
      "Quelles formes de risque existent ? (plusieurs réponses)",
      ["Risque de perte en capital", "Risque de liquidité", "Risque de défaut", "Risque de rendement garanti"],
      [0, 1, 2],
    ),
    sc(
      "À quoi sert la BRVM ?",
      ["À émettre la monnaie", "À échanger des actions et des obligations", "À collecter les impôts", "À fixer les prix des loyers"],
      1,
    ),
    vf(
      "Un rendement élevé et garanti à court terme est un signe de sérieux.",
      false,
      "C'est au contraire un signal d'alerte classique.",
    ),
    sc(
      "Pourquoi investir un montant fixe chaque mois ?",
      ["Pour garantir un gain", "Pour lisser le prix moyen d'achat", "Pour éviter tous les frais", "Pour éliminer l'inflation"],
      1,
    ),
    sc(
      "Quel profil convient à un argent nécessaire dans 12 mois ?",
      ["Des placements sûrs et disponibles", "Des actions uniquement", "Un seul projet risqué", "Une cryptomonnaie spéculative"],
      0,
    ),
    vf("Les frais annuels d'un placement influencent fortement son résultat à long terme.", true),
  ],
};

const PETITE_ENTREPRISE: SeedCourse = {
  title: "Gérer une petite entreprise au quotidien",
  subtitle: "Prix, marges, stocks, organisation : les réflexes de gestion d'un patron de TPE",
  description:
    "Une formation très opérationnelle pour dirigeants de petits commerces et de services : calculer ses marges, fixer ses prix, suivre ses stocks, séparer finances personnelles et professionnelles et se tenir à jour de ses obligations.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 240,
  price: 12500,
  objectives: [
    "Calculer un prix de revient, une marge et un prix de vente",
    "Déterminer son seuil de rentabilité",
    "Construire un tableau de bord simple et le suivre chaque semaine",
    "Gérer ses stocks pour éviter ruptures et surstocks",
    "Séparer les finances de l'entreprise de celles du dirigeant",
    "Organiser ses obligations administratives",
  ],
  requirements: ["Gérer ou projeter de gérer une petite activité", "Savoir faire des pourcentages"],
  modules: [
    {
      title: "Piloter par les chiffres",
      description: "Marges, prix et seuil de rentabilité.",
      minutes: 85,
      lessons: [
        {
          title: "Prix de revient, marge et prix de vente",
          html: `<h3>Connaître ce que coûte un produit</h3>
<p>Le <strong>prix de revient</strong> d'un produit regroupe tout ce qu'il coûte : achat ou matières, transport, emballage, et une part des frais généraux (loyer, électricité, salaires).</p>
<h3>Marge et pourcentages</h3>
<ul>
<li><strong>Marge</strong> = prix de vente hors taxes - coût d'achat.</li>
<li><strong>Taux de marge</strong> = marge / coût d'achat.</li>
<li><strong>Taux de marque</strong> = marge / prix de vente.</li>
</ul>
<p><strong>Exemple :</strong> un article acheté 6 000 et vendu 10 000 dégage une marge de 4 000. Taux de marge : 66,7 %. Taux de marque : 40 %.</p>
<h3>Fixer son prix</h3>
<ol>
<li>Calculez le prix de revient complet.</li>
<li>Ajoutez la marge nécessaire pour couvrir vos charges et dégager un bénéfice.</li>
<li>Comparez avec les prix de la concurrence et la valeur perçue par le client.</li>
</ol>
<p>Fixer son prix uniquement en copiant un concurrent est risqué : ses coûts ne sont pas les vôtres.</p>`,
        },
        {
          title: "Le seuil de rentabilité",
          html: `<h3>À partir de quand gagne-t-on de l'argent ?</h3>
<p>Le seuil de rentabilité est le chiffre d'affaires pour lequel l'entreprise ne perd ni ne gagne : le résultat est nul.</p>
<h3>Charges fixes et charges variables</h3>
<ul>
<li><strong>Charges fixes</strong> : indépendantes du niveau d'activité (loyer, assurance, salaires fixes).</li>
<li><strong>Charges variables</strong> : proportionnelles aux ventes (achats de marchandises, emballages, commissions).</li>
</ul>
<h3>La formule</h3>
<p>Seuil de rentabilité = charges fixes / taux de marge sur coûts variables.</p>
<p><strong>Exemple :</strong> un commerce a 600 000 de charges fixes par mois. Sur 100 de ventes, il dépense 60 en achats : le taux de marge sur coûts variables est de 40 %. Seuil : 600 000 / 0,40 = <strong>1 500 000</strong> de ventes par mois.</p>
<h3>Utilité</h3>
<p>Ce chiffre indique votre objectif minimum de ventes et montre l'effet d'une baisse de prix ou d'une hausse de loyer sur votre équilibre.</p>`,
        },
      ],
      quiz: [
        sc(
          "Un article acheté 8 000 est vendu 12 000. Quelle est la marge ?",
          ["2 000", "4 000", "8 000", "12 000"],
          1,
        ),
        sc(
          "Charges fixes de 300 000 et taux de marge sur coûts variables de 50 % : quel est le seuil de rentabilité ?",
          ["150 000", "300 000", "600 000", "1 500 000"],
          2,
        ),
        vf("Le loyer est en général une charge fixe.", true),
      ],
    },
    {
      title: "Organiser l'activité",
      description: "Stocks, suivi hebdomadaire et séparation des comptes.",
      minutes: 80,
      lessons: [
        {
          title: "Gérer ses stocks",
          html: `<h3>Un stock, c'est de l'argent immobilisé</h3>
<p>Trop de stock bloque la trésorerie et expose aux produits périmés, abîmés ou démodés. Trop peu entraîne des ruptures et des clients déçus. Il faut trouver l'équilibre.</p>
<h3>Les bonnes pratiques</h3>
<ul>
<li><strong>Inventorier régulièrement</strong> : un comptage physique mensuel permet de détecter pertes et vols.</li>
<li><strong>Tenir une fiche par produit</strong> avec entrées, sorties et stock restant.</li>
<li><strong>Définir un stock minimum</strong> : en dessous, on recommande.</li>
<li><strong>Sortir d'abord les produits les plus anciens</strong> (méthode « premier entré, premier sorti »), surtout pour les denrées périssables.</li>
</ul>
<h3>Quand commander ?</h3>
<p>Le stock minimum doit couvrir les ventes pendant le délai de livraison du fournisseur. Si vous vendez 10 unités par jour et que la livraison prend 5 jours, commandez avant d'atteindre 50 unités, plus une petite marge de sécurité.</p>
<p>Repérez aussi les produits qui ne se vendent plus et soldez-les plutôt que de les laisser dormir.</p>`,
        },
        {
          title: "Tableau de bord et séparation des comptes",
          html: `<h3>Un tableau de bord simple</h3>
<p>Quelques indicateurs suivis chaque semaine suffisent :</p>
<ul>
<li>Le chiffre d'affaires de la semaine.</li>
<li>La marge réalisée.</li>
<li>Le solde de trésorerie.</li>
<li>Les créances clients en retard.</li>
<li>Le niveau des produits clés en stock.</li>
</ul>
<p>Prenez 30 minutes fixes chaque semaine pour les mettre à jour et décider d'une action.</p>
<h3>Séparer l'entreprise et le dirigeant</h3>
<p>Mélanger l'argent de l'entreprise et son argent personnel est l'erreur la plus fréquente. Elle empêche de savoir si l'activité est rentable.</p>
<ol>
<li>Ouvrez un compte (bancaire ou mobile money) réservé à l'activité.</li>
<li>Fixez-vous une <strong>rémunération régulière</strong>, virée à date fixe.</li>
<li>Notez tout prélèvement exceptionnel.</li>
<li>Conservez toutes les pièces justificatives.</li>
</ol>
<p>Cette discipline protège aussi le dirigeant : en cas de contrôle ou de demande de crédit, des comptes clairs prouvent le sérieux de l'activité.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel est le risque d'un stock trop élevé ?",
          ["Une trésorerie immobilisée", "Un manque de clients", "Un prix trop bas", "Une meilleure marge"],
          0,
        ),
        sc(
          "Vous vendez 8 unités par jour et le fournisseur livre en 4 jours. Quel est le stock minimum de base ?",
          ["4", "12", "32", "80"],
          2,
          "8 unités par jour multipliées par 4 jours de délai.",
        ),
        mc(
          "Quelles pratiques facilitent la séparation entre entreprise et dirigeant ? (plusieurs réponses)",
          ["Un compte réservé à l'activité", "Une rémunération régulière", "Payer ses dépenses personnelles avec la caisse", "Conserver les justificatifs"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Développer et sécuriser l'activité",
      description: "Fidéliser, respecter ses obligations et gérer les risques.",
      minutes: 75,
      lessons: [
        {
          title: "Fidéliser sa clientèle",
          html: `<h3>Garder coûte moins cher que conquérir</h3>
<p>Un client satisfait revient et recommande. Fidéliser demande en général moins d'efforts que d'attirer un nouveau client.</p>
<h3>Actions simples et efficaces</h3>
<ul>
<li><strong>Connaître ses clients</strong> : notez noms, numéros, préférences et dates d'achat.</li>
<li><strong>Soigner l'accueil</strong> et le service après-vente.</li>
<li><strong>Récompenser la fidélité</strong> : carte de fidélité, remise après plusieurs achats, avantage aux clients réguliers.</li>
<li><strong>Rester en contact</strong> par message pour les nouveautés ou les promotions.</li>
<li><strong>Demander des avis</strong> et traiter rapidement les réclamations.</li>
</ul>
<h3>Mesurer</h3>
<p>Suivez le taux de clients qui reviennent et le montant moyen par achat. Si 30 clients sur 100 reviennent dans le mois, essayez d'en faire revenir 35 grâce à une action ciblée.</p>
<p>Un client mécontent bien traité devient souvent plus fidèle qu'un client qui n'a jamais eu de problème.</p>`,
        },
        {
          title: "Obligations et risques de la petite entreprise",
          html: `<h3>Rester en règle</h3>
<p>Une activité formalisée inspire confiance aux banques, aux clients et aux partenaires, et ouvre l'accès aux financements. Les obligations varient selon le pays et le statut juridique, mais on retrouve souvent :</p>
<ul>
<li>L'immatriculation de l'entreprise et les autorisations nécessaires.</li>
<li>La tenue d'une comptabilité adaptée à la taille de l'activité.</li>
<li>Les déclarations et paiements des impôts et des cotisations sociales aux dates prévues.</li>
<li>Les contrats de travail et la déclaration des salariés.</li>
</ul>
<p>Un calendrier des échéances évite pénalités et mauvaises surprises. Rapprochez-vous d'un expert-comptable ou d'un centre de gestion pour vérifier vos obligations locales.</p>
<h3>Anticiper les risques</h3>
<ol>
<li>Assurez les locaux et le matériel quand c'est possible.</li>
<li>Évitez de dépendre d'un seul client ou d'un seul fournisseur.</li>
<li>Constituez une réserve pour les mois difficiles.</li>
<li>Sauvegardez vos données et vos documents importants.</li>
</ol>`,
        },
      ],
      quiz: [
        sc(
          "Pourquoi fidéliser ses clients ?",
          ["C'est toujours plus coûteux que d'en attirer de nouveaux", "Cela coûte généralement moins cher que conquérir de nouveaux clients", "Cela évite de tenir une comptabilité", "Cela remplace le stock"],
          1,
        ),
        sc(
          "Quel est un risque de dépendre d'un seul client ?",
          ["Une baisse de charges", "Une activité fortement menacée s'il part", "Un meilleur prix", "Aucun risque"],
          1,
        ),
        vf("Un calendrier des échéances fiscales et sociales aide à éviter des pénalités.", true),
      ],
    },
  ],
  exam: [
    sc(
      "Que comprend le prix de revient d'un produit ?",
      ["Seulement le prix d'achat", "Tous les coûts liés au produit, y compris une part des frais généraux", "Uniquement le transport", "Le bénéfice espéré"],
      1,
    ),
    sc(
      "Un produit acheté 5 000 est vendu 8 000. Quel est le taux de marque ?",
      ["37,5 %", "60 %", "3 000 %", "62,5 %"],
      0,
      "Marge de 3 000 divisée par le prix de vente de 8 000.",
    ),
    mc(
      "Lesquels sont des exemples de charges variables ? (plusieurs réponses)",
      ["Achats de marchandises", "Loyer", "Emballages", "Commissions sur les ventes"],
      [0, 2, 3],
    ),
    sc(
      "Charges fixes de 450 000 et taux de marge sur coûts variables de 30 % : seuil de rentabilité ?",
      ["135 000", "1 350 000", "1 500 000", "450 000"],
      2,
      "450 000 divisé par 0,30.",
    ),
    vf(
      "Mélanger les finances de l'entreprise et les finances personnelles facilite le pilotage.",
      false,
      "Cela empêche de savoir si l'activité est réellement rentable.",
    ),
    sc(
      "À quoi sert un stock minimum ?",
      ["À déclencher une nouvelle commande avant la rupture", "À augmenter les impôts", "À vendre plus cher", "À réduire le nombre de clients"],
      0,
    ),
    sc(
      "Quelle fréquence de suivi du tableau de bord est recommandée dans le cours ?",
      ["Une fois par an", "Chaque semaine", "Jamais", "Tous les dix ans"],
      1,
    ),
    vf("Un client mécontent dont la réclamation est bien traitée peut devenir fidèle.", true),
  ],
};

const PROSPECTION_B2B: SeedCourse = {
  title: "Prospection et vente B2B",
  subtitle: "Trouver, qualifier et convaincre des clients entreprises avec une méthode reproductible",
  description:
    "Maîtrisez le cycle de vente B2B : définir sa cible, prospecter par téléphone, e-mail et réseaux, mener un entretien de découverte structuré, présenter une proposition solide et suivre son pipeline commercial.",
  category: "Vente et négociation",
  level: "intermediate",
  minutes: 270,
  price: 30000,
  compareAtPrice: 40000,
  objectives: [
    "Définir son client idéal et ses critères de qualification",
    "Construire un message de prospection court et pertinent",
    "Mener un entretien de découverte avec la méthode SPIN",
    "Rédiger une proposition commerciale centrée sur les bénéfices",
    "Suivre un pipeline et calculer ses taux de conversion",
  ],
  requirements: ["Avoir une offre de produit ou de service à vendre", "Aisance de base à l'oral et à l'écrit"],
  modules: [
    {
      title: "Cibler et prospecter",
      description: "Définir son client idéal et le contacter efficacement.",
      minutes: 90,
      lessons: [
        {
          title: "Définir son client idéal et qualifier",
          html: `<h3>Vendre à qui, et pourquoi ?</h3>
<p>En B2B (business to business), vous vendez à des entreprises. Les décisions impliquent souvent plusieurs personnes, un budget et un cycle plus long qu'en vente aux particuliers. Il faut donc cibler précisément.</p>
<h3>Le profil de client idéal</h3>
<p>Décrivez l'entreprise qui tire le plus de valeur de votre offre : secteur, taille, zone géographique, problème à résoudre, niveau de maturité. Partez de vos meilleurs clients actuels : qu'ont-ils en commun ?</p>
<h3>Qualifier un prospect avec BANT</h3>
<ul>
<li><strong>Budget</strong> : dispose-t-il des moyens d'acheter ?</li>
<li><strong>Autorité</strong> (Authority) : parlez-vous au décideur ou à un influenceur ?</li>
<li><strong>Besoin</strong> (Need) : le problème est-il réel et prioritaire ?</li>
<li><strong>Délai</strong> (Timing) : quand veut-il agir ?</li>
</ul>
<p>Qualifier tôt évite de perdre du temps sur des prospects qui n'achèteront pas.</p>`,
        },
        {
          title: "Les canaux de prospection",
          html: `<h3>Combiner plusieurs canaux</h3>
<ul>
<li><strong>Le téléphone</strong> : direct, il permet de qualifier en quelques minutes.</li>
<li><strong>L'e-mail</strong> : discret, il se personnalise et se mesure.</li>
<li><strong>Les réseaux professionnels</strong> comme LinkedIn : on repère les décideurs et on crée le contact.</li>
<li><strong>Le réseau et les recommandations</strong> : les contacts les plus chaleureux.</li>
<li><strong>Les salons et événements</strong> : rencontres physiques à fort potentiel.</li>
</ul>
<h3>Un bon message de prospection</h3>
<ol>
<li><strong>Une accroche personnalisée</strong> : montrez que vous connaissez l'entreprise.</li>
<li><strong>Un problème</strong> probable pour ce type de client.</li>
<li><strong>Une preuve</strong> : un résultat obtenu pour un client comparable.</li>
<li><strong>Un appel à l'action simple</strong> : un échange de 15 minutes.</li>
</ol>
<p>Restez bref : quelques lignes suffisent. Relancez poliment deux ou trois fois à quelques jours d'intervalle, car la plupart des réponses viennent après la relance.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie le « A » de BANT ?",
          ["Argent", "Autorité (le pouvoir de décider)", "Achat", "Accord"],
          1,
        ),
        sc(
          "Quel élément ne fait PAS partie d'un bon message de prospection ?",
          ["Une accroche personnalisée", "Une preuve ou un résultat", "Un long texte de dix paragraphes sur son entreprise", "Un appel à l'action simple"],
          2,
        ),
        vf("En B2B, la décision d'achat implique souvent plusieurs personnes.", true),
      ],
    },
    {
      title: "Découvrir, proposer, conclure",
      description: "Mener l'entretien, présenter l'offre et traiter les objections.",
      minutes: 90,
      lessons: [
        {
          title: "L'entretien de découverte avec la méthode SPIN",
          html: `<h3>Écouter avant de proposer</h3>
<p>Les meilleurs vendeurs posent plus de questions qu'ils n'en répondent. La méthode SPIN structure l'entretien en quatre types de questions.</p>
<ul>
<li><strong>Situation</strong> : comprendre le contexte. « Comment gérez-vous aujourd'hui vos livraisons ? »</li>
<li><strong>Problème</strong> : faire apparaître les difficultés. « Qu'est-ce qui vous pose le plus de difficultés dans ce processus ? »</li>
<li><strong>Implication</strong> : mesurer les conséquences. « Que coûtent ces retards chaque mois ? »</li>
<li><strong>Besoin de solution</strong> : faire exprimer la valeur. « Que changerait pour vous une livraison fiable à 24 heures ? »</li>
</ul>
<h3>Conseils</h3>
<ol>
<li>Préparez vos questions après avoir étudié l'entreprise.</li>
<li>Limitez les questions de situation : elles se préparent avant le rendez-vous.</li>
<li>Reformulez pour montrer que vous avez compris.</li>
<li>Prenez des notes et confirmez les priorités avant de présenter une solution.</li>
</ol>`,
        },
        {
          title: "Proposition, objections et conclusion",
          html: `<h3>La proposition commerciale</h3>
<p>Elle reprend le problème exprimé par le client, présente votre solution, quantifie les bénéfices, indique le prix, les délais et les conditions. Elle doit être claire : le décideur doit pouvoir la comprendre en quelques minutes.</p>
<h3>Répondre aux objections</h3>
<ol>
<li><strong>Écoutez</strong> jusqu'au bout sans interrompre.</li>
<li><strong>Reformulez</strong> l'objection pour confirmer.</li>
<li><strong>Questionnez</strong> pour trouver la vraie raison (« Quand vous dites trop cher, par rapport à quoi ? »).</li>
<li><strong>Répondez</strong> avec des faits, des preuves ou des références clients.</li>
</ol>
<h3>Conclure et suivre</h3>
<ul>
<li>Proposez une prochaine étape précise, datée.</li>
<li>Relancez si le client ne répond pas dans le délai convenu.</li>
<li>Après la vente, confirmez les modalités par écrit et vérifiez la satisfaction : c'est la base des recommandations.</li>
</ul>
<p>Une objection n'est pas un refus : c'est souvent une demande d'information supplémentaire.</p>`,
        },
      ],
      quiz: [
        sc(
          "Dans SPIN, quel type de question vise à mesurer les conséquences d'un problème ?",
          ["Situation", "Problème", "Implication", "Conclusion"],
          2,
        ),
        sc(
          "Que faire face à une objection de prix ?",
          ["Baisser immédiatement le prix", "Ignorer l'objection", "Écouter, reformuler puis questionner pour comprendre", "Mettre fin à l'entretien"],
          2,
        ),
        mc(
          "Que contient une bonne proposition commerciale ? (plusieurs réponses)",
          ["Le problème exprimé par le client", "Les bénéfices chiffrés", "Le prix et les délais", "Uniquement le logo de l'entreprise"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Piloter son pipeline",
      description: "Suivre les opportunités et mesurer sa performance.",
      minutes: 90,
      lessons: [
        {
          title: "Le pipeline commercial",
          html: `<h3>Visualiser ses opportunités</h3>
<p>Le pipeline est la liste de toutes vos opportunités classées par étape : prospect identifié, premier contact, entretien de découverte, proposition envoyée, négociation, gagné ou perdu.</p>
<h3>Pourquoi le tenir à jour ?</h3>
<ul>
<li>Savoir où concentrer ses efforts.</li>
<li>Repérer les opportunités qui stagnent.</li>
<li>Prévoir ses ventes des prochains mois.</li>
</ul>
<h3>Un outil adapté</h3>
<p>Un tableur peut suffire au début ; un CRM (outil de gestion de la relation client) devient utile quand le volume augmente. Pour chaque opportunité, notez : contact, montant estimé, étape, prochaine action et date.</p>
<h3>La règle d'or</h3>
<p>Aucune opportunité ne doit rester sans prochaine action datée. Un prospect oublié est un prospect perdu.</p>
<p>Réservez un créneau fixe chaque semaine pour passer en revue l'ensemble du pipeline et décider des relances.</p>`,
        },
        {
          title: "Mesurer et améliorer ses résultats",
          html: `<h3>Les indicateurs clés</h3>
<ul>
<li><strong>Le nombre de contacts</strong> réalisés par semaine.</li>
<li><strong>Le taux de conversion</strong> entre chaque étape : nombre de rendez-vous obtenus / nombre de contacts, puis nombre de ventes / nombre de propositions.</li>
<li><strong>Le panier moyen</strong> : montant moyen d'une vente.</li>
<li><strong>La durée du cycle de vente</strong>.</li>
</ul>
<h3>Exemple de calcul</h3>
<p>Sur un mois : 100 contacts, 20 rendez-vous, 8 propositions, 2 ventes. Le taux de conversion global est de 2 %. Pour obtenir 4 ventes, il faudrait environ 200 contacts, ou améliorer le taux de conversion.</p>
<h3>Améliorer</h3>
<ol>
<li>Repérez l'étape où vous perdez le plus de prospects.</li>
<li>Testez un changement à la fois (message, argumentaire, horaire d'appel).</li>
<li>Comparez les résultats sur plusieurs semaines.</li>
</ol>
<p>Analysez aussi les ventes perdues : une raison récurrente révèle un point à corriger dans l'offre ou le discours.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle règle s'applique à chaque opportunité du pipeline ?",
          ["Elle doit avoir une prochaine action datée", "Elle doit rester inchangée", "Elle doit être supprimée après un mois", "Elle doit être confiée à un stagiaire"],
          0,
        ),
        sc(
          "100 contacts donnent 25 rendez-vous. Quel est le taux de conversion ?",
          ["4 %", "25 %", "75 %", "2,5 %"],
          1,
        ),
        vf("Analyser les ventes perdues peut révéler des points à améliorer.", true),
      ],
    },
  ],
  exam: [
    sc(
      "En B2B, à qui vend-on principalement ?",
      ["Aux particuliers", "Aux entreprises et organisations", "Uniquement à l'État", "Aux seuls investisseurs"],
      1,
    ),
    mc(
      "Quels critères composent le BANT ? (plusieurs réponses)",
      ["Budget", "Autorité", "Besoin", "Bonus"],
      [0, 1, 2],
    ),
    sc(
      "Quelle est la fonction d'une question « Situation » en SPIN ?",
      ["Comprendre le contexte du prospect", "Conclure la vente", "Baisser le prix", "Terminer le rendez-vous"],
      0,
    ),
    sc(
      "Que faire après plusieurs jours sans réponse à une proposition ?",
      ["Abandonner immédiatement", "Relancer poliment", "Doubler le prix", "Supprimer le contact"],
      1,
    ),
    vf(
      "Une objection est toujours un refus définitif de la part du prospect.",
      false,
      "C'est souvent une demande d'information supplémentaire.",
    ),
    sc(
      "Sur 50 propositions, 10 ventes sont conclues. Quel est le taux de transformation des propositions ?",
      ["5 %", "10 %", "20 %", "50 %"],
      2,
    ),
    sc(
      "Que contient une accroche de prospection efficace ?",
      ["Un message identique pour tous", "Un élément personnalisé sur l'entreprise ciblée", "Une longue présentation", "Aucun appel à l'action"],
      1,
    ),
    vf("Le pipeline sert notamment à repérer les opportunités qui stagnent.", true),
  ],
};

const BOUTIQUE_EN_LIGNE: SeedCourse = {
  title: "Lancer sa boutique en ligne",
  subtitle: "Du choix des produits aux premières commandes : paiement, livraison et fiches produit",
  description:
    "Suivez toutes les étapes pour ouvrir une boutique en ligne rentable : choisir une niche et des produits, construire des fiches qui convertissent, proposer des moyens de paiement adaptés, organiser la livraison et analyser ses indicateurs clés.",
  category: "Marketing",
  level: "beginner",
  minutes: 300,
  price: 20000,
  objectives: [
    "Choisir une niche et valider la demande avant d'investir",
    "Rédiger des fiches produit claires et persuasives",
    "Proposer des moyens de paiement adaptés à ses clients",
    "Organiser la livraison et la gestion des retours",
    "Calculer le taux de conversion et le panier moyen",
  ],
  requirements: ["Un accès à internet et à un ordinateur ou smartphone", "Une idée de produits à vendre"],
  modules: [
    {
      title: "Choisir son marché et ses produits",
      description: "Valider une niche et sélectionner une offre rentable.",
      minutes: 95,
      lessons: [
        {
          title: "Choisir sa niche et valider la demande",
          html: `<h3>Mieux vaut cibler que tout vendre</h3>
<p>Une boutique généraliste est difficile à faire connaître. Une <strong>niche</strong> est un segment précis de clientèle avec un besoin identifié : produits de beauté naturels, accessoires pour téléphones, fournitures scolaires, mode africaine contemporaine.</p>
<h3>Critères d'une bonne niche</h3>
<ul>
<li>Une demande réelle et régulière.</li>
<li>Une marge suffisante après achat, livraison et publicité.</li>
<li>Un produit facile à expédier : léger, peu fragile.</li>
<li>Une passion ou une connaissance du sujet de votre part.</li>
</ul>
<h3>Valider avant d'investir</h3>
<ol>
<li>Observez les recherches et les discussions sur les réseaux sociaux.</li>
<li>Étudiez 5 concurrents : prix, avis, points faibles.</li>
<li>Proposez le produit à un petit groupe (précommande, message à vos contacts).</li>
<li>Commencez avec un petit stock ou sans stock avant de grossir.</li>
</ol>
<p>Si personne n'est prêt à payer, mieux vaut le savoir avant d'avoir acheté 500 articles.</p>`,
        },
        {
          title: "Sourcer et calculer sa rentabilité",
          html: `<h3>Trouver des fournisseurs fiables</h3>
<p>Vous pouvez fabriquer, acheter à des grossistes locaux, importer ou travailler avec des artisans. Pour chaque fournisseur, comparez le prix, le délai, la qualité et la quantité minimale de commande. Commandez toujours un échantillon avant un gros achat.</p>
<h3>Calculer la marge réelle</h3>
<p>Marge unitaire = prix de vente - coût d'achat - frais de livraison - frais de paiement - part de publicité.</p>
<p><strong>Exemple :</strong> un sac vendu 15 000, acheté 7 000, avec 1 500 de livraison offerte, 300 de frais de paiement et 2 000 de publicité par vente. Marge réelle : 15 000 - 7 000 - 1 500 - 300 - 2 000 = <strong>4 200</strong>.</p>
<h3>Points de vigilance</h3>
<ul>
<li>Ne comptez pas uniquement sur le prix d'achat.</li>
<li>Prévoyez le coût des retours et des produits défectueux.</li>
<li>Vérifiez les règles douanières si vous importez.</li>
</ul>
<p>Une marge trop faible ne laisse aucune place à l'erreur ni à la croissance.</p>`,
        },
      ],
      quiz: [
        sc(
          "Qu'est-ce qu'une niche en e-commerce ?",
          ["Un segment précis de clientèle avec un besoin identifié", "Un type de livraison", "Un mode de paiement", "Une marque mondiale"],
          0,
        ),
        sc(
          "Que faire avant un gros achat chez un nouveau fournisseur ?",
          ["Acheter le maximum", "Commander un échantillon", "Annuler le projet", "Payer d'avance en totalité"],
          1,
        ),
        mc(
          "Quels coûts doit-on inclure pour calculer une marge réelle ? (plusieurs réponses)",
          ["Le coût d'achat", "La livraison", "Les frais de paiement", "Le prix de vente du concurrent"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Construire la boutique",
      description: "Plateforme, fiches produit et moyens de paiement.",
      minutes: 100,
      lessons: [
        {
          title: "Plateforme et fiches produit",
          html: `<h3>Choisir sa plateforme</h3>
<p>Plusieurs solutions existent : une plateforme de création de boutique (abonnement mensuel, mise en route rapide), un site sur mesure (plus flexible, plus coûteux) ou une place de marché. Pour débuter, privilégiez la simplicité, l'affichage sur mobile et la possibilité de brancher les paiements locaux.</p>
<h3>Une fiche produit qui convainc</h3>
<ul>
<li><strong>Des photos de qualité</strong> sous plusieurs angles, avec le produit en situation.</li>
<li><strong>Un titre précis</strong> avec le type de produit et ses caractéristiques.</li>
<li><strong>Une description orientée bénéfices</strong> : ce que le produit apporte, pas seulement ses caractéristiques.</li>
<li><strong>Les informations pratiques</strong> : dimensions, matières, tailles, délais.</li>
<li><strong>Le prix, la livraison et les retours</strong> visibles sans effort.</li>
<li><strong>Des avis clients</strong> dès que possible.</li>
</ul>
<p>Un client ne peut ni toucher ni essayer le produit : votre fiche doit répondre à toutes ses questions.</p>`,
        },
        {
          title: "Paiement et confiance",
          html: `<h3>Proposer des moyens de paiement adaptés</h3>
<p>La conversion dépend beaucoup des moyens de paiement offerts. En Afrique francophone, plusieurs options coexistent :</p>
<ul>
<li><strong>Le mobile money</strong> (Orange Money, MTN MoMo, Wave, Moov Money selon les pays).</li>
<li><strong>La carte bancaire</strong> via un prestataire de paiement en ligne.</li>
<li><strong>Le paiement à la livraison</strong>, qui rassure mais expose aux refus de colis.</li>
</ul>
<p>Offrir deux ou trois options suffit souvent, à condition qu'elles correspondent à vos clients.</p>
<h3>Inspirer confiance</h3>
<ol>
<li>Affichez vos coordonnées, votre adresse et un numéro joignable.</li>
<li>Publiez des conditions générales de vente, des mentions légales et une politique de retour.</li>
<li>Répondez vite sur WhatsApp ou par téléphone.</li>
<li>Utilisez le protocole sécurisé HTTPS sur tout le site.</li>
</ol>
<p>Un site sans mentions légales ni contact visible pousse beaucoup de visiteurs à abandonner leur panier.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que doit mettre en avant une description de produit performante ?",
          ["Uniquement les caractéristiques techniques", "Les bénéfices pour le client", "Le nom du fournisseur", "Des termes très techniques"],
          1,
        ),
        sc(
          "Quel moyen de paiement rassure les clients mais peut entraîner des refus de colis ?",
          ["Le paiement à la livraison", "Le mobile money", "La carte bancaire", "Le virement bancaire"],
          0,
        ),
        vf("Afficher des coordonnées et des conditions de vente claires augmente la confiance.", true),
      ],
    },
    {
      title: "Livrer et développer les ventes",
      description: "Logistique, retours et indicateurs de performance.",
      minutes: 105,
      lessons: [
        {
          title: "Livraison et retours",
          html: `<h3>La livraison fait partie de l'expérience</h3>
<p>Les délais, les coûts et la fiabilité de la livraison pèsent lourd sur la décision d'achat. Annoncez des délais réalistes, que vous pouvez tenir.</p>
<h3>Options courantes</h3>
<ul>
<li><strong>Livreurs et coursiers locaux</strong> pour les zones urbaines.</li>
<li><strong>Entreprises de transport</strong> pour les envois entre villes.</li>
<li><strong>Retrait en point relais ou en boutique</strong> pour économiser les frais.</li>
</ul>
<h3>Bonnes pratiques</h3>
<ol>
<li>Emballez soigneusement : un produit abîmé annule votre marge.</li>
<li>Envoyez un message de confirmation et le suivi de la commande.</li>
<li>Confirmez l'adresse et le numéro de téléphone avant l'envoi.</li>
<li>Définissez une politique de retours claire : délais, état du produit, remboursement ou échange.</li>
</ol>
<h3>Livraison gratuite ?</h3>
<p>Elle augmente souvent les ventes, mais son coût doit être intégré au prix ou à un seuil minimum de panier, par exemple « livraison offerte à partir de 25 000 ».</p>`,
        },
        {
          title: "Mesurer et améliorer ses ventes",
          html: `<h3>Les indicateurs à suivre</h3>
<ul>
<li><strong>Le taux de conversion</strong> = nombre de commandes / nombre de visiteurs. Avec 2 000 visiteurs et 40 commandes, il est de 2 %.</li>
<li><strong>Le panier moyen</strong> = chiffre d'affaires / nombre de commandes.</li>
<li><strong>Le coût d'acquisition client</strong> = dépenses de publicité / nombre de nouveaux clients.</li>
<li><strong>Le taux d'abandon de panier</strong> : part des paniers non finalisés.</li>
</ul>
<h3>Faire grimper les ventes</h3>
<ol>
<li>Améliorez les pages qui perdent des visiteurs.</li>
<li>Proposez des produits complémentaires pour augmenter le panier moyen.</li>
<li>Relancez les paniers abandonnés par message.</li>
<li>Collectez des avis et des contacts pour fidéliser.</li>
</ol>
<h3>Le bon réflexe</h3>
<p>Un client acquis doit rapporter plus que son coût d'acquisition. Si vous dépensez 3 000 de publicité pour une marge de 2 500, chaque vente vous fait perdre de l'argent, sauf si le client revient acheter.</p>`,
        },
      ],
      quiz: [
        sc(
          "Avec 1 000 visiteurs et 30 commandes, quel est le taux de conversion ?",
          ["0,3 %", "3 %", "30 %", "33 %"],
          1,
        ),
        sc(
          "Comment calcule-t-on le panier moyen ?",
          ["Visiteurs / commandes", "Chiffre d'affaires / nombre de commandes", "Marge / visiteurs", "Publicité / commandes"],
          1,
        ),
        vf("Un emballage insuffisant peut effacer la marge d'une vente.", true),
      ],
    },
  ],
  exam: [
    sc(
      "Quel est l'intérêt de valider la demande avant d'investir ?",
      ["Éviter de stocker des produits que personne n'achètera", "Augmenter le prix", "Éviter les clients", "Supprimer la livraison"],
      0,
    ),
    sc(
      "Un produit se vend 10 000, coûte 5 000 à l'achat, 1 000 de livraison et 500 de publicité. Quelle est la marge ?",
      ["5 000", "3 500", "4 500", "2 500"],
      1,
    ),
    mc(
      "Quels éléments améliorent une fiche produit ? (plusieurs réponses)",
      ["Photos de qualité", "Informations pratiques claires", "Avis clients", "Absence de prix affiché"],
      [0, 1, 2],
    ),
    sc(
      "Quel indicateur mesure la part des visiteurs qui commandent ?",
      ["Le panier moyen", "Le taux de conversion", "Le coût d'acquisition", "Le stock"],
      1,
    ),
    vf(
      "Le mobile money peut être un moyen de paiement très utile dans de nombreux pays d'Afrique francophone.",
      true,
    ),
    sc(
      "Pourquoi publier des conditions de vente et une politique de retour ?",
      ["Pour augmenter les frais", "Pour rassurer les clients et clarifier les règles", "Pour cacher des informations", "Pour éviter les commandes"],
      1,
    ),
    sc(
      "Le coût d'acquisition client se calcule :",
      ["Publicité / nouveaux clients", "Commandes / visiteurs", "Marge / prix de vente", "Stock / commandes"],
      0,
    ),
    vf(
      "Un site sans contact visible ni mentions légales inspire autant confiance qu'un site complet.",
      false,
      "Le manque de transparence pousse de nombreux visiteurs à abandonner.",
    ),
  ],
};

const LIRE_UN_BILAN: SeedCourse = {
  title: "Lire un bilan et un compte de résultat",
  subtitle: "Analyser la santé financière d'une entreprise à partir de ses états financiers",
  description:
    "Apprenez à lire un bilan, un compte de résultat et à calculer les ratios essentiels : fonds de roulement, besoin en fonds de roulement, autonomie financière et rentabilité. Une formation d'analyse financière accessible, centrée sur l'interprétation.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 210,
  price: 0,
  objectives: [
    "Décrire la structure d'un bilan et d'un compte de résultat",
    "Calculer fonds de roulement, BFR et trésorerie nette",
    "Interpréter les principaux ratios de structure et de liquidité",
    "Lire les soldes intermédiaires de gestion",
    "Formuler un diagnostic financier simple",
  ],
  requirements: ["Notions de base de comptabilité (actif, passif, charges, produits)"],
  modules: [
    {
      title: "Comprendre le bilan",
      description: "Lire les deux côtés du bilan et leur équilibre.",
      minutes: 70,
      lessons: [
        {
          title: "La structure du bilan",
          html: `<h3>Ce que possède et ce que doit l'entreprise</h3>
<p>Le bilan présente, à une date donnée, les <strong>emplois</strong> (l'actif) et les <strong>ressources</strong> (le passif). Il est toujours équilibré : actif = passif.</p>
<h3>À l'actif</h3>
<ul>
<li><strong>L'actif immobilisé</strong> : biens durables (terrains, bâtiments, matériel, brevets).</li>
<li><strong>L'actif circulant</strong> : stocks et créances clients.</li>
<li><strong>La trésorerie-actif</strong> : disponibilités en banque et en caisse.</li>
</ul>
<h3>Au passif</h3>
<ul>
<li><strong>Les capitaux propres</strong> : capital apporté, réserves, résultat non distribué.</li>
<li><strong>Les dettes financières</strong> : emprunts à moyen et long terme.</li>
<li><strong>Le passif circulant</strong> : dettes fournisseurs, dettes fiscales et sociales.</li>
</ul>
<h3>Comment lire</h3>
<p>Regardez d'abord les grandes masses : l'entreprise est-elle lourde en immobilisations ? Finance-t-elle son activité par ses propres capitaux ou par des dettes ?</p>`,
        },
        {
          title: "Fonds de roulement, BFR et trésorerie",
          html: `<h3>Trois indicateurs liés</h3>
<p>Le <strong>fonds de roulement</strong> (FR) = ressources stables (capitaux propres + dettes financières) - actif immobilisé. Il mesure ce qui reste des ressources durables pour financer l'activité courante.</p>
<p>Le <strong>besoin en fonds de roulement</strong> (BFR) = stocks + créances clients - dettes d'exploitation (fournisseurs, dettes fiscales et sociales). Il représente l'argent nécessaire pour financer le décalage entre paiements et encaissements.</p>
<p>La <strong>trésorerie nette</strong> = FR - BFR.</p>
<h3>Exemple</h3>
<ul>
<li>Ressources stables : 50 000 000</li>
<li>Actif immobilisé : 35 000 000</li>
<li>FR : 15 000 000</li>
<li>BFR : 12 000 000</li>
<li>Trésorerie nette : 3 000 000</li>
</ul>
<h3>Interprétation</h3>
<p>Un FR supérieur au BFR donne une trésorerie positive. Si le BFR dépasse le FR, l'entreprise doit recourir à des crédits à court terme comme le découvert.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel élément appartient à l'actif circulant ?",
          ["Le capital social", "Les emprunts à long terme", "Les stocks", "Les réserves"],
          2,
        ),
        sc(
          "Ressources stables de 80 000 000 et actif immobilisé de 60 000 000 : quel est le fonds de roulement ?",
          ["140 000 000", "20 000 000", "60 000 000", "80 000 000"],
          1,
        ),
        vf("La trésorerie nette est égale au fonds de roulement moins le BFR.", true),
      ],
    },
    {
      title: "Comprendre le compte de résultat",
      description: "Les soldes intermédiaires et la formation du résultat.",
      minutes: 70,
      lessons: [
        {
          title: "Les soldes intermédiaires de gestion",
          html: `<h3>Où se crée la valeur ?</h3>
<p>Les soldes intermédiaires décomposent le résultat en étapes.</p>
<ol>
<li><strong>La marge commerciale</strong> : ventes de marchandises moins coût d'achat des marchandises vendues.</li>
<li><strong>La valeur ajoutée</strong> : production et marge, moins les consommations en provenance de tiers (matières, services extérieurs).</li>
<li><strong>L'excédent brut d'exploitation (EBE)</strong> : valeur ajoutée moins les impôts d'exploitation et les charges de personnel. Il mesure la performance de l'activité avant amortissements, frais financiers et impôt sur le résultat.</li>
<li><strong>Le résultat d'exploitation</strong> : EBE après dotations aux amortissements.</li>
<li><strong>Le résultat net</strong> : après charges et produits financiers, éléments exceptionnels et impôt.</li>
</ol>
<h3>Intérêt</h3>
<p>Une entreprise peut avoir une bonne marge et un mauvais résultat net si ses frais de personnel ou ses frais financiers sont trop lourds. Les soldes permettent de localiser le problème.</p>`,
        },
        {
          title: "Mesurer la rentabilité",
          html: `<h3>Des ratios pour comparer</h3>
<ul>
<li><strong>Taux de marge nette</strong> = résultat net / chiffre d'affaires. Avec 6 000 000 de résultat pour 120 000 000 de ventes : 5 %.</li>
<li><strong>Rentabilité des capitaux propres</strong> = résultat net / capitaux propres. Elle mesure ce que rapporte l'argent des associés.</li>
<li><strong>Rentabilité économique</strong> = résultat d'exploitation / actif total.</li>
</ul>
<h3>Comparer dans le temps et avec le secteur</h3>
<p>Un ratio isolé ne dit pas grand-chose. Comparez-le :</p>
<ul>
<li>à celui des années précédentes pour voir la tendance ;</li>
<li>à celui d'entreprises du même secteur ;</li>
<li>aux objectifs de l'entreprise.</li>
</ul>
<h3>Limites</h3>
<p>La comptabilité repose sur des conventions (amortissements, provisions) et ne mesure pas tout : qualité des équipes, image de marque, relations clients. Elle doit être complétée par une analyse qualitative.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que mesure l'EBE ?",
          ["Le résultat net après impôt", "La performance de l'activité avant amortissements, frais financiers et impôt", "Le montant des stocks", "Le capital social"],
          1,
        ),
        sc(
          "Résultat net de 3 000 000 pour un chiffre d'affaires de 60 000 000 : quel est le taux de marge nette ?",
          ["2 %", "5 %", "20 %", "50 %"],
          1,
        ),
        mc(
          "Avec quoi faut-il comparer un ratio pour l'interpréter ? (plusieurs réponses)",
          ["Les années précédentes", "Le secteur d'activité", "Le nombre d'employés uniquement", "Les objectifs de l'entreprise"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Diagnostiquer l'entreprise",
      description: "Ratios de structure et de liquidité, synthèse du diagnostic.",
      minutes: 70,
      lessons: [
        {
          title: "Autonomie financière et liquidité",
          html: `<h3>L'entreprise est-elle solide ?</h3>
<ul>
<li><strong>Autonomie financière</strong> = capitaux propres / total du passif. Plus il est élevé, moins l'entreprise dépend de ses créanciers. Un niveau inférieur à un tiers appelle une vigilance particulière.</li>
<li><strong>Capacité de remboursement</strong> = dettes financières / capacité d'autofinancement. Elle indique en combien d'années l'entreprise peut rembourser ses dettes avec ses ressources internes.</li>
</ul>
<h3>Peut-elle payer ses dettes à court terme ?</h3>
<ul>
<li><strong>Liquidité générale</strong> = actif circulant / dettes à court terme. Un ratio supérieur à 1 signifie que l'actif circulant couvre les dettes à court terme.</li>
<li><strong>Liquidité immédiate</strong> = disponibilités / dettes à court terme.</li>
</ul>
<h3>Exemple</h3>
<p>Actif circulant de 40 000 000 et dettes à court terme de 25 000 000 : liquidité générale de 1,6. L'entreprise couvre ses dettes à court terme avec marge.</p>
<p>Un ratio faible n'est pas toujours une catastrophe, mais il impose de comprendre pourquoi.</p>`,
        },
        {
          title: "Construire un diagnostic",
          html: `<h3>Une démarche en quatre étapes</h3>
<ol>
<li><strong>Activité</strong> : le chiffre d'affaires progresse-t-il ? Les marges se maintiennent-elles ?</li>
<li><strong>Rentabilité</strong> : le résultat est-il positif et suffisant pour rémunérer les capitaux ?</li>
<li><strong>Structure</strong> : l'entreprise est-elle suffisamment financée par ses propres capitaux ? Le fonds de roulement couvre-t-il le BFR ?</li>
<li><strong>Liquidité</strong> : peut-elle faire face à ses échéances à court terme ?</li>
</ol>
<h3>Signaux d'alerte fréquents</h3>
<ul>
<li>Un BFR qui explose parce que les clients paient de plus en plus tard.</li>
<li>Des dettes à court terme qui financent des investissements durables.</li>
<li>Des capitaux propres devenus négatifs après des pertes répétées.</li>
<li>Un résultat net positif alors que la trésorerie baisse continuellement.</li>
</ul>
<p>Concluez par des constats chiffrés, des causes probables et des actions recommandées : relancer les clients, renégocier les délais fournisseurs, revoir les prix ou renforcer les capitaux propres.</p>`,
        },
      ],
      quiz: [
        sc(
          "Actif circulant de 30 000 000 et dettes à court terme de 20 000 000 : quelle est la liquidité générale ?",
          ["0,67", "1,5", "2", "10"],
          1,
        ),
        sc(
          "Quel signal est préoccupant ?",
          ["Un FR supérieur au BFR", "Des clients qui paient de plus en plus tard", "Des capitaux propres en hausse", "Une trésorerie positive"],
          1,
        ),
        vf("Un ratio isolé suffit à établir un diagnostic complet.", false, "Il faut comparer et croiser plusieurs indicateurs."),
      ],
    },
  ],
  exam: [
    sc(
      "Quelle relation lie l'actif et le passif d'un bilan ?",
      ["Actif supérieur au passif", "Actif = passif", "Passif supérieur à l'actif", "Aucune relation"],
      1,
    ),
    sc(
      "Quelle formule donne le BFR ?",
      ["Stocks + créances clients - dettes d'exploitation", "Capitaux propres - dettes", "Actif - passif", "Produits - charges"],
      0,
    ),
    mc(
      "Quels éléments composent les capitaux propres ? (plusieurs réponses)",
      ["Le capital", "Les réserves", "Les dettes fournisseurs", "Le résultat non distribué"],
      [0, 1, 3],
    ),
    sc(
      "FR de 10 000 000 et BFR de 14 000 000 : quelle est la trésorerie nette ?",
      ["24 000 000", "4 000 000", "-4 000 000", "0"],
      2,
      "10 000 000 moins 14 000 000.",
    ),
    vf(
      "Une entreprise peut avoir un résultat net positif et une trésorerie en baisse.",
      true,
      "Par exemple si les clients paient tard ou si les investissements sont lourds.",
    ),
    sc(
      "Que signifie une liquidité générale supérieure à 1 ?",
      ["L'actif circulant couvre les dettes à court terme", "L'entreprise est en faillite", "Le capital est trop faible", "Le chiffre d'affaires baisse"],
      0,
    ),
    sc(
      "Comment calcule-t-on l'autonomie financière ?",
      ["Capitaux propres / total du passif", "Stocks / ventes", "Résultat / dettes fournisseurs", "Créances / dettes"],
      0,
    ),
    vf("Comparer les ratios avec le secteur et les années précédentes améliore l'interprétation.", true),
  ],
};

const TRESORERIE: SeedCourse = {
  title: "Gestion de la trésorerie",
  subtitle: "Anticiper les encaissements et décaissements pour ne jamais manquer de liquidités",
  description:
    "Construisez un plan de trésorerie, réduisez vos délais de paiement clients, négociez avec vos fournisseurs et choisissez les bons financements à court terme. Une formation avancée pour dirigeants et responsables financiers de PME.",
  category: "Finance et gestion",
  level: "advanced",
  minutes: 240,
  price: 35000,
  compareAtPrice: 45000,
  objectives: [
    "Construire un plan de trésorerie mensuel et hebdomadaire",
    "Expliquer la différence entre résultat et trésorerie",
    "Réduire les retards de paiement des clients",
    "Négocier des délais avec les fournisseurs",
    "Choisir un financement à court terme adapté",
    "Simuler des scénarios optimiste et pessimiste",
  ],
  requirements: ["Connaître les bases de la comptabilité", "Avoir lu un bilan et un compte de résultat"],
  modules: [
    {
      title: "Comprendre et prévoir la trésorerie",
      description: "Distinguer résultat et trésorerie et bâtir un plan prévisionnel.",
      minutes: 85,
      lessons: [
        {
          title: "Résultat et trésorerie : deux réalités différentes",
          html: `<h3>Gagner de l'argent n'est pas en avoir</h3>
<p>Le résultat enregistre les produits et les charges au moment où ils naissent. La trésorerie ne retient que les mouvements réels d'argent : <strong>encaissements</strong> et <strong>décaissements</strong>.</p>
<h3>Exemple</h3>
<p>Vous vendez 5 000 000 de marchandises en janvier avec un paiement à 60 jours. Le résultat de janvier intègre la vente, mais la trésorerie ne bouge qu'en mars. Entre-temps, vous payez fournisseurs, salaires et loyer.</p>
<h3>Pourquoi des entreprises rentables font faillite</h3>
<ul>
<li>Un décalage entre le paiement des fournisseurs et l'encaissement des clients.</li>
<li>Une croissance rapide qui exige plus de stock et plus de crédit clients.</li>
<li>Un investissement financé par du court terme.</li>
<li>Des impayés importants.</li>
</ul>
<p>La trésorerie est la <strong>capacité à payer à l'échéance</strong>. Quand elle manque, l'activité s'arrête, même avec des commandes pleines.</p>`,
        },
        {
          title: "Construire un plan de trésorerie",
          html: `<h3>Le principe</h3>
<p>Le plan de trésorerie prévoit, mois par mois (ou semaine par semaine), les encaissements et les décaissements pour anticiper les manques.</p>
<p>Solde final = solde initial + encaissements - décaissements. Le solde final d'un mois devient le solde initial du suivant.</p>
<h3>Les étapes</h3>
<ol>
<li><strong>Partir du solde réel</strong> du compte à la date de départ.</li>
<li><strong>Prévoir les encaissements</strong> en tenant compte des délais de paiement réels des clients, non des délais contractuels.</li>
<li><strong>Prévoir les décaissements</strong> : fournisseurs, salaires, loyers, impôts, remboursements d'emprunts, investissements.</li>
<li><strong>Calculer le solde</strong> chaque période et repérer les mois négatifs.</li>
<li><strong>Prévoir des solutions</strong> pour chaque creux.</li>
</ol>
<h3>Exemple</h3>
<p>Solde initial 2 000 000, encaissements 6 000 000, décaissements 7 500 000 : solde final de 500 000.</p>
<p>Mettez le plan à jour chaque mois en comparant le prévu au réalisé pour affiner vos hypothèses.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle différence existe-t-il entre résultat et trésorerie ?",
          ["Aucune", "Le résultat suit les produits et charges, la trésorerie suit les mouvements d'argent", "La trésorerie suit uniquement les ventes", "Le résultat ne tient pas compte des ventes"],
          1,
        ),
        sc(
          "Solde initial de 1 000 000, encaissements de 4 000 000, décaissements de 3 500 000 : solde final ?",
          ["500 000", "1 500 000", "4 500 000", "8 500 000"],
          1,
        ),
        vf("Une entreprise rentable peut manquer de trésorerie.", true),
      ],
    },
    {
      title: "Accélérer les encaissements, maîtriser les décaissements",
      description: "Agir sur les délais clients et fournisseurs.",
      minutes: 80,
      lessons: [
        {
          title: "Réduire les retards de paiement des clients",
          html: `<h3>Un crédit gratuit offert à vos clients</h3>
<p>Chaque jour de retard est un financement que vous accordez sans intérêt. Le <strong>délai moyen de paiement</strong> se calcule ainsi : créances clients / chiffre d'affaires TTC x 360 jours.</p>
<h3>Agir en amont</h3>
<ul>
<li>Évaluer la solvabilité d'un nouveau client avant de lui accorder du crédit.</li>
<li>Demander un acompte à la commande.</li>
<li>Indiquer clairement sur les devis et factures les délais, les modes de règlement et les pénalités de retard.</li>
<li>Facturer immédiatement après la livraison, avec des informations exactes.</li>
</ul>
<h3>Agir en aval</h3>
<ol>
<li>Rappeler quelques jours avant l'échéance.</li>
<li>Relancer par message dès le lendemain d'un retard.</li>
<li>Passer à l'appel téléphonique, puis à une lettre de mise en demeure si nécessaire.</li>
<li>Suspendre les livraisons aux clients mauvais payeurs.</li>
</ol>
<p>Désignez une personne responsable du suivi des créances et examinez la balance âgée chaque semaine.</p>`,
        },
        {
          title: "Gérer les dettes fournisseurs et le stock",
          html: `<h3>Négocier sans se fâcher</h3>
<p>Obtenir 45 jours au lieu de 30 jours de crédit fournisseur libère de la trésorerie. Cela se négocie en proposant en échange un volume plus important, une régularité de commande ou un paiement systématiquement à l'heure.</p>
<h3>Règles de bonne conduite</h3>
<ul>
<li>Ne retardez pas systématiquement vos paiements : vous risquez de perdre la confiance et des conditions favorables.</li>
<li>Prévenez à l'avance en cas de difficulté et proposez un échéancier.</li>
<li>Regroupez les commandes pour négocier de meilleurs délais ou prix.</li>
</ul>
<h3>Alléger le stock</h3>
<p>Le stock immobilise de la trésorerie. Réduisez-le en :</p>
<ol>
<li>repérant les produits à faible rotation et en les écoulant ;</li>
<li>commandant plus souvent de plus petites quantités ;</li>
<li>suivant les ventes pour mieux anticiper la demande.</li>
</ol>
<p>L'objectif est de réduire le BFR : payer plus tard, être payé plus tôt, immobiliser moins de stock.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel moyen permet de sécuriser un encaissement dès la commande ?",
          ["Demander un acompte", "Reporter la facture", "Augmenter les stocks", "Supprimer les devis"],
          0,
        ),
        sc(
          "Quel est l'effet d'un délai fournisseur plus long, toutes choses égales par ailleurs ?",
          ["Une trésorerie plus tendue", "Un BFR plus faible", "Des stocks plus grands", "Aucun effet"],
          1,
        ),
        mc(
          "Quelles actions accélèrent les encaissements ? (plusieurs réponses)",
          ["Facturer immédiatement", "Relancer dès le lendemain d'un retard", "Accorder 120 jours à tous", "Suivre la balance âgée"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Financer les besoins à court terme et anticiper",
      description: "Choisir un financement et simuler plusieurs scénarios.",
      minutes: 75,
      lessons: [
        {
          title: "Les financements à court terme",
          html: `<h3>Combler un creux de trésorerie</h3>
<p>Quand un décalage est prévu, plusieurs solutions existent. Il faut choisir selon le coût, la durée et l'objectif.</p>
<ul>
<li><strong>Le découvert autorisé</strong> : souple mais coûteux ; adapté aux besoins ponctuels.</li>
<li><strong>L'escompte et l'affacturage</strong> : une banque ou une société avance le montant de factures clients, moyennant commission et intérêts.</li>
<li><strong>Le crédit de campagne</strong> : financement d'un besoin saisonnier (achat de stock avant la haute saison).</li>
<li><strong>Le crédit fournisseur</strong> : négocié gratuitement dans de nombreux cas.</li>
<li><strong>L'apport des associés</strong> en compte courant.</li>
</ul>
<h3>Règle fondamentale</h3>
<p>Financez les besoins durables (machines, locaux) par des ressources longues, et les besoins temporaires par du court terme. Financer un investissement durable avec un découvert fait courir un risque mortel.</p>
<h3>Calculer le coût</h3>
<p>Comparez toujours le coût total en pourcentage annuel, frais et commissions inclus.</p>`,
        },
        {
          title: "Scénarios et tableau de bord de trésorerie",
          html: `<h3>Anticiper l'incertitude</h3>
<p>Un seul plan, trop optimiste, est dangereux. Construisez trois scénarios :</p>
<ul>
<li><strong>Central</strong> : les hypothèses les plus probables.</li>
<li><strong>Pessimiste</strong> : ventes en baisse de 20 %, clients qui paient avec 15 jours de retard.</li>
<li><strong>Optimiste</strong> : croissance plus rapide que prévu, avec ses besoins de financement.</li>
</ul>
<h3>Définir un seuil d'alerte</h3>
<p>Fixez un solde minimal, par exemple l'équivalent de deux semaines de décaissements. Dès qu'il est menacé dans le scénario pessimiste, déclenchez vos plans d'action.</p>
<h3>Les plans d'action</h3>
<ol>
<li>Relancer les créances.</li>
<li>Décaler certains investissements.</li>
<li>Demander des délais aux fournisseurs.</li>
<li>Mobiliser une ligne de crédit à l'avance, avant d'en avoir un besoin urgent.</li>
</ol>
<p>Suivez chaque semaine un tableau de bord : solde réel, prévisions à 13 semaines, créances en retard, dettes à échéance. Un banquier accorde plus facilement un crédit à celui qui anticipe.</p>`,
        },
      ],
      quiz: [
        sc(
          "Pourquoi ne faut-il pas financer un investissement durable par un découvert ?",
          ["Le découvert est gratuit", "Les ressources courtes exposent à un risque de manque de liquidités", "Les banques l'interdisent toujours", "Cela réduit les stocks"],
          1,
        ),
        sc(
          "Quel scénario teste la résistance de la trésorerie ?",
          ["Le scénario optimiste", "Le scénario pessimiste", "Le scénario publicitaire", "Le scénario neutre uniquement"],
          1,
        ),
        vf("Mobiliser une ligne de crédit avant le besoin urgent est une bonne pratique d'anticipation.", true),
      ],
    },
  ],
  exam: [
    sc(
      "Une vente à 60 jours augmente immédiatement :",
      ["Les produits (résultat) mais pas la trésorerie", "La trésorerie mais pas le résultat", "Le capital", "Les charges"],
      0,
    ),
    sc(
      "Quelle est la formule du solde final d'une période ?",
      ["Solde initial + encaissements - décaissements", "Solde initial - encaissements + décaissements", "Encaissements + décaissements", "Résultat - impôt"],
      0,
    ),
    mc(
      "Quelles causes expliquent qu'une entreprise rentable manque de trésorerie ? (plusieurs réponses)",
      ["Des clients qui paient tard", "Une croissance rapide qui accroît le BFR", "Un investissement durable financé en court terme", "Un chiffre d'affaires en hausse sans autre changement"],
      [0, 1, 2],
    ),
    sc(
      "Quel est l'objectif de réduire le BFR ?",
      ["Libérer de la trésorerie", "Augmenter les stocks", "Allonger les délais clients", "Supprimer les fournisseurs"],
      0,
    ),
    vf(
      "Le délai de paiement contractuel suffit pour prévoir les encaissements, sans tenir compte des retards réels.",
      false,
      "Il faut utiliser les délais réellement observés.",
    ),
    sc(
      "L'affacturage consiste à :",
      ["Faire avancer le montant de factures clients par un tiers", "Embaucher un comptable", "Acheter un nouveau local", "Annuler une dette"],
      0,
    ),
    sc(
      "Pourquoi construire plusieurs scénarios de trésorerie ?",
      ["Pour anticiper l'incertitude et préparer des actions", "Pour supprimer toute prévision", "Pour augmenter le résultat", "Pour éviter de tenir une comptabilité"],
      0,
    ),
    vf("Fixer un solde minimal d'alerte aide à déclencher des actions à temps.", true),
  ],
};

const SEO_DEBUTANTS: SeedCourse = {
  title: "SEO pour débutants",
  subtitle: "Comprendre le référencement naturel et attirer des visiteurs qualifiés depuis Google",
  description:
    "Apprenez comment fonctionnent les moteurs de recherche, choisissez les bons mots-clés, optimisez vos pages et mesurez vos résultats. Une introduction pratique au référencement naturel pour site vitrine, blog ou boutique en ligne.",
  category: "Marketing",
  level: "beginner",
  minutes: 180,
  price: 0,
  objectives: [
    "Expliquer comment un moteur de recherche explore, indexe et classe les pages",
    "Choisir des mots-clés selon l'intention de recherche",
    "Optimiser titres, balises et contenus d'une page",
    "Vérifier les bases techniques : mobile, vitesse et sécurité",
    "Suivre ses résultats avec la Search Console",
  ],
  requirements: ["Disposer d'un site web ou d'un blog, même simple"],
  modules: [
    {
      title: "Comprendre le référencement",
      description: "Le fonctionnement des moteurs de recherche et la recherche de mots-clés.",
      minutes: 60,
      lessons: [
        {
          title: "Comment fonctionne un moteur de recherche",
          html: `<h3>Trois étapes</h3>
<ol>
<li><strong>L'exploration</strong> (crawl) : des robots parcourent le web en suivant les liens de page en page.</li>
<li><strong>L'indexation</strong> : le moteur analyse et stocke le contenu des pages dans un immense index.</li>
<li><strong>Le classement</strong> : quand quelqu'un fait une recherche, le moteur sélectionne les pages les plus pertinentes et les ordonne.</li>
</ol>
<h3>Qu'est-ce que le SEO ?</h3>
<p>Le SEO (Search Engine Optimization) regroupe les techniques qui améliorent la visibilité d'un site dans les résultats <strong>naturels</strong>, c'est-à-dire non payants. Il s'oppose au SEA, qui désigne la publicité payante sur les moteurs.</p>
<h3>Les trois piliers</h3>
<ul>
<li><strong>Le contenu</strong> : répondre précisément aux questions des internautes.</li>
<li><strong>La technique</strong> : un site rapide, accessible, bien structuré.</li>
<li><strong>La popularité</strong> : des liens provenant d'autres sites de qualité.</li>
</ul>
<p>Le SEO est un travail de long terme : les résultats se mesurent souvent en mois.</p>`,
        },
        {
          title: "Rechercher ses mots-clés",
          html: `<h3>Parler comme vos clients</h3>
<p>Un mot-clé est le terme que l'internaute tape dans le moteur. Il faut choisir ceux qui correspondent à ce que votre audience cherche vraiment, et non à votre jargon.</p>
<h3>L'intention de recherche</h3>
<ul>
<li><strong>Informationnelle</strong> : l'internaute veut apprendre (« comment ouvrir une boutique en ligne »).</li>
<li><strong>Navigationnelle</strong> : il cherche un site précis (« connexion banque »).</li>
<li><strong>Transactionnelle</strong> : il est prêt à acheter (« acheter robe wax Abidjan »).</li>
</ul>
<h3>La longue traîne</h3>
<p>Les expressions longues et précises comme « tissu wax pas cher livraison Dakar » sont moins recherchées, mais moins concurrentielles et mieux ciblées. Pour un site débutant, elles offrent les meilleures chances.</p>
<h3>Méthode</h3>
<ol>
<li>Listez les sujets liés à votre activité.</li>
<li>Utilisez les suggestions du moteur et les outils gratuits pour trouver des variantes.</li>
<li>Regardez les pages qui s'affichent déjà : correspondent-elles à votre intention ?</li>
<li>Associez un mot-clé principal à chaque page.</li>
</ol>`,
        },
      ],
      quiz: [
        sc(
          "Quelle est la bonne suite des étapes d'un moteur de recherche ?",
          ["Classement, indexation, exploration", "Exploration, indexation, classement", "Indexation, classement, exploration", "Exploration, classement, indexation"],
          1,
        ),
        sc(
          "Que désigne le SEO ?",
          ["La publicité payante sur les moteurs", "L'optimisation de la visibilité dans les résultats naturels", "Un type d'hébergement", "Un réseau social"],
          1,
        ),
        sc(
          "Quelle recherche exprime une intention transactionnelle ?",
          ["« histoire du commerce »", "« site officiel d'une banque »", "« acheter un ordinateur portable pas cher »", "« qu'est-ce que le SEO »"],
          2,
        ),
      ],
    },
    {
      title: "Optimiser ses pages",
      description: "Balises, contenu et structure d'une page.",
      minutes: 60,
      lessons: [
        {
          title: "Les balises essentielles",
          html: `<h3>Parler aux moteurs et aux internautes</h3>
<ul>
<li><strong>La balise title</strong> : le titre affiché dans les résultats. Il doit contenir le mot-clé principal, être unique à chaque page et rester d'environ 60 caractères pour ne pas être coupé.</li>
<li><strong>La méta-description</strong> : le résumé affiché sous le titre. Elle ne classe pas directement la page, mais elle incite au clic. Visez environ 155 caractères.</li>
<li><strong>Le titre principal (H1)</strong> : un seul par page, qui annonce le sujet.</li>
<li><strong>Les sous-titres (H2, H3)</strong> : ils structurent le contenu comme un plan.</li>
<li><strong>Les URL</strong> : courtes, lisibles, avec des mots (monsite.com/robes-wax plutôt que /page?id=482).</li>
<li><strong>Le texte alternatif des images</strong> : il décrit l'image pour les moteurs et les lecteurs d'écran.</li>
</ul>
<h3>Exemple de titre</h3>
<p>« Robes en wax sur mesure à Abidjan | Atelier Kadi » est plus clair qu'« Accueil ».</p>
<p><strong>Règle d'or :</strong> écrivez d'abord pour des humains. Répéter le mot-clé de façon artificielle est pénalisé.</p>`,
        },
        {
          title: "Un contenu utile et structuré",
          html: `<h3>Répondre vraiment à la question</h3>
<p>Les moteurs cherchent à proposer la page qui satisfait le mieux l'internaute. Un bon contenu est :</p>
<ul>
<li><strong>Pertinent</strong> : il répond à l'intention de recherche identifiée.</li>
<li><strong>Complet</strong> : il aborde les questions qu'un lecteur se pose naturellement.</li>
<li><strong>Original</strong> : copier du texte d'un autre site est inutile et risqué.</li>
<li><strong>Lisible</strong> : paragraphes courts, listes, sous-titres, exemples.</li>
<li><strong>À jour</strong> : actualisez les informations qui changent.</li>
</ul>
<h3>Le maillage interne</h3>
<p>Placez des liens entre vos propres pages avec des textes explicites (« découvrez notre guide des tailles » plutôt que « cliquez ici »). Cela aide les internautes et les robots à comprendre la structure du site et à découvrir toutes les pages.</p>
<h3>Rythme de publication</h3>
<p>Mieux vaut peu de contenus de qualité, publiés régulièrement, que beaucoup de textes faibles.</p>`,
        },
      ],
      quiz: [
        sc(
          "Combien de balises H1 faut-il en principe par page ?",
          ["Aucune", "Une seule", "Dix", "Autant que de paragraphes"],
          1,
        ),
        sc(
          "Quel est le rôle principal de la méta-description ?",
          ["Inciter au clic dans les résultats", "Remplacer le titre", "Accélérer le site", "Cacher la page"],
          0,
        ),
        mc(
          "Quelles qualités doit avoir un contenu bien référencé ? (plusieurs réponses)",
          ["Pertinent", "Original", "Copié d'un concurrent", "Lisible et structuré"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Technique, popularité et mesure",
      description: "Les bases techniques, les liens entrants et le suivi des résultats.",
      minutes: 60,
      lessons: [
        {
          title: "Les bases techniques et la popularité",
          html: `<h3>Un site sain techniquement</h3>
<ul>
<li><strong>Compatibilité mobile</strong> : une grande partie des visites vient de smartphones.</li>
<li><strong>Vitesse de chargement</strong> : compressez les images, limitez les éléments lourds ; en Afrique, où les connexions varient, c'est capital.</li>
<li><strong>HTTPS</strong> : un site sécurisé rassure et est favorisé.</li>
<li><strong>Plan de site (sitemap)</strong> : un fichier qui liste vos pages pour faciliter l'exploration.</li>
<li><strong>Pas de liens cassés</strong> ni de pages en doublon.</li>
</ul>
<h3>Les backlinks</h3>
<p>Un backlink est un lien d'un autre site vers le vôtre. Les moteurs y voient une recommandation. Ce qui compte, c'est la <strong>qualité</strong> : un lien d'un média reconnu ou d'un site de votre secteur vaut bien plus que des dizaines de liens de sites douteux.</p>
<h3>Comment en obtenir</h3>
<ol>
<li>Publier des contenus assez utiles pour être cités.</li>
<li>Inscrire l'entreprise dans des annuaires professionnels sérieux.</li>
<li>Proposer des articles ou des partenariats à des sites complémentaires.</li>
</ol>
<p>Évitez d'acheter des liens en masse : cela peut entraîner une pénalité.</p>`,
        },
        {
          title: "Mesurer ses résultats",
          html: `<h3>Les outils gratuits de base</h3>
<ul>
<li><strong>Google Search Console</strong> : montre les requêtes qui amènent des visiteurs, les impressions, les clics, la position moyenne et les erreurs d'exploration.</li>
<li><strong>Google Analytics</strong> (ou un outil équivalent) : analyse le comportement des visiteurs sur le site.</li>
</ul>
<h3>Les indicateurs à suivre</h3>
<ul>
<li>Le trafic organique : visites venant des résultats naturels.</li>
<li>Le <strong>taux de clic</strong> (CTR) = clics / impressions. Avec 1 000 impressions et 50 clics, il est de 5 %.</li>
<li>La position moyenne sur les mots-clés visés.</li>
<li>Les conversions : demandes de devis, appels, ventes.</li>
</ul>
<h3>Une démarche d'amélioration</h3>
<ol>
<li>Identifier les pages qui s'affichent beaucoup mais sont peu cliquées : retravailler titre et méta-description.</li>
<li>Repérer les pages en deuxième page de résultats : enrichir leur contenu.</li>
<li>Corriger les erreurs signalées.</li>
</ol>
<p>Patience : les effets d'une optimisation apparaissent souvent après plusieurs semaines.</p>`,
        },
      ],
      quiz: [
        sc(
          "Qu'est-ce qu'un backlink ?",
          ["Un lien d'un autre site vers le vôtre", "Une image lourde", "Un mot de passe", "Un type de publicité"],
          0,
        ),
        sc(
          "1 000 impressions et 40 clics : quel est le taux de clic ?",
          ["0,4 %", "4 %", "40 %", "25 %"],
          1,
        ),
        vf("Acheter des liens en masse est une pratique sans risque pour le référencement.", false, "Cela peut entraîner des pénalités."),
      ],
    },
  ],
  exam: [
    sc(
      "Que signifie SEO ?",
      ["Search Engine Optimization", "Site Efficiency Online", "Social Engagement Operation", "Secure External Order"],
      0,
    ),
    sc(
      "Quelle est la première étape du travail d'un moteur de recherche ?",
      ["L'exploration des pages par des robots", "Le classement", "La publicité", "L'envoi de mails"],
      0,
    ),
    mc(
      "Quels éléments font partie des bonnes pratiques de page ? (plusieurs réponses)",
      ["Un title unique contenant le mot-clé principal", "Un seul H1", "Le même title sur toutes les pages", "Des URL lisibles"],
      [0, 1, 3],
    ),
    sc(
      "Qu'est-ce que la longue traîne ?",
      ["Des expressions longues et précises, moins concurrentielles", "Un type de câble", "Une taille de police", "Un moteur de recherche"],
      0,
    ),
    vf(
      "Répéter artificiellement un mot-clé dans un texte améliore le référencement.",
      false,
      "Cette pratique peut être pénalisée.",
    ),
    sc(
      "Quel outil gratuit indique les requêtes qui amènent des visiteurs depuis Google ?",
      ["Google Search Console", "Un traitement de texte", "Un tableur", "Un lecteur PDF"],
      0,
    ),
    sc(
      "Quel est l'intérêt du maillage interne ?",
      ["Aider visiteurs et robots à naviguer entre les pages", "Augmenter la taille des images", "Supprimer les titres", "Cacher des pages"],
      0,
    ),
    vf("Le SEO produit généralement des résultats en quelques jours seulement.", false, "Il se travaille sur plusieurs semaines ou mois."),
  ],
};

const RH_MANAGERS: SeedCourse = {
  title: "Ressources humaines pour managers",
  subtitle: "Recruter, intégrer, évaluer et fidéliser ses collaborateurs au quotidien",
  description:
    "Une formation destinée aux managers de proximité qui assument des responsabilités RH sans être spécialistes : recrutement, intégration, entretiens d'évaluation, retours constructifs, gestion des conflits et fidélisation des talents.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 270,
  price: 22000,
  objectives: [
    "Rédiger une fiche de poste et conduire un entretien de recrutement structuré",
    "Organiser une intégration réussie des nouveaux collaborateurs",
    "Fixer des objectifs clairs et mener un entretien d'évaluation",
    "Donner un retour constructif et traiter un conflit",
    "Identifier les leviers de motivation et prévenir les départs",
  ],
  requirements: ["Encadrer ou se préparer à encadrer une équipe"],
  modules: [
    {
      title: "Recruter et intégrer",
      description: "Du besoin à l'arrivée du nouveau collaborateur.",
      minutes: 90,
      lessons: [
        {
          title: "Définir le besoin et recruter",
          html: `<h3>Partir du besoin, pas du candidat</h3>
<p>Avant de publier une annonce, clarifiez : quelles missions ? quelles compétences indispensables ? quel niveau d'autonomie ? Une <strong>fiche de poste</strong> décrit l'intitulé, les missions, les compétences, les conditions et la place dans l'équipe.</p>
<h3>L'entretien structuré</h3>
<ol>
<li>Préparez les mêmes questions pour tous les candidats.</li>
<li>Posez des questions sur des situations réelles : « Racontez-moi une fois où vous avez dû gérer un client mécontent. »</li>
<li>Notez les réponses selon une grille de critères définis à l'avance.</li>
<li>Laissez le candidat poser ses questions.</li>
</ol>
<h3>Éviter les biais</h3>
<ul>
<li>L'effet de ressemblance : préférer ceux qui nous ressemblent.</li>
<li>Le jugement fondé sur la première impression.</li>
<li>La discrimination interdite : origine, genre, âge, situation familiale, religion.</li>
</ul>
<p>Vérifiez les références et envisagez une courte mise en situation. Un mauvais recrutement coûte cher en temps, en argent et en moral d'équipe.</p>`,
        },
        {
          title: "Réussir l'intégration",
          html: `<h3>Les premiers mois sont décisifs</h3>
<p>Un collaborateur bien intégré devient plus vite autonome et reste plus longtemps. L'<strong>onboarding</strong> commence avant le premier jour.</p>
<h3>Avant l'arrivée</h3>
<ul>
<li>Préparer le poste de travail, les accès et le planning de la première semaine.</li>
<li>Prévenir l'équipe et désigner un parrain ou une marraine.</li>
</ul>
<h3>Pendant le premier mois</h3>
<ol>
<li>Accueillir personnellement et présenter l'équipe, les locaux et les règles.</li>
<li>Expliquer le rôle du poste dans l'organisation.</li>
<li>Fixer des objectifs progressifs à 30, 60 et 90 jours.</li>
<li>Prévoir des points réguliers pour répondre aux questions.</li>
</ol>
<h3>Le point à la fin de la période d'essai</h3>
<p>Faites un bilan écrit et sincère : ce qui fonctionne, ce qui doit s'améliorer, la suite envisagée. Une période d'essai sans retour laisse la personne dans le doute et le manager sans information.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que décrit une fiche de poste ?",
          ["Les missions, compétences et conditions du poste", "Les loisirs du manager", "La liste des clients", "Le budget annuel"],
          0,
        ),
        sc(
          "Pourquoi poser les mêmes questions à tous les candidats ?",
          ["Pour comparer objectivement", "Pour gagner du temps uniquement", "Pour éviter de noter", "Pour décourager les candidats"],
          0,
        ),
        vf("Le prénom d'un candidat ou son origine peuvent légitimement fonder un refus.", false, "Ce serait de la discrimination."),
      ],
    },
    {
      title: "Piloter la performance",
      description: "Objectifs, entretiens d'évaluation et retours constructifs.",
      minutes: 90,
      lessons: [
        {
          title: "Fixer des objectifs et évaluer",
          html: `<h3>Des objectifs clairs</h3>
<p>Un bon objectif est <strong>SMART</strong> : Spécifique, Mesurable, Atteignable, Réaliste, Temporellement défini. « Augmenter les ventes » est vague ; « Passer de 40 à 50 clients actifs d'ici fin juin » est SMART.</p>
<h3>L'entretien annuel d'évaluation</h3>
<ol>
<li><strong>Préparer</strong> : réunir des faits (résultats, événements, retours clients) et envoyer un support au collaborateur avant l'entretien.</li>
<li><strong>Écouter d'abord</strong> : laisser la personne s'exprimer sur l'année écoulée.</li>
<li><strong>Partager votre analyse</strong> avec des exemples concrets, points forts et axes de progrès.</li>
<li><strong>Fixer les objectifs</strong> de la prochaine période et les moyens associés (formation, accompagnement).</li>
<li><strong>Formaliser</strong> par un compte rendu signé.</li>
</ol>
<h3>À éviter</h3>
<ul>
<li>Juger la personne plutôt que les faits.</li>
<li>Se limiter aux dernières semaines.</li>
<li>Surprendre le collaborateur avec une critique jamais exprimée auparavant.</li>
</ul>
<p>L'évaluation formelle complète le suivi régulier ; elle ne le remplace pas.</p>`,
        },
        {
          title: "Donner un retour constructif",
          html: `<h3>Un feedback utile et régulier</h3>
<p>Un retour est efficace lorsqu'il est <strong>rapide, précis et centré sur les comportements</strong>. Une méthode simple est le modèle SBI : Situation, Comportement, Impact.</p>
<h3>Exemple</h3>
<ul>
<li><strong>Situation</strong> : « Lors de la réunion de mardi... »</li>
<li><strong>Comportement</strong> : « ... vous avez interrompu votre collègue à trois reprises. »</li>
<li><strong>Impact</strong> : « ... elle n'a pas pu présenter son analyse et l'équipe a perdu une information importante. »</li>
</ul>
<h3>Bonnes pratiques</h3>
<ol>
<li>Faites le retour en privé pour une critique, en public pour un compliment.</li>
<li>Parlez de faits observables, pas d'intentions supposées.</li>
<li>Demandez la lecture de la personne, puis recherchez ensemble une solution.</li>
<li>Reconnaissez aussi les réussites : un compliment précis motive plus qu'un compliment général.</li>
</ol>
<p>Un collaborateur qui n'entend jamais de retour ne peut pas progresser.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel objectif est SMART ?",
          ["Améliorer le service", "Faire mieux", "Réduire les retards de livraison de 15 % à 5 % d'ici fin septembre", "Travailler dur"],
          2,
        ),
        sc(
          "Que signifie SBI dans un feedback ?",
          ["Situation, Comportement, Impact", "Salaire, Budget, Intérêt", "Stratégie, Bilan, Idée", "Silence, Blâme, Ignorance"],
          0,
        ),
        mc(
          "Quelles pratiques améliorent un entretien d'évaluation ? (plusieurs réponses)",
          ["Le préparer avec des faits", "Laisser d'abord parler le collaborateur", "Se baser uniquement sur la dernière semaine", "Fixer des objectifs pour la période suivante"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Motiver, gérer les conflits et fidéliser",
      description: "Leviers de motivation, résolution de conflits et prévention des départs.",
      minutes: 90,
      lessons: [
        {
          title: "Les leviers de motivation",
          html: `<h3>Au-delà du salaire</h3>
<p>Le psychologue Frederick Herzberg distingue deux familles de facteurs.</p>
<ul>
<li><strong>Les facteurs d'hygiène</strong> : salaire, conditions de travail, sécurité, relations. Leur absence démotive, mais leur présence ne motive pas durablement.</li>
<li><strong>Les facteurs de motivation</strong> : responsabilité, reconnaissance, accomplissement, progression, intérêt du travail.</li>
</ul>
<h3>Ce que le manager peut faire</h3>
<ol>
<li><strong>Donner du sens</strong> : expliquer à quoi sert le travail de chacun.</li>
<li><strong>Donner de l'autonomie</strong> : confier des responsabilités adaptées.</li>
<li><strong>Reconnaître</strong> : remercier, valoriser publiquement les résultats.</li>
<li><strong>Faire progresser</strong> : formations, projets, perspectives d'évolution.</li>
<li><strong>Veiller à l'équité</strong> : traiter chacun avec cohérence.</li>
</ol>
<p>Chaque personne est motivée par des choses différentes : posez la question lors des entretiens individuels. Une rémunération juste est une condition de base, mais elle ne suffit pas à fidéliser.</p>`,
        },
        {
          title: "Gérer les conflits et prévenir les départs",
          html: `<h3>Traiter un conflit tôt</h3>
<p>Un désaccord de travail est normal ; il devient un conflit quand il s'installe et touche les relations. L'ignorer l'aggrave presque toujours.</p>
<h3>Une démarche en quatre étapes</h3>
<ol>
<li><strong>Écouter chaque partie séparément</strong> pour comprendre les faits et les ressentis.</li>
<li><strong>Distinguer les faits des interprétations</strong>.</li>
<li><strong>Réunir les personnes</strong> et rappeler le cadre : respect, objectif commun, absence d'attaques personnelles.</li>
<li><strong>Convenir d'un accord</strong> précis et assurer le suivi.</li>
</ol>
<p>Restez impartial. Si les faits relèvent du harcèlement ou de la discrimination, contactez immédiatement la direction ou la fonction RH : ce n'est pas un simple conflit à arbitrer.</p>
<h3>Prévenir les départs</h3>
<ul>
<li>Repérer les signaux faibles : baisse d'implication, retards, isolement.</li>
<li>Organiser régulièrement des entretiens individuels.</li>
<li>Réaliser un entretien de départ pour comprendre les causes et améliorer l'organisation.</li>
</ul>`,
        },
      ],
      quiz: [
        sc(
          "Selon Herzberg, quel est un facteur de motivation ?",
          ["Les conditions de travail", "La reconnaissance et la responsabilité", "La sécurité du local", "L'horaire de la pause"],
          1,
        ),
        sc(
          "Quelle est la première étape pour traiter un conflit ?",
          ["Sanctionner immédiatement", "Écouter chaque partie séparément", "Attendre que cela passe", "Informer toute l'équipe"],
          1,
        ),
        vf("Un cas de harcèlement doit être traité comme un simple désaccord à arbitrer en interne.", false, "Il doit être signalé à la direction ou aux RH."),
      ],
    },
  ],
  exam: [
    sc(
      "Pourquoi utiliser une grille de critères lors d'un entretien de recrutement ?",
      ["Pour évaluer les candidats de façon cohérente", "Pour allonger l'entretien", "Pour éviter de préparer des questions", "Pour décourager les candidats"],
      0,
    ),
    mc(
      "Quels éléments appartiennent à une bonne intégration ? (plusieurs réponses)",
      ["Un parrain ou une marraine", "Des objectifs à 30, 60 et 90 jours", "Aucun suivi pendant trois mois", "Un point régulier avec le manager"],
      [0, 1, 3],
    ),
    sc(
      "Que signifie le « M » de SMART ?",
      ["Motivant", "Mesurable", "Mensuel", "Maximal"],
      1,
    ),
    sc(
      "Quel retour respecte le modèle SBI ?",
      [
        "« Vous êtes toujours en retard. »",
        "« Mardi, vous êtes arrivé à 9 h 30 au lieu de 8 h, et l'équipe a dû retarder la réunion. »",
        "« Vous ne vous investissez pas. »",
        "« Faites un effort. »",
      ],
      1,
    ),
    vf("Un compliment précis motive en général davantage qu'un compliment général.", true),
    sc(
      "Selon Herzberg, que provoque l'absence d'un facteur d'hygiène ?",
      ["De l'insatisfaction et de la démotivation", "Une forte motivation", "Une promotion", "Rien du tout"],
      0,
    ),
    sc(
      "Dans la gestion d'un conflit, que faut-il distinguer ?",
      ["Les faits et les interprétations", "Le matin et le soir", "Les salaires et les primes", "Les clients et les fournisseurs"],
      0,
    ),
    vf("Un entretien de départ peut aider à comprendre pourquoi les collaborateurs partent.", true),
  ],
};

export const BUSINESS_FINANCE_COURSES: SeedCourse[] = [
  COMPTABILITE,
  FINANCES_PERSONNELLES,
  INVESTISSEMENT,
  PETITE_ENTREPRISE,
  PROSPECTION_B2B,
  BOUTIQUE_EN_LIGNE,
  LIRE_UN_BILAN,
  TRESORERIE,
  SEO_DEBUTANTS,
  RH_MANAGERS,
];
