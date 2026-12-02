import { vf, type SeedCourse } from "./types";

export const ENTREPRENEURIAT: SeedCourse = {
  title: "Entrepreneuriat : lancer son activité",
  subtitle: "De l'idée au premier client : valider, financer, structurer et piloter son projet",
  description:
    "Une formation pour toute personne qui veut créer son activité. Vous passerez de l'idée au projet grâce à l'étude de marché et au business model canvas, vous apprendrez à chiffrer vos besoins de financement et à choisir un statut juridique, puis à décrocher vos premiers clients et à piloter votre croissance.",
  category: "Entrepreneuriat",
  level: "intermediate",
  minutes: 270,
  modules: [
    {
      title: "De l'idée au projet",
      description:
        "Valider une idée par l'étude de marché, formuler sa proposition de valeur et structurer son modèle économique.",
      minutes: 90,
      lessons: [
        {
          title: "Valider son idée par l'étude de marché",
          html: `<h3>Une bonne idée n'est pas un marché</h3>
<p>Beaucoup de projets échouent parce qu'ils répondent à un problème que peu de gens ressentent, ou pour lequel personne ne veut payer. L'étude de marché sert à le vérifier avant d'investir.</p>
<h3>Ce qu'il faut analyser</h3>
<ul>
<li><strong>La demande</strong> : qui sont les clients, combien sont-ils, quel budget y consacrent-ils ?</li>
<li><strong>L'offre</strong> : qui sont les concurrents directs (même solution) et indirects (autre solution au même problème) ?</li>
<li><strong>L'environnement</strong> : réglementation, tendances, évolutions technologiques.</li>
</ul>
<h3>Comment collecter l'information</h3>
<ol>
<li>Des <strong>entretiens</strong> avec 15 à 20 clients potentiels : écoutez leurs problèmes avant de présenter votre solution.</li>
<li>Des <strong>données publiques</strong> : statistiques, rapports de branche, chambres de commerce.</li>
<li>Un <strong>test réel</strong> : une page de présentation, une précommande, une vente à un premier client.</li>
</ol>
<blockquote>La meilleure validation est un client qui paie, pas un ami qui dit que l'idée est bonne.</blockquote>`,
        },
        {
          title: "La proposition de valeur et le produit minimum viable",
          html: `<h3>Le problème avant la solution</h3>
<p>Une proposition de valeur solide relie un problème précis à un segment de clientèle précis. Formulez-la en une phrase : « Nous aidons [clients] à [résultat] en [solution], sans [difficulté actuelle] ».</p>
<h3>Définir son segment</h3>
<p>Mieux vaut commencer par un public restreint qui a un besoin fort (les cabinets dentaires d'une ville, par exemple) que viser « les entreprises ». On élargit ensuite.</p>
<h3>Le produit minimum viable (MVP)</h3>
<p>Popularisé par Eric Ries avec la démarche Lean Startup, le MVP est la version la plus simple de l'offre qui permet d'apprendre de vrais clients. Le cycle est : <strong>construire, mesurer, apprendre</strong>.</p>
<ul>
<li>Un restaurateur teste son concept avec trois plats avant d'ouvrir un local.</li>
<li>Une application commence par une version manuelle, gérée par l'équipe.</li>
</ul>
<p>L'objectif d'un MVP n'est pas de présenter un produit parfait mais de vérifier une hypothèse au moindre coût.</p>`,
        },
        {
          title: "Le business model canvas",
          html: `<h3>Un modèle économique sur une page</h3>
<p>Le business model canvas, proposé par Alexander Osterwalder, décrit en <strong>neuf blocs</strong> comment une entreprise crée, délivre et capte de la valeur.</p>
<h3>Les neuf blocs</h3>
<ol>
<li>Segments de clientèle</li>
<li>Proposition de valeur</li>
<li>Canaux de distribution</li>
<li>Relation client</li>
<li>Sources de revenus</li>
<li>Ressources clés</li>
<li>Activités clés</li>
<li>Partenaires clés</li>
<li>Structure de coûts</li>
</ol>
<h3>Comment l'utiliser</h3>
<ul>
<li>Remplissez-le d'abord au crayon : ce sont des hypothèses à tester.</li>
<li>Vérifiez la cohérence : chaque segment a-t-il une proposition de valeur, un canal et une source de revenus ?</li>
<li>Comparez les revenus attendus à la structure de coûts.</li>
</ul>
<p>Le canvas se modifie à mesure que vous apprenez de vos clients ; il n'est pas figé.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Quelle est la meilleure preuve qu'une idée répond à un vrai besoin ?",
          options: [
            { label: "Des proches qui la trouvent excellente" },
            { label: "Un premier client prêt à payer", correct: true },
            { label: "Un beau logo" },
            { label: "Une longue liste de fonctionnalités" },
          ],
        },
        {
          statement: "Combien de blocs compte le business model canvas ?",
          options: [
            { label: "Cinq" },
            { label: "Sept" },
            { label: "Neuf", correct: true },
            { label: "Douze" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Quels éléments font partie du business model canvas ? (plusieurs réponses)",
          options: [
            { label: "Les segments de clientèle", correct: true },
            { label: "Les sources de revenus", correct: true },
            { label: "La structure de coûts", correct: true },
            { label: "Le logo de l'entreprise" },
          ],
        },
        vf(
          "Un produit minimum viable doit être un produit parfait et complet avant d'être présenté aux clients.",
          false,
          "Il s'agit de la version la plus simple permettant d'apprendre des vrais clients.",
        ),
      ],
    },
    {
      title: "Financer et structurer son projet",
      description:
        "Rédiger un business plan, chiffrer ses besoins de financement et choisir un statut juridique.",
      minutes: 90,
      lessons: [
        {
          title: "Le business plan et les prévisions financières",
          html: `<h3>À quoi sert un business plan ?</h3>
<p>Le business plan est le document qui présente le projet et ses chiffres. Il sert à structurer votre réflexion, à convaincre un banquier ou un investisseur, et à piloter ensuite.</p>
<h3>Les parties habituelles</h3>
<ul>
<li>Résumé du projet et présentation de l'équipe.</li>
<li>Étude de marché et stratégie commerciale.</li>
<li>Organisation et moyens nécessaires.</li>
<li>Prévisions financières sur trois ans.</li>
</ul>
<h3>Les chiffres essentiels</h3>
<ol>
<li><strong>Le compte de résultat prévisionnel</strong> : chiffre d'affaires, charges, résultat.</li>
<li><strong>Le plan de trésorerie</strong> : les encaissements et décaissements mois par mois.</li>
<li><strong>Le seuil de rentabilité (point mort)</strong> : le chiffre d'affaires à partir duquel l'activité ne perd plus d'argent.</li>
</ol>
<p>Seuil de rentabilité = charges fixes / taux de marge sur coûts variables. Exemple : 6 000 euros de charges fixes et 40 % de marge donnent 6 000 / 0,40 = <strong>15 000 euros</strong> de chiffre d'affaires.</p>
<blockquote>Gagner de l'argent sur le papier ne suffit pas : une entreprise tombe quand sa trésorerie est vide.</blockquote>`,
        },
        {
          title: "Besoins et sources de financement",
          html: `<h3>Évaluer ce dont on a besoin</h3>
<p>Le besoin de financement couvre deux familles de dépenses :</p>
<ul>
<li><strong>Les investissements de départ</strong> : matériel, aménagement, site web, dépôts de garantie.</li>
<li><strong>Le besoin en fonds de roulement (BFR)</strong> : l'argent qu'il faut avancer entre le paiement des fournisseurs et l'encaissement des clients.</li>
</ul>
<p>Prévoyez aussi une réserve pour les imprévus, et de quoi tenir les premiers mois avant que les ventes ne décollent.</p>
<h3>Les principales sources</h3>
<ol>
<li><strong>L'apport personnel</strong> : il rassure les autres financeurs.</li>
<li><strong>Le prêt bancaire</strong> : remboursable avec intérêts, souvent accompagné d'une garantie.</li>
<li><strong>Les proches</strong> (« love money ») : à formaliser par écrit.</li>
<li><strong>Les aides et subventions</strong> selon le pays, la région et le secteur.</li>
<li><strong>Les investisseurs</strong> (business angels, fonds) : ils entrent au capital contre une part de l'entreprise.</li>
<li><strong>Le financement participatif</strong> (crowdfunding).</li>
</ol>
<p>Un prêt se rembourse ; un investisseur devient associé.</p>`,
        },
        {
          title: "Choisir son statut juridique",
          html: `<h3>Un choix qui a des conséquences</h3>
<p>Le statut juridique détermine votre responsabilité, votre fiscalité, votre protection sociale et les formalités de gestion. Les règles précises varient selon les pays : renseignez-vous auprès des organismes officiels de votre territoire et d'un professionnel.</p>
<h3>Deux grandes familles</h3>
<ul>
<li><strong>L'entreprise individuelle</strong> : simple et rapide à créer. L'entrepreneur et l'entreprise ne font qu'un ; selon les pays, le patrimoine personnel peut être plus ou moins protégé.</li>
<li><strong>La société</strong> (SARL, SAS, entre autres) : une personne morale distincte. En général, la responsabilité des associés est limitée à leurs apports, mais la gestion est plus formelle et plus coûteuse.</li>
</ul>
<h3>Les critères de choix</h3>
<ol>
<li>Seul ou avec des associés.</li>
<li>Niveau de risque et besoin de protéger son patrimoine.</li>
<li>Ambition de croissance et besoin d'accueillir des investisseurs.</li>
<li>Régime fiscal et social souhaité.</li>
</ol>
<p>Un statut n'est pas définitif : on peut en changer quand le projet évolue.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Que décrit un plan de trésorerie ?",
          options: [
            { label: "Les encaissements et décaissements attendus, mois par mois", correct: true },
            { label: "La liste des concurrents" },
            { label: "Le logo et les couleurs de la marque" },
            { label: "Uniquement le bénéfice annuel" },
          ],
        },
        {
          statement:
            "Les charges fixes sont de 6 000 euros et le taux de marge sur coûts variables est de 40 %. Quel est le seuil de rentabilité ?",
          options: [
            { label: "2 400 euros" },
            { label: "10 000 euros" },
            { label: "24 000 euros" },
            { label: "15 000 euros", correct: true },
          ],
          explanation: "6 000 / 0,40 = 15 000 euros.",
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement:
            "Quelles sont des sources de financement possibles pour un projet ? (plusieurs réponses)",
          options: [
            { label: "L'apport personnel", correct: true },
            { label: "Le prêt bancaire", correct: true },
            { label: "Les investisseurs entrant au capital", correct: true },
            { label: "L'attente d'un chiffre d'affaires non encore réalisé, sans aucune réserve" },
          ],
        },
        vf(
          "Un investisseur qui entre au capital devient associé de l'entreprise.",
          true,
          "Contrairement à un prêt, il reçoit une part de l'entreprise et non un remboursement fixe.",
        ),
      ],
    },
    {
      title: "Lancer et développer son activité",
      description:
        "Vendre, décrocher ses premiers clients et piloter son entreprise avec quelques indicateurs.",
      minutes: 90,
      lessons: [
        {
          title: "Trouver ses premiers clients",
          html: `<h3>Vendre avant d'être parfait</h3>
<p>Les premiers clients sont les plus précieux : ils valident l'offre, apportent des retours et deviennent des références. Ne cherchez pas la perfection, cherchez les ventes.</p>
<h3>Où les trouver</h3>
<ol>
<li><strong>Votre réseau</strong> : anciens collègues, amis, connaissances. Demandez des introductions plutôt que des services.</li>
<li><strong>La prospection directe</strong> : appels, messages, visites, présence sur les marchés ou salons.</li>
<li><strong>Les canaux en ligne</strong> : réseaux sociaux, site, annuaires, plateformes.</li>
<li><strong>Le bouche-à-oreille</strong> : un client satisfait est le meilleur commercial.</li>
</ol>
<h3>Mener un entretien de vente</h3>
<ul>
<li>Posez des questions pour comprendre le problème avant de présenter votre offre.</li>
<li>Parlez bénéfices, avec des exemples chiffrés.</li>
<li>Traitez les objections (prix, délai, confiance) sans vous braquer.</li>
<li>Terminez toujours par une prochaine étape précise.</li>
</ul>
<p>Demandez un témoignage à chaque client satisfait : il réduit l'incertitude du suivant.</p>`,
        },
        {
          title: "Fixer son prix et protéger sa marge",
          html: `<h3>Le prix, un levier majeur</h3>
<p>Un prix trop bas détruit la marge et la perception de qualité ; trop haut, il bloque les ventes. Il se construit à partir de trois repères.</p>
<ul>
<li><strong>Les coûts</strong> : le prix doit au moins couvrir le coût de revient et dégager une marge.</li>
<li><strong>Le marché</strong> : les prix pratiqués par les concurrents et les solutions de remplacement.</li>
<li><strong>La valeur perçue</strong> : ce que le client est prêt à payer au regard du bénéfice obtenu.</li>
</ul>
<h3>Calculer sa marge</h3>
<blockquote>Marge brute = prix de vente hors taxes - coûts directement liés à la vente</blockquote>
<p>Exemple : un produit vendu 50 euros hors taxes, qui coûte 30 euros à produire, laisse 20 euros de marge brute, soit un taux de marge de <strong>40 %</strong> (20 / 50).</p>
<h3>Erreurs fréquentes</h3>
<ol>
<li>Oublier son propre temps et les charges de structure dans le calcul.</li>
<li>Aligner systématiquement son prix sur le moins cher.</li>
<li>Multiplier les remises, qui habituent le client à ne plus payer le prix plein.</li>
</ol>`,
        },
        {
          title: "Piloter son activité",
          html: `<h3>Regarder ses chiffres chaque semaine</h3>
<p>Un entrepreneur qui ne suit pas ses chiffres découvre les problèmes trop tard. Un tableau de bord simple, à jour chaque semaine, suffit au début.</p>
<h3>Quelques indicateurs utiles</h3>
<ul>
<li><strong>Chiffre d'affaires</strong> et nombre de clients actifs.</li>
<li><strong>Marge</strong> : par produit ou par service.</li>
<li><strong>Trésorerie</strong> : solde disponible et prévisions des trois prochains mois.</li>
<li><strong>Coût d'acquisition client</strong> et taux de réussite des devis.</li>
<li><strong>Délais de paiement</strong> : les factures impayées étranglent la trésorerie.</li>
</ul>
<h3>Une routine de pilotage</h3>
<ol>
<li>Chaque semaine : encaissements, relances de factures, pipeline de ventes.</li>
<li>Chaque mois : comparaison des résultats avec les prévisions, ajustement du budget.</li>
<li>Chaque trimestre : revue du business model canvas et décision de continuer, ajuster ou arrêter une offre.</li>
</ol>
<p>Pensez aussi à vous entourer : mentors, réseaux d'entrepreneurs, expert-comptable. Les erreurs des autres coûtent moins cher que les vôtres.</p>`,
        },
      ],
      quiz: [
        {
          statement:
            "Un produit vendu 50 euros hors taxes coûte 30 euros à produire. Quel est le taux de marge ?",
          options: [
            { label: "20 %" },
            { label: "30 %" },
            { label: "40 %", correct: true },
            { label: "60 %" },
          ],
          explanation: "(50 - 30) / 50 = 40 %.",
        },
        {
          statement: "Quelle attitude est recommandée lors d'un entretien de vente ?",
          options: [
            { label: "Présenter immédiatement toutes les fonctionnalités" },
            { label: "Poser des questions pour comprendre le problème du client", correct: true },
            { label: "Éviter de parler du prix" },
            { label: "Ne jamais proposer de prochaine étape" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Quels sont des repères pour fixer un prix ? (plusieurs réponses)",
          options: [
            { label: "Les coûts de revient", correct: true },
            { label: "Les prix du marché", correct: true },
            { label: "La valeur perçue par le client", correct: true },
            { label: "Le prix que l'on souhaiterait gagner sans autre justification" },
          ],
        },
        vf(
          "Les factures clients impayées peuvent mettre en danger la trésorerie d'une entreprise rentable.",
          true,
        ),
      ],
    },
  ],
  exam: [
    {
      statement: "Quel est l'objectif principal d'une étude de marché avant le lancement ?",
      options: [
        { label: "Choisir le nom de l'entreprise" },
        { label: "Vérifier qu'il existe une demande solvable pour l'offre", correct: true },
        { label: "Obtenir un statut juridique" },
        { label: "Embaucher le premier salarié" },
      ],
    },
    {
      statement:
        "Que signifie la séquence « construire, mesurer, apprendre » de la démarche Lean Startup ?",
      options: [
        { label: "Construire un produit complet avant tout test" },
        {
          label:
            "Tester vite une version simple, mesurer les retours et en tirer des enseignements",
          correct: true,
        },
        { label: "Mesurer uniquement après la fermeture de l'entreprise" },
        { label: "Apprendre sans jamais construire" },
      ],
    },
    vf(
      "Le business model canvas est un document figé qui ne doit plus être modifié après sa rédaction.",
      false,
      "Ce sont des hypothèses, à ajuster à mesure que l'on apprend de ses clients.",
    ),
    {
      statement: "Que représente le seuil de rentabilité ?",
      options: [
        { label: "Le chiffre d'affaires maximum possible" },
        { label: "Le prix minimum d'un produit" },
        { label: "Le salaire de l'entrepreneur" },
        {
          label: "Le chiffre d'affaires à partir duquel l'activité ne perd plus d'argent",
          correct: true,
        },
      ],
    },
    {
      kind: "MULTIPLE_CHOICE",
      statement: "Que comprend le besoin de financement d'un projet ? (plusieurs réponses)",
      options: [
        { label: "Les investissements de départ", correct: true },
        { label: "Le besoin en fonds de roulement", correct: true },
        { label: "Une réserve pour les imprévus", correct: true },
        { label: "Le chiffre d'affaires de l'année suivante" },
      ],
    },
    {
      statement:
        "Quelle est la différence essentielle entre un prêt bancaire et l'entrée d'un investisseur au capital ?",
      options: [
        {
          label: "Le prêt se rembourse avec intérêts, l'investisseur devient associé",
          correct: true,
        },
        { label: "Aucune différence" },
        { label: "L'investisseur se rembourse toujours en premier" },
        { label: "Le prêt donne droit à une part de l'entreprise" },
      ],
    },
    {
      statement: "Quel critère est central pour choisir entre entreprise individuelle et société ?",
      options: [
        { label: "La couleur du logo" },
        { label: "Le nombre de réseaux sociaux utilisés" },
        {
          label:
            "Le niveau de risque, la protection du patrimoine et la présence d'associés ou d'investisseurs",
          correct: true,
        },
        { label: "La ville du siège de l'entreprise uniquement" },
      ],
    },
    {
      statement:
        "Un service coûte 60 euros à produire et se vend 100 euros hors taxes. Quel est le taux de marge ?",
      options: [
        { label: "40 %", correct: true },
        { label: "60 %" },
        { label: "66 %" },
        { label: "100 %" },
      ],
      explanation: "(100 - 60) / 100 = 40 %.",
    },
    vf("Demander un témoignage à un client satisfait aide à convaincre les futurs clients.", true),
  ],
};
