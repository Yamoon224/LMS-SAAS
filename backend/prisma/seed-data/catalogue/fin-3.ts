import { vf, type SeedCourse, type SeedQuestion } from "../types";

/** Position cible de la bonne réponse, en rotation, pour varier l'ordre des options. */
const TARGETS = [0, 2, 3, 1, 2, 0, 3, 1, 0, 3, 2, 1];
let seq = 0;

/**
 * Question à choix unique : `correct` est l'indice de la bonne option dans l'ordre d'écriture ;
 * les options sont ensuite pivotées pour que la bonne réponse change de position d'une question à l'autre.
 */
const sc = (
  statement: string,
  options: [string, string, string, string],
  correct: number,
  explanation?: string,
): SeedQuestion => {
  const target = TARGETS[seq++ % TARGETS.length] ?? 0;
  const shift = (((correct - target) % 4) + 4) % 4;
  const rotated = options.map((_, i) => options[(i + shift) % 4] as string);
  return {
    statement,
    options: rotated.map((label, i) => ({ label, correct: i === target })),
    explanation,
  };
};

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

const TVA: SeedCourse = {
  title: "TVA : mécanisme, facturation et déclarations",
  subtitle: "Maîtriser la taxe sur la valeur ajoutée, de la facture à la déclaration mensuelle",
  description:
    "Comprenez comment fonctionne la TVA, qui la supporte et qui la reverse à l'État. Vous apprendrez à facturer correctement, à calculer la TVA à payer et à éviter les erreurs de déclaration les plus coûteuses.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 150,
  price: 0,
  objectives: [
    "Expliquer le principe de neutralité de la TVA pour l'entreprise",
    "Calculer la TVA collectée, la TVA déductible et la TVA à payer",
    "Rédiger une facture comportant les mentions obligatoires",
    "Distinguer opérations imposables, exonérées et hors champ",
    "Identifier les achats dont la TVA n'est pas déductible",
    "Organiser le calendrier et les justificatifs de déclaration",
  ],
  requirements: ["Notions de base en comptabilité commerciale", "Savoir calculer un pourcentage"],
  modules: [
    {
      title: "Le principe de la TVA",
      description: "Qui supporte la taxe, qui la collecte et comment elle se calcule.",
      minutes: 50,
      lessons: [
        {
          title: "Un impôt sur la consommation",
          html: `<h3>Le consommateur final paie, l'entreprise collecte</h3>
<p>La taxe sur la valeur ajoutée est un impôt indirect sur la consommation. Elle est facturée à chaque étape du circuit économique, mais son poids réel est supporté uniquement par le <strong>consommateur final</strong>. L'entreprise n'est qu'un intermédiaire : elle collecte la taxe auprès de ses clients et la reverse à l'administration fiscale.</p>
<h3>La taxe porte sur la valeur ajoutée</h3>
<p>À chaque stade, l'entreprise déduit la TVA qu'elle a payée à ses fournisseurs de celle qu'elle facture à ses clients. Elle ne reverse donc que la taxe correspondant à la valeur qu'elle a elle-même créée.</p>
<ul>
<li>Le producteur vend à un grossiste, qui vend à un détaillant, qui vend au public.</li>
<li>Chaque vendeur facture la TVA sur son prix hors taxes.</li>
<li>Chaque acheteur assujetti récupère la TVA figurant sur ses factures d'achat.</li>
</ul>
<p>Pour l'entreprise assujettie, la TVA est donc <strong>neutre</strong> : elle ne constitue ni une charge ni un produit.</p>`,
        },
        {
          title: "Calculer la TVA à payer",
          html: `<h3>Collectée moins déductible</h3>
<p>Chaque période, l'entreprise compare deux montants : la <strong>TVA collectée</strong> sur ses ventes et la <strong>TVA déductible</strong> sur ses achats et frais généraux. La différence est la TVA à reverser.</p>
<h3>Un exemple chiffré</h3>
<p>Avec un taux de 18 % pris à titre d'exemple (les taux varient selon les pays) :</p>
<ul>
<li>Ventes de 1 000 000 HT : TVA collectée de 180 000.</li>
<li>Achats de 600 000 HT : TVA déductible de 108 000.</li>
<li>TVA à payer : 180 000 - 108 000 = <strong>72 000</strong>.</li>
</ul>
<h3>Et si la déductible dépasse la collectée ?</h3>
<p>L'entreprise dispose alors d'un <strong>crédit de TVA</strong>. Selon la législation locale, il est reporté sur la période suivante ou, sous conditions, remboursé. Pour passer d'un prix TTC à un prix HT, on divise par (1 + taux), et non en retirant simplement le pourcentage.</p>`,
        },
      ],
      quiz: [
        sc(
          "Qui supporte économiquement la TVA ?",
          ["L'entreprise productrice", "Le grossiste", "Le consommateur final", "L'administration fiscale"],
          2,
        ),
        sc(
          "Une entreprise a collecté 250 000 de TVA et peut déduire 190 000. Quelle est la TVA à payer ?",
          ["440 000", "60 000", "190 000", "250 000"],
          1,
          "On soustrait la TVA déductible de la TVA collectée : 250 000 - 190 000.",
        ),
        vf(
          "Pour passer d'un prix TTC à un prix HT, il suffit de retirer le pourcentage de TVA du prix TTC.",
          false,
          "Il faut diviser le prix TTC par (1 + taux), car la taxe est calculée sur le prix hors taxes.",
        ),
      ],
    },
    {
      title: "Facturation et champ d'application",
      description: "Mentions de facture, opérations imposables et exonérées.",
      minutes: 50,
      lessons: [
        {
          title: "La facture, pièce maîtresse",
          html: `<h3>Sans facture conforme, pas de déduction</h3>
<p>Le client ne peut déduire la TVA que si la facture est régulière. Une facture incomplète expose le vendeur à des pénalités et prive l'acheteur de son droit à déduction.</p>
<h3>Les mentions habituellement exigées</h3>
<ul>
<li>Le nom, l'adresse et l'identifiant fiscal du vendeur et de l'acheteur.</li>
<li>Le numéro de facture, unique et chronologique, ainsi que la date.</li>
<li>La désignation, la quantité et le prix unitaire hors taxes de chaque produit ou service.</li>
<li>Le taux de TVA, le montant de la taxe et le total TTC.</li>
</ul>
<h3>Bonnes pratiques</h3>
<p>Numérotez les factures sans trou, conservez-en un double pendant la durée légale et n'effacez jamais une facture émise : en cas d'erreur, émettez un <strong>avoir</strong> qui l'annule ou la corrige. Les mentions précises varient légèrement d'un pays à l'autre : vérifiez toujours votre code des impôts.</p>`,
        },
        {
          title: "Opérations imposables, exonérées et déduction",
          html: `<h3>Trois situations à distinguer</h3>
<ul>
<li><strong>Opération imposable</strong> : la TVA est facturée et le droit à déduction est ouvert.</li>
<li><strong>Opération exonérée</strong> : la loi dispense de TVA certaines activités (par exemple, selon les pays, des produits de première nécessité ou des services de santé). Le vendeur ne facture pas de TVA et, en général, ne peut pas déduire celle de ses achats.</li>
<li><strong>Opération hors champ</strong> : elle ne relève pas de la TVA, par exemple le salaire versé à un employé.</li>
</ul>
<h3>Cas particulier des exportations</h3>
<p>Les exportations sont en principe exonérées avec droit à déduction : le bien est taxé dans le pays de consommation, pas dans le pays d'origine.</p>
<h3>Limites à la déduction</h3>
<p>La TVA n'est déductible que si le bien ou le service sert à l'activité imposable. Elle est souvent exclue pour les dépenses somptuaires ou personnelles, et pour certains véhicules de tourisme.</p>`,
        },
      ],
      quiz: [
        mc(
          "Quelles mentions figurent habituellement sur une facture soumise à la TVA ?",
          ["Le numéro de facture", "Le taux de TVA appliqué", "Le salaire du dirigeant", "Le montant total TTC"],
          [0, 1, 3],
        ),
        sc(
          "Que faut-il faire en cas d'erreur sur une facture déjà émise ?",
          ["La supprimer du carnet", "Émettre un avoir", "La corriger au stylo", "Ne rien faire"],
          1,
          "Une facture émise ne s'efface pas : l'avoir l'annule ou la rectifie.",
        ),
        vf(
          "Une exportation est en principe exonérée de TVA avec droit à déduction.",
          true,
          "Le bien est taxé dans le pays où il est consommé.",
        ),
      ],
    },
    {
      title: "Déclarations et bonnes pratiques",
      description: "Calendrier, justificatifs, erreurs fréquentes et contrôle fiscal.",
      minutes: 50,
      lessons: [
        {
          title: "Déclarer et payer dans les délais",
          html: `<h3>Un rendez-vous périodique</h3>
<p>Les entreprises assujetties déposent une déclaration de TVA à intervalle régulier, le plus souvent chaque mois, parfois chaque trimestre pour les petites structures selon le régime. La déclaration récapitule la TVA collectée, la TVA déductible et le solde à payer ou le crédit à reporter.</p>
<h3>Les étapes de préparation</h3>
<ol>
<li>Clôturer les ventes et les achats de la période.</li>
<li>Rapprocher les montants de TVA de la comptabilité.</li>
<li>Vérifier que chaque facture d'achat déduite est régulière.</li>
<li>Déposer la déclaration, puis régler la taxe avant la date limite.</li>
</ol>
<h3>Le coût du retard</h3>
<p>Un dépôt tardif ou un paiement en retard entraîne des majorations et des intérêts. Inscrivez les échéances dans un calendrier fiscal et désignez un responsable. Même sans activité, une déclaration dite « néant » est souvent obligatoire.</p>`,
        },
        {
          title: "Erreurs fréquentes et contrôle fiscal",
          html: `<h3>Les erreurs qui coûtent cher</h3>
<ul>
<li>Déduire la TVA d'une facture au nom d'un autre que l'entreprise.</li>
<li>Déduire la TVA de dépenses personnelles du dirigeant.</li>
<li>Oublier de facturer la TVA sur une prestation imposable.</li>
<li>Ne pas conserver les justificatifs d'exportation.</li>
</ul>
<h3>Que contrôle l'administration ?</h3>
<p>Lors d'une vérification, l'inspecteur rapproche les déclarations, la comptabilité, les relevés bancaires et les factures. Un crédit de TVA important ou récurrent attire particulièrement l'attention.</p>
<h3>Se préparer</h3>
<p>Classez les pièces par période, tenez une comptabilité à jour et documentez les opérations exceptionnelles. En cas de désaccord, le dialogue contradictoire permet de répondre aux observations avant tout redressement définitif : lisez attentivement chaque notification et respectez les délais de réponse indiqués.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que doit-on faire avant de déposer une déclaration de TVA ?",
          ["Détruire les factures de la période", "Rapprocher la TVA de la comptabilité", "Attendre le contrôle fiscal", "Supprimer les achats sans facture"],
          1,
        ),
        sc(
          "Quelle erreur prive l'entreprise d'une déduction légitime ?",
          ["Classer les pièces par période", "Déduire la TVA d'une facture irrégulière", "Tenir un calendrier fiscal", "Désigner un responsable"],
          1,
          "La déduction n'est valable que sur une facture régulière, établie au nom de l'entreprise.",
        ),
        vf(
          "Une entreprise assujettie sans activité sur la période n'a jamais à déposer de déclaration.",
          false,
          "Une déclaration « néant » est souvent obligatoire.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "La TVA est neutre pour l'entreprise assujettie parce que :",
      ["Elle ne la verse jamais", "Elle déduit la taxe payée de la taxe facturée", "Elle la supporte entièrement", "Elle ne figure pas sur les factures"],
      1,
    ),
    sc(
      "Ventes HT : 800 000 ; achats HT : 500 000 ; taux de 18 %. Quelle est la TVA à payer ?",
      ["54 000", "144 000", "90 000", "234 000"],
      0,
      "TVA collectée 144 000 - TVA déductible 90 000 = 54 000.",
    ),
    vf("Le consommateur final peut récupérer la TVA qu'il a payée.", false),
    sc(
      "Un crédit de TVA apparaît lorsque :",
      ["La TVA collectée dépasse la déductible", "La TVA déductible dépasse la collectée", "L'entreprise est exonérée", "La facture est un avoir"],
      1,
    ),
    mc(
      "Quels éléments sont des mentions habituelles d'une facture ?",
      ["Le prix unitaire hors taxes", "Le numéro unique et chronologique", "Le montant de la TVA", "L'opinion du client"],
      [0, 1, 2],
    ),
    sc(
      "Comment corrige-t-on une facture déjà émise et erronée ?",
      ["En la remplaçant en silence", "Par un avoir", "En la déchirant", "En changeant la date"],
      1,
    ),
    vf(
      "La TVA sur des dépenses strictement personnelles du dirigeant est déductible.",
      false,
      "La déduction suppose que la dépense serve à l'activité imposable.",
    ),
    sc(
      "Quelle est la conséquence d'un retard de paiement de la TVA ?",
      ["Aucune", "Des majorations et des intérêts", "Un remboursement automatique", "Une exonération"],
      1,
    ),
  ],
};

const IMPOT_SOCIETES: SeedCourse = {
  title: "Impôt sur les sociétés : du résultat comptable au résultat fiscal",
  subtitle: "Déterminer le bénéfice imposable, gérer les déficits et calculer l'impôt à payer",
  description:
    "Cette formation explique comment passer du résultat comptable au résultat fiscal d'une société. Vous verrez les charges déductibles, les retraitements extra-comptables, le report des déficits et le calendrier de paiement de l'impôt.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 240,
  price: 22000,
  compareAtPrice: 30000,
  objectives: [
    "Expliquer qui est redevable de l'impôt sur les sociétés et sur quelle base",
    "Calculer un résultat fiscal à partir du résultat comptable",
    "Appliquer les conditions de déductibilité d'une charge",
    "Réintégrer les dépenses non déductibles et déduire les produits exonérés",
    "Gérer un déficit reportable sur les exercices suivants",
    "Planifier les acomptes et le solde de l'impôt",
  ],
  requirements: ["Connaître le compte de résultat", "Avoir suivi une initiation à la comptabilité"],
  modules: [
    {
      title: "Le cadre de l'impôt sur les sociétés",
      description: "Redevables, base d'imposition et logique générale de l'impôt.",
      minutes: 80,
      lessons: [
        {
          title: "Qui paie et sur quoi ?",
          html: `<h3>Une taxation du bénéfice</h3>
<p>L'impôt sur les sociétés (IS) frappe les <strong>bénéfices</strong> réalisés par les sociétés de capitaux et par les entités assimilées. Il est distinct de l'impôt sur le revenu des associés : la société paie d'abord son propre impôt, puis les dividendes distribués peuvent être imposés à leur tour chez les actionnaires.</p>
<h3>Les redevables</h3>
<ul>
<li>Les sociétés anonymes et les sociétés à responsabilité limitée, en principe.</li>
<li>Les sociétés de personnes qui optent pour l'IS, lorsque la loi le permet.</li>
<li>Certaines associations ou établissements publics, pour leurs activités lucratives.</li>
</ul>
<h3>Territorialité</h3>
<p>Le principe courant est celui de la <strong>territorialité</strong> : une société est imposée sur les bénéfices de ses activités exercées dans le pays. Le taux et les règles exactes dépendent de chaque législation nationale : le taux normal se situe souvent entre 25 % et 35 % dans l'espace africain francophone, avec des régimes particuliers pour certains secteurs.</p>`,
        },
        {
          title: "Le résultat fiscal, une construction en trois temps",
          html: `<h3>Le point de départ : le résultat comptable</h3>
<p>Le bénéfice imposable n'est pas toujours égal au bénéfice affiché par la comptabilité. La loi fiscale impose ses propres règles, d'où des <strong>retraitements extra-comptables</strong> effectués hors comptabilité, sur un tableau annexé à la déclaration.</p>
<h3>La formule</h3>
<ol>
<li>On part du résultat comptable avant impôt.</li>
<li>On <strong>réintègre</strong> (on ajoute) les charges comptabilisées mais non déductibles fiscalement.</li>
<li>On <strong>déduit</strong> les produits non imposables et les éventuels déficits antérieurs reportables.</li>
</ol>
<p>Résultat fiscal = résultat comptable + réintégrations - déductions.</p>
<h3>Exemple</h3>
<p>Un résultat comptable de 10 000 000, des amendes pour 500 000 et des dépenses somptuaires non admises pour 700 000 donnent un résultat fiscal de <strong>11 200 000</strong>. L'impôt se calcule sur ce dernier montant, et non sur 10 000 000.</p>`,
        },
      ],
      quiz: [
        sc(
          "Sur quelle base l'impôt sur les sociétés est-il calculé ?",
          ["Le chiffre d'affaires", "Le résultat fiscal", "Le capital social", "La masse salariale"],
          1,
        ),
        sc(
          "Résultat comptable : 6 000 000. Réintégrations : 400 000. Déductions : 100 000. Quel est le résultat fiscal ?",
          ["6 500 000", "5 700 000", "6 300 000", "5 500 000"],
          2,
          "6 000 000 + 400 000 - 100 000 = 6 300 000.",
        ),
        vf(
          "Les dividendes sont déjà imposés à l'IS, donc ils ne peuvent plus jamais être taxés chez l'actionnaire.",
          false,
          "Selon les pays, les dividendes peuvent subir une retenue ou un impôt chez le bénéficiaire.",
        ),
      ],
    },
    {
      title: "Charges déductibles et retraitements",
      description: "Conditions de déductibilité, charges refusées et amortissements.",
      minutes: 80,
      lessons: [
        {
          title: "Quand une charge est-elle déductible ?",
          html: `<h3>Les conditions classiques</h3>
<p>Pour réduire le bénéfice imposable, une charge doit généralement remplir plusieurs conditions cumulatives :</p>
<ul>
<li>Être engagée dans l'<strong>intérêt de l'entreprise</strong> et non dans l'intérêt personnel d'un dirigeant.</li>
<li>Correspondre à une dépense <strong>effective</strong> et ne pas être fictive.</li>
<li>Être appuyée par une <strong>pièce justificative</strong> régulière.</li>
<li>Se rattacher à l'exercice concerné.</li>
<li>Ne pas être exclue expressément par la loi.</li>
</ul>
<h3>Exemples fréquemment contestés</h3>
<p>Les amendes et pénalités, les dépenses somptuaires, les cadeaux excessifs, les rémunérations manifestement exagérées et les charges payées à des entreprises situées dans des territoires à fiscalité privilégiée sans justification sont souvent écartés, partiellement ou totalement.</p>
<p>Une charge refusée n'est pas supprimée de la comptabilité : elle est simplement réintégrée dans le calcul du résultat fiscal.</p>`,
        },
        {
          title: "Amortissements et provisions",
          html: `<h3>Amortir pour répartir le coût</h3>
<p>Un bien durable, comme une machine ou un véhicule, se déprécie avec le temps. L'<strong>amortissement</strong> répartit son coût sur sa durée d'utilisation, ce qui réduit chaque année le bénéfice imposable.</p>
<h3>Les règles courantes</h3>
<ul>
<li>L'amortissement est calculé sur la valeur d'acquisition, hors terrains qui ne se déprécient pas.</li>
<li>Les durées et les taux admis par le fisc sont encadrés. Un amortissement excessif est réintégré.</li>
<li>Un amortissement non comptabilisé une année est souvent perdu fiscalement.</li>
</ul>
<h3>Les provisions</h3>
<p>Une <strong>provision</strong> constate une perte ou une charge probable, par exemple une créance client douteuse. Elle n'est déductible que si le risque est précis, nettement probable et justifié. Une provision devenue sans objet est ensuite reprise et redevient imposable.</p>
<p>Exemple : un véhicule de 12 000 000 amorti sur 5 ans en linéaire génère une charge annuelle de 2 400 000.</p>`,
        },
      ],
      quiz: [
        mc(
          "Quelles sont des conditions habituelles de déductibilité d'une charge ?",
          ["Être engagée dans l'intérêt de l'entreprise", "Être justifiée par une pièce régulière", "Être payée en espèces uniquement", "Se rattacher à l'exercice"],
          [0, 1, 3],
        ),
        sc(
          "Que devient une charge refusée par le fisc ?",
          ["Elle est supprimée de la comptabilité", "Elle est réintégrée dans le résultat fiscal", "Elle devient un produit comptable", "Elle est reportée sans limite"],
          1,
        ),
        sc(
          "Un véhicule de 12 000 000 est amorti en linéaire sur 5 ans. Quelle est l'annuité ?",
          ["1 200 000", "2 000 000", "2 400 000", "3 000 000"],
          2,
          "12 000 000 divisé par 5 donne 2 400 000.",
        ),
      ],
    },
    {
      title: "Déficits, acomptes et paiement",
      description: "Report des déficits, calendrier de paiement et sécurisation des déclarations.",
      minutes: 80,
      lessons: [
        {
          title: "Les déficits et leur report",
          html: `<h3>Quand le résultat fiscal est négatif</h3>
<p>Une société qui subit une perte fiscale ne paie pas d'impôt sur cet exercice. Le déficit n'est pas perdu : il peut généralement être <strong>reporté en avant</strong> et déduit des bénéfices des exercices suivants, pendant une durée limitée fixée par la loi, souvent trois à cinq ans.</p>
<h3>Un exemple</h3>
<ul>
<li>Année 1 : déficit fiscal de 4 000 000.</li>
<li>Année 2 : bénéfice avant déficit de 3 000 000, ramené à 0 après imputation ; il reste 1 000 000 à reporter.</li>
<li>Année 3 : bénéfice avant déficit de 5 000 000, ramené à 4 000 000 après imputation du solde.</li>
</ul>
<h3>Points d'attention</h3>
<p>Les amortissements réputés différés (réguliers mais non déductibles faute de bénéfice) obéissent souvent à un régime particulier : ils sont reportables sans limite de durée dans plusieurs législations. Conservez soigneusement le suivi des déficits : l'administration peut vérifier un déficit tant que l'exercice qui l'a généré est encore contrôlable ou imputé.</p>`,
        },
        {
          title: "Acomptes, solde et sécurité des déclarations",
          html: `<h3>Payer au fil de l'année</h3>
<p>L'IS n'est pas payé en une seule fois après la clôture. L'entreprise verse en général des <strong>acomptes</strong> en cours d'exercice, calculés sur la base de l'impôt de l'année précédente, puis règle le <strong>solde</strong> après avoir déterminé son résultat réel. Un trop-versé donne lieu à un crédit imputable ou à un remboursement.</p>
<h3>L'impôt minimum</h3>
<p>Beaucoup de pays prévoient un <strong>impôt minimum</strong> dû même en cas de déficit, calculé sur le chiffre d'affaires, afin d'éviter qu'une société active ne paie jamais rien.</p>
<h3>Sécuriser la déclaration</h3>
<ol>
<li>Établir le tableau de passage du résultat comptable au résultat fiscal.</li>
<li>Rapprocher le résultat des états financiers certifiés.</li>
<li>Déposer la déclaration et les annexes avant la date limite.</li>
<li>Archiver les pièces justificatives pendant le délai de reprise de l'administration.</li>
</ol>`,
        },
      ],
      quiz: [
        sc(
          "Un déficit fiscal peut généralement être :",
          ["Remboursé immédiatement en espèces", "Reporté sur les bénéfices futurs", "Transféré à un autre associé", "Ignoré sans conséquence"],
          1,
        ),
        sc(
          "Année 1 : déficit de 4 000 000. Année 2 : bénéfice de 3 000 000. Quel déficit reste-t-il à reporter ?",
          ["0", "1 000 000", "3 000 000", "4 000 000"],
          1,
          "Le bénéfice de 3 000 000 absorbe une partie du déficit, il reste 1 000 000.",
        ),
        vf(
          "L'impôt minimum peut être dû même si la société est déficitaire.",
          true,
          "Il est souvent calculé sur le chiffre d'affaires.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quel impôt frappe les bénéfices des sociétés ?",
      ["L'impôt sur les sociétés", "La taxe sur la valeur ajoutée", "La taxe foncière", "Les droits de douane"],
      0,
    ),
    sc(
      "Quelle formule donne le résultat fiscal ?",
      ["Résultat comptable + réintégrations - déductions", "Chiffre d'affaires - capital", "Résultat comptable - réintégrations + déductions", "Produits + charges"],
      0,
    ),
    mc(
      "Quelles charges sont souvent partiellement ou totalement refusées en déduction ?",
      ["Les amendes et pénalités", "Les dépenses somptuaires", "Les salaires justifiés", "Les rémunérations manifestement exagérées"],
      [0, 1, 3],
    ),
    vf(
      "Une charge non déductible disparaît de la comptabilité de la société.",
      false,
      "Elle reste enregistrée ; elle est seulement réintégrée pour le calcul du résultat fiscal.",
    ),
    sc(
      "Pourquoi les terrains ne sont-ils pas amortis ?",
      ["Ils coûtent trop cher", "Ils ne se déprécient pas avec le temps", "Ils sont exonérés", "Ils appartiennent à l'État"],
      1,
    ),
    sc(
      "Résultat comptable de 10 000 000, amendes de 500 000 et dépenses non admises de 700 000. Quel est le résultat fiscal ?",
      ["10 000 000", "11 200 000", "8 800 000", "9 500 000"],
      1,
    ),
    sc(
      "À quoi servent les acomptes d'IS ?",
      ["À payer l'impôt progressivement en cours d'exercice", "À réduire le capital", "À rembourser les dividendes", "À annuler le déficit"],
      0,
    ),
    vf(
      "Un déficit fiscal peut être déduit des bénéfices des exercices suivants dans la limite de la durée prévue par la loi.",
      true,
    ),
  ],
};

const PAIE: SeedCourse = {
  title: "Paie et cotisations sociales : établir un bulletin sans erreur",
  subtitle: "Du salaire brut au net à payer, avec les cotisations, retenues et obligations déclaratives",
  description:
    "Apprenez à construire un bulletin de paie, à calculer les cotisations salariales et patronales et à respecter les échéances sociales et fiscales. Une formation pratique pour les gestionnaires, comptables et dirigeants de PME.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 210,
  price: 18500,
  objectives: [
    "Distinguer salaire brut, net imposable et net à payer",
    "Calculer les cotisations salariales et patronales",
    "Établir un bulletin de paie complet et lisible",
    "Traiter les heures supplémentaires, primes et absences",
    "Appliquer la retenue à la source de l'impôt sur les salaires",
    "Respecter les déclarations sociales et conserver les documents",
  ],
  requirements: ["Notions de base du contrat de travail", "Savoir utiliser un tableur"],
  modules: [
    {
      title: "Les éléments de la paie",
      description: "Brut, net, cotisations et structure du bulletin.",
      minutes: 70,
      lessons: [
        {
          title: "Du brut au net",
          html: `<h3>Trois montants à ne pas confondre</h3>
<p>Le <strong>salaire brut</strong> est la rémunération contractuelle avant toute retenue : salaire de base, primes, heures supplémentaires. Le <strong>net à payer</strong> est la somme réellement versée au salarié après retenues. Entre les deux, on trouve les cotisations sociales salariales et l'impôt prélevé à la source.</p>
<h3>Le circuit de calcul</h3>
<ol>
<li>Additionner les éléments du salaire brut.</li>
<li>Retrancher les cotisations salariales (retraite, assurance maladie, etc.).</li>
<li>Calculer l'impôt sur les salaires sur la base imposable.</li>
<li>Retrancher les éventuelles avances ou saisies pour obtenir le net à payer.</li>
</ol>
<p>Exemple simplifié : brut de 300 000, cotisations salariales de 18 000 et impôt de 12 000 donnent un net à payer de <strong>270 000</strong>. Les taux réels varient selon la législation nationale et la caisse de sécurité sociale.</p>`,
        },
        {
          title: "Cotisations salariales et patronales",
          html: `<h3>Deux parts distinctes</h3>
<p>Les cotisations sociales financent la retraite, la maladie, les accidents du travail et les prestations familiales. Une part est retenue sur le salaire (la <strong>part salariale</strong>), l'autre est supportée en plus par l'employeur (la <strong>part patronale</strong>).</p>
<h3>Ce qu'il faut retenir</h3>
<ul>
<li>La part salariale diminue le net du salarié.</li>
<li>La part patronale s'ajoute au coût de l'employeur ; elle n'apparaît pas dans le net.</li>
<li>Les cotisations sont calculées sur une assiette, parfois plafonnée.</li>
<li>L'employeur verse les deux parts à l'organisme social, généralement chaque mois ou chaque trimestre.</li>
</ul>
<h3>Le coût total</h3>
<p>Le <strong>coût employeur</strong> est égal au salaire brut plus les cotisations patronales. Pour un brut de 300 000 et 20 % de charges patronales, il atteint 360 000. Retenez que le net perçu par le salarié ne reflète qu'une partie de ce que l'entreprise dépense réellement.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel montant le salarié reçoit-il réellement sur son compte ?",
          ["Le salaire brut", "Le net à payer", "Le coût employeur", "L'assiette de cotisations"],
          1,
        ),
        sc(
          "Brut de 300 000 ; cotisations salariales de 18 000 ; impôt de 12 000. Quel est le net à payer ?",
          ["270 000", "282 000", "288 000", "318 000"],
          0,
          "300 000 - 18 000 - 12 000 = 270 000.",
        ),
        sc(
          "Brut de 300 000 et charges patronales de 20 %. Quel est le coût employeur ?",
          ["320 000", "300 000", "380 000", "360 000"],
          3,
        ),
      ],
    },
    {
      title: "Établir le bulletin de paie",
      description: "Mentions, variables de paie, heures supplémentaires et absences.",
      minutes: 70,
      lessons: [
        {
          title: "Le contenu du bulletin",
          html: `<h3>Un document obligatoire</h3>
<p>Le bulletin de paie est remis au salarié à chaque paiement. Il prouve la rémunération, sert de pièce pour un crédit ou une retraite, et peut être produit devant l'inspection du travail.</p>
<h3>Les rubriques habituelles</h3>
<ul>
<li>L'identité de l'employeur et du salarié, son emploi et sa qualification.</li>
<li>La période de paie et le nombre d'heures ou de jours payés.</li>
<li>Le détail des éléments du salaire : base, primes, indemnités.</li>
<li>Les cotisations salariales et l'impôt retenu, ligne par ligne.</li>
<li>Le net à payer et la date de paiement.</li>
</ul>
<h3>Bonnes pratiques</h3>
<p>Le bulletin doit être clair, daté et conservé par l'employeur pendant la durée légale. Le salarié, lui, a intérêt à garder tous ses bulletins sans limite. Un document mal tenu fragilise l'entreprise lors d'un litige prud'homal et d'un contrôle de la sécurité sociale.</p>`,
        },
        {
          title: "Variables de paie : heures, primes et absences",
          html: `<h3>Les éléments qui changent chaque mois</h3>
<p>Le salaire de base est stable, mais plusieurs <strong>variables</strong> modifient le brut de chaque mois :</p>
<ul>
<li><strong>Heures supplémentaires</strong> : les heures au-delà de la durée légale sont payées avec une majoration fixée par la loi ou la convention collective.</li>
<li><strong>Primes</strong> : ancienneté, rendement, transport. Certaines sont soumises à cotisations, d'autres partiellement exonérées.</li>
<li><strong>Absences</strong> : congé payé maintenu, absence injustifiée retenue au prorata.</li>
<li><strong>Avances et acomptes</strong> : retranchés du net.</li>
</ul>
<h3>Calcul de la retenue pour absence</h3>
<p>Pour 2 jours d'absence non rémunérée sur un mois conventionnel de 26 jours et un salaire de 260 000, la retenue vaut 260 000 divisé par 26, multiplié par 2, soit <strong>20 000</strong>. Appliquez toujours la méthode prévue par votre convention collective et conservez la justification de l'absence.</p>`,
        },
      ],
      quiz: [
        mc(
          "Quelles rubriques apparaissent habituellement sur un bulletin de paie ?",
          ["La période de paie", "Les cotisations salariales", "Le bilan de l'entreprise", "Le net à payer"],
          [0, 1, 3],
        ),
        sc(
          "Salaire de 260 000, mois de 26 jours, 2 jours d'absence non payée. Quelle est la retenue ?",
          ["10 000", "20 000", "26 000", "52 000"],
          1,
          "260 000 / 26 = 10 000 par jour, soit 20 000 pour 2 jours.",
        ),
        vf(
          "Les heures supplémentaires sont payées sans majoration.",
          false,
          "La loi ou la convention collective prévoit une majoration.",
        ),
      ],
    },
    {
      title: "Obligations déclaratives et conformité",
      description: "Impôt sur les salaires, déclarations sociales, contrôle et archivage.",
      minutes: 70,
      lessons: [
        {
          title: "L'impôt retenu à la source",
          html: `<h3>L'employeur, collecteur d'impôt</h3>
<p>Dans la plupart des pays, l'employeur retient l'impôt sur les salaires au moment du paiement, puis le reverse à l'administration fiscale. Le salarié n'a pas à le payer lui-même, mais l'employeur engage sa responsabilité s'il oublie de le retenir ou de le verser.</p>
<h3>Comment se calcule-t-il ?</h3>
<ul>
<li>On part du salaire brut imposable.</li>
<li>On retranche les cotisations sociales salariales déductibles.</li>
<li>On applique, selon le pays, un barème progressif par tranches, éventuellement avec des abattements ou une prise en compte de la situation familiale.</li>
</ul>
<h3>Barème progressif</h3>
<p>Dans un barème progressif, chaque tranche de revenu est taxée à son propre taux : un salaire plus élevé n'entraîne pas un taux supérieur sur la totalité du revenu, mais seulement sur la part qui dépasse le seuil de la tranche. Reversement et déclaration doivent respecter le calendrier fixé par l'administration.</p>`,
        },
        {
          title: "Déclarations sociales, contrôle et archivage",
          html: `<h3>Des obligations régulières</h3>
<p>L'employeur doit déclarer les salariés auprès de l'organisme de sécurité sociale dès l'embauche, puis déclarer périodiquement les salaires versés et payer les cotisations correspondantes. Un salarié non déclaré expose l'entreprise à de lourdes sanctions et le prive de ses droits sociaux.</p>
<h3>Les risques en cas de manquement</h3>
<ul>
<li>Majorations de retard sur les cotisations.</li>
<li>Redressement après un contrôle de la sécurité sociale ou de l'inspection du travail.</li>
<li>Litiges avec les salariés pour salaires ou congés impayés.</li>
</ul>
<h3>Organiser la paie</h3>
<ol>
<li>Tenir un registre du personnel à jour.</li>
<li>Collecter les variables avant une date limite mensuelle.</li>
<li>Faire contrôler le bulletin par une seconde personne.</li>
<li>Archiver les bulletins, déclarations et preuves de paiement pendant la durée légale.</li>
</ol>
<p>La confidentialité des données de paie est aussi une obligation : limitez l'accès aux seules personnes habilitées.</p>`,
        },
      ],
      quiz: [
        sc(
          "Qui retient et reverse l'impôt sur les salaires dans un système de retenue à la source ?",
          ["Le salarié", "L'employeur", "La banque", "Le syndicat"],
          1,
        ),
        sc(
          "Dans un barème progressif par tranches, le taux supérieur s'applique :",
          ["À la totalité du revenu", "Seulement à la part du revenu dans la tranche concernée", "Seulement aux primes", "Uniquement aux cotisations"],
          1,
        ),
        vf(
          "Faire contrôler un bulletin de paie par une seconde personne est une bonne pratique de fiabilisation.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Que représente le net à payer ?",
      ["Le brut avant retenues", "La somme versée après retenues", "Le coût employeur", "Le total des cotisations"],
      1,
    ),
    sc(
      "La part patronale des cotisations est :",
      ["Retenue sur le salaire", "Supportée en plus par l'employeur", "Payée par le salarié directement", "Facultative"],
      1,
    ),
    sc(
      "Brut de 400 000, cotisations salariales de 24 000, impôt de 20 000. Quel est le net à payer ?",
      ["356 000", "376 000", "380 000", "444 000"],
      0,
      "400 000 - 24 000 - 20 000 = 356 000.",
    ),
    vf("Le coût employeur est égal au net à payer du salarié.", false, "Il comprend le brut et les cotisations patronales."),
    mc(
      "Quelles sont des variables de paie ?",
      ["Les heures supplémentaires", "Le nom du dirigeant", "Les primes", "Les absences non payées"],
      [0, 2, 3],
    ),
    sc(
      "Salaire de 312 000, mois de 26 jours, 3 jours d'absence non payée. Quelle est la retenue ?",
      ["24 000", "30 000", "36 000", "42 000"],
      2,
      "312 000 / 26 = 12 000 par jour ; 12 000 x 3 = 36 000.",
    ),
    sc(
      "Quelle conséquence peut avoir l'omission de déclarer un salarié ?",
      ["Aucune", "De lourdes sanctions et la perte de droits sociaux pour le salarié", "Une exonération de cotisations", "Un crédit d'impôt"],
      1,
    ),
    vf(
      "Un salarié a lui-même l'obligation de reverser à l'administration l'impôt retenu à la source sur son salaire.",
      false,
      "C'est l'employeur qui le retient et le reverse.",
    ),
  ],
};

const OHADA_COMMERCIAL: SeedCourse = {
  title: "Droit commercial OHADA : commerçant, RCCM et fonds de commerce",
  subtitle: "Les règles communes du droit des affaires dans l'espace OHADA, expliquées pas à pas",
  description:
    "Découvrez l'organisation de l'OHADA et les règles du droit commercial général : statut de commerçant, entreprenant, immatriculation au RCCM, bail professionnel et fonds de commerce. Un socle indispensable pour tout entrepreneur ou gestionnaire exerçant en Afrique francophone.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 180,
  price: 0,
  objectives: [
    "Présenter l'OHADA, ses actes uniformes et sa juridiction commune",
    "Définir l'acte de commerce et la qualité de commerçant",
    "Expliquer le statut de l'entreprenant et ses avantages",
    "Décrire l'immatriculation au RCCM et les obligations du commerçant",
    "Identifier les éléments d'un fonds de commerce",
  ],
  requirements: ["Aucun prérequis juridique", "Un intérêt pour la création ou la gestion d'entreprise"],
  modules: [
    {
      title: "Comprendre l'OHADA",
      description: "Origine, institutions et force des actes uniformes.",
      minutes: 60,
      lessons: [
        {
          title: "Un droit des affaires harmonisé",
          html: `<h3>Pourquoi l'OHADA ?</h3>
<p>L'Organisation pour l'harmonisation en Afrique du droit des affaires a été créée par le traité de Port-Louis, signé en 1993. Son but : offrir aux entreprises un droit moderne, commun et prévisible, afin de renforcer la sécurité juridique et d'attirer les investisseurs. Elle regroupe aujourd'hui dix-sept États membres d'Afrique de l'Ouest et du Centre.</p>
<h3>Les actes uniformes</h3>
<p>Les règles communes sont contenues dans des <strong>actes uniformes</strong> adoptés par le Conseil des ministres. Ils couvrent notamment :</p>
<ul>
<li>le droit commercial général ;</li>
<li>les sociétés commerciales et le groupement d'intérêt économique ;</li>
<li>les sûretés, les procédures collectives et le recouvrement ;</li>
<li>l'arbitrage, la comptabilité et le transport de marchandises par route.</li>
</ul>
<p>Ils sont <strong>directement applicables</strong> dans les États membres et priment sur les règles nationales contraires, sans avoir besoin d'une loi de transposition.</p>`,
        },
        {
          title: "Les institutions de l'OHADA",
          html: `<h3>Quatre organes principaux</h3>
<ul>
<li><strong>La Conférence des chefs d'État et de gouvernement</strong>, organe suprême de l'organisation.</li>
<li><strong>Le Conseil des ministres</strong>, qui adopte les actes uniformes.</li>
<li><strong>Le Secrétariat permanent</strong>, qui prépare les textes et assure le suivi.</li>
<li><strong>La Cour commune de justice et d'arbitrage (CCJA)</strong>, installée à Abidjan.</li>
</ul>
<h3>Le rôle de la CCJA</h3>
<p>La CCJA assure l'interprétation et l'application uniformes des actes uniformes. Elle peut être saisie comme juridiction de cassation : elle tranche alors le litige en lieu et place des cours suprêmes nationales dans les matières relevant du droit uniforme. Elle administre également des procédures d'arbitrage.</p>
<h3>Conséquence pratique</h3>
<p>Une même règle est donc interprétée de façon cohérente dans tous les États membres, ce qui réduit les divergences et facilite les échanges commerciaux entre pays de l'espace.</p>`,
        },
      ],
      quiz: [
        sc(
          "Où est installée la Cour commune de justice et d'arbitrage de l'OHADA ?",
          ["Dakar", "Douala", "Abidjan", "Libreville"],
          2,
        ),
        sc(
          "Quel organe adopte les actes uniformes ?",
          ["La CCJA", "Le Conseil des ministres", "Le Secrétariat permanent", "Un tribunal de commerce"],
          1,
        ),
        vf(
          "Les actes uniformes nécessitent une loi nationale de transposition avant d'être applicables.",
          false,
          "Ils sont directement applicables dans les États membres.",
        ),
      ],
    },
    {
      title: "Le commerçant et l'entreprenant",
      description: "Actes de commerce, statuts et obligations.",
      minutes: 60,
      lessons: [
        {
          title: "Actes de commerce et qualité de commerçant",
          html: `<h3>L'acte de commerce</h3>
<p>Est un <strong>acte de commerce</strong> l'opération par laquelle une personne s'entremet dans la circulation de biens ou de services en vue de réaliser un profit : achat pour revendre, location de meubles, transport, banque, assurance, courtage. Certains actes sont commerciaux par leur <strong>forme</strong>, comme la lettre de change.</p>
<h3>Le commerçant</h3>
<p>Le commerçant est la personne qui accomplit des actes de commerce et en fait sa <strong>profession habituelle</strong>. Il est soumis à des obligations particulières :</p>
<ul>
<li>s'immatriculer au registre du commerce et du crédit mobilier ;</li>
<li>tenir une comptabilité conforme au droit comptable de l'espace OHADA ;</li>
<li>respecter les règles de la concurrence loyale.</li>
</ul>
<h3>Une prescription courte</h3>
<p>Les obligations nées entre commerçants à l'occasion de leur commerce se prescrivent en principe par <strong>cinq ans</strong>, sauf délai plus court prévu par un texte. Conserver les documents commerciaux est donc essentiel pour prouver ses droits.</p>`,
        },
        {
          title: "Le statut de l'entreprenant",
          html: `<h3>Un statut simplifié pour les petites activités</h3>
<p>Le droit commercial général a créé le statut d'<strong>entreprenant</strong> : il s'adresse à la personne physique qui exerce une petite activité professionnelle civile, commerciale, artisanale ou agricole, dont le chiffre d'affaires annuel reste inférieur à des seuils fixés par chaque État.</p>
<h3>Ses avantages</h3>
<ul>
<li>Une <strong>déclaration d'activité</strong> simple au registre, à la place d'une immatriculation complète.</li>
<li>Des obligations comptables allégées, adaptées à la taille de l'activité.</li>
<li>Un régime fiscal souvent simplifié, selon les règles nationales.</li>
</ul>
<h3>Ses limites</h3>
<p>Si l'entreprenant dépasse les seuils de chiffre d'affaires pendant deux années consécutives, il doit s'immatriculer comme commerçant ou artisan. Le statut est réservé aux personnes physiques et ne permet pas de créer une société. Il permet de formaliser une activité informelle, de mieux accéder au crédit et d'obtenir une existence légale.</p>`,
        },
      ],
      quiz: [
        mc(
          "Quelles sont des obligations du commerçant ?",
          ["S'immatriculer au RCCM", "Tenir une comptabilité", "Éviter tout bénéfice", "Respecter la concurrence loyale"],
          [0, 1, 3],
        ),
        sc(
          "Quel est le délai de prescription de principe entre commerçants ?",
          ["Un an", "Cinq ans", "Dix ans", "Trente ans"],
          1,
        ),
        vf(
          "Le statut d'entreprenant permet de créer une société commerciale.",
          false,
          "Il est réservé aux personnes physiques.",
        ),
      ],
    },
    {
      title: "RCCM, bail et fonds de commerce",
      description: "Publicité légale, locaux professionnels et valeur du fonds.",
      minutes: 60,
      lessons: [
        {
          title: "Le RCCM, registre de publicité",
          html: `<h3>À quoi sert le registre ?</h3>
<p>Le <strong>registre du commerce et du crédit mobilier (RCCM)</strong> recense les commerçants et les sociétés et conserve certaines sûretés. Il assure la <strong>publicité légale</strong> : toute personne peut savoir qui est l'entreprise, qui la dirige et dans quelles conditions elle exerce.</p>
<h3>L'immatriculation</h3>
<p>Le commerçant personne physique doit demander son immatriculation dans le premier mois de son activité. La société acquiert la <strong>personnalité morale</strong> à compter de son immatriculation. Le dossier comprend notamment une pièce d'identité, un justificatif d'adresse et, pour une société, les statuts.</p>
<h3>Les modifications</h3>
<ul>
<li>Tout changement important (dirigeant, adresse, activité) doit être déclaré au registre.</li>
<li>La radiation intervient à la cessation d'activité.</li>
</ul>
<p>Une entreprise non immatriculée s'expose à des sanctions et ne peut pas se prévaloir de sa qualité de commerçant pour bénéficier de certains droits.</p>`,
        },
        {
          title: "Fonds de commerce et bail professionnel",
          html: `<h3>Un ensemble de biens au service de la clientèle</h3>
<p>Le <strong>fonds de commerce</strong> est l'ensemble des moyens qui permettent d'attirer et de conserver une clientèle. Il comprend obligatoirement la <strong>clientèle</strong> et l'achalandage, et peut comprendre :</p>
<ul>
<li>l'enseigne et le nom commercial ;</li>
<li>le droit au bail des locaux ;</li>
<li>le matériel, le mobilier et les marchandises ;</li>
<li>les brevets, marques et autres droits de propriété intellectuelle.</li>
</ul>
<h3>Le bail à usage professionnel</h3>
<p>Le local est souvent loué. Le bail professionnel protège le locataire : il est en principe écrit, et le preneur qui exploite le local depuis un certain temps peut bénéficier d'un droit au renouvellement du bail, ou à défaut d'une indemnité d'éviction.</p>
<h3>Vente du fonds</h3>
<p>La vente d'un fonds de commerce est un acte formel, accompagné d'une publicité, afin de protéger les créanciers du vendeur. Elle ne peut pas se conclure de manière purement verbale.</p>`,
        },
      ],
      quiz: [
        sc(
          "À partir de quand une société acquiert-elle la personnalité morale ?",
          ["Dès la signature du bail", "De son immatriculation au RCCM", "De sa première vente", "De la rédaction du business plan"],
          1,
        ),
        sc(
          "Quel élément est obligatoirement présent dans un fonds de commerce ?",
          ["Le droit au bail", "La clientèle", "Un véhicule", "Un brevet"],
          1,
          "Sans clientèle, il n'y a pas de fonds de commerce.",
        ),
        vf(
          "Le RCCM assure la publicité légale des commerçants et des sociétés.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Combien d'États membres compte l'OHADA ?",
      ["Dix-sept", "Cinq", "Trente", "Huit"],
      0,
    ),
    sc(
      "Quelle juridiction assure l'interprétation uniforme des actes uniformes ?",
      ["Le tribunal de commerce local", "La CCJA", "Le Secrétariat permanent", "La Conférence des chefs d'État"],
      1,
    ),
    vf(
      "Les actes uniformes priment sur les règles nationales contraires.",
      true,
    ),
    sc(
      "Qu'est-ce qu'un commerçant ?",
      ["Toute personne qui achète un bien", "Une personne qui accomplit des actes de commerce à titre de profession habituelle", "Un salarié d'une boutique", "Un client régulier"],
      1,
    ),
    mc(
      "Quels éléments peuvent composer un fonds de commerce ?",
      ["La clientèle", "L'enseigne", "Le droit au bail", "La dette personnelle du dirigeant"],
      [0, 1, 2],
    ),
    sc(
      "Le statut d'entreprenant est réservé :",
      ["Aux sociétés anonymes", "Aux personnes physiques exerçant une petite activité", "Aux banques", "Aux associations internationales"],
      1,
    ),
    sc(
      "Que remplace la déclaration d'activité de l'entreprenant ?",
      ["La comptabilité entière", "Une immatriculation complète", "Le paiement des factures", "Le contrat de travail"],
      1,
    ),
    vf(
      "Une lettre de change est un acte de commerce par sa forme.",
      true,
      "Certains actes sont commerciaux en raison de leur forme, indépendamment de la qualité de leur auteur.",
    ),
  ],
};

const SOCIETES_OHADA: SeedCourse = {
  title: "Créer et gérer une société dans l'espace OHADA : SARL, SA et SAS",
  subtitle: "Choisir la bonne forme juridique, rédiger les statuts et faire vivre la société",
  description:
    "Comparez les principales formes de sociétés prévues par l'Acte uniforme relatif au droit des sociétés commerciales. Vous apprendrez à choisir une forme, à constituer la société, à organiser les décisions et à gérer les moments clés de sa vie.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 270,
  price: 25000,
  objectives: [
    "Comparer société en nom collectif, SARL, SA et SAS",
    "Choisir une forme juridique selon le projet et le risque",
    "Rédiger les mentions essentielles des statuts",
    "Organiser les décisions des associés et des dirigeants",
    "Identifier les situations de dissolution et de perte du capital",
    "Distinguer apports en numéraire, en nature et en industrie",
  ],
  requirements: ["Notions de droit commercial général", "Avoir un projet d'entreprise, même simple"],
  modules: [
    {
      title: "Choisir la forme de société",
      description: "Responsabilité, capital et formalités selon la forme.",
      minutes: 90,
      lessons: [
        {
          title: "Les formes de sociétés",
          html: `<h3>Un critère central : la responsabilité</h3>
<p>Le choix d'une forme dépend d'abord de la responsabilité des associés.</p>
<ul>
<li><strong>Société en nom collectif (SNC)</strong> : les associés sont commerçants et répondent des dettes de façon <strong>indéfinie et solidaire</strong>.</li>
<li><strong>Société à responsabilité limitée (SARL)</strong> : les associés ne répondent des dettes qu'à hauteur de leurs apports ; les titres sont des parts sociales.</li>
<li><strong>Société anonyme (SA)</strong> : forme adaptée aux grands projets, avec des actions et des organes de gouvernance plus structurés.</li>
<li><strong>Société par actions simplifiée (SAS)</strong> : forme souple, dont les statuts organisent librement le fonctionnement.</li>
</ul>
<h3>Une société unipersonnelle est possible</h3>
<p>Depuis la révision de l'acte uniforme en 2014, une société peut être créée par une seule personne dans plusieurs formes, notamment la SARL et la SA. Cela permet à un entrepreneur individuel de limiter son risque sans chercher d'associé de complaisance.</p>`,
        },
        {
          title: "Capital, apports et statuts",
          html: `<h3>Le capital social</h3>
<p>Le capital est constitué des <strong>apports</strong> des associés. Il sert de garantie minimale aux créanciers. Le droit uniforme fixe un capital minimum différent selon la forme : environ un million de francs CFA pour la SARL et dix millions pour la SA (davantage si elle fait appel public à l'épargne).</p>
<h3>Trois types d'apports</h3>
<ul>
<li>En <strong>numéraire</strong> : de l'argent.</li>
<li>En <strong>nature</strong> : un bien (local, véhicule, brevet) évalué, parfois par un commissaire aux apports.</li>
<li>En <strong>industrie</strong> : un savoir-faire ou du travail, qui ne compte pas dans le capital dans les sociétés à responsabilité limitée.</li>
</ul>
<h3>Les statuts</h3>
<p>Ils précisent la forme, la dénomination, l'objet, le siège, la durée, le capital, la répartition des titres, les pouvoirs des dirigeants et les règles de décision. Des statuts soignés préviennent les conflits entre associés : prévoyez par exemple les règles de cession de parts et de départ d'un associé.</p>`,
        },
      ],
      quiz: [
        sc(
          "Dans une SNC, les associés répondent des dettes sociales :",
          ["Dans la limite de leurs apports", "De façon indéfinie et solidaire", "Jamais", "Uniquement en cas de fraude"],
          1,
        ),
        sc(
          "Quels titres représentent les droits des associés d'une SARL ?",
          ["Des actions", "Des obligations", "Des parts sociales", "Des coupons"],
          2,
        ),
        vf(
          "Un apport en nature est un apport d'argent.",
          false,
          "L'apport en numéraire est l'argent ; l'apport en nature est un bien.",
        ),
      ],
    },
    {
      title: "Constituer et organiser la société",
      description: "Formalités, dirigeants, assemblées et contrôle.",
      minutes: 90,
      lessons: [
        {
          title: "Les étapes de la constitution",
          html: `<h3>Du projet à l'immatriculation</h3>
<ol>
<li>Choisir la forme, la dénomination et le siège de la société.</li>
<li>Rédiger les statuts et les faire signer par les associés.</li>
<li>Libérer les apports et déposer les fonds, avec une attestation de dépôt.</li>
<li>Désigner les dirigeants, et, si nécessaire, un commissaire aux comptes.</li>
<li>Se faire immatriculer au registre du commerce et du crédit mobilier.</li>
</ol>
<h3>Le rôle du guichet unique</h3>
<p>Dans de nombreux pays, un guichet unique de formalités, souvent associé à un notaire ou à un conseil juridique, permet d'accomplir plusieurs démarches en une seule fois : registre du commerce, identifiant fiscal, affiliation sociale.</p>
<h3>Attention aux actes passés avant l'immatriculation</h3>
<p>Tant que la société n'a pas la personnalité morale, les engagements pris en son nom lient personnellement ceux qui les ont souscrits. Une reprise par la société après son immatriculation est possible, selon les conditions prévues par la loi.</p>`,
        },
        {
          title: "Dirigeants, assemblées et contrôle",
          html: `<h3>Qui dirige ?</h3>
<p>La SARL est dirigée par un ou plusieurs <strong>gérants</strong>. La SA est administrée par un conseil d'administration, présidé par un président et dirigée par un directeur général, ou bien par un administrateur général. Dans la SAS, les statuts désignent librement le ou les dirigeants.</p>
<h3>Les décisions collectives</h3>
<ul>
<li>L'<strong>assemblée ordinaire</strong> approuve les comptes de l'exercice et affecte le résultat.</li>
<li>L'<strong>assemblée extraordinaire</strong> modifie les statuts : capital, objet, siège.</li>
<li>Les majorités requises sont plus élevées pour les décisions extraordinaires.</li>
</ul>
<h3>Le contrôle</h3>
<p>Le <strong>commissaire aux comptes</strong> certifie la régularité et la sincérité des comptes. Il est obligatoire dans la SA ; dans la SARL, il l'est lorsque certains seuils de chiffre d'affaires, de total du bilan et d'effectif sont dépassés. Le dirigeant engage sa responsabilité civile et parfois pénale en cas de faute de gestion.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle assemblée approuve les comptes annuels ?",
          ["L'assemblée ordinaire", "L'assemblée extraordinaire", "Le conseil de surveillance", "Le tribunal"],
          0,
        ),
        mc(
          "Quelles étapes font partie de la constitution d'une société ?",
          ["Rédiger les statuts", "Libérer les apports", "Éviter toute immatriculation", "S'immatriculer au RCCM"],
          [0, 1, 3],
        ),
        sc(
          "Qui certifie la régularité et la sincérité des comptes ?",
          ["Le gérant", "Le commissaire aux comptes", "Le banquier", "L'associé majoritaire"],
          1,
        ),
      ],
    },
    {
      title: "Vie et fin de la société",
      description: "Cession de titres, perte du capital, dissolution et liquidation.",
      minutes: 90,
      lessons: [
        {
          title: "Cession de titres et pertes importantes",
          html: `<h3>Céder ses parts ou ses actions</h3>
<p>Un associé peut quitter la société en cédant ses titres. Dans la SARL, la cession à un tiers est souvent encadrée par une procédure d'<strong>agrément</strong> : les autres associés doivent accepter le nouvel arrivant. Les statuts peuvent aussi prévoir un droit de préemption.</p>
<h3>Quand les pertes sont importantes</h3>
<p>Lorsque, à la clôture d'un exercice, les capitaux propres deviennent inférieurs à la <strong>moitié du capital social</strong>, une règle protectrice s'applique : les associés doivent décider, dans un délai prévu par la loi après l'approbation des comptes, s'il y a lieu de dissoudre la société de façon anticipée.</p>
<ul>
<li>Si la société continue, elle doit reconstituer ses capitaux propres ou réduire son capital, dans un délai fixé par la loi.</li>
<li>À défaut, tout intéressé peut demander la dissolution en justice.</li>
</ul>
<p>Cette règle évite qu'une société manifestement fragilisée continue de s'endetter sans que ses associés en soient informés.</p>`,
        },
        {
          title: "Dissolution et liquidation",
          html: `<h3>Les causes de dissolution</h3>
<ul>
<li>L'arrivée du terme prévu par les statuts.</li>
<li>La réalisation ou l'extinction de l'objet social.</li>
<li>La décision des associés de dissoudre la société de façon anticipée.</li>
<li>Une décision de justice, par exemple pour justes motifs.</li>
</ul>
<h3>La liquidation</h3>
<p>La dissolution ouvre la <strong>liquidation</strong>, dirigée par un liquidateur. Sa mission est de réaliser les actifs, de payer les créanciers, puis de partager le solde entre les associés selon leurs droits. Pendant cette période, la société conserve sa personnalité morale, mais uniquement pour les besoins de la liquidation, et sa dénomination est suivie de la mention « en liquidation ».</p>
<h3>La clôture</h3>
<p>Une fois les comptes de liquidation approuvés, la clôture est publiée et la société est radiée du registre. Il ne faut pas confondre liquidation amiable et procédure collective : la seconde concerne une entreprise en cessation de paiements.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quand la règle de la perte de la moitié du capital s'applique-t-elle ?",
          ["Quand le chiffre d'affaires baisse", "Quand les capitaux propres deviennent inférieurs à la moitié du capital social", "Quand un associé démissionne", "Quand un client ne paie pas"],
          1,
        ),
        sc(
          "Quel est le rôle du liquidateur ?",
          ["Augmenter le capital", "Réaliser les actifs et payer les créanciers", "Choisir un nouvel objet social", "Nommer les associés"],
          1,
        ),
        vf(
          "Pendant la liquidation, la société conserve sa personnalité morale pour les besoins de la liquidation.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quelle forme de société limite la responsabilité des associés à leurs apports et utilise des parts sociales ?",
      ["La SNC", "La SARL", "Le groupement informel", "L'entreprise individuelle"],
      1,
    ),
    vf(
      "Les associés d'une SNC sont indéfiniment et solidairement responsables des dettes.",
      true,
    ),
    sc(
      "Que représente un apport en industrie ?",
      ["Une somme d'argent", "Un immeuble", "Un savoir-faire ou du travail", "Un emprunt"],
      2,
    ),
    mc(
      "Quelles mentions figurent dans les statuts ?",
      ["La dénomination", "L'objet social", "Le siège", "Les opinions politiques des associés"],
      [0, 1, 2],
    ),
    sc(
      "À partir de quand une société a-t-elle la personnalité morale ?",
      ["De la signature des statuts", "De son immatriculation au registre", "De l'ouverture du compte bancaire", "De la première réunion"],
      1,
      "L'immatriculation donne la personnalité morale à la société.",
    ),
    sc(
      "Quelle assemblée modifie les statuts ?",
      ["L'assemblée ordinaire", "L'assemblée extraordinaire", "Le commissaire aux comptes", "Le liquidateur"],
      1,
    ),
    sc(
      "Que doit faire la société dont les capitaux propres tombent sous la moitié du capital ?",
      ["Ignorer la situation", "Faire décider les associés sur une dissolution anticipée", "Distribuer des dividendes", "Changer de siège"],
      1,
    ),
    vf(
      "Une société peut être créée par une seule personne dans plusieurs formes depuis la révision de 2014.",
      true,
    ),
  ],
};

const CONTRATS: SeedCourse = {
  title: "Contrats commerciaux : rédiger, négocier et sécuriser",
  subtitle: "Les clauses qui protègent votre entreprise et les pièges à éviter avant de signer",
  description:
    "Cette formation présente les conditions de validité d'un contrat, les clauses essentielles d'un contrat commercial et les techniques pour négocier et suivre son exécution. Elle s'appuie sur des exemples de vente, de prestation de services et de distribution.",
  category: "Finance et gestion",
  level: "intermediate",
  minutes: 180,
  price: 12000,
  objectives: [
    "Énoncer les conditions de validité d'un contrat",
    "Rédiger un contrat clair avec les clauses essentielles",
    "Utiliser la clause pénale, la force majeure et la confidentialité",
    "Préparer et mener la négociation d'un contrat",
    "Suivre l'exécution et gérer les manquements",
  ],
  requirements: ["Expérience, même courte, de relations clients ou fournisseurs", "Notions de droit des affaires utiles mais non obligatoires"],
  modules: [
    {
      title: "Les bases du contrat",
      description: "Validité, formation et preuve du contrat.",
      minutes: 60,
      lessons: [
        {
          title: "Conditions de validité d'un contrat",
          html: `<h3>Un accord qui oblige</h3>
<p>Le contrat est un accord de volontés destiné à créer des obligations. Pour être valable, il doit remplir plusieurs conditions que l'on retrouve, avec des nuances, dans la plupart des droits africains francophones.</p>
<ul>
<li>Le <strong>consentement</strong> des parties, libre et éclairé : il est vicié par l'erreur, le dol (manœuvres trompeuses) ou la violence.</li>
<li>La <strong>capacité</strong> de contracter : un mineur ou une personne sous tutelle ne peut pas s'engager seule.</li>
<li>Un <strong>objet</strong> certain, possible et licite.</li>
<li>Une cause licite, c'est-à-dire une raison d'être conforme à la loi et aux bonnes mœurs.</li>
</ul>
<h3>Sanction</h3>
<p>Un contrat qui ne respecte pas ces conditions peut être annulé par le juge. En pratique, vérifiez toujours l'identité de votre cocontractant et le pouvoir du signataire : une personne qui engage une société doit en avoir le pouvoir, par la loi ou par une délégation écrite.</p>`,
        },
        {
          title: "Formation, preuve et écrit",
          html: `<h3>L'offre et l'acceptation</h3>
<p>Le contrat se forme lorsque l'<strong>offre</strong>, précise et ferme, rencontre une <strong>acceptation</strong> pure et simple. Une réponse qui modifie l'offre est une contre-proposition : elle ne conclut pas le contrat.</p>
<h3>Faut-il un écrit ?</h3>
<p>En matière commerciale, beaucoup de contrats se prouvent librement, y compris par e-mail ou facture. Mais l'écrit reste la meilleure protection :</p>
<ul>
<li>Il fixe les engagements de chacun et limite les malentendus.</li>
<li>Il sert de preuve en cas de litige.</li>
<li>Certains contrats, comme la vente d'un fonds de commerce, exigent un écrit.</li>
</ul>
<h3>Les négociations préalables</h3>
<p>Pendant les pourparlers, chacun reste libre de rompre, mais doit agir de bonne foi. Une rupture brutale et abusive après de longues discussions peut engager la responsabilité de son auteur. Conservez les échanges importants et faites signer une lettre d'intention lorsque le projet est complexe.</p>`,
        },
      ],
      quiz: [
        mc(
          "Quels éléments sont des conditions de validité d'un contrat ?",
          ["Le consentement", "La capacité", "Un objet licite", "La couleur du papier"],
          [0, 1, 2],
        ),
        sc(
          "Une réponse qui modifie les conditions de l'offre est :",
          ["Une acceptation", "Une contre-proposition", "Une exécution", "Un contrat conclu"],
          1,
        ),
        vf(
          "Le dol est une manœuvre trompeuse qui vicie le consentement.",
          true,
        ),
      ],
    },
    {
      title: "Rédiger un contrat solide",
      description: "Clauses essentielles et clauses de protection.",
      minutes: 60,
      lessons: [
        {
          title: "Les clauses essentielles",
          html: `<h3>Ce que tout contrat commercial devrait contenir</h3>
<ul>
<li><strong>Les parties</strong> : identité, forme juridique, représentant.</li>
<li><strong>L'objet</strong> : les biens ou services, décrits avec précision.</li>
<li><strong>Le prix</strong> et les modalités de paiement : montant, devise, échéances, pénalités de retard.</li>
<li><strong>La durée</strong> : date de début, terme, reconduction éventuelle.</li>
<li><strong>Les obligations</strong> de chacun : délais de livraison, qualité, réception.</li>
<li><strong>La résiliation</strong> : cas, préavis, conséquences.</li>
</ul>
<h3>Écrire clairement</h3>
<p>Utilisez des phrases courtes, définissez les termes techniques, chiffrez les engagements et évitez les expressions ambiguës comme « dans les meilleurs délais ». Un délai précis, par exemple « livraison sous quinze jours après paiement de l'acompte », est vérifiable.</p>
<p>Joignez en annexe les documents techniques (cahier des charges, grille de prix) et précisez leur rang en cas de contradiction avec le corps du contrat.</p>`,
        },
        {
          title: "Clauses de protection",
          html: `<h3>Anticiper les difficultés</h3>
<ul>
<li>La <strong>clause pénale</strong> fixe d'avance le montant dû en cas d'inexécution ou de retard, par exemple un pourcentage par jour de retard. Le juge peut la modérer si elle est manifestement excessive.</li>
<li>La <strong>force majeure</strong> exonère de responsabilité en cas d'événement imprévisible, irrésistible et extérieur aux parties. Il vaut mieux lister les événements visés.</li>
<li>La <strong>confidentialité</strong> protège les informations sensibles échangées pendant et après le contrat.</li>
<li>La <strong>clause de réserve de propriété</strong> permet au vendeur de rester propriétaire jusqu'au paiement complet.</li>
</ul>
<h3>Le règlement des différends</h3>
<p>Précisez la loi applicable, puis choisissez entre le tribunal compétent, la médiation ou l'arbitrage. L'arbitrage, notamment sous l'égide de la CCJA de l'OHADA, offre la confidentialité et la rapidité, mais ses coûts doivent être anticipés. Une clause d'arbitrage doit être écrite.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que fixe une clause pénale ?",
          ["Le siège de la société", "Le montant dû d'avance en cas d'inexécution ou de retard", "La date de livraison de tous les contrats", "Le taux de TVA"],
          1,
        ),
        sc(
          "Quelle formulation de délai est la plus précise ?",
          ["Dans les meilleurs délais", "Sous quinze jours après paiement de l'acompte", "Bientôt", "Quand possible"],
          1,
        ),
        vf(
          "Une clause pénale ne peut jamais être modérée par le juge.",
          false,
          "Le juge peut la réduire si elle est manifestement excessive.",
        ),
      ],
    },
    {
      title: "Négocier et suivre le contrat",
      description: "Préparer la négociation, exécuter et gérer les manquements.",
      minutes: 60,
      lessons: [
        {
          title: "Préparer la négociation",
          html: `<h3>Avant la rencontre</h3>
<p>Une bonne négociation se prépare. Définissez vos <strong>objectifs</strong>, vos <strong>priorités</strong> et vos <strong>limites</strong>, avant même d'ouvrir la discussion.</p>
<ol>
<li>Listez ce qui est indispensable, ce qui est souhaitable et ce que vous pouvez concéder.</li>
<li>Déterminez votre meilleure alternative si l'accord échoue.</li>
<li>Renseignez-vous sur l'autre partie : sa situation financière, ses contraintes, ses concurrents.</li>
<li>Préparez des arguments chiffrés et des échanges de concessions.</li>
</ol>
<h3>Pendant la discussion</h3>
<p>Proposez des échanges plutôt que des concessions gratuites : « Je peux accepter un paiement à soixante jours si le volume est garanti pour un an. » Reformulez les points d'accord, demandez des précisions et consignez les décisions par écrit à la fin de chaque réunion.</p>
<p>Faites relire le projet final par un juriste lorsque l'enjeu financier est important.</p>`,
        },
        {
          title: "Exécution, avenants et manquements",
          html: `<h3>Suivre le contrat vivant</h3>
<p>Un contrat signé n'est pas un dossier clos. Désignez un responsable du suivi, notez les échéances de livraison, de paiement et de renouvellement, et archivez les preuves d'exécution : bons de livraison, procès-verbaux de réception, correspondances.</p>
<h3>Adapter par avenant</h3>
<p>Si les conditions changent, formalisez la modification par un <strong>avenant</strong> signé par les deux parties. Une pratique tolérée à l'oral ne protège pas : en cas de litige, elle sera difficile à prouver.</p>
<h3>Réagir à un manquement</h3>
<ol>
<li>Constater le manquement et rassembler les preuves.</li>
<li>Adresser une <strong>mise en demeure</strong> écrite, qui fixe un délai pour s'exécuter.</li>
<li>À défaut, demander l'exécution forcée, des dommages-intérêts ou la résolution du contrat, selon la gravité.</li>
</ol>
<p>Une négociation amiable reste souvent préférable à un procès : elle préserve la relation commerciale et réduit les coûts.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que faut-il définir avant d'ouvrir une négociation ?",
          ["Ses objectifs, priorités et limites", "Le mobile de l'autre partie uniquement", "La date de fin du contrat de l'autre", "Le prix le plus bas possible sans réflexion"],
          0,
        ),
        sc(
          "Comment modifier proprement un contrat en cours d'exécution ?",
          ["Par un accord oral", "Par un avenant signé", "En arrêtant de payer", "En changeant le logo"],
          1,
        ),
        mc(
          "Quelles pièces prouvent l'exécution d'un contrat de vente ?",
          ["Le bon de livraison", "Le procès-verbal de réception", "La facture payée", "Une photo de vacances"],
          [0, 1, 2],
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Lequel de ces éléments vicie le consentement ?",
      ["Le dol", "La date de signature", "Le nombre de pages", "La langue du contrat"],
      0,
    ),
    sc(
      "Un contrat est formé lorsque :",
      ["Une offre ferme rencontre une acceptation pure et simple", "L'une des parties réfléchit", "Les avocats sont consultés", "Le prix est discuté"],
      0,
    ),
    vf(
      "En matière commerciale, l'écrit reste utile même lorsque la preuve est libre.",
      true,
    ),
    mc(
      "Quelles clauses figurent parmi les clauses essentielles d'un contrat commercial ?",
      ["L'objet", "Le prix et les modalités de paiement", "La durée", "Le nom du notaire de famille"],
      [0, 1, 2],
    ),
    sc(
      "Quels caractères définissent la force majeure ?",
      ["Prévisible et évitable", "Imprévisible, irrésistible et extérieure aux parties", "Voulue par une partie", "Limitée au climat"],
      1,
    ),
    sc(
      "Quelle clause permet au vendeur de rester propriétaire jusqu'au paiement complet ?",
      ["La clause de confidentialité", "La clause de réserve de propriété", "La clause pénale", "La clause de non-concurrence"],
      1,
    ),
    sc(
      "Quelle est l'étape qui précède souvent une action en justice pour inexécution ?",
      ["La mise en demeure écrite", "La rupture sans préavis", "La suppression du contrat", "Le silence"],
      0,
      "La mise en demeure fixe un délai pour s'exécuter et constitue une preuve.",
    ),
    vf(
      "Un avenant sert à modifier un contrat existant avec l'accord des deux parties.",
      true,
    ),
  ],
};

const CONFORMITE: SeedCourse = {
  title: "Conformité en entreprise : bâtir un dispositif efficace",
  subtitle: "Cartographier les risques, rédiger les règles et vérifier qu'elles sont appliquées",
  description:
    "Apprenez à construire un programme de conformité adapté à votre organisation : identification des obligations, cartographie des risques, politiques internes, formation, alerte et contrôle. Une approche concrète pour les responsables juridiques, financiers et dirigeants.",
  category: "Finance et gestion",
  level: "advanced",
  minutes: 300,
  price: 35000,
  compareAtPrice: 45000,
  objectives: [
    "Définir la fonction conformité et ses missions",
    "Recenser les obligations légales applicables à l'entreprise",
    "Établir une cartographie des risques de non-conformité",
    "Rédiger un code de conduite et des politiques internes",
    "Mettre en place formation, dispositif d'alerte et contrôles",
    "Mesurer l'efficacité du programme et l'améliorer",
  ],
  requirements: ["Connaître le fonctionnement d'une entreprise", "Notions de droit des affaires et de gestion des risques"],
  modules: [
    {
      title: "Comprendre la conformité",
      description: "Définition, enjeux et organisation de la fonction.",
      minutes: 100,
      lessons: [
        {
          title: "Qu'est-ce que la conformité ?",
          html: `<h3>Respecter les règles, internes et externes</h3>
<p>La conformité (<em>compliance</em>) désigne l'ensemble des moyens mis en œuvre pour que l'entreprise et ses collaborateurs respectent les lois, les règlements, les normes professionnelles et leurs propres règles internes. Elle ne se limite pas à éviter des sanctions : elle protège la réputation et la confiance des partenaires.</p>
<h3>Les domaines usuels</h3>
<ul>
<li>La lutte contre la corruption et la fraude.</li>
<li>La prévention du blanchiment de capitaux et du financement du terrorisme.</li>
<li>La protection des données personnelles.</li>
<li>Le droit de la concurrence et les sanctions économiques.</li>
<li>Le droit du travail, la santé-sécurité et l'environnement.</li>
</ul>
<h3>Les risques en cas de manquement</h3>
<p>Amendes, retrait d'agrément, exclusion des marchés publics, poursuites pénales contre les dirigeants et perte de clients. Le coût d'un incident dépasse presque toujours celui d'un dispositif de prévention bien conçu.</p>`,
        },
        {
          title: "Organiser la fonction conformité",
          html: `<h3>Un modèle en trois lignes de défense</h3>
<ol>
<li><strong>Première ligne</strong> : les opérationnels qui gèrent le risque au quotidien et appliquent les procédures.</li>
<li><strong>Deuxième ligne</strong> : la fonction conformité et le contrôle des risques, qui définissent les règles et surveillent leur application.</li>
<li><strong>Troisième ligne</strong> : l'audit interne, indépendant, qui évalue l'ensemble du dispositif.</li>
</ol>
<h3>Le responsable conformité</h3>
<p>Il doit disposer d'une <strong>indépendance</strong>, de ressources suffisantes et d'un accès direct à la direction générale ou au conseil d'administration. Dans une petite structure, la fonction peut être confiée à une personne déjà en poste, à condition d'éviter les conflits d'intérêts.</p>
<h3>L'engagement de la direction</h3>
<p>Le programme échoue sans exemplarité des dirigeants : on parle du « ton donné d'en haut ». Un message clair, des sanctions appliquées à tous et des moyens alloués montrent que la conformité est une priorité réelle.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie la conformité en entreprise ?",
          ["Imiter les concurrents", "Respecter lois, normes et règles internes", "Réduire les impôts à tout prix", "Augmenter les ventes"],
          1,
        ),
        sc(
          "Quelle ligne de défense est assurée par l'audit interne ?",
          ["La première", "La deuxième", "La troisième", "Aucune"],
          2,
        ),
        vf(
          "Un programme de conformité peut réussir sans l'engagement de la direction.",
          false,
          "L'exemplarité de la direction conditionne la crédibilité du dispositif.",
        ),
      ],
    },
    {
      title: "Risques, règles et formation",
      description: "Cartographie, politiques internes et sensibilisation des équipes.",
      minutes: 100,
      lessons: [
        {
          title: "Cartographier les risques de non-conformité",
          html: `<h3>Une démarche en quatre étapes</h3>
<ol>
<li><strong>Identifier</strong> les obligations applicables selon l'activité, les pays, les clients et les partenaires.</li>
<li><strong>Repérer</strong> les situations où l'entreprise peut les enfreindre : paiements à des intermédiaires, marchés publics, collecte de données.</li>
<li><strong>Évaluer</strong> chaque risque selon sa probabilité et sa gravité.</li>
<li><strong>Prioriser</strong> les actions : les risques élevés reçoivent des mesures renforcées.</li>
</ol>
<h3>Un outil simple : la matrice</h3>
<p>On croise la probabilité (faible, moyenne, forte) avec l'impact (limité, important, critique). Un risque à forte probabilité et à impact critique appelle une action immédiate ; un risque faible peut être simplement surveillé.</p>
<h3>Mettre à jour</h3>
<p>La cartographie vit : relancez-la lors d'un nouveau marché, d'une acquisition, d'un changement de loi ou après un incident. Une carte figée devient vite trompeuse.</p>`,
        },
        {
          title: "Code de conduite, politiques et formation",
          html: `<h3>Écrire les règles</h3>
<p>Le <strong>code de conduite</strong> expose les valeurs et les comportements attendus : cadeaux et invitations, conflits d'intérêts, relations avec les fournisseurs, usage des ressources de l'entreprise. Il s'applique à tous, dirigeants compris.</p>
<h3>Des politiques détaillées</h3>
<p>Les politiques traduisent le code en procédures : seuils d'approbation, double signature, registre des cadeaux, vérification préalable des tiers (due diligence). Elles doivent être rédigées simplement et accessibles.</p>
<h3>Former et sensibiliser</h3>
<ul>
<li>Une formation d'accueil pour chaque nouvel embauché.</li>
<li>Des sessions régulières, adaptées aux fonctions exposées (achats, ventes, finance).</li>
<li>Des cas pratiques tirés de situations réelles plutôt que des exposés théoriques.</li>
<li>Un test de compréhension et le suivi des présences.</li>
</ul>
<p>La conformité réussit lorsque les collaborateurs comprennent pourquoi une règle existe, et pas seulement ce qu'elle interdit.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel critère croise-t-on dans une matrice de risques ?",
          ["Probabilité et impact", "Coût et couleur", "Âge et salaire", "Capital et dettes"],
          0,
        ),
        sc(
          "À qui s'applique le code de conduite ?",
          ["Aux seuls employés débutants", "À tous, dirigeants compris", "Aux seuls clients", "Aux seuls actionnaires"],
          1,
        ),
        mc(
          "Quels éléments relèvent d'une politique de conformité ?",
          ["Un seuil d'approbation des dépenses", "Un registre des cadeaux", "Un classement de popularité des salariés", "La vérification préalable des tiers"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Alerte, contrôle et amélioration",
      description: "Signalement, enquêtes internes, contrôles et indicateurs.",
      minutes: 100,
      lessons: [
        {
          title: "Le dispositif d'alerte et les enquêtes internes",
          html: `<h3>Permettre de signaler sans crainte</h3>
<p>Un <strong>dispositif d'alerte</strong> offre aux salariés, et parfois aux tiers, un canal sûr pour signaler un manquement : ligne téléphonique, adresse électronique dédiée, plateforme externe. Il doit garantir la confidentialité et protéger l'auteur du signalement de toute représaille.</p>
<h3>Traiter les signalements</h3>
<ol>
<li>Accuser réception rapidement.</li>
<li>Évaluer la recevabilité et la gravité.</li>
<li>Conduire une enquête par des personnes indépendantes des faits.</li>
<li>Décider des mesures : correction, sanction, saisine des autorités.</li>
<li>Informer l'auteur de la suite donnée, dans la mesure du possible.</li>
</ol>
<h3>Principes de l'enquête</h3>
<p>Respectez la présomption d'innocence, les droits de la défense et la protection des données. Conservez une trace des constatations et limitez le cercle des personnes informées. Une enquête menée dans la précipitation ou sans impartialité fragilise les sanctions.</p>`,
        },
        {
          title: "Contrôler, mesurer et améliorer",
          html: `<h3>Vérifier que les règles sont suivies</h3>
<p>Le contrôle permanent s'intègre aux processus : double validation d'un paiement, contrôle automatique de listes de sanctions, revue des notes de frais. Le contrôle périodique, lui, repose sur des audits programmés par l'audit interne.</p>
<h3>Des indicateurs utiles</h3>
<ul>
<li>Le taux de collaborateurs formés dans les délais.</li>
<li>Le nombre de signalements reçus et leur délai de traitement.</li>
<li>Le nombre d'anomalies détectées lors des contrôles.</li>
<li>Le nombre de mesures correctives clôturées.</li>
</ul>
<h3>Le cycle d'amélioration</h3>
<p>Chaque incident ou anomalie est l'occasion de comprendre ses causes, de corriger la procédure et de partager le retour d'expérience. Rendez compte régulièrement à la direction et au conseil d'administration. Un nombre faible de signalements n'est pas forcément bon signe : il peut révéler un manque de confiance dans le dispositif.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle garantie doit offrir un dispositif d'alerte ?",
          ["La publicité du nom de l'auteur", "La confidentialité et l'absence de représailles", "L'anonymat obligatoire des dirigeants", "Une récompense financière"],
          1,
        ),
        sc(
          "Qui doit conduire une enquête interne ?",
          ["Une personne impliquée dans les faits", "Des personnes indépendantes des faits", "Le journaliste local", "Les concurrents"],
          1,
        ),
        vf(
          "Un très faible nombre de signalements prouve toujours que le dispositif fonctionne parfaitement.",
          false,
          "Il peut aussi traduire un manque de confiance ou de connaissance du dispositif.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quel est l'un des objectifs de la conformité ?",
      ["Protéger la réputation et prévenir les sanctions", "Supprimer les contrôles", "Augmenter les stocks", "Retarder les paiements"],
      0,
    ),
    sc(
      "Dans le modèle des trois lignes de défense, qui applique les procédures au quotidien ?",
      ["L'audit interne", "Les opérationnels", "Le régulateur", "Le commissaire aux comptes"],
      1,
    ),
    mc(
      "Quels sont des domaines classiques de conformité ?",
      ["La lutte contre la corruption", "La protection des données personnelles", "Le choix de la couleur du logo", "Le droit de la concurrence"],
      [0, 1, 3],
    ),
    sc(
      "Que fait-on après avoir identifié un risque ?",
      ["On l'oublie", "On l'évalue selon probabilité et gravité", "On le cache", "On le délègue à un client"],
      1,
    ),
    vf(
      "Une cartographie des risques doit être mise à jour après une acquisition ou un changement de loi.",
      true,
    ),
    sc(
      "Quelle est la première étape du traitement d'un signalement ?",
      ["Prononcer une sanction", "Accuser réception", "Informer toute l'entreprise", "Classer sans suite"],
      1,
    ),
    sc(
      "Quel indicateur mesure le déploiement de la formation ?",
      ["Le taux de collaborateurs formés dans les délais", "Le chiffre d'affaires", "Le nombre de véhicules", "Le niveau de stock"],
      0,
    ),
    vf(
      "Le responsable conformité doit disposer d'indépendance et d'un accès à la direction générale.",
      true,
    ),
  ],
};

const FRAUDE: SeedCourse = {
  title: "Prévenir et détecter la fraude en entreprise",
  subtitle: "Comprendre les mécanismes de la fraude, renforcer le contrôle interne et réagir efficacement",
  description:
    "Cette formation explique pourquoi et comment la fraude se produit, quels signaux d'alerte la révèlent et quels contrôles la limitent. Vous apprendrez aussi à mener une première réponse lorsqu'une suspicion apparaît.",
  category: "Finance et gestion",
  level: "advanced",
  minutes: 240,
  price: 28000,
  objectives: [
    "Décrire le triangle de la fraude et ses trois composantes",
    "Distinguer détournement d'actifs, corruption et fraude comptable",
    "Reconnaître les signaux d'alerte comportementaux et financiers",
    "Concevoir des contrôles préventifs et détectifs",
    "Appliquer la séparation des tâches aux processus sensibles",
    "Réagir à une suspicion en préservant les preuves",
  ],
  requirements: ["Notions de comptabilité", "Connaissance du fonctionnement des achats et de la trésorerie"],
  modules: [
    {
      title: "Comprendre la fraude",
      description: "Définition, typologies et facteurs de risque.",
      minutes: 80,
      lessons: [
        {
          title: "Les grandes familles de fraude",
          html: `<h3>Une tromperie intentionnelle</h3>
<p>La fraude est un acte intentionnel de tromperie visant à obtenir un avantage indu au détriment de l'entreprise ou de tiers. L'erreur involontaire n'est pas de la fraude : c'est l'intention qui les distingue.</p>
<h3>Trois grandes catégories</h3>
<ul>
<li>Le <strong>détournement d'actifs</strong> : vol d'argent, de stocks ou de matériel, fausses notes de frais, faux fournisseurs, fausse paie.</li>
<li>La <strong>corruption</strong> : pots-de-vin, commissions occultes, conflits d'intérêts non déclarés dans les achats.</li>
<li>La <strong>fraude aux états financiers</strong> : manipulation des comptes pour embellir les résultats ou masquer des pertes.</li>
</ul>
<h3>Interne ou externe</h3>
<p>La fraude peut venir de salariés, de dirigeants ou de tiers : clients, fournisseurs, escrocs par usurpation d'identité. Les fraudes commises par la direction sont les plus coûteuses, car ceux qui l'exercent peuvent contourner les contrôles.</p>`,
        },
        {
          title: "Le triangle de la fraude",
          html: `<h3>Trois conditions réunies</h3>
<p>Le sociologue Donald Cressey a montré que la fraude survient généralement quand trois éléments se combinent. C'est le <strong>triangle de la fraude</strong>.</p>
<ol>
<li>La <strong>pression</strong> : une difficulté financière, un objectif irréaliste, un train de vie coûteux.</li>
<li>L'<strong>opportunité</strong> : une faille de contrôle, un pouvoir excessif, un manque de supervision.</li>
<li>La <strong>rationalisation</strong> : une justification personnelle (« je l'ai bien mérité », « je rembourserai »).</li>
</ol>
<h3>Sur quoi agir ?</h3>
<p>L'entreprise maîtrise surtout l'<strong>opportunité</strong>. Elle peut réduire la pression en fixant des objectifs réalistes et en soutenant les salariés en difficulté. Elle peut limiter la rationalisation par une culture d'intégrité claire et des sanctions appliquées sans exception.</p>
<p>Supprimer l'un des trois côtés suffit à diminuer fortement le risque, ce qui justifie de concentrer les efforts sur les contrôles et sur le comportement des dirigeants.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel élément distingue la fraude de l'erreur ?",
          ["Le montant", "L'intention", "Le service concerné", "Le jour de la semaine"],
          1,
        ),
        mc(
          "Quelles sont les trois composantes du triangle de la fraude ?",
          ["La pression", "L'opportunité", "La rationalisation", "La chance"],
          [0, 1, 2],
        ),
        vf(
          "La fraude aux états financiers vise à embellir les résultats ou à masquer des pertes.",
          true,
        ),
      ],
    },
    {
      title: "Détecter les signaux d'alerte",
      description: "Indices comportementaux, anomalies comptables et analyses de données.",
      minutes: 80,
      lessons: [
        {
          title: "Signaux comportementaux et organisationnels",
          html: `<h3>Des indices, pas des preuves</h3>
<p>Un signal d'alerte n'est jamais une preuve de fraude, mais il justifie une vérification. Les fraudeurs ont souvent des comportements caractéristiques.</p>
<ul>
<li>Un salarié qui ne prend jamais de congés et refuse que quelqu'un le remplace.</li>
<li>Un train de vie manifestement supérieur à la rémunération connue.</li>
<li>Une relation trop étroite avec un fournisseur ou un client.</li>
<li>Une réticence à partager les informations ou à documenter ses décisions.</li>
<li>Des difficultés financières personnelles visibles.</li>
</ul>
<h3>Signaux organisationnels</h3>
<p>Une direction qui outrepasse les procédures, un fort <strong>turnover</strong> dans la comptabilité, un conseil d'administration passif, des objectifs de résultats fixés de manière irréaliste et des primes très dépendantes des chiffres augmentent le risque. La rotation obligatoire des postes et les congés imposés permettent souvent de révéler une anomalie qui reste cachée tant que la même personne contrôle seule un processus.</p>`,
        },
        {
          title: "Anomalies comptables et analyse de données",
          html: `<h3>Ce que révèlent les chiffres</h3>
<p>Beaucoup de fraudes laissent des traces dans les données. Quelques anomalies fréquentes :</p>
<ul>
<li>Des factures fournisseurs en doublon ou toujours juste sous le seuil d'approbation.</li>
<li>Des fournisseurs sans adresse, sans numéro fiscal ou avec la même adresse qu'un salarié.</li>
<li>Des écritures comptables manuelles passées en fin de période, à des heures inhabituelles.</li>
<li>Des stocks théoriques très différents des stocks comptés.</li>
<li>Des salariés fantômes dans la paie : sans congés, sans coordonnées.</li>
</ul>
<h3>Des techniques simples</h3>
<ol>
<li>Rapprocher les fichiers : fournisseurs, salariés, comptes bancaires.</li>
<li>Rechercher les doublons et les montants ronds répétitifs.</li>
<li>Analyser les évolutions inhabituelles par rapport à l'année précédente.</li>
<li>Réaliser des inventaires physiques inopinés.</li>
</ol>
<p>Un tableur bien utilisé suffit souvent pour des premiers contrôles efficaces.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel comportement est un signal d'alerte classique ?",
          ["Un salarié qui prend des congés réguliers", "Un salarié qui refuse tout remplacement et ne prend jamais de congés", "Un salarié qui arrive tôt", "Un salarié qui demande une formation"],
          1,
        ),
        sc(
          "Que suggère un fournisseur ayant la même adresse qu'un salarié ?",
          ["Un risque de fournisseur fictif ou de conflit d'intérêts", "Une réduction de prix", "Un bon service", "Une exonération fiscale"],
          0,
        ),
        vf(
          "Un signal d'alerte constitue en lui-même la preuve d'une fraude.",
          false,
          "C'est un indice qui justifie une vérification, pas une preuve.",
        ),
      ],
    },
    {
      title: "Prévenir et réagir",
      description: "Contrôles internes, séparation des tâches et conduite à tenir face à une suspicion.",
      minutes: 80,
      lessons: [
        {
          title: "Contrôles préventifs et séparation des tâches",
          html: `<h3>Réduire l'opportunité</h3>
<p>La mesure la plus efficace est la <strong>séparation des tâches</strong> : la même personne ne doit pas pouvoir initier, approuver, enregistrer et payer une opération.</p>
<h3>Exemple du cycle d'achat</h3>
<ul>
<li>Un service demande l'achat.</li>
<li>Un acheteur choisit le fournisseur sur mise en concurrence.</li>
<li>Un magasinier réceptionne la marchandise.</li>
<li>Un comptable vérifie la facture contre la commande et la réception.</li>
<li>Un responsable distinct autorise le paiement.</li>
</ul>
<h3>Autres contrôles préventifs</h3>
<ol>
<li>Une délégation de pouvoirs écrite avec des seuils de signature.</li>
<li>La double validation des paiements et des changements de coordonnées bancaires.</li>
<li>Le contrôle d'accès aux systèmes d'information, avec des droits adaptés à chaque poste.</li>
<li>Des inventaires et rapprochements bancaires réguliers.</li>
</ol>
<p>Les contrôles <strong>détectifs</strong> (revues, rapprochements, audits) complètent les contrôles préventifs, car aucun dispositif n'élimine totalement le risque.</p>`,
        },
        {
          title: "Réagir face à une suspicion",
          html: `<h3>Agir vite, sans précipitation</h3>
<p>Face à une suspicion, la manière de réagir détermine l'issue d'une procédure. Quelques règles essentielles :</p>
<ol>
<li><strong>Ne pas confronter</strong> immédiatement la personne soupçonnée, au risque de lui laisser le temps de détruire des preuves.</li>
<li><strong>Préserver les preuves</strong> : copier les fichiers, sécuriser les documents, bloquer la suppression de données.</li>
<li><strong>Limiter la diffusion</strong> de l'information aux seules personnes nécessaires.</li>
<li><strong>Confier l'enquête</strong> à des personnes compétentes et indépendantes, parfois avec l'appui d'un conseil juridique.</li>
<li><strong>Décider des suites</strong> : mesures conservatoires, procédure disciplinaire, plainte pénale, information de l'assureur et des autorités.</li>
</ol>
<h3>Tirer les leçons</h3>
<p>Après l'incident, identifiez la faille qui l'a permis, corrigez le contrôle défaillant et informez les équipes de manière appropriée. Ne pas sanctionner une fraude avérée envoie le message qu'elle est tolérée.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel principe consiste à confier initiation, approbation et paiement à des personnes différentes ?",
          ["La rotation des stocks", "La séparation des tâches", "Le report de charges", "La capitalisation"],
          1,
        ),
        sc(
          "Que faire en priorité face à une suspicion de fraude ?",
          ["Confronter publiquement le suspect", "Préserver les preuves", "Détruire les documents", "Diffuser l'information à toute l'entreprise"],
          1,
        ),
        mc(
          "Quels contrôles sont préventifs ?",
          ["La double validation des paiements", "La délégation de pouvoirs avec seuils", "Un audit réalisé après la fraude", "Le contrôle d'accès aux systèmes"],
          [0, 1, 3],
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quelle catégorie regroupe les pots-de-vin et les commissions occultes ?",
      ["La corruption", "Le détournement de stocks", "L'erreur comptable", "La fraude fiscale involontaire"],
      0,
    ),
    sc(
      "Dans le triangle de la fraude, que représente la rationalisation ?",
      ["Une faille de contrôle", "Une justification personnelle de l'acte", "Une difficulté financière", "Un audit"],
      1,
    ),
    vf(
      "L'entreprise agit surtout sur l'opportunité en renforçant ses contrôles.",
      true,
    ),
    sc(
      "Quel indice peut révéler un salarié fictif dans la paie ?",
      ["Un salarié qui n'a jamais de congés ni de coordonnées vérifiables", "Un salarié présent aux réunions", "Un salarié qui télétravaille", "Un salarié récemment promu"],
      0,
    ),
    mc(
      "Quelles anomalies de données peuvent signaler une fraude ?",
      ["Des factures en doublon", "Des montants juste sous le seuil d'approbation", "Un fournisseur avec un numéro fiscal valide", "Des écritures manuelles inhabituelles en fin de période"],
      [0, 1, 3],
    ),
    sc(
      "Dans le cycle d'achat, qui doit vérifier la facture ?",
      ["Le comptable, en la rapprochant de la commande et de la réception", "L'acheteur seul", "Le fournisseur", "Le magasinier seul"],
      0,
    ),
    sc(
      "Pourquoi éviter de confronter immédiatement un suspect ?",
      ["Parce que la loi l'interdit toujours", "Pour éviter qu'il ne détruise des preuves", "Parce que c'est impoli", "Pour gagner du temps en réunion"],
      1,
      "Il faut d'abord sécuriser les preuves.",
    ),
    vf(
      "Les fraudes commises par la direction sont généralement difficiles à détecter car elle peut contourner les contrôles.",
      true,
    ),
  ],
};

const PI: SeedCourse = {
  title: "Propriété intellectuelle : protéger marques, créations et inventions",
  subtitle: "Marque, droit d'auteur, brevet et secrets d'affaires : les bons réflexes pour une jeune entreprise",
  description:
    "Découvrez les principaux droits de propriété intellectuelle et la manière de les obtenir, de les gérer et de les faire respecter. Cette formation s'appuie sur des exemples d'entrepreneurs et de créateurs, avec un regard sur l'espace OAPI.",
  category: "Finance et gestion",
  level: "beginner",
  minutes: 150,
  price: 0,
  objectives: [
    "Distinguer propriété industrielle et droit d'auteur",
    "Choisir un nom de marque disponible et distinctif",
    "Décrire la procédure de dépôt et la durée de la protection d'une marque",
    "Identifier ce qui est brevetable et ce qui ne l'est pas",
    "Protéger un savoir-faire par le secret et les contrats",
  ],
  requirements: ["Aucune connaissance juridique préalable", "Un projet de création, de marque ou d'invention est un plus"],
  modules: [
    {
      title: "Panorama de la propriété intellectuelle",
      description: "Les grandes familles de droits et leurs logiques.",
      minutes: 50,
      lessons: [
        {
          title: "Deux grandes familles",
          html: `<h3>Protéger les créations de l'esprit</h3>
<p>La propriété intellectuelle regroupe les droits qui protègent les créations de l'esprit. Elle comprend deux grandes familles.</p>
<ul>
<li>La <strong>propriété industrielle</strong> : marques, brevets d'invention, dessins et modèles industriels, noms commerciaux, indications géographiques. Elle s'acquiert souvent par un <strong>dépôt</strong> auprès d'un office.</li>
<li>La <strong>propriété littéraire et artistique</strong> : le droit d'auteur, qui protège les œuvres littéraires, musicales, graphiques, les logiciels et les photographies, ainsi que les droits voisins des artistes et producteurs.</li>
</ul>
<h3>Une différence majeure</h3>
<p>Le droit d'auteur naît du seul fait de la <strong>création</strong> d'une œuvre originale, sans formalité obligatoire. Les droits de propriété industrielle, eux, nécessitent généralement un enregistrement et sont limités dans le temps et dans l'espace.</p>
<p>Une même entreprise utilise souvent plusieurs droits à la fois : une marque pour son nom, le droit d'auteur pour son site, un brevet pour une innovation technique.</p>`,
        },
        {
          title: "Territorialité et organisations régionales",
          html: `<h3>Un droit limité au territoire</h3>
<p>Les droits de propriété industrielle sont <strong>territoriaux</strong> : une marque protégée dans un pays ne l'est pas automatiquement dans un autre. Il faut donc déposer dans chaque territoire où l'on souhaite être protégé, ou passer par un système régional ou international.</p>
<h3>L'OAPI</h3>
<p>L'Organisation africaine de la propriété intellectuelle regroupe dix-sept États d'Afrique francophone. Un dépôt unique auprès de son office, installé à Yaoundé, produit effet dans l'ensemble des États membres, sur la base de l'accord de Bangui.</p>
<h3>Autres systèmes</h3>
<ul>
<li>L'ARIPO couvre plusieurs pays d'Afrique anglophone.</li>
<li>Le système de Madrid permet d'étendre une marque à de nombreux pays par une demande internationale.</li>
<li>La Convention de Berne protège les œuvres entre ses États membres sans formalité.</li>
</ul>
<p>Avant d'exporter ou de s'implanter dans un nouveau pays, vérifiez que vos marques y sont protégées.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel droit naît de la seule création d'une œuvre originale ?",
          ["Le droit d'auteur", "Le brevet", "La marque déposée", "Le dessin et modèle déposé"],
          0,
        ),
        sc(
          "Où est installé l'office de l'OAPI ?",
          ["Yaoundé", "Abidjan", "Bamako", "Lomé"],
          0,
        ),
        vf(
          "Une marque protégée dans un pays l'est automatiquement dans tous les autres pays.",
          false,
          "Les droits de propriété industrielle sont territoriaux.",
        ),
      ],
    },
    {
      title: "Les marques",
      description: "Choisir, déposer et défendre un signe distinctif.",
      minutes: 50,
      lessons: [
        {
          title: "Choisir et déposer sa marque",
          html: `<h3>Qu'est-ce qu'une marque ?</h3>
<p>Une marque est un signe (mot, logo, slogan, forme) qui distingue les produits ou services d'une entreprise de ceux des autres. Elle constitue souvent le principal actif immatériel d'une jeune entreprise.</p>
<h3>Les critères d'un bon signe</h3>
<ul>
<li>Il est <strong>distinctif</strong> : un mot inventé ou arbitraire protège mieux qu'un terme descriptif comme « Bon pain ».</li>
<li>Il est <strong>disponible</strong> : aucune marque identique ou proche n'existe déjà pour des produits similaires.</li>
<li>Il est <strong>licite</strong> : il ne trompe pas le public et ne choque pas l'ordre public.</li>
</ul>
<h3>Les étapes du dépôt</h3>
<ol>
<li>Faire une recherche d'antériorités.</li>
<li>Choisir les classes de produits et services concernées.</li>
<li>Déposer la demande auprès de l'office compétent et payer les taxes.</li>
<li>Attendre l'examen et l'enregistrement.</li>
</ol>
<p>Le premier à déposer est en principe celui qui obtient les droits : il ne faut pas attendre pour protéger son nom.</p>`,
        },
        {
          title: "Durée, renouvellement et défense",
          html: `<h3>Une protection renouvelable</h3>
<p>Dans le système de l'OAPI, une marque est protégée pour <strong>dix ans</strong> à compter du dépôt, et ce délai est renouvelable indéfiniment par période de dix ans. Un oubli de renouvellement entraîne la perte du droit : tenez un calendrier d'échéances.</p>
<h3>L'obligation d'usage</h3>
<p>Une marque qui n'est pas exploitée pendant plusieurs années peut être attaquée en déchéance. Utilisez-la réellement, telle qu'elle a été déposée.</p>
<h3>Défendre sa marque</h3>
<ul>
<li>Surveiller les nouveaux dépôts et les usages douteux.</li>
<li>Envoyer une mise en demeure en cas de contrefaçon.</li>
<li>Agir en justice pour obtenir la cessation, des dommages-intérêts, parfois la saisie des produits contrefaisants.</li>
</ul>
<h3>Attention à la dégénérescence</h3>
<p>Si le public emploie la marque comme nom commun d'un produit, elle peut perdre son caractère distinctif. Utilisez-la comme adjectif accompagnant le nom du produit.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel signe protège le mieux comme marque ?",
          ["Un mot descriptif banal", "Un mot inventé ou arbitraire", "Un nom commun du produit", "Un nom déjà utilisé par un concurrent"],
          1,
        ),
        sc(
          "Quelle est la durée de protection d'une marque dans le système de l'OAPI ?",
          ["Cinq ans non renouvelables", "Dix ans renouvelables", "Vingt ans non renouvelables", "Un an"],
          1,
        ),
        mc(
          "Quelles actions permettent de défendre une marque ?",
          ["Surveiller les nouveaux dépôts", "Envoyer une mise en demeure", "Cesser tout usage de la marque", "Agir en justice en cas de contrefaçon"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Droit d'auteur, brevets et secrets",
      description: "Créations, inventions et savoir-faire.",
      minutes: 50,
      lessons: [
        {
          title: "Droit d'auteur et brevets",
          html: `<h3>Le droit d'auteur</h3>
<p>Il protège la forme originale d'une œuvre, non les idées elles-mêmes. Il comprend des <strong>droits moraux</strong> (paternité, respect de l'œuvre) et des <strong>droits patrimoniaux</strong> (reproduction, représentation, adaptation) que l'auteur peut céder par écrit. Sa durée dépasse la vie de l'auteur : au moins cinquante ans après son décès selon la Convention de Berne, soixante-dix ans dans de nombreux pays.</p>
<h3>Attention aux commandes</h3>
<p>Quand une entreprise commande un logo, un site ou un logiciel à un prestataire, les droits restent en principe à l'auteur tant qu'ils n'ont pas été <strong>cédés par écrit</strong>. Prévoyez toujours une clause de cession.</p>
<h3>Le brevet</h3>
<p>Le brevet protège une invention technique nouvelle, impliquant une activité inventive et susceptible d'application industrielle. Il confère un monopole d'exploitation de vingt ans à compter du dépôt, en échange de la divulgation de l'invention. Les découvertes, théories scientifiques et méthodes purement commerciales ne sont généralement pas brevetables.</p>`,
        },
        {
          title: "Secrets d'affaires et gestion des actifs",
          html: `<h3>Protéger sans déposer</h3>
<p>Certains savoir-faire ne se brevettent pas, ou l'entreprise préfère ne pas les divulguer : recette, procédé de fabrication, fichier clients, méthode de calcul. Ils peuvent être protégés comme <strong>secrets d'affaires</strong>, tant qu'ils restent réellement secrets et qu'ils ont une valeur commerciale.</p>
<h3>Les mesures de protection</h3>
<ul>
<li>Des clauses de confidentialité dans les contrats de travail et avec les partenaires.</li>
<li>Un accord de confidentialité avant toute présentation à un investisseur.</li>
<li>Un accès limité aux informations sensibles, physiquement et informatiquement.</li>
<li>Le marquage des documents confidentiels.</li>
</ul>
<h3>Gérer son portefeuille</h3>
<p>Dressez un inventaire de vos actifs de propriété intellectuelle : noms, logos, créations, logiciels, inventions. Consignez qui les a créés, vérifiez les cessions de droits et suivez les échéances de renouvellement. Une licence permet à un tiers d'exploiter votre droit contre redevance, sans transfert de propriété.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que protège le droit d'auteur ?",
          ["Les idées en elles-mêmes", "La forme originale d'une œuvre", "Les noms de domaine uniquement", "Les méthodes de gestion"],
          1,
        ),
        sc(
          "Quelle est la durée d'un brevet à compter du dépôt ?",
          ["Cinq ans", "Dix ans", "Vingt ans", "Cent ans"],
          2,
        ),
        vf(
          "Une entreprise qui commande un logo devient automatiquement titulaire des droits d'auteur sans écrit.",
          false,
          "Les droits restent à l'auteur tant qu'ils n'ont pas été cédés par écrit.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quelle famille de droits regroupe marques et brevets ?",
      ["La propriété industrielle", "Le droit du travail", "Le droit fiscal", "Le droit des assurances"],
      0,
    ),
    vf(
      "Le droit d'auteur exige un dépôt préalable pour exister.",
      false,
      "Il naît de la création d'une œuvre originale.",
    ),
    sc(
      "Combien d'États compte l'OAPI ?",
      ["Dix-sept", "Trois", "Dix", "Cinquante"],
      0,
    ),
    mc(
      "Quels critères doit remplir un bon signe de marque ?",
      ["Être distinctif", "Être disponible", "Être licite", "Être le plus long possible"],
      [0, 1, 2],
    ),
    sc(
      "Que se passe-t-il si l'on oublie de renouveler une marque ?",
      ["Rien", "On perd la protection", "La protection devient éternelle", "Le brevet est supprimé"],
      1,
    ),
    sc(
      "Quelle condition est nécessaire pour qu'une invention soit brevetable ?",
      ["Être connue de tous", "Être nouvelle et impliquer une activité inventive", "Être uniquement artistique", "Être une simple idée commerciale"],
      1,
    ),
    sc(
      "Quel outil protège un savoir-faire non divulgué ?",
      ["La publication dans la presse", "Une clause ou un accord de confidentialité", "Un slogan", "Un nom de domaine"],
      1,
    ),
    vf(
      "Une licence transfère la propriété du droit au licencié.",
      false,
      "Elle autorise seulement l'exploitation, souvent contre redevance.",
    ),
  ],
};

const GOUVERNANCE: SeedCourse = {
  title: "Gouvernance d'entreprise : conseil, dirigeants et actionnaires",
  subtitle: "Répartir les pouvoirs, prévenir les conflits d'intérêts et rendre des comptes",
  description:
    "Cette formation présente les principes d'une bonne gouvernance : rôle de l'assemblée, du conseil d'administration et de la direction, comités spécialisés, gestion des conflits d'intérêts et transparence. Elle s'adresse aux administrateurs, dirigeants et propriétaires d'entreprises familiales ou de PME en croissance.",
  category: "Finance et gestion",
  level: "advanced",
  minutes: 270,
  price: 38500,
  compareAtPrice: 45000,
  objectives: [
    "Définir la gouvernance et ses principes directeurs",
    "Distinguer les rôles de l'assemblée, du conseil et de la direction",
    "Composer un conseil équilibré avec des administrateurs indépendants",
    "Mettre en place des comités d'audit et de rémunération",
    "Gérer les conflits d'intérêts et les conventions réglementées",
    "Adapter la gouvernance à une entreprise familiale",
  ],
  requirements: ["Connaître les formes de sociétés commerciales", "Expérience de direction ou de gestion appréciée"],
  modules: [
    {
      title: "Fondements de la gouvernance",
      description: "Définition, principes et parties prenantes.",
      minutes: 90,
      lessons: [
        {
          title: "Pourquoi la gouvernance compte",
          html: `<h3>Définition</h3>
<p>La gouvernance d'entreprise désigne l'ensemble des règles, organes et processus par lesquels une entreprise est dirigée et contrôlée. Elle répartit les pouvoirs entre les actionnaires, le conseil d'administration et les dirigeants, et définit la manière dont chacun rend des comptes.</p>
<h3>Le problème d'agence</h3>
<p>Quand les propriétaires confient la gestion à des dirigeants, leurs intérêts peuvent diverger : c'est le <strong>problème d'agence</strong>. La gouvernance met en place des contre-pouvoirs, des contrôles et des incitations pour que les dirigeants agissent dans l'intérêt de l'entreprise.</p>
<h3>Les bénéfices d'une bonne gouvernance</h3>
<ul>
<li>Des décisions plus réfléchies et mieux documentées.</li>
<li>Un accès facilité au financement et aux investisseurs.</li>
<li>Une réduction du risque de fraude et d'abus de pouvoir.</li>
<li>Une meilleure continuité lors des changements de dirigeants.</li>
</ul>
<p>Elle concerne aussi les petites sociétés : une PME dépourvue de règles claires s'expose à des conflits entre associés.</p>`,
        },
        {
          title: "Les principes directeurs",
          html: `<h3>Quatre principes largement reconnus</h3>
<p>Les principes de gouvernance de l'OCDE et les codes nationaux reposent sur des idées communes.</p>
<ul>
<li>La <strong>responsabilité</strong> : les organes dirigeants répondent de leurs décisions devant ceux qui les ont désignés.</li>
<li>La <strong>transparence</strong> : l'information financière et non financière est fiable, complète et diffusée à temps.</li>
<li>L'<strong>équité</strong> : tous les actionnaires, y compris minoritaires, sont traités de manière juste.</li>
<li>L'<strong>intégrité</strong> et la prise en compte des parties prenantes : salariés, clients, créanciers, communautés.</li>
</ul>
<h3>Application concrète</h3>
<p>Ces principes se traduisent par des statuts clairs, des procès-verbaux d'assemblée tenus à jour, des comptes audités et une politique de dividendes explicite. Un code de gouvernance interne, même court, aide à fixer les attentes. L'objectif n'est pas de multiplier les formalités, mais de rendre les décisions compréhensibles et contrôlables.</p>`,
        },
      ],
      quiz: [
        sc(
          "Qu'appelle-t-on le problème d'agence ?",
          ["Une panne informatique", "La divergence possible entre intérêts des propriétaires et des dirigeants", "Un retard de livraison", "La perte d'un client"],
          1,
        ),
        mc(
          "Quels sont des principes directeurs de la gouvernance ?",
          ["La responsabilité", "La transparence", "L'équité", "Le secret total"],
          [0, 1, 2],
        ),
        vf(
          "La gouvernance ne concerne que les très grandes sociétés cotées.",
          false,
          "Les PME gagnent aussi à définir des règles claires de décision et de contrôle.",
        ),
      ],
    },
    {
      title: "Les organes et leurs rôles",
      description: "Assemblée, conseil d'administration, direction et comités.",
      minutes: 90,
      lessons: [
        {
          title: "Assemblée, conseil et direction",
          html: `<h3>Trois niveaux de pouvoir</h3>
<ul>
<li>L'<strong>assemblée générale</strong> réunit les actionnaires ou associés. Elle nomme les administrateurs, approuve les comptes, décide de l'affectation du résultat et des modifications des statuts.</li>
<li>Le <strong>conseil d'administration</strong> définit la stratégie, désigne et contrôle les dirigeants, et veille à la fiabilité des comptes. Il est collégial.</li>
<li>La <strong>direction générale</strong> gère l'entreprise au quotidien et met en œuvre la stratégie.</li>
</ul>
<h3>Séparer ou cumuler les fonctions</h3>
<p>Dans une société anonyme de l'espace OHADA, le conseil est présidé par un président qui peut aussi exercer la direction générale (cumul) ou laisser cette mission à un directeur général (dissociation). La dissociation renforce le contrôle, car le président du conseil peut challenger le directeur général sans être juge et partie.</p>
<h3>Le devoir des administrateurs</h3>
<p>Les administrateurs doivent agir avec loyauté, diligence et compétence, et consacrer le temps nécessaire à leur mission. Leur responsabilité peut être engagée en cas de faute de gestion.</p>`,
        },
        {
          title: "Indépendance et comités spécialisés",
          html: `<h3>Des administrateurs indépendants</h3>
<p>Un administrateur est dit <strong>indépendant</strong> lorsqu'il n'entretient aucune relation avec l'entreprise, son groupe ou sa direction qui puisse compromettre sa liberté de jugement : pas de lien d'emploi récent, pas de relation d'affaires significative, pas de lien familial avec un dirigeant. Il apporte un regard extérieur et protège les actionnaires minoritaires.</p>
<h3>Les comités</h3>
<p>Pour approfondir certains sujets, le conseil peut créer des comités qui lui rendent compte :</p>
<ul>
<li>Le <strong>comité d'audit</strong> suit le processus d'élaboration des comptes, l'efficacité du contrôle interne et l'indépendance des auditeurs.</li>
<li>Le <strong>comité des rémunérations</strong> propose les rémunérations des dirigeants.</li>
<li>Le <strong>comité des nominations</strong> prépare la succession et les nominations.</li>
<li>Un comité des risques ou de la conformité, selon l'activité.</li>
</ul>
<p>Les comités préparent les décisions, mais la décision finale appartient au conseil dans son ensemble.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel organe nomme les administrateurs ?",
          ["Le comité d'audit", "L'assemblée générale", "Le directeur général", "Le commissaire aux comptes"],
          1,
        ),
        sc(
          "Quel comité suit le contrôle interne et l'élaboration des comptes ?",
          ["Le comité d'audit", "Le comité des rémunérations", "Le comité de loisirs", "Le comité des nominations"],
          0,
        ),
        vf(
          "Un administrateur indépendant doit entretenir des liens d'affaires étroits avec la direction.",
          false,
          "L'indépendance suppose l'absence de relation qui compromet la liberté de jugement.",
        ),
      ],
    },
    {
      title: "Conflits d'intérêts et gouvernance familiale",
      description: "Conventions réglementées, transparence et transmission.",
      minutes: 90,
      lessons: [
        {
          title: "Conflits d'intérêts et conventions réglementées",
          html: `<h3>Un risque permanent</h3>
<p>Un conflit d'intérêts apparaît quand l'intérêt personnel d'un dirigeant ou d'un administrateur peut influencer sa décision au détriment de la société, par exemple en faisant attribuer un contrat à une entreprise qui lui appartient.</p>
<h3>Les conventions réglementées</h3>
<p>Le droit des sociétés encadre les conventions conclues entre la société et l'un de ses dirigeants, administrateurs ou associés importants. Elles sont soumises à une procédure particulière :</p>
<ol>
<li>L'intéressé informe le conseil ou les dirigeants avant la conclusion.</li>
<li>La convention est autorisée préalablement par l'organe compétent, sans le vote de la personne concernée.</li>
<li>Le commissaire aux comptes établit un rapport spécial.</li>
<li>L'assemblée approuve ou refuse la convention.</li>
</ol>
<h3>Pratiques utiles</h3>
<p>Tenez un registre des intérêts déclarés, exigez que la personne concernée s'absente pendant la délibération et comparez les conditions obtenues à celles du marché. La transparence protège à la fois la société et les dirigeants.</p>`,
        },
        {
          title: "Entreprises familiales et transmission",
          html: `<h3>Des enjeux particuliers</h3>
<p>Dans une entreprise familiale, les sphères de la famille, de la propriété et de l'entreprise se mêlent. Sans règles, les décisions de gestion peuvent être guidées par des considérations affectives ou des rivalités entre héritiers.</p>
<h3>Les outils de gouvernance</h3>
<ul>
<li>Un <strong>pacte d'associés</strong> ou d'actionnaires qui précise les règles de cession, d'entrée et de sortie, de décision et de dividendes.</li>
<li>Un <strong>conseil de famille</strong> pour traiter les questions familiales à part du conseil d'administration.</li>
<li>L'appel à des administrateurs indépendants pour objectiver les débats.</li>
<li>Des critères écrits d'entrée des membres de la famille dans l'entreprise et de leur rémunération.</li>
</ul>
<h3>Préparer la succession</h3>
<p>La transmission doit être anticipée sur plusieurs années : identification et formation des successeurs, répartition des rôles entre dirigeants et propriétaires, évaluation de l'entreprise et organisation du financement du rachat des parts. Une succession improvisée est l'une des premières causes de disparition des entreprises familiales.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel est un exemple de conflit d'intérêts ?",
          ["Attribuer un marché à une société appartenant au dirigeant sans transparence", "Consulter plusieurs devis", "Publier les comptes", "Tenir un procès-verbal"],
          0,
        ),
        sc(
          "Qui doit s'abstenir de voter sur une convention réglementée qui le concerne ?",
          ["Les actionnaires minoritaires", "La personne directement concernée", "Le commissaire aux comptes seulement", "Aucune personne"],
          1,
        ),
        mc(
          "Quels outils aident la gouvernance d'une entreprise familiale ?",
          ["Un pacte d'associés", "Un conseil de famille", "L'absence totale de règles écrites", "Des administrateurs indépendants"],
          [0, 1, 3],
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quel est le rôle principal du conseil d'administration ?",
      ["Gérer les opérations quotidiennes", "Définir la stratégie et contrôler les dirigeants", "Tenir la caisse", "Préparer les fiches de paie"],
      1,
    ),
    sc(
      "Quel principe exige une information fiable, complète et diffusée à temps ?",
      ["La transparence", "L'opacité", "La rotation", "La capitalisation"],
      0,
    ),
    vf(
      "Séparer les fonctions de président du conseil et de directeur général renforce le contrôle.",
      true,
    ),
    sc(
      "Qu'apporte un administrateur indépendant ?",
      ["Un regard extérieur et une protection des minoritaires", "Un salaire plus élevé", "Un droit de veto absolu", "Une exemption de responsabilité"],
      0,
    ),
    mc(
      "Quels comités un conseil peut-il créer ?",
      ["Un comité d'audit", "Un comité des rémunérations", "Un comité des nominations", "Un comité de décoration"],
      [0, 1, 2],
    ),
    sc(
      "Quel document établit le commissaire aux comptes pour les conventions réglementées ?",
      ["Un rapport spécial", "Une facture", "Un contrat de travail", "Un bilan prévisionnel"],
      0,
    ),
    sc(
      "Quelle est l'une des premières causes de disparition des entreprises familiales ?",
      ["Une succession improvisée", "Une comptabilité tenue en temps réel", "Un pacte d'associés précis", "Des administrateurs indépendants"],
      0,
    ),
    vf(
      "Un pacte d'associés peut préciser les règles de cession de titres et de distribution de dividendes.",
      true,
    ),
  ],
};

export const FIN_3_COURSES: SeedCourse[] = [
  TVA,
  IMPOT_SOCIETES,
  PAIE,
  OHADA_COMMERCIAL,
  SOCIETES_OHADA,
  CONTRATS,
  CONFORMITE,
  FRAUDE,
  PI,
  GOUVERNANCE,
];
