import { vf, type SeedCourse } from "./types";

export const FINANCE_NON_FINANCIERS: SeedCourse = {
  title: "Finance pour non-financiers",
  subtitle: "Comprendre les chiffres de l'entreprise pour mieux décider, sans être comptable",
  description:
    "Une formation accessible pour les managers, entrepreneurs et responsables qui n'ont pas de formation financière. Vous apprendrez à lire un bilan et un compte de résultat, à calculer coûts, marge et seuil de rentabilité, puis à suivre la trésorerie, construire un budget et utiliser quelques indicateurs de pilotage. Les exemples sont donnés en francs CFA (XOF).",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 210,
  modules: [
    {
      title: "Lire un bilan et un compte de résultat",
      description:
        "Comprendre ce que racontent les deux documents financiers de base de l'entreprise.",
      minutes: 70,
      lessons: [
        {
          title: "Le bilan : une photo du patrimoine",
          html: `<h3>Ce que possède et ce que doit l'entreprise</h3>
<p>Le bilan est une photographie du patrimoine de l'entreprise à une date donnée, généralement la clôture de l'exercice. Il comporte deux colonnes qui sont toujours égales en total : <strong>actif = passif</strong>.</p>
<h3>L'actif : ce que l'entreprise possède (les emplois)</h3>
<ul>
<li><strong>Immobilisations</strong> : biens durables (local, machines, véhicules, logiciels).</li>
<li><strong>Stocks</strong> : marchandises et matières à vendre ou à transformer.</li>
<li><strong>Créances</strong> : sommes que les clients doivent encore payer.</li>
<li><strong>Trésorerie</strong> : argent en caisse et en banque.</li>
</ul>
<h3>Le passif : comment c'est financé (les ressources)</h3>
<ul>
<li><strong>Capitaux propres</strong> : capital apporté par les associés et bénéfices conservés.</li>
<li><strong>Dettes</strong> : emprunts bancaires, dettes envers les fournisseurs, dettes fiscales et sociales.</li>
</ul>
<p><strong>Exemple :</strong> une boutique a 6 000 000 XOF d'actif, financés par 4 000 000 XOF de capitaux propres et 2 000 000 XOF de dettes.</p>`,
        },
        {
          title: "Le compte de résultat : un film de l'activité",
          html: `<h3>Ce que l'entreprise a gagné et dépensé sur la période</h3>
<p>Le compte de résultat retrace l'activité d'une période, le plus souvent une année. Il oppose les <strong>produits</strong> (ce que l'entreprise gagne) aux <strong>charges</strong> (ce qu'elle consomme).</p>
<p><strong>Résultat = produits - charges.</strong> Positif, c'est un bénéfice ; négatif, c'est une perte.</p>
<h3>Les principales lignes</h3>
<ul>
<li><strong>Chiffre d'affaires</strong> : ventes de biens et de services.</li>
<li><strong>Charges d'exploitation</strong> : achats, loyers, salaires, énergie, amortissements.</li>
<li><strong>Charges financières</strong> : intérêts des emprunts.</li>
<li><strong>Impôt sur les sociétés</strong>, calculé sur le résultat avant impôt.</li>
</ul>
<h3>Exemple en XOF</h3>
<ol>
<li>Chiffre d'affaires : 10 000 000</li>
<li>Charges d'exploitation : 8 200 000</li>
<li>Charges financières : 300 000</li>
<li>Résultat avant impôt : 1 500 000 XOF</li>
</ol>
<p><strong>À retenir :</strong> un résultat positif ne signifie pas que l'argent est disponible en banque, nous le verrons avec la trésorerie.</p>`,
        },
        {
          title: "Relier bilan et compte de résultat",
          html: `<h3>Deux documents qui se complètent</h3>
<p>Le bilan répond à la question « quelle est la situation à ce jour ? », le compte de résultat à « comment l'entreprise a-t-elle gagné ou perdu de l'argent sur l'année ? ».</p>
<h3>Le lien entre les deux</h3>
<p>Le résultat de l'exercice figure au bilan, dans les capitaux propres. Un bénéfice augmente les capitaux propres ; une perte les diminue. Si le bénéfice est distribué aux associés (dividendes), les capitaux propres augmentent d'autant moins.</p>
<h3>Premières lectures utiles</h3>
<ul>
<li><strong>Capitaux propres élevés</strong> par rapport aux dettes : l'entreprise est peu dépendante de ses créanciers.</li>
<li><strong>Créances clients en forte hausse</strong> : vigilance sur les retards de paiement.</li>
<li><strong>Stocks qui gonflent</strong> alors que les ventes stagnent : argent immobilisé et risque d'invendus.</li>
<li><strong>Charges qui progressent plus vite que le chiffre d'affaires</strong> : la rentabilité s'érode.</li>
</ul>
<blockquote>Pour comprendre une entreprise, comparez ses chiffres sur plusieurs années et avec ceux de son secteur.</blockquote>`,
        },
      ],
      quiz: [
        {
          statement: "Que représente l'actif d'un bilan ?",
          options: [
            { label: "Ce que l'entreprise doit à ses créanciers" },
            { label: "Les bénéfices de l'année uniquement" },
            { label: "Les ventes de la période" },
            {
              label: "Ce que l'entreprise possède (immobilisations, stocks, créances, trésorerie)",
              correct: true,
            },
          ],
        },
        {
          statement: "Quelle formule donne le résultat de l'entreprise ?",
          options: [
            { label: "Produits - charges", correct: true },
            { label: "Actif - passif" },
            { label: "Charges - produits" },
            { label: "Stocks + créances" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Quels éléments appartiennent au passif d'un bilan ? (plusieurs réponses)",
          options: [
            { label: "Les capitaux propres", correct: true },
            { label: "Les stocks" },
            { label: "Les emprunts bancaires", correct: true },
            { label: "Les dettes envers les fournisseurs", correct: true },
          ],
        },
        vf("Dans un bilan, le total de l'actif est toujours égal au total du passif.", true),
      ],
    },
    {
      title: "Coûts, marge et seuil de rentabilité",
      description:
        "Distinguer les types de coûts, calculer une marge et savoir combien vendre pour ne pas perdre d'argent.",
      minutes: 70,
      lessons: [
        {
          title: "Coûts fixes et coûts variables",
          html: `<h3>Deux familles de coûts</h3>
<p>Les <strong>coûts variables</strong> évoluent avec l'activité : matières premières, marchandises achetées, commissions, emballages. Si l'on vend deux fois plus, ils doublent à peu près.</p>
<p>Les <strong>coûts fixes</strong> ne dépendent pas (à court terme) du volume : loyer, salaires permanents, assurances, abonnements, amortissements.</p>
<h3>Exemple</h3>
<p>Un atelier de couture produit des robes. Chaque robe coûte 3 000 XOF de tissu et de fournitures (coût variable). Le loyer et les salaires fixes s'élèvent à 1 200 000 XOF par mois (coûts fixes).</p>
<ul>
<li>Pour 100 robes : coûts variables de 300 000 XOF, coûts totaux de 1 500 000 XOF.</li>
<li>Pour 400 robes : coûts variables de 1 200 000 XOF, coûts totaux de 2 400 000 XOF.</li>
</ul>
<p>Le coût par robe baisse quand on produit plus, car les coûts fixes se répartissent sur davantage d'unités.</p>
<p><strong>À retenir :</strong> savoir classer chaque dépense en fixe ou variable est la base de toute analyse de rentabilité.</p>`,
        },
        {
          title: "Marge et prix de vente",
          html: `<h3>La marge, c'est ce qui reste pour couvrir les coûts</h3>
<p>La <strong>marge commerciale</strong> d'un négoce se calcule ainsi : prix de vente hors taxes moins coût d'achat de la marchandise.</p>
<p>La <strong>marge sur coûts variables</strong> se calcule par unité : prix de vente moins coût variable unitaire. Elle sert à payer les coûts fixes, puis à dégager le bénéfice.</p>
<h3>Taux de marge</h3>
<p>Taux de marge sur coûts variables = marge sur coûts variables / prix de vente.</p>
<h3>Exemple</h3>
<ol>
<li>Prix de vente d'une robe : 5 000 XOF.</li>
<li>Coût variable : 3 000 XOF.</li>
<li>Marge unitaire : 2 000 XOF.</li>
<li>Taux de marge : 2 000 / 5 000 = 40 %.</li>
</ol>
<h3>Attention</h3>
<ul>
<li>Distinguez <strong>marge</strong> (en valeur) et <strong>taux de marge</strong> (en pourcentage).</li>
<li>Prix de vente hors taxes : la TVA collectée est reversée à l'État et n'est pas un revenu de l'entreprise.</li>
<li>Une remise de 10 % réduit la marge bien plus que 10 %.</li>
</ul>`,
        },
        {
          title: "Le seuil de rentabilité",
          html: `<h3>À partir de quand gagne-t-on de l'argent ?</h3>
<p>Le <strong>seuil de rentabilité</strong> (ou point mort) est le chiffre d'affaires pour lequel le résultat est nul : l'entreprise ne gagne ni ne perd d'argent.</p>
<p><strong>Seuil de rentabilité = coûts fixes / taux de marge sur coûts variables.</strong></p>
<h3>Exemple avec l'atelier de couture</h3>
<ul>
<li>Coûts fixes : 1 200 000 XOF par mois.</li>
<li>Taux de marge sur coûts variables : 40 %.</li>
<li>Seuil de rentabilité : 1 200 000 / 0,40 = <strong>3 000 000 XOF</strong> de chiffre d'affaires.</li>
</ul>
<p>En nombre de robes : 3 000 000 / 5 000 = 600 robes par mois. On peut aussi calculer 1 200 000 / 2 000 de marge unitaire, soit 600 robes.</p>
<h3>Comment l'améliorer ?</h3>
<ol>
<li>Réduire les coûts fixes (renégocier le loyer, par exemple).</li>
<li>Augmenter le prix de vente ou baisser le coût variable, pour accroître la marge.</li>
</ol>
<p><strong>À retenir :</strong> au-delà du seuil, chaque vente supplémentaire apporte sa marge au bénéfice.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Lequel de ces coûts est typiquement un coût fixe ?",
          options: [
            { label: "Le tissu acheté pour chaque robe" },
            { label: "Le loyer mensuel de l'atelier", correct: true },
            { label: "Les emballages par commande" },
            { label: "La commission versée par vente" },
          ],
        },
        {
          statement:
            "Un produit se vend 8 000 XOF hors taxes pour un coût variable de 5 000 XOF. Quelle est la marge unitaire ?",
          options: [
            { label: "13 000 XOF" },
            { label: "3 000 XOF", correct: true },
            { label: "5 000 XOF" },
            { label: "8 000 XOF" },
          ],
        },
        {
          statement:
            "Les coûts fixes sont de 600 000 XOF et le taux de marge sur coûts variables de 30 %. Quel est le seuil de rentabilité ?",
          options: [
            { label: "180 000 XOF" },
            { label: "600 000 XOF" },
            { label: "1 800 000 XOF" },
            { label: "2 000 000 XOF", correct: true },
          ],
          explanation: "600 000 / 0,30 = 2 000 000 XOF.",
        },
        vf(
          "Le seuil de rentabilité est le chiffre d'affaires pour lequel le résultat est nul.",
          true,
        ),
      ],
    },
    {
      title: "Trésorerie, budget et indicateurs de pilotage",
      description:
        "Suivre l'argent disponible, planifier avec un budget et utiliser quelques indicateurs clés.",
      minutes: 70,
      lessons: [
        {
          title: "La trésorerie : bénéfice n'est pas cash",
          html: `<h3>Deux notions différentes</h3>
<p>Le résultat mesure la rentabilité ; la <strong>trésorerie</strong> mesure l'argent réellement disponible. Une entreprise rentable peut manquer de liquidités, et c'est une cause fréquente de défaillance.</p>
<h3>Pourquoi un décalage ?</h3>
<ul>
<li>Un client paie à 60 jours : la vente est comptée, l'argent n'est pas encore là.</li>
<li>On achète du stock payé comptant : l'argent sort avant la vente.</li>
<li>Un investissement ou un remboursement d'emprunt décaisse de l'argent sans être une charge.</li>
</ul>
<h3>Le besoin en fonds de roulement (BFR)</h3>
<p>BFR = stocks + créances clients - dettes d'exploitation (fournisseurs notamment). C'est l'argent que l'activité immobilise en permanence.</p>
<h3>Exemple</h3>
<p>Stocks 2 000 000 XOF + créances 1 500 000 XOF - dettes fournisseurs 1 000 000 XOF = BFR de 2 500 000 XOF.</p>
<h3>Bons réflexes</h3>
<ol>
<li>Relancer rapidement les clients en retard.</li>
<li>Négocier des délais de paiement avec les fournisseurs.</li>
<li>Établir un plan de trésorerie mensuel.</li>
</ol>`,
        },
        {
          title: "Construire et suivre un budget",
          html: `<h3>Prévoir pour décider</h3>
<p>Un <strong>budget</strong> est la traduction chiffrée des objectifs de l'entreprise ou d'un service pour une période, le plus souvent l'année. Il permet d'anticiper, de coordonner et d'arbitrer.</p>
<h3>Les étapes</h3>
<ol>
<li><strong>Prévoir les ventes</strong> à partir de l'historique, du marché et des actions commerciales.</li>
<li><strong>Estimer les coûts</strong> variables et fixes correspondants.</li>
<li><strong>Calculer le résultat prévisionnel</strong>.</li>
<li><strong>Traduire en trésorerie</strong> mois par mois, en tenant compte des délais d'encaissement et de paiement.</li>
<li><strong>Valider</strong> avec les responsables concernés.</li>
</ol>
<h3>Le suivi budgétaire</h3>
<p>Comparez régulièrement le <strong>réalisé</strong> au <strong>prévu</strong> et analysez les écarts. Un écart défavorable est un signal d'alerte, pas un reproche : cherchez-en la cause (volume, prix, coût) puis corrigez.</p>
<p><strong>Exemple :</strong> budget de ventes de 2 000 000 XOF en mars, réalisé de 1 700 000 XOF. L'écart est de 300 000 XOF, soit 15 % en dessous du prévu.</p>
<blockquote>Un budget n'est pas figé : on peut le réviser quand le contexte change.</blockquote>`,
        },
        {
          title: "Quelques indicateurs de pilotage",
          html: `<h3>Peu d'indicateurs, bien choisis</h3>
<p>Un tableau de bord utile contient quelques indicateurs suivis régulièrement, avec une valeur cible et un responsable.</p>
<h3>Indicateurs de base</h3>
<ul>
<li><strong>Croissance du chiffre d'affaires</strong> = (CA de la période - CA précédent) / CA précédent.</li>
<li><strong>Taux de marge</strong> : marge / chiffre d'affaires.</li>
<li><strong>Taux de résultat net</strong> : résultat net / chiffre d'affaires.</li>
<li><strong>Délai moyen de paiement des clients</strong> : créances clients / chiffre d'affaires TTC x 365.</li>
<li><strong>Trésorerie disponible</strong> et nombre de mois de charges qu'elle couvre.</li>
</ul>
<h3>Exemple</h3>
<p>Chiffre d'affaires passé de 8 000 000 à 10 000 000 XOF : croissance de 25 %. Résultat net de 800 000 XOF : taux de résultat net de 8 %.</p>
<h3>Conseils</h3>
<ol>
<li>Suivez l'évolution dans le temps plutôt qu'une valeur isolée.</li>
<li>Comparez à des références du secteur.</li>
<li>Associez chaque indicateur à une action possible.</li>
</ol>`,
        },
      ],
      quiz: [
        {
          statement: "Pourquoi une entreprise bénéficiaire peut-elle manquer de trésorerie ?",
          options: [
            { label: "Parce que le bénéfice est toujours imaginaire" },
            {
              label:
                "Parce que les clients peuvent payer en retard alors que les dépenses sont déjà réglées",
              correct: true,
            },
            { label: "Parce que la trésorerie n'existe pas au bilan" },
            { label: "Parce que les charges sont nulles" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Quels éléments entrent dans le calcul du BFR ? (plusieurs réponses)",
          options: [
            { label: "Les stocks", correct: true },
            { label: "Les créances clients", correct: true },
            { label: "Le capital social" },
            { label: "Les dettes fournisseurs (en déduction)", correct: true },
          ],
        },
        {
          statement:
            "Le chiffre d'affaires passe de 8 000 000 à 10 000 000 XOF. Quelle est la croissance ?",
          options: [
            { label: "2 %" },
            { label: "20 %" },
            { label: "25 %", correct: true },
            { label: "80 %" },
          ],
          explanation: "(10 000 000 - 8 000 000) / 8 000 000 = 25 %.",
        },
        vf(
          "Un budget doit rester figé toute l'année, même si le contexte change.",
          false,
          "On peut le réviser lorsque les hypothèses changent.",
        ),
      ],
    },
  ],
  exam: [
    {
      statement: "Parmi ces éléments, lequel figure à l'actif du bilan ?",
      options: [
        { label: "Les emprunts bancaires" },
        { label: "Les capitaux propres" },
        { label: "Les créances clients", correct: true },
        { label: "Les dettes fiscales" },
      ],
    },
    {
      statement:
        "Une entreprise a 5 000 000 XOF de produits et 4 200 000 XOF de charges sur l'année. Quel est son résultat ?",
      options: [
        { label: "Une perte de 800 000 XOF" },
        { label: "Un bénéfice de 800 000 XOF", correct: true },
        { label: "Un bénéfice de 9 200 000 XOF" },
        { label: "Un résultat nul" },
      ],
    },
    vf(
      "Le bilan est une photographie du patrimoine à une date donnée, alors que le compte de résultat retrace l'activité d'une période.",
      true,
    ),
    {
      kind: "MULTIPLE_CHOICE",
      statement: "Parmi ces dépenses, lesquelles sont des coûts fixes ? (plusieurs réponses)",
      options: [
        { label: "Le loyer du local", correct: true },
        { label: "Les matières premières consommées par unité produite" },
        { label: "Les salaires permanents", correct: true },
        { label: "Les assurances annuelles", correct: true },
      ],
    },
    {
      statement:
        "Un article se vend 10 000 XOF hors taxes, son coût variable est de 6 000 XOF. Quel est le taux de marge sur coûts variables ?",
      options: [
        { label: "40 %", correct: true },
        { label: "4 %" },
        { label: "60 %" },
        { label: "166 %" },
      ],
      explanation: "Marge de 4 000 XOF sur un prix de 10 000 XOF, soit 40 %.",
    },
    {
      statement:
        "Les coûts fixes sont de 900 000 XOF par mois et le taux de marge sur coûts variables est de 30 %. Quel est le seuil de rentabilité mensuel ?",
      options: [
        { label: "270 000 XOF" },
        { label: "1 200 000 XOF" },
        { label: "2 700 000 XOF" },
        { label: "3 000 000 XOF", correct: true },
      ],
      explanation: "900 000 / 0,30 = 3 000 000 XOF.",
    },
    {
      statement: "Quelle est la formule du besoin en fonds de roulement ?",
      options: [
        { label: "Capitaux propres + dettes" },
        { label: "Stocks + créances clients - dettes d'exploitation", correct: true },
        { label: "Produits - charges" },
        { label: "Prix de vente - coût variable" },
      ],
    },
    {
      statement: "Que faire face à un écart défavorable entre le budget et le réalisé ?",
      options: [
        { label: "Ignorer l'écart" },
        { label: "Falsifier le budget pour le faire coïncider" },
        { label: "Analyser la cause (volume, prix, coût) puis corriger", correct: true },
        { label: "Arrêter de suivre le budget" },
      ],
    },
    vf(
      "Une entreprise qui affiche un bénéfice dispose forcément de l'argent correspondant en banque.",
      false,
      "Les délais de paiement, les stocks et les investissements créent un décalage entre résultat et trésorerie.",
    ),
  ],
};
