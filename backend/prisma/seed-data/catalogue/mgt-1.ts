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

const PREMIER_POSTE: SeedCourse = {
  title: "Réussir son premier poste de manager",
  subtitle: "Passer de collègue à responsable sans perdre la confiance de son équipe",
  description:
    "Devenir manager d'anciens collègues change la relation et les attentes. Cette formation vous aide à poser votre légitimité, à clarifier les rôles et à organiser vos 90 premiers jours avec méthode.",
  category: "Management",
  level: "beginner",
  minutes: 180,
  price: 12000,
  compareAtPrice: 18000,
  objectives: [
    "Identifier les changements de posture liés au passage à un rôle de manager",
    "Construire sa légitimité sans autoritarisme",
    "Fixer des objectifs clairs et des règles de fonctionnement d'équipe",
    "Planifier ses 90 premiers jours de prise de poste",
    "Mener des points individuels réguliers avec chaque collaborateur",
  ],
  requirements: ["Être manager depuis peu ou sur le point de le devenir"],
  modules: [
    {
      title: "Changer de posture",
      description: "Comprendre ce qui change quand on devient responsable de ses pairs.",
      minutes: 60,
      lessons: [
        {
          title: "De collègue à manager : ce qui change vraiment",
          html: `<h3>Un nouveau rôle, de nouvelles attentes</h3>
<p>Le jour de votre nomination, vous ne devenez pas simplement « le meilleur technicien ». Votre mission change : vous êtes désormais jugé sur les résultats collectifs de l'équipe, pas sur votre production personnelle.</p>
<h3>Les pièges classiques</h3>
<ul>
<li><strong>Vouloir rester l'ami de tous</strong> : cela rend les décisions difficiles et crée des tensions avec ceux qui se sentent moins favorisés.</li>
<li><strong>Tout faire soi-même</strong> par peur de déléguer, ce qui épuise le manager et prive l'équipe de progression.</li>
<li><strong>Tout changer d'un coup</strong> pour marquer son territoire, au risque de braquer l'équipe.</li>
</ul>
<h3>La bonne posture</h3>
<p>Restez bienveillant mais clair : vous pouvez garder des relations cordiales tout en assumant des décisions parfois impopulaires. Dites-le ouvertement lors d'une première conversation avec chaque ancien collègue : <em>« Notre relation évolue, et je compte sur votre franchise comme vous pouvez compter sur la mienne. »</em></p>`,
        },
        {
          title: "Construire sa légitimité",
          html: `<h3>Deux sources de légitimité</h3>
<p>La légitimité d'un manager vient d'abord de sa <strong>position</strong> (il a été nommé), mais elle ne suffit pas. Elle se renforce par la <strong>compétence</strong>, la <strong>fiabilité</strong> et l'<strong>équité</strong> dans la durée.</p>
<h3>Des gestes concrets</h3>
<ol>
<li>Écoutez avant d'agir : rencontrez chaque membre de l'équipe individuellement dans les premières semaines.</li>
<li>Tenez vos engagements, même les petits : une promesse oubliée coûte cher en confiance.</li>
<li>Appliquez les mêmes règles à tous, y compris à vos proches collaborateurs.</li>
<li>Reconnaissez ce que vous ne savez pas et demandez conseil aux experts de l'équipe.</li>
</ol>
<blockquote>La confiance se gagne en gouttes et se perd en litres.</blockquote>
<p>Évitez de mettre en avant votre titre pour imposer une décision. Expliquez plutôt le « pourquoi » : une décision comprise est plus facilement appliquée qu'une décision simplement ordonnée.</p>`,
        },
      ],
      quiz: [
        sc(
          "Sur quoi un manager est-il principalement jugé ?",
          ["Sa production personnelle", "Les résultats collectifs de son équipe", "Son ancienneté", "Le nombre de réunions tenues"],
          1,
        ),
        mc(
          "Parmi ces comportements, lesquels renforcent la légitimité d'un manager ?",
          ["Tenir ses engagements", "Appliquer les mêmes règles à tous", "Imposer ses décisions sans explication", "Écouter chaque membre de l'équipe"],
          [0, 1, 3],
          "Fiabilité, équité et écoute construisent la confiance ; l'autoritarisme l'érode.",
        ),
        vf(
          "Un nouveau manager doit tout changer rapidement pour montrer son autorité.",
          false,
          "Changer trop vite braque l'équipe ; mieux vaut écouter puis agir progressivement.",
        ),
      ],
    },
    {
      title: "Poser le cadre de l'équipe",
      description: "Clarifier objectifs, rôles et règles de fonctionnement.",
      minutes: 60,
      lessons: [
        {
          title: "Fixer des objectifs et clarifier les rôles",
          html: `<h3>Des objectifs SMART</h3>
<p>Un bon objectif est <strong>Spécifique</strong>, <strong>Mesurable</strong>, <strong>Atteignable</strong>, <strong>Réaliste</strong> et défini dans le <strong>Temps</strong>. « Améliorer le service client » est vague ; « réduire le délai moyen de réponse de 48 à 24 heures d'ici fin mars » est exploitable.</p>
<h3>Clarifier qui fait quoi</h3>
<p>Beaucoup de conflits viennent de rôles flous. Un outil simple consiste à lister les tâches clés et à indiquer, pour chacune :</p>
<ul>
<li>le <strong>responsable</strong>, qui rend compte du résultat ;</li>
<li>les <strong>contributeurs</strong>, qui participent ;</li>
<li>les personnes à <strong>informer</strong> ou à <strong>consulter</strong>.</li>
</ul>
<h3>Vérifier la compréhension</h3>
<p>Après avoir présenté un objectif, demandez à la personne de le reformuler avec ses mots. Cette étape prend deux minutes et évite des semaines de malentendus.</p>`,
        },
        {
          title: "Définir des règles de fonctionnement",
          html: `<h3>Pourquoi des règles communes ?</h3>
<p>Sans règles explicites, chacun applique ses habitudes : certains répondent aux messages en dix minutes, d'autres en deux jours. Ces écarts créent de la frustration. Un court « contrat d'équipe » prévient ces tensions.</p>
<h3>Les points à clarifier</h3>
<ol>
<li>Les <strong>horaires</strong> et la disponibilité attendue.</li>
<li>Les <strong>canaux</strong> de communication : quel outil pour l'urgent, lequel pour l'information courante.</li>
<li>Le rythme des <strong>réunions</strong> et leur format.</li>
<li>La façon de <strong>signaler un problème</strong> : tôt, directement et sans crainte de sanction.</li>
</ol>
<h3>Construire avec l'équipe</h3>
<p>Les règles élaborées à plusieurs sont mieux respectées que celles imposées d'en haut. Proposez une première version, discutez-la en réunion, puis affichez-la ou partagez-la. Revoyez-la après trois mois pour l'ajuster à la réalité du terrain.</p>`,
        },
      ],
      quiz: [
        sc(
          "Lequel de ces objectifs est le mieux formulé ?",
          ["Améliorer le service client", "Faire de son mieux sur les réponses", "Réduire le délai moyen de réponse de 48 à 24 heures d'ici fin mars", "Répondre plus vite si possible"],
          2,
          "Il est spécifique, mesurable et daté.",
        ),
        sc(
          "Que faire après avoir présenté un objectif à un collaborateur ?",
          ["Passer directement au sujet suivant", "Lui demander de le reformuler", "Attendre qu'il pose des questions", "L'envoyer par courriel seulement"],
          1,
        ),
        vf(
          "Les règles de fonctionnement sont mieux respectées lorsqu'elles sont construites avec l'équipe.",
          true,
        ),
      ],
    },
    {
      title: "Les 90 premiers jours",
      description: "Planifier la prise de poste et installer un suivi régulier.",
      minutes: 60,
      lessons: [
        {
          title: "Planifier ses 90 premiers jours",
          html: `<h3>Trois phases</h3>
<p>Les trois premiers mois sont décisifs : l'équipe forge son opinion très tôt. Une progression en trois temps aide à rester méthodique.</p>
<ol>
<li><strong>Jours 1 à 30 : observer et écouter.</strong> Rencontrez l'équipe, vos pairs et votre propre manager. Comprenez les processus, les forces et les irritants.</li>
<li><strong>Jours 31 à 60 : diagnostiquer et prioriser.</strong> Identifiez deux ou trois chantiers clés et validez-les avec votre hiérarchie.</li>
<li><strong>Jours 61 à 90 : agir.</strong> Lancez les premières améliorations visibles et partagez les résultats.</li>
</ol>
<h3>Des victoires rapides</h3>
<p>Choisissez une amélioration simple et utile à l'équipe, par exemple supprimer une tâche administrative inutile. Elle montre que vous écoutez et crée de l'élan.</p>
<h3>Aligner son propre manager</h3>
<p>Demandez clairement ce qu'on attend de vous à 3 et 6 mois, afin d'éviter les mauvaises surprises.</p>`,
        },
        {
          title: "Instaurer des points individuels réguliers",
          html: `<h3>Le rendez-vous « un à un »</h3>
<p>Le point individuel est l'outil le plus efficace d'un manager. Il se tient à rythme régulier, par exemple toutes les deux semaines, pendant 30 minutes, et reste prioritaire : ne le reportez pas à la moindre urgence.</p>
<h3>Une trame simple</h3>
<ul>
<li><strong>Comment allez-vous ?</strong> Cinq minutes pour la personne, avant le travail.</li>
<li><strong>Avancement</strong> des priorités et blocages à lever.</li>
<li><strong>Développement</strong> : compétences à travailler, envies d'évolution.</li>
<li><strong>Feedback</strong> mutuel : ce que le manager peut faire de mieux.</li>
</ul>
<h3>Conseils pratiques</h3>
<p>Laissez le collaborateur proposer une partie de l'ordre du jour. Prenez des notes courtes et relisez-les avant la séance suivante. Parlez moins que votre interlocuteur : ce temps lui appartient autant qu'à vous.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que faire principalement pendant les 30 premiers jours de prise de poste ?",
          ["Lancer une réorganisation complète", "Observer, écouter et comprendre", "Remplacer les processus existants", "Éviter les rencontres individuelles"],
          1,
        ),
        sc(
          "Quelle fréquence est cohérente pour un point individuel ?",
          ["Une fois par an", "Uniquement en cas de problème", "Toutes les deux semaines, 30 minutes", "Chaque jour pendant 2 heures"],
          2,
        ),
        mc(
          "Que contient une bonne trame de point individuel ?",
          ["Un temps pour la personne", "Un suivi des priorités et blocages", "Un point sur le développement", "Une critique de ses collègues absents"],
          [0, 1, 2],
        ),
      ],
    },
  ],
  exam: [
    sc("Un manager est avant tout jugé sur :", ["Sa production individuelle", "Les résultats collectifs de l'équipe", "Sa disponibilité en réunion", "Son niveau technique seulement"], 1),
    vf("Rester l'ami de tous facilite toujours les décisions difficiles.", false, "L'amitié généralisée complique les arbitrages et crée des perceptions d'injustice."),
    mc("Quels éléments construisent la légitimité d'un manager ?", ["La fiabilité", "L'équité", "Le seul titre hiérarchique", "L'écoute"], [0, 1, 3]),
    sc("Que signifie le M de SMART dans un objectif ?", ["Motivant", "Mesurable", "Modéré", "Mensuel"], 1),
    sc("Pourquoi demander à un collaborateur de reformuler un objectif ?", ["Pour le tester", "Pour vérifier la compréhension", "Pour gagner du temps en réunion", "Pour éviter de le noter par écrit"], 1),
    vf("Les règles de fonctionnement d'équipe se révisent après quelques mois.", true),
    sc("Quelle phase correspond aux jours 61 à 90 ?", ["Observer", "Agir et lancer des améliorations", "Se former", "Attendre les instructions"], 1),
    sc("Quelle est la bonne durée et la bonne fréquence pour un point individuel ?", ["5 minutes par an", "30 minutes régulières", "Une heure quand tout va mal", "Aucune, c'est du temps perdu"], 1, "La régularité compte plus que la durée."),
  ],
};

const MOTIVATION: SeedCourse = {
  title: "Motiver ses collaborateurs au quotidien",
  subtitle: "Comprendre les leviers de la motivation et les activer sans prime",
  description:
    "La motivation ne se décrète pas, elle se crée par des conditions de travail adaptées. Vous découvrirez les grandes théories, des leviers concrets comme la reconnaissance et l'autonomie, et des moyens de repérer les signaux de démotivation.",
  category: "Management",
  level: "intermediate",
  minutes: 210,
  price: 0,
  objectives: [
    "Distinguer motivation intrinsèque et extrinsèque",
    "Appliquer les principes de la théorie de l'autodétermination",
    "Pratiquer une reconnaissance régulière et personnalisée",
    "Donner du sens et de l'autonomie aux tâches confiées",
    "Repérer les signaux de démotivation et réagir tôt",
  ],
  requirements: ["Encadrer ou coordonner au moins une personne"],
  modules: [
    {
      title: "Comprendre la motivation",
      description: "Les grandes théories et ce qu'elles apprennent au manager.",
      minutes: 70,
      lessons: [
        {
          title: "Motivation intrinsèque et extrinsèque",
          html: `<h3>Deux sources d'énergie</h3>
<p>La motivation <strong>extrinsèque</strong> vient de l'extérieur : salaire, prime, promotion, crainte d'une sanction. La motivation <strong>intrinsèque</strong> vient de l'activité elle-même : intérêt, plaisir d'apprendre, fierté du travail bien fait.</p>
<h3>Ce que montrent les recherches</h3>
<p>Une prime efficace pour des tâches simples et répétitives peut nuire à la qualité sur des tâches créatives : le collaborateur travaille alors pour la récompense, plus pour l'intérêt. Ce phénomène est appelé effet de surjustification.</p>
<ul>
<li>Le <strong>salaire</strong> est un facteur d'hygiène : s'il est jugé injuste, il démotive ; s'il est correct, il ne motive pas durablement.</li>
<li>Les <strong>leviers intrinsèques</strong> (sens, progression, maîtrise) produisent un engagement plus durable.</li>
</ul>
<p>Le manager ne peut pas « donner » de la motivation, mais il peut éliminer les obstacles et créer les conditions où elle émerge.</p>`,
        },
        {
          title: "Autonomie, compétence et lien social",
          html: `<h3>La théorie de l'autodétermination</h3>
<p>Les psychologues Deci et Ryan ont identifié trois besoins psychologiques fondamentaux. Lorsqu'ils sont satisfaits, la motivation autonome augmente.</p>
<ol>
<li><strong>L'autonomie</strong> : avoir le sentiment de choisir comment travailler plutôt que d'être contrôlé en permanence.</li>
<li><strong>La compétence</strong> : se sentir efficace, progresser et relever des défis adaptés à son niveau.</li>
<li><strong>Le lien social</strong> : se sentir appartenir à un groupe, respecté et soutenu.</li>
</ol>
<h3>Traduction en actes</h3>
<ul>
<li>Fixez l'objectif, laissez le choix des moyens.</li>
<li>Confiez des missions légèrement au-dessus du niveau actuel, avec un soutien disponible.</li>
<li>Créez des rituels d'équipe : points collectifs, entraide, célébration des succès.</li>
</ul>
<p>Si l'un des trois besoins est durablement frustré, la motivation décline, même si la rémunération est bonne.</p>`,
        },
      ],
      quiz: [
        sc(
          "Qu'est-ce qu'une motivation intrinsèque ?",
          ["Une motivation liée à une prime", "Une motivation liée à l'intérêt pour l'activité elle-même", "Une motivation par la peur", "Une motivation imposée par le règlement"],
          1,
        ),
        mc(
          "Quels sont les trois besoins de la théorie de l'autodétermination ?",
          ["Autonomie", "Compétence", "Rémunération", "Lien social"],
          [0, 1, 3],
        ),
        vf(
          "Un salaire jugé injuste peut démotiver même si l'activité est intéressante.",
          true,
          "Le salaire agit comme facteur d'hygiène : son injustice perçue démotive.",
        ),
      ],
    },
    {
      title: "Les leviers du manager",
      description: "Reconnaissance, sens et autonomie en pratique.",
      minutes: 70,
      lessons: [
        {
          title: "La reconnaissance au quotidien",
          html: `<h3>Pourquoi reconnaître ?</h3>
<p>Le besoin de reconnaissance est l'un des premiers motifs de démission invoqués. Pourtant, beaucoup de managers pensent qu'« être payé est déjà une reconnaissance ».</p>
<h3>Quatre formes de reconnaissance</h3>
<ul>
<li><strong>De la personne</strong> : l'intérêt porté à ses idées, à sa situation.</li>
<li><strong>Du travail</strong> : la valeur du résultat produit.</li>
<li><strong>De l'engagement</strong> : les efforts fournis, même si le résultat n'est pas parfait.</li>
<li><strong>Des résultats</strong> : la contribution aux objectifs collectifs.</li>
</ul>
<h3>Les règles d'une bonne reconnaissance</h3>
<ol>
<li>Soyez <strong>précis</strong> : « ton compte rendu de client a permis de débloquer le dossier » vaut plus que « bon travail ».</li>
<li>Soyez <strong>rapide</strong> : le message perd sa valeur après quelques semaines.</li>
<li>Soyez <strong>sincère</strong> et adaptez-vous : certains préfèrent un mot en privé, d'autres une mention en réunion.</li>
</ol>`,
        },
        {
          title: "Donner du sens et de l'autonomie",
          html: `<h3>Le sens du travail</h3>
<p>Un collaborateur qui comprend à quoi sert sa tâche s'investit davantage. Expliquez systématiquement le contexte : qui bénéficie du résultat, comment il s'insère dans l'objectif de l'entreprise.</p>
<h3>Un exemple</h3>
<p>Dire « saisis ces fiches » est moins mobilisant que « ces fiches permettent aux livreurs de prévenir les clients, ce qui réduit les plaintes ».</p>
<h3>Graduer l'autonomie</h3>
<ol>
<li>Pour un débutant : instructions détaillées et contrôle rapproché.</li>
<li>Pour un collaborateur en progression : objectifs clairs et points d'étape.</li>
<li>Pour un expert : objectif final et liberté totale sur la méthode.</li>
</ol>
<p>Le micro-management, c'est-à-dire le contrôle excessif de chaque détail, est un puissant démotivant. Il indique au collaborateur qu'on ne lui fait pas confiance.</p>
<blockquote>Dites ce qu'il faut atteindre et pourquoi ; laissez la personne trouver comment.</blockquote>`,
        },
      ],
      quiz: [
        sc(
          "Quelle formule de reconnaissance est la plus efficace ?",
          ["Bon travail", "Ton compte rendu a permis de débloquer le dossier client", "Merci à tous", "Continue comme ça"],
          1,
          "La précision rend la reconnaissance crédible et utile.",
        ),
        sc(
          "Que produit le micro-management ?",
          ["Une plus grande autonomie", "Un sentiment de défiance qui démotive", "Une montée en compétence rapide", "Une meilleure créativité"],
          1,
        ),
        sc(
          "Pour un expert, quelle autonomie est adaptée ?",
          ["Instructions détaillées", "Contrôle quotidien", "Objectif final et liberté sur la méthode", "Aucun objectif"],
          2,
        ),
      ],
    },
    {
      title: "Repérer et réagir",
      description: "Identifier la démotivation et engager la conversation.",
      minutes: 70,
      lessons: [
        {
          title: "Les signaux de démotivation",
          html: `<h3>Observer les changements</h3>
<p>La démotivation s'installe rarement d'un coup. Elle se manifeste par des écarts par rapport au comportement habituel de la personne.</p>
<h3>Signaux fréquents</h3>
<ul>
<li>Baisse de la qualité ou retards répétés alors qu'ils étaient rares.</li>
<li>Retrait en réunion : une personne qui s'exprimait ne dit plus rien.</li>
<li>Absentéisme ponctuel et fréquent.</li>
<li>Cynisme, ironie ou critiques systématiques.</li>
<li>Disparition des initiatives et du « au-delà de la mission ».</li>
</ul>
<h3>Chercher les causes</h3>
<p>Avant de conclure à un manque de volonté, explorez : surcharge, manque de clarté, conflit avec un collègue, absence de perspectives, problème personnel, désaccord avec une décision.</p>
<p>Un signal isolé ne prouve rien. C'est la <strong>répétition</strong> et le <strong>changement</strong> par rapport à la norme de la personne qui doivent alerter.</p>`,
        },
        {
          title: "Mener une conversation de remotivation",
          html: `<h3>Préparer la rencontre</h3>
<p>Choisissez un moment calme et un lieu confidentiel. Appuyez-vous sur des faits observés, pas sur des interprétations.</p>
<h3>Une trame en quatre temps</h3>
<ol>
<li><strong>Décrire</strong> le changement observé : « Depuis un mois, tu parles moins en réunion. »</li>
<li><strong>Demander</strong> avec une question ouverte : « Comment vis-tu la situation en ce moment ? »</li>
<li><strong>Écouter</strong> sans interrompre ni défendre : reformulez pour montrer que vous avez compris.</li>
<li><strong>Convenir</strong> d'actions concrètes avec une date de suivi.</li>
</ol>
<h3>Ce qu'il faut éviter</h3>
<ul>
<li>Les accusations (« tu n'es plus impliqué »).</li>
<li>Les promesses que vous ne pouvez pas tenir.</li>
<li>Les solutions toutes faites avant d'avoir écouté.</li>
</ul>
<p>Planifiez un second point deux à trois semaines plus tard pour vérifier l'effet des actions décidées.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel signal doit surtout alerter un manager ?",
          ["Un seul retard exceptionnel", "Un changement durable par rapport au comportement habituel", "Une absence prévue", "Une question en réunion"],
          1,
        ),
        sc(
          "Quelle est la première étape d'une conversation de remotivation ?",
          ["Proposer une solution", "Décrire le changement observé", "Menacer d'une sanction", "Comparer avec un collègue"],
          1,
        ),
        vf(
          "Avant de conclure à un manque de volonté, il faut explorer les causes possibles.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc("Un exemple de motivation extrinsèque est :", ["Le plaisir d'apprendre", "La fierté d'un travail réussi", "Une prime de fin d'année", "L'intérêt pour un problème"], 2),
    vf("La théorie de l'autodétermination inclut l'autonomie, la compétence et le lien social.", true),
    sc("Que désigne l'effet de surjustification ?", ["Une prime qui réduit la motivation intrinsèque", "Un excès de réunions", "Un manque de moyens", "Un conflit d'objectifs"], 0),
    mc("Une bonne reconnaissance est :", ["Précise", "Rapide", "Systématiquement identique pour tous", "Sincère"], [0, 1, 3]),
    sc("Quel niveau d'autonomie convient à un débutant ?", ["Liberté totale", "Instructions détaillées et suivi rapproché", "Aucun suivi", "Objectif final seul"], 1),
    vf("Un signal de démotivation isolé suffit à prouver un désengagement.", false, "La répétition et le changement durable sont les indices significatifs."),
    sc("Que faut-il faire après avoir décrit le changement observé ?", ["Conclure", "Poser une question ouverte", "Punir", "Changer d'équipe"], 1),
    sc("Quel est le rôle du manager face à la motivation ?", ["La fabriquer par décret", "Créer les conditions où elle émerge", "La laisser au hasard", "La remplacer par la peur"], 1),
  ],
};

const RECRUTEMENT: SeedCourse = {
  title: "Recruter les bons talents : de l'offre à la décision",
  subtitle: "Définir le besoin, mener un entretien structuré et choisir sans biais",
  description:
    "Un mauvais recrutement coûte cher en temps, en argent et en énergie d'équipe. Apprenez à cadrer le poste, à rédiger une offre attractive, à conduire des entretiens structurés et à décider de façon objective.",
  category: "Management",
  level: "intermediate",
  minutes: 240,
  price: 18500,
  objectives: [
    "Définir un profil de poste à partir des missions et des compétences clés",
    "Rédiger une offre d'emploi claire et attractive",
    "Conduire un entretien structuré avec des questions comportementales",
    "Identifier et limiter les biais de décision",
    "Comparer les candidats avec une grille d'évaluation",
    "Formuler une proposition et conclure le recrutement",
  ],
  requirements: ["Avoir déjà participé à une réunion d'équipe ou à un recrutement est un plus"],
  modules: [
    {
      title: "Cadrer le besoin et attirer les candidats",
      description: "Du profil de poste à l'offre d'emploi.",
      minutes: 80,
      lessons: [
        {
          title: "Définir le profil de poste",
          html: `<h3>Partir du besoin réel</h3>
<p>Avant de recruter, posez-vous la question : le poste est-il vraiment nécessaire, ou une réorganisation suffirait-elle ? Une fois le besoin confirmé, décrivez le poste à partir des <strong>missions</strong> à accomplir et non d'une liste de diplômes.</p>
<h3>Trois dimensions du profil</h3>
<ul>
<li><strong>Savoir</strong> : connaissances techniques nécessaires.</li>
<li><strong>Savoir-faire</strong> : capacités pratiques démontrées (négocier, analyser, programmer).</li>
<li><strong>Savoir-être</strong> : comportements attendus (rigueur, écoute, autonomie).</li>
</ul>
<h3>Distinguer l'indispensable du souhaitable</h3>
<p>Classez chaque critère en « indispensable » ou « souhaitable ». Un profil qui cumule vingt critères obligatoires n'existe presque jamais et vous fait écarter de bons candidats. Ce que vous pouvez enseigner en trois mois n'est pas un critère éliminatoire, contrairement à une compétence qui demande des années.</p>`,
        },
        {
          title: "Rédiger une offre qui attire",
          html: `<h3>Parler à une personne, pas à un robot</h3>
<p>Une offre efficace donne envie de postuler et filtre naturellement les candidats non adaptés. Elle doit être lisible en moins d'une minute.</p>
<h3>La structure recommandée</h3>
<ol>
<li><strong>Un intitulé clair</strong> : évitez les titres inventés comme « ninja des ventes ».</li>
<li><strong>Une présentation courte</strong> de l'entreprise et de l'équipe.</li>
<li><strong>Les missions principales</strong>, cinq au maximum, formulées avec des verbes d'action.</li>
<li><strong>Le profil recherché</strong> : l'indispensable seulement.</li>
<li><strong>Ce que vous offrez</strong> : rémunération ou fourchette, évolution, conditions de travail.</li>
<li><strong>La marche à suivre</strong> : comment et jusqu'à quand postuler.</li>
</ol>
<h3>Attention aux formulations</h3>
<p>Des expressions comme « jeune et dynamique » peuvent constituer une discrimination à l'embauche. Décrivez des compétences et des résultats attendus, jamais un âge, un sexe ou une origine.</p>`,
        },
      ],
      quiz: [
        sc(
          "Sur quoi faut-il partir pour décrire un poste ?",
          ["Une liste de diplômes", "Les missions à accomplir", "Le profil du prédécesseur", "Les goûts du recruteur"],
          1,
        ),
        sc(
          "Quel intitulé d'offre est préférable ?",
          ["Ninja des ventes", "Commercial terrain B2B", "Rock star du terrain", "Poste commercial hors norme"],
          1,
        ),
        vf(
          "Une offre mentionnant « jeune et dynamique » est sans risque juridique.",
          false,
          "Elle peut constituer une discrimination liée à l'âge.",
        ),
      ],
    },
    {
      title: "Conduire les entretiens",
      description: "Structurer les échanges pour évaluer objectivement.",
      minutes: 80,
      lessons: [
        {
          title: "L'entretien structuré",
          html: `<h3>Pourquoi structurer ?</h3>
<p>Un entretien libre favorise la sympathie : on recrute celui qui nous ressemble. Un entretien structuré pose les mêmes questions à tous les candidats, dans le même ordre, et évalue les réponses avec la même grille. Les recherches montrent qu'il prédit mieux la performance future.</p>
<h3>Les questions comportementales</h3>
<p>Elles demandent au candidat de raconter une situation réelle : « Racontez-moi une fois où vous avez dû gérer un client très mécontent. Que s'est-il passé, qu'avez-vous fait, quel résultat ? »</p>
<p>Le passé est le meilleur indicateur du comportement futur. Les questions hypothétiques (« que feriez-vous si ? ») révèlent surtout ce que le candidat pense qu'on attend de lui.</p>
<h3>Les bonnes pratiques</h3>
<ul>
<li>Préparez vos questions et la grille avant l'entretien.</li>
<li>Laissez le candidat parler environ 70 % du temps.</li>
<li>Prenez des notes factuelles, sans jugement hâtif.</li>
</ul>`,
        },
        {
          title: "Les biais et les questions interdites",
          html: `<h3>Les biais courants</h3>
<ul>
<li><strong>L'effet de halo</strong> : une qualité visible (une belle élocution) influence tout le jugement.</li>
<li><strong>Le biais de similarité</strong> : on préfère les gens qui nous ressemblent.</li>
<li><strong>Le biais de confirmation</strong> : on cherche ce qui valide notre première impression.</li>
<li><strong>L'effet de primauté</strong> : les premières minutes pèsent trop dans la décision.</li>
</ul>
<h3>Comment les limiter</h3>
<ol>
<li>Évaluez chaque critère séparément avec une note et un exemple concret.</li>
<li>Notez immédiatement après l'entretien, avant d'en discuter avec d'autres.</li>
<li>Faites intervenir au moins deux évaluateurs.</li>
</ol>
<h3>Les questions à éviter</h3>
<p>Ne posez pas de questions sur la situation familiale, un projet de grossesse, la religion, l'origine ou les opinions politiques. Elles sont discriminatoires et sans lien avec les aptitudes professionnelles.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel est l'avantage d'un entretien structuré ?",
          ["Il est plus rapide à préparer", "Il compare les candidats sur les mêmes critères", "Il évite de prendre des notes", "Il supprime tout besoin de décision"],
          1,
        ),
        sc(
          "Laquelle de ces questions est comportementale ?",
          ["Que feriez-vous si un client se plaignait ?", "Quels sont vos défauts ?", "Racontez une situation où vous avez géré un client mécontent.", "Où vous voyez-vous dans dix ans ?"],
          2,
        ),
        mc(
          "Quels sont des biais de recrutement ?",
          ["L'effet de halo", "Le biais de similarité", "La grille d'évaluation", "Le biais de confirmation"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Décider et conclure",
      description: "Comparer objectivement et formuler la proposition.",
      minutes: 80,
      lessons: [
        {
          title: "Comparer les candidats avec une grille",
          html: `<h3>Une grille simple</h3>
<p>Dressez la liste des critères issus du profil de poste, par exemple cinq ou six. Pour chacun, attribuez un <strong>poids</strong> selon son importance, puis une <strong>note</strong> de 1 à 4 à chaque candidat, accompagnée d'une preuve observée.</p>
<h3>Un exemple</h3>
<ul>
<li>Maîtrise technique (poids 3).</li>
<li>Communication (poids 2).</li>
<li>Autonomie (poids 2).</li>
<li>Adhésion aux valeurs de l'équipe (poids 1).</li>
</ul>
<p>La note pondérée aide à comparer, mais elle ne remplace pas la discussion : si deux candidats sont proches, examinez les écarts sur les critères indispensables.</p>
<h3>Vérifier les références</h3>
<p>Contactez deux anciens responsables, avec l'accord du candidat. Posez des questions concrètes : « Dans quel contexte a-t-il le mieux travaillé ? Que lui conseilleriez-vous de développer ? »</p>`,
        },
        {
          title: "La proposition et la clôture",
          html: `<h3>Annoncer rapidement</h3>
<p>Les bons candidats reçoivent souvent plusieurs offres. Un délai de réponse trop long fait perdre les meilleurs profils. Appelez le candidat retenu, puis confirmez par écrit.</p>
<h3>Le contenu de la proposition</h3>
<ol>
<li>Le poste, les missions et le rattachement hiérarchique.</li>
<li>La rémunération, les avantages et la date de début.</li>
<li>Le délai de réponse, généralement quelques jours.</li>
</ol>
<h3>Négocier avec respect</h3>
<p>Restez transparent sur les marges disponibles. Évitez de promettre ce que vous ne pourrez pas tenir : une promesse non respectée entraîne un départ rapide.</p>
<h3>Répondre aux autres candidats</h3>
<p>Prévenez les candidats non retenus. Un refus argumenté en quelques lignes protège l'image de l'entreprise et laisse la porte ouverte pour un futur poste.</p>
<blockquote>Un candidat refusé reste un client, un ambassadeur ou un futur collègue potentiel.</blockquote>`,
        },
      ],
      quiz: [
        sc(
          "À quoi sert le poids attribué à un critère dans la grille ?",
          ["À refléter son importance", "À gonfler les notes", "À éliminer les candidats", "À remplacer l'entretien"],
          0,
        ),
        sc(
          "Pourquoi annoncer rapidement sa décision au candidat retenu ?",
          ["Pour éviter de rédiger un contrat", "Parce que les bons candidats ont souvent d'autres offres", "Parce que c'est une obligation légale", "Pour supprimer la période d'essai"],
          1,
        ),
        vf(
          "Il est inutile de répondre aux candidats non retenus.",
          false,
          "Répondre protège l'image de l'entreprise.",
        ),
      ],
    },
  ],
  exam: [
    sc("Pour définir un poste, on part :", ["Des missions", "Des diplômes seulement", "Du salaire", "De l'âge idéal"], 0),
    vf("Un profil de 20 critères obligatoires élargit le vivier de candidats.", false, "Il le réduit presque à zéro."),
    sc("Combien de missions principales une offre doit-elle idéalement présenter ?", ["Une seule", "Cinq au maximum", "Une trentaine", "Aucune"], 1),
    sc("Quel type de question prédit le mieux le comportement futur ?", ["Hypothétique", "Comportementale sur le passé", "Personnelle sur la famille", "Une devinette"], 1),
    mc("Quelles questions sont à éviter en entretien ?", ["Projet de grossesse", "Religion", "Expérience sur un logiciel précis", "Opinions politiques"], [0, 1, 3]),
    sc("Que désigne l'effet de halo ?", ["Une qualité visible influence tout le jugement", "Un refus de recruter", "Une comparaison avec l'ancien salarié", "Une préférence pour le premier candidat reçu"], 0),
    vf("La note pondérée de la grille remplace entièrement la discussion de décision.", false, "Elle aide, mais n'élimine pas l'analyse des écarts."),
    sc("Quel est le rôle de la vérification des références ?", ["Valider des faits concrets sur le parcours", "Remplacer l'entretien", "Fixer le salaire", "Informer l'ancien employeur du projet"], 0),
  ],
};

const ONBOARDING: SeedCourse = {
  title: "Onboarding : réussir l'intégration d'un nouveau collaborateur",
  subtitle: "Du jour de la signature aux trois premiers mois pour fidéliser durablement",
  description:
    "Les premières semaines déterminent en grande partie la réussite et la fidélité d'un nouvel arrivant. Cette formation propose un parcours d'intégration complet, des outils concrets et des indicateurs de suivi.",
  category: "Management",
  level: "beginner",
  minutes: 150,
  price: 0,
  objectives: [
    "Préparer l'arrivée d'un nouveau collaborateur avant son premier jour",
    "Organiser une première semaine claire et accueillante",
    "Définir des objectifs d'intégration à 30, 60 et 90 jours",
    "Mettre en place un parrain ou une marraine",
    "Mesurer la réussite de l'intégration par des points de suivi",
  ],
  requirements: ["Aucun prérequis"],
  modules: [
    {
      title: "Préparer l'arrivée",
      description: "Ce qu'il faut faire avant et pendant le premier jour.",
      minutes: 50,
      lessons: [
        {
          title: "Le préboarding : avant le premier jour",
          html: `<h3>Pourquoi agir avant l'arrivée ?</h3>
<p>Entre la signature et le premier jour, le nouvel arrivant peut douter de son choix ou recevoir d'autres offres. Un contact régulier réduit le risque de désistement.</p>
<h3>La liste de préparation</h3>
<ol>
<li><strong>Matériel et accès</strong> : poste de travail, comptes, badge, adresse de messagerie prêts le jour J.</li>
<li><strong>Informations pratiques</strong> envoyées une semaine avant : horaires, lieu, personne à contacter, tenue.</li>
<li><strong>Prévenir l'équipe</strong> : annoncez l'arrivée, le poste et les missions de la personne.</li>
<li><strong>Préparer le planning</strong> de la première semaine.</li>
<li><strong>Désigner un parrain</strong> qui l'accueillera.</li>
</ol>
<h3>Un message d'accueil</h3>
<p>Un simple courriel du manager quelques jours avant, avec une phrase personnelle, crée un lien. Un nouveau collaborateur qui trouve son bureau vide et son ordinateur inopérant en déduit que son arrivée n'était pas attendue.</p>`,
        },
        {
          title: "La première semaine",
          html: `<h3>Un accueil soigné</h3>
<p>Le premier jour, accueillez la personne vous-même. Présentez-la à l'équipe, faites visiter les lieux et déjeunez ensemble si possible. Évitez de la laisser seule devant un écran.</p>
<h3>Un programme équilibré</h3>
<ul>
<li><strong>Jour 1</strong> : accueil, présentation de l'équipe, installation, règles pratiques.</li>
<li><strong>Jours 2 et 3</strong> : découverte des activités, rencontre des services avec lesquels elle travaillera.</li>
<li><strong>Jours 4 et 5</strong> : première mission simple et concrète, pour obtenir une réussite rapide.</li>
</ul>
<h3>Ne pas tout dire d'un coup</h3>
<p>Une avalanche d'informations ne se retient pas. Donnez l'essentiel, puis remettez un document de référence : organigramme, glossaire des termes internes, contacts utiles.</p>
<p>En fin de semaine, tenez un point de 30 minutes : « Qu'avez-vous compris ? Qu'est-ce qui vous a manqué ? » Ces réponses permettent d'ajuster immédiatement le parcours.</p>`,
        },
      ],
      quiz: [
        sc(
          "Pourquoi maintenir le contact avant le premier jour ?",
          ["Pour réduire le risque de désistement", "Pour éviter de former la personne", "Pour supprimer la période d'essai", "Pour remplacer l'entretien d'embauche"],
          0,
        ),
        mc(
          "Que faut-il préparer avant l'arrivée ?",
          ["Le poste de travail et les accès", "L'annonce à l'équipe", "Un planning de première semaine", "Une évaluation finale de fin d'année"],
          [0, 1, 2],
        ),
        vf(
          "Le premier jour, il vaut mieux laisser le nouvel arrivant se débrouiller seul.",
          false,
          "Un accueil personnel est déterminant pour le sentiment d'appartenance.",
        ),
      ],
    },
    {
      title: "Structurer l'intégration",
      description: "Des objectifs progressifs et un accompagnement.",
      minutes: 50,
      lessons: [
        {
          title: "Des objectifs à 30, 60 et 90 jours",
          html: `<h3>Un parcours progressif</h3>
<p>Des attentes claires évitent l'anxiété du nouvel arrivant. Fixez des objectifs réalistes pour chaque étape.</p>
<ol>
<li><strong>30 jours : comprendre.</strong> Connaître l'entreprise, les outils, les collègues et les processus de base.</li>
<li><strong>60 jours : contribuer.</strong> Prendre en charge une partie des tâches avec un soutien décroissant.</li>
<li><strong>90 jours : être autonome.</strong> Tenir son poste de façon fiable et proposer des améliorations.</li>
</ol>
<h3>Rédiger un plan d'intégration</h3>
<p>Mettez par écrit pour chaque étape trois à cinq résultats attendus, les formations prévues et les personnes à rencontrer. Partagez ce plan dès la première semaine.</p>
<h3>Ajuster selon le profil</h3>
<p>Un expert recruté en externe peut gagner en autonomie plus vite qu'un jeune diplômé, mais il doit aussi comprendre la culture de l'entreprise. Le plan s'adapte à chacun.</p>`,
        },
        {
          title: "Le parrainage et la culture d'entreprise",
          html: `<h3>Le rôle du parrain</h3>
<p>Le parrain (ou marraine) est un collègue expérimenté, <strong>distinct du manager</strong>, qui répond aux petites questions du quotidien : où déjeuner, comment fonctionne l'outil, qui contacter. Le nouvel arrivant n'ose pas toujours déranger son manager pour ces sujets.</p>
<h3>Choisir le bon parrain</h3>
<ul>
<li>Volontaire et disponible.</li>
<li>Bonne connaissance de l'entreprise et de ses usages.</li>
<li>Attitude positive et capacité d'écoute.</li>
</ul>
<h3>Transmettre la culture</h3>
<p>La culture se transmet par l'exemple autant que par les documents : la façon dont on tient une réunion, dont on dit merci, dont on traite une erreur. Expliquez les valeurs avec des situations concrètes plutôt que des slogans.</p>
<p>Prévoyez un temps pour présenter l'histoire de l'entreprise, ses clients et son impact. Comprendre pourquoi l'on travaille ensemble renforce l'engagement.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que vise l'objectif des 30 premiers jours ?",
          ["Être totalement autonome", "Comprendre l'entreprise et ses processus de base", "Piloter un grand projet", "Former les autres"],
          1,
        ),
        sc(
          "Qui est idéalement le parrain d'un nouvel arrivant ?",
          ["Son manager direct", "Un collègue expérimenté distinct du manager", "Un stagiaire", "Le directeur général uniquement"],
          1,
        ),
        vf(
          "La culture d'entreprise se transmet autant par l'exemple que par les documents.",
          true,
        ),
      ],
    },
    {
      title: "Suivre et mesurer",
      description: "Points de suivi et indicateurs de réussite.",
      minutes: 50,
      lessons: [
        {
          title: "Les points de suivi",
          html: `<h3>Des rendez-vous planifiés</h3>
<p>Ne laissez pas le suivi au hasard. Planifiez des points aux dates clés : fin de première semaine, 30 jours, 60 jours et en fin de période d'essai.</p>
<h3>Des questions utiles</h3>
<ul>
<li>Qu'est-ce qui se passe mieux que prévu ?</li>
<li>Qu'est-ce qui est plus difficile que prévu ?</li>
<li>De quelles informations ou de quel soutien avez-vous encore besoin ?</li>
<li>Que pourrions-nous améliorer dans notre accueil ?</li>
</ul>
<h3>Donner du feedback tôt</h3>
<p>Dites ce qui va bien et ce qu'il faut ajuster dès les premières semaines. Garder le silence jusqu'à la fin de la période d'essai, puis annoncer un problème, est injuste et inefficace.</p>
<h3>Documenter</h3>
<p>Notez brièvement les points abordés et les actions décidées. Ces notes évitent les oublis et permettent d'améliorer le parcours pour les prochaines arrivées.</p>`,
        },
        {
          title: "Mesurer la réussite de l'intégration",
          html: `<h3>Des indicateurs simples</h3>
<p>Pour améliorer votre processus, mesurez-le. Quelques indicateurs suffisent.</p>
<ul>
<li><strong>Le taux de départ pendant la période d'essai</strong> et la première année.</li>
<li><strong>Le délai d'autonomie</strong> : temps pour tenir le poste seul.</li>
<li><strong>La satisfaction</strong> : un court questionnaire à 30 et 90 jours.</li>
<li><strong>L'avis du manager et du parrain</strong> sur la progression.</li>
</ul>
<h3>Écouter les causes de départ précoce</h3>
<p>Si un nouvel arrivant part tôt, organisez un entretien de sortie. Les causes fréquentes sont un écart entre l'offre promise et la réalité, un manque de clarté sur les missions ou un manque de soutien.</p>
<h3>Boucle d'amélioration</h3>
<ol>
<li>Recueillez les retours.</li>
<li>Identifiez deux points d'amélioration.</li>
<li>Modifiez le parcours et vérifiez l'effet à l'arrivée suivante.</li>
</ol>`,
        },
      ],
      quiz: [
        sc(
          "Quand planifier les points de suivi d'intégration ?",
          ["Seulement en cas de problème", "Aux dates clés, dès le départ", "Jamais pendant la période d'essai", "Après un an uniquement"],
          1,
        ),
        mc(
          "Quels indicateurs mesurent la réussite de l'intégration ?",
          ["Le taux de départ en période d'essai", "Le délai d'autonomie", "La satisfaction du nouvel arrivant", "Le nombre de courriels envoyés par le parrain"],
          [0, 1, 2],
        ),
        sc(
          "Quelle cause est fréquente dans un départ précoce ?",
          ["Un écart entre l'offre et la réalité", "Un trop bon accueil", "Un excès de formations", "Une équipe trop soutenante"],
          0,
        ),
      ],
    },
  ],
  exam: [
    sc("Pourquoi envoyer un message d'accueil avant le premier jour ?", ["Pour créer un lien et rassurer", "Pour valider le contrat", "Pour tester la personne", "Pour éviter l'accueil sur place"], 0),
    vf("Il est efficace de transmettre toutes les informations le premier jour.", false, "Une avalanche d'informations ne se retient pas."),
    sc("Que doit-on proposer en fin de première semaine ?", ["Un point de 30 minutes sur le ressenti", "Un licenciement", "Une évaluation chiffrée", "Rien du tout"], 0),
    sc("Quel est l'objectif à 60 jours ?", ["Contribuer avec un soutien décroissant", "Quitter l'équipe", "Piloter le service", "Observer seulement"], 0),
    sc("Quelle caractéristique convient à un parrain ?", ["Volontaire et disponible", "Surchargé", "Récemment en conflit avec l'équipe", "Anonyme"], 0),
    mc("Que contient un bon point de suivi ?", ["Ce qui va mieux que prévu", "Ce qui est plus difficile", "Un reproche sur la vie privée", "Les besoins de soutien"], [0, 1, 3]),
    vf("Il est préférable d'annoncer un problème de performance seulement à la fin de la période d'essai.", false, "Un feedback tôt permet de corriger."),
    sc("Que faire après avoir recueilli des retours d'intégration ?", ["Choisir deux améliorations et ajuster le parcours", "Les archiver sans les lire", "Supprimer le parrainage", "Changer de manager"], 0),
  ],
};

const FEEDBACK: SeedCourse = {
  title: "L'art du feedback : entretiens individuels qui font progresser",
  subtitle: "Dire les choses clairement, préparer et conduire des entretiens de suivi utiles",
  description:
    "Un feedback bien donné accélère la progression, un feedback maladroit crée des blocages. Vous apprendrez à formuler des retours factuels, à conduire un entretien annuel et à fixer des objectifs de développement.",
  category: "Management",
  level: "intermediate",
  minutes: 210,
  price: 22000,
  compareAtPrice: 30000,
  objectives: [
    "Formuler un feedback positif et un feedback correctif factuels",
    "Utiliser le modèle DESC pour aborder un comportement problématique",
    "Préparer un entretien d'évaluation avec des faits",
    "Conduire l'entretien en équilibrant écoute et expression",
    "Définir avec le collaborateur un plan de développement",
  ],
  requirements: ["Avoir déjà encadré ou coordonné une équipe, même brièvement", "Connaître les bases de la communication"],
  modules: [
    {
      title: "Les principes d'un bon feedback",
      description: "Faits, intention et fréquence.",
      minutes: 70,
      lessons: [
        {
          title: "Un feedback factuel et utile",
          html: `<h3>Décrire sans juger</h3>
<p>Un feedback est une information donnée à une personne sur l'effet de son comportement. Il doit s'appuyer sur des <strong>faits observables</strong>, pas sur des interprétations. « Tu es désorganisé » est un jugement ; « les trois derniers rapports ont été remis avec deux jours de retard » est un fait.</p>
<h3>Les qualités d'un bon feedback</h3>
<ul>
<li><strong>Spécifique</strong> : il porte sur une situation précise.</li>
<li><strong>Rapide</strong> : il est donné peu de temps après l'événement.</li>
<li><strong>Équilibré</strong> : il valorise aussi ce qui fonctionne.</li>
<li><strong>Orienté vers l'avenir</strong> : il se termine par ce qui pourrait être fait autrement.</li>
</ul>
<h3>Une intention bienveillante</h3>
<p>Le but est d'aider la personne à progresser, pas de se défouler. Si vous êtes en colère, attendez un peu avant de parler. Le moment et le lieu comptent : les critiques se font en privé, les félicitations peuvent être publiques.</p>`,
        },
        {
          title: "Le modèle DESC",
          html: `<h3>Une méthode en quatre étapes</h3>
<p>Le modèle <strong>DESC</strong> est utile pour aborder un comportement problématique sans agressivité.</p>
<ol>
<li><strong>Décrire</strong> les faits de manière objective : « Lors des deux dernières réunions, tu es arrivé avec vingt minutes de retard. »</li>
<li><strong>Exprimer</strong> l'effet ou le ressenti : « Cela retarde le démarrage et je m'inquiète du respect de nos échéances. »</li>
<li><strong>Spécifier</strong> clairement ce que vous attendez : « J'aimerais que tu sois présent à l'heure prévue. »</li>
<li><strong>Conclure</strong> par les conséquences positives : « Nous pourrons ainsi finir à l'heure et tenir le calendrier. »</li>
</ol>
<h3>Après avoir parlé, écouter</h3>
<p>Laissez la personne réagir. Il existe parfois une raison que vous ignoriez (transport, charge, malentendu). Le modèle est un point de départ de dialogue, pas un verdict.</p>
<p>Évitez le « sandwich » systématique (compliment, critique, compliment) : les personnes finissent par se méfier des compliments qui précèdent une critique.</p>`,
        },
      ],
      quiz: [
        sc(
          "Lequel de ces énoncés est un fait observable ?",
          ["Tu es désorganisé", "Les trois derniers rapports ont été remis avec deux jours de retard", "Tu ne t'intéresses pas au travail", "Tu es toujours en retard par principe"],
          1,
        ),
        sc(
          "Que signifie le S dans DESC ?",
          ["Sanctionner", "Spécifier ce qui est attendu", "Soutenir", "Surveiller"],
          1,
        ),
        vf(
          "Les critiques se font de préférence en privé.",
          true,
        ),
      ],
    },
    {
      title: "Préparer l'entretien d'évaluation",
      description: "Rassembler des faits et poser un cadre.",
      minutes: 70,
      lessons: [
        {
          title: "Préparer avec des faits",
          html: `<h3>Éviter l'effet de récence</h3>
<p>Beaucoup de managers n'évaluent que les deux derniers mois. Pour une évaluation équitable, tenez un carnet de bord tout au long de l'année : réalisations, difficultés, retours de clients ou de collègues.</p>
<h3>Les éléments à préparer</h3>
<ol>
<li>Les <strong>objectifs de l'année</strong> et leur niveau d'atteinte, avec des chiffres.</li>
<li>Les <strong>réussites</strong> notables à reconnaître.</li>
<li>Les <strong>axes de progrès</strong>, avec des exemples précis.</li>
<li>Les <strong>perspectives</strong> : formations, mobilité, évolution envisageable.</li>
</ol>
<h3>Laisser le collaborateur se préparer</h3>
<p>Envoyez une semaine avant une trame d'auto-évaluation : « Quelles sont vos principales réussites ? Quelles difficultés avez-vous rencontrées ? Quels sont vos souhaits d'évolution ? » La conversation sera plus riche et moins défensive.</p>
<p>Réservez une salle calme, prévoyez une heure et ne programmez aucune interruption.</p>`,
        },
        {
          title: "Conduire l'entretien",
          html: `<h3>Un déroulé en cinq temps</h3>
<ol>
<li><strong>Accueillir</strong> : rappelez l'objectif et le déroulé.</li>
<li><strong>Écouter l'auto-évaluation</strong> du collaborateur avant de donner votre avis.</li>
<li><strong>Partager votre évaluation</strong> en commençant par les réussites, puis les points d'amélioration avec des faits.</li>
<li><strong>Échanger</strong> sur les écarts de perception.</li>
<li><strong>Conclure</strong> par un résumé écrit des décisions.</li>
</ol>
<h3>Gérer les réactions</h3>
<p>Si la personne se justifie ou s'énerve, ne vous défendez pas. Reformulez : « Si je comprends bien, tu estimes que le retard venait d'un manque de données. » Revenez ensuite aux faits.</p>
<h3>Ne pas faire de surprise</h3>
<p>Rien ne doit être dit pour la première fois pendant l'entretien annuel. Si un problème existait, il aurait dû être abordé au fil de l'eau. L'entretien annuel est un bilan, pas un tribunal.</p>`,
        },
      ],
      quiz: [
        sc(
          "Comment éviter l'effet de récence dans l'évaluation ?",
          ["En tenant un carnet de bord tout au long de l'année", "En évaluant seulement le dernier mois", "En demandant un avis aux clients de l'an dernier", "En évitant les chiffres"],
          0,
        ),
        sc(
          "Quel est le premier échange après l'accueil dans l'entretien ?",
          ["Le verdict du manager", "L'auto-évaluation du collaborateur", "Une sanction", "La fixation du salaire"],
          1,
        ),
        vf(
          "L'entretien annuel est le bon moment pour annoncer pour la première fois un problème ancien.",
          false,
          "Un problème doit être abordé au fil de l'eau.",
        ),
      ],
    },
    {
      title: "Définir la suite",
      description: "Objectifs de développement et suivi.",
      minutes: 70,
      lessons: [
        {
          title: "Fixer des objectifs de développement",
          html: `<h3>Au-delà de la performance</h3>
<p>Un entretien utile se termine sur l'avenir : quelles compétences développer, quelles missions confier ? Distinguez les <strong>objectifs de performance</strong> (résultats à atteindre) des <strong>objectifs de développement</strong> (compétences à acquérir).</p>
<h3>La règle 70-20-10</h3>
<p>Un modèle largement cité propose que le développement vienne à environ 70 % de la pratique sur le terrain, 20 % des échanges avec d'autres et 10 % des formations formelles. Il s'agit d'un repère, pas d'une loi exacte, mais il rappelle que les missions confiées comptent plus que les stages.</p>
<h3>Construire le plan</h3>
<ul>
<li>Choisissez deux ou trois compétences clés.</li>
<li>Associez à chacune une action concrète : mission, mentorat, formation.</li>
<li>Précisez une échéance et un indicateur.</li>
</ul>
<p>Le collaborateur doit être acteur du plan : un plan imposé est rarement suivi.</p>`,
        },
        {
          title: "Assurer le suivi",
          html: `<h3>L'entretien ne s'arrête pas à la porte</h3>
<p>Envoyez un compte rendu écrit dans les jours qui suivent : points forts, axes de progrès, objectifs, actions et dates. Demandez à la personne de le valider ou de le compléter.</p>
<h3>Des points intermédiaires</h3>
<p>Planifiez un point à trois mois, puis à six mois. Dix minutes suffisent pour vérifier l'avancement, lever des obstacles et ajuster les objectifs si le contexte a changé.</p>
<h3>Reconnaître les progrès</h3>
<p>Quand la personne applique un conseil, dites-le : « J'ai remarqué que tes rapports sont désormais remis à temps. » Le suivi positif renforce les nouveaux comportements.</p>
<h3>Tenir ses propres engagements</h3>
<p>Si vous avez promis une formation ou une mission, faites-le dans les délais. Un manager qui ne tient pas ses engagements perd en crédibilité, et l'entretien suivant perd sa valeur.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que distingue un objectif de développement ?",
          ["Il porte sur un chiffre d'affaires", "Il vise l'acquisition de compétences", "Il est imposé sans discussion", "Il concerne uniquement le manager"],
          1,
        ),
        sc(
          "Selon le repère 70-20-10, quelle est la source principale de développement ?",
          ["Les formations formelles", "La pratique sur le terrain", "Les conférences", "Les lectures seules"],
          1,
        ),
        mc(
          "Que faire après l'entretien ?",
          ["Envoyer un compte rendu", "Planifier des points intermédiaires", "Ne plus jamais en parler", "Reconnaître les progrès"],
          [0, 1, 3],
        ),
      ],
    },
  ],
  exam: [
    sc("Quel énoncé est un feedback factuel ?", ["Tu manques de motivation", "Ce rapport contient trois erreurs de chiffres", "Tu es nul en analyse", "Tu fais n'importe quoi"], 1),
    vf("Un bon feedback porte sur une situation précise et est donné rapidement.", true),
    sc("Dans DESC, que signifie le C ?", ["Contester", "Conclure par les conséquences positives", "Contrôler", "Commenter"], 1),
    sc("Pourquoi tenir un carnet de bord ?", ["Pour éviter l'effet de récence", "Pour punir", "Pour réduire les entretiens", "Pour impressionner la direction"], 0),
    sc("Quand faut-il envoyer la trame d'auto-évaluation ?", ["Le jour de l'entretien", "Une semaine avant", "Après l'entretien", "Jamais"], 1),
    mc("Quelles attitudes aident face à une réaction défensive ?", ["Reformuler", "Revenir aux faits", "S'énerver", "Rester calme"], [0, 1, 3]),
    vf("Un plan de développement est plus efficace s'il est construit avec le collaborateur.", true),
    sc("À quoi sert un compte rendu écrit après l'entretien ?", ["À formaliser les décisions et dates", "À menacer", "À remplacer le suivi", "À remplir un dossier sans lien avec les actions"], 0),
  ],
};

const CONFLITS: SeedCourse = {
  title: "Médiation et résolution des conflits en équipe",
  subtitle: "Comprendre l'origine d'un désaccord et aider les personnes à en sortir",
  description:
    "Un conflit mal géré abîme l'ambiance, la productivité et la confiance. Vous apprendrez à distinguer les types de conflits, à intervenir au bon moment et à conduire une médiation vers un accord durable.",
  category: "Management",
  level: "advanced",
  minutes: 270,
  price: 27500,
  compareAtPrice: 35000,
  objectives: [
    "Distinguer un désaccord de tâche d'un conflit relationnel",
    "Reconnaître les étapes d'escalade d'un conflit",
    "Choisir son mode de gestion selon la situation",
    "Conduire une médiation entre deux collaborateurs",
    "Négocier un accord précis et en assurer le suivi",
    "Prévenir les conflits par des règles claires",
  ],
  requirements: ["Expérience d'encadrement ou de coordination d'équipe", "Notions de communication assertive"],
  modules: [
    {
      title: "Comprendre le conflit",
      description: "Origines, types et escalade.",
      minutes: 90,
      lessons: [
        {
          title: "Désaccord de tâche et conflit relationnel",
          html: `<h3>Un conflit n'est pas toujours négatif</h3>
<p>Un désaccord sur la meilleure façon d'atteindre un objectif peut produire de meilleures décisions. Le problème apparaît lorsque la dispute devient personnelle.</p>
<h3>Trois grands types</h3>
<ul>
<li><strong>Conflit de tâche</strong> : désaccord sur le contenu du travail, les priorités ou la méthode.</li>
<li><strong>Conflit de processus</strong> : désaccord sur qui fait quoi et comment s'organiser.</li>
<li><strong>Conflit relationnel</strong> : tensions personnelles, irritation, manque de respect.</li>
</ul>
<h3>Les sources fréquentes</h3>
<p>Objectifs contradictoires, ressources limitées, rôles flous, différences de style de communication, injustice perçue. Un conflit de tâche mal traité se transforme souvent en conflit relationnel.</p>
<p>Votre premier travail consiste donc à <strong>diagnostiquer</strong> : de quoi parle-t-on vraiment ? Il ne faut pas traiter comme une querelle de personnes un problème d'organisation, ni l'inverse.</p>`,
        },
        {
          title: "L'escalade et les signaux d'alerte",
          html: `<h3>Comment un conflit monte</h3>
<p>Un conflit suit souvent une pente. Au début, les personnes cherchent à résoudre le problème. Puis elles défendent leur position, forment des alliances et finissent par vouloir faire perdre l'autre.</p>
<h3>Les signaux à surveiller</h3>
<ol>
<li>La communication se réduit à l'écrit ou passe par des tiers.</li>
<li>Les personnes s'évitent ou refusent de travailler ensemble.</li>
<li>Les généralisations apparaissent : « il fait toujours cela ».</li>
<li>Des collègues prennent parti ouvertement.</li>
<li>Les remarques deviennent personnelles ou ironiques.</li>
</ol>
<h3>Intervenir tôt</h3>
<p>Plus l'intervention est précoce, plus elle est simple. Un conflit ignoré ne disparaît pas : il s'enkyste. Attendre que « ça passe » est rarement la bonne stratégie, sauf pour une tension très passagère entre deux personnes qui savent la régler seules.</p>
<blockquote>Le conflit est un symptôme : cherchez le besoin non satisfait derrière la dispute.</blockquote>`,
        },
      ],
      quiz: [
        sc(
          "Qu'est-ce qu'un conflit de processus ?",
          ["Un désaccord sur qui fait quoi et comment s'organiser", "Un désaccord sur un salaire", "Une rivalité personnelle", "Un retard de livraison"],
          0,
        ),
        mc(
          "Quels sont des signaux d'escalade ?",
          ["Des généralisations comme « il fait toujours ça »", "Des collègues qui prennent parti", "Des discussions constructives", "Un évitement mutuel"],
          [0, 1, 3],
        ),
        vf(
          "Un désaccord sur la meilleure méthode peut améliorer la décision.",
          true,
          "Un conflit de tâche bien géré apporte des points de vue complémentaires.",
        ),
      ],
    },
    {
      title: "Choisir son mode d'intervention",
      description: "Les cinq modes de gestion et leur usage.",
      minutes: 90,
      lessons: [
        {
          title: "Les cinq modes de gestion des conflits",
          html: `<h3>Le modèle de Thomas et Kilmann</h3>
<p>Ce modèle croise deux dimensions : l'intérêt porté à ses propres objectifs et l'intérêt porté à ceux de l'autre. Il en découle cinq modes.</p>
<ul>
<li><strong>Compétition</strong> : j'impose mon point de vue. Utile en cas d'urgence ou de sécurité.</li>
<li><strong>Accommodation</strong> : je cède. Utile si l'enjeu est faible pour moi et important pour l'autre.</li>
<li><strong>Évitement</strong> : je reporte ou j'ignore. Utile pour laisser retomber la tension ou si le sujet est mineur.</li>
<li><strong>Compromis</strong> : chacun renonce à une partie. Utile quand le temps manque.</li>
<li><strong>Collaboration</strong> : on cherche une solution qui satisfait les deux. Utile pour les enjeux importants.</li>
</ul>
<h3>Aucun mode n'est universel</h3>
<p>Chacun a un mode préféré qu'il applique par habitude. Un manager efficace choisit selon l'importance de l'enjeu, la relation à préserver et le temps disponible.</p>`,
        },
        {
          title: "Rester neutre et poser le cadre",
          html: `<h3>Le rôle de médiateur</h3>
<p>En tant que manager, vous pouvez aider deux collaborateurs à résoudre leur différend sans décider à leur place. Le médiateur n'est ni juge ni avocat : il garantit un cadre de discussion équitable.</p>
<h3>Préparer</h3>
<ol>
<li>Rencontrez chaque personne séparément pour écouter sa version.</li>
<li>Identifiez les faits, les émotions et les besoins de chacun.</li>
<li>Vérifiez qu'elles acceptent de se parler.</li>
</ol>
<h3>Poser les règles de la rencontre</h3>
<ul>
<li>Chacun parle à tour de rôle sans être interrompu.</li>
<li>On parle de faits et de ressentis, pas d'attaques.</li>
<li>Ce qui est dit reste confidentiel.</li>
<li>L'objectif est de trouver un accord, pas de désigner un coupable.</li>
</ul>
<p>Si vous avez un lien personnel fort avec l'une des parties ou si la situation relève du harcèlement, ne médiez pas seul : sollicitez les ressources humaines.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel mode vise une solution satisfaisant les deux parties sur un enjeu important ?",
          ["Évitement", "Compétition", "Accommodation", "Collaboration"],
          3,
        ),
        sc(
          "Quel est le rôle d'un médiateur ?",
          ["Juger qui a raison", "Garantir un cadre de discussion équitable", "Défendre la personne la plus faible", "Imposer une sanction"],
          1,
        ),
        vf(
          "Un manager doit toujours agir seul face à une situation de harcèlement.",
          false,
          "Cette situation exige l'implication des ressources humaines.",
        ),
      ],
    },
    {
      title: "Conduire la médiation",
      description: "De l'écoute à l'accord durable.",
      minutes: 90,
      lessons: [
        {
          title: "Faire exprimer faits, émotions et besoins",
          html: `<h3>Laisser chacun raconter</h3>
<p>Commencez par inviter chaque personne à décrire la situation de son point de vue, sans interruption. Reformulez ensuite : « Si je comprends bien, tu as ressenti de la frustration quand le dossier a été modifié sans que tu sois prévenu. »</p>
<h3>Passer des positions aux besoins</h3>
<p>Une <strong>position</strong> est ce que la personne exige (« je ne veux plus travailler avec lui »). Un <strong>besoin</strong> est la raison profonde (être respecté, être informé, avoir une charge équitable). Plusieurs positions opposées peuvent répondre à des besoins compatibles.</p>
<h3>Des questions utiles</h3>
<ul>
<li>Qu'est-ce qui est important pour vous dans cette situation ?</li>
<li>Qu'aimeriez-vous qui change concrètement ?</li>
<li>Qu'est-ce que l'autre pourrait faire pour améliorer les choses ?</li>
</ul>
<p>Demandez ensuite à chaque personne de reformuler le besoin de l'autre. Cette étape fait souvent baisser la tension.</p>`,
        },
        {
          title: "Construire l'accord et le suivre",
          html: `<h3>Chercher des options ensemble</h3>
<p>Invitez les parties à proposer plusieurs solutions avant d'en choisir une. Notez-les sans les critiquer, puis évaluez-les selon des critères communs : faisabilité, équité, effet sur le travail d'équipe.</p>
<h3>Un accord précis</h3>
<p>Un bon accord est <strong>concret</strong> (qui fait quoi), <strong>mesurable</strong>, <strong>daté</strong> et accepté par les deux. « Mieux communiquer » est trop vague ; « se retrouver chaque lundi 15 minutes pour répartir les tâches de la semaine » est exploitable.</p>
<h3>Le suivi</h3>
<ol>
<li>Rédigez l'accord et remettez-en une copie à chacun.</li>
<li>Planifiez un point de suivi à deux ou trois semaines.</li>
<li>Reconnaissez les efforts constatés.</li>
<li>Si l'accord n'est pas tenu, reprenez la conversation avant la dégradation.</li>
</ol>
<p>Si la médiation échoue, il peut être nécessaire de recourir à une procédure formelle ou de modifier l'organisation du travail.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle phrase exprime un besoin plutôt qu'une position ?",
          ["Je ne veux plus travailler avec lui", "J'ai besoin d'être informé des changements", "Il doit partir", "Je refuse de discuter"],
          1,
        ),
        sc(
          "Quel accord est le mieux formulé ?",
          ["Mieux communiquer", "Faire attention", "Se retrouver chaque lundi 15 minutes pour répartir les tâches", "Éviter les problèmes"],
          2,
        ),
        mc(
          "Que faut-il faire après la signature d'un accord ?",
          ["En remettre une copie à chacun", "Planifier un point de suivi", "L'oublier", "Reconnaître les efforts constatés"],
          [0, 1, 3],
        ),
      ],
    },
  ],
  exam: [
    sc("Un désaccord sur la méthode de travail est un conflit :", ["De tâche", "Familial", "Juridique", "Politique"], 0),
    vf("Ignorer un conflit le fait toujours disparaître.", false, "Il s'enkyste en général."),
    mc("Quels sont des types de conflits ?", ["Tâche", "Processus", "Relationnel", "Climatique"], [0, 1, 2]),
    sc("Dans quelle situation la compétition est-elle justifiée ?", ["Une urgence de sécurité", "Une préférence de couleur", "Un choix de menu", "Un désaccord mineur"], 0),
    sc("Quel est le rôle du manager médiateur ?", ["Décider à la place des parties", "Garantir un cadre équitable", "Écouter une seule partie", "Écarter les émotions"], 1),
    sc("Que fait-on en premier dans la préparation d'une médiation ?", ["Rencontrer chaque personne séparément", "Réunir toute l'équipe", "Publier un compte rendu", "Annoncer une sanction"], 0),
    vf("Plusieurs positions opposées peuvent répondre à des besoins compatibles.", true),
    sc("Que faut-il planifier après un accord ?", ["Un point de suivi", "Rien", "Un nouveau conflit", "Un licenciement"], 0),
  ],
};

const DISTANCE: SeedCourse = {
  title: "Manager une équipe à distance",
  subtitle: "Garder cohésion, performance et confiance quand l'équipe n'est pas au même endroit",
  description:
    "Piloter une équipe dispersée demande d'autres habitudes que le management en présentiel. Cette formation couvre la communication, le pilotage par les résultats, les rituels d'équipe et la prévention de l'isolement.",
  category: "Management",
  level: "intermediate",
  minutes: 180,
  price: 0,
  objectives: [
    "Piloter une équipe à distance par les résultats plutôt que par la présence",
    "Choisir le bon canal selon la nature du message",
    "Organiser des rituels d'équipe courts et utiles",
    "Maintenir le lien et prévenir l'isolement",
    "Adapter ses points individuels au contexte du télétravail",
  ],
  requirements: ["Disposer d'outils de visioconférence et de messagerie"],
  modules: [
    {
      title: "Poser les bases du management à distance",
      description: "Confiance, objectifs et règles de communication.",
      minutes: 60,
      lessons: [
        {
          title: "Piloter par les résultats",
          html: `<h3>Passer du contrôle à la confiance</h3>
<p>À distance, vous ne voyez plus les gens travailler. Surveiller leur connexion ou leur temps de réponse est inefficace et destructeur de confiance. Il faut s'intéresser à ce qui est produit.</p>
<h3>Trois piliers</h3>
<ol>
<li><strong>Des objectifs clairs</strong> : résultats attendus, échéances et critères de qualité écrits.</li>
<li><strong>Des points de contrôle réguliers</strong> : livrables intermédiaires, points hebdomadaires.</li>
<li><strong>La transparence</strong> : l'avancement est visible pour tous, par un tableau partagé par exemple.</li>
</ol>
<h3>Définir la délégation</h3>
<p>Pour chaque tâche, précisez le niveau de décision autonome de la personne : décide seule, décide et informe, propose et attend validation. Cette clarté réduit les allers-retours.</p>
<p>Le manager à distance doit aussi exprimer davantage ses attentes. Ce qui se comprenait implicitement au bureau (rythme, priorité) doit désormais être dit explicitement.</p>`,
        },
        {
          title: "Choisir le bon canal de communication",
          html: `<h3>Chaque canal a son usage</h3>
<p>Une communication sans règles produit soit un silence inquiétant, soit un flot de messages épuisant.</p>
<ul>
<li><strong>Messagerie instantanée</strong> : questions courtes, informations non urgentes.</li>
<li><strong>Courriel</strong> : messages structurés et traçables, destinataires nombreux.</li>
<li><strong>Appel ou visioconférence</strong> : sujets complexes, sensibles, ou émotionnellement chargés.</li>
<li><strong>Document partagé</strong> : travail collaboratif et décisions à conserver.</li>
</ul>
<h3>Règle d'or</h3>
<p>Plus le sujet est sensible, plus le canal doit être riche. Un feedback correctif ne s'envoie pas par message écrit.</p>
<h3>Convenir de délais</h3>
<p>Fixez avec l'équipe un délai de réponse attendu (par exemple, deux heures sur la messagerie, un jour sur le courriel) et un moyen de signaler l'urgence. Respectez aussi les horaires : un manager qui écrit à 23 h crée une pression implicite, même sans l'avoir voulue.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que doit-on surveiller en priorité dans le pilotage à distance ?",
          ["Le temps de connexion", "Les résultats produits", "Le nombre de messages envoyés", "L'heure de fin de journée"],
          1,
        ),
        sc(
          "Quel canal convient à un feedback correctif ?",
          ["Un message instantané", "Un courriel collectif", "Un appel ou une visioconférence", "Un document partagé"],
          2,
        ),
        vf(
          "Il est préférable de convenir avec l'équipe d'un délai de réponse attendu.",
          true,
        ),
      ],
    },
    {
      title: "Rituels et cohésion",
      description: "Réunions utiles et liens humains.",
      minutes: 60,
      lessons: [
        {
          title: "Des rituels d'équipe courts",
          html: `<h3>La régularité remplace la proximité</h3>
<p>Au bureau, les échanges informels maintiennent le lien. À distance, ils disparaissent s'ils ne sont pas organisés. Des rituels légers jouent ce rôle.</p>
<h3>Exemples de rituels</h3>
<ul>
<li><strong>Point de démarrage hebdomadaire</strong> de 20 à 30 minutes : priorités de la semaine, besoins d'aide.</li>
<li><strong>Point quotidien flash</strong> de 10 minutes si le projet l'exige : ce que j'ai fait, ce que je fais, ce qui me bloque.</li>
<li><strong>Revue de fin de semaine</strong> : réussites et enseignements.</li>
<li><strong>Café virtuel</strong> sans ordre du jour pour échanger de façon informelle.</li>
</ul>
<h3>Réunions efficaces</h3>
<ol>
<li>Envoyez l'ordre du jour avant.</li>
<li>Invitez à allumer la caméra sans l'imposer systématiquement.</li>
<li>Donnez la parole à chacun, y compris les plus discrets.</li>
<li>Terminez par un résumé des décisions et des actions écrites.</li>
</ol>`,
        },
        {
          title: "Prévenir l'isolement",
          html: `<h3>Un risque réel</h3>
<p>Le travail à distance peut entraîner un sentiment d'isolement, une difficulté à déconnecter et une moindre visibilité des efforts. Le manager joue un rôle de vigie.</p>
<h3>Les signes à repérer</h3>
<ul>
<li>Participation en baisse aux échanges.</li>
<li>Messages tardifs ou week-ends travaillés.</li>
<li>Ton plus sec, découragement exprimé.</li>
<li>Absence de demandes d'aide.</li>
</ul>
<h3>Les actions possibles</h3>
<ol>
<li>Prévoir des points individuels réguliers, avec un temps consacré au ressenti.</li>
<li>Encourager le droit à la déconnexion et le respecter soi-même.</li>
<li>Organiser, si c'est possible, des rencontres en présentiel ponctuelles.</li>
<li>Reconnaître publiquement les contributions pour compenser la moindre visibilité.</li>
</ol>
<p>Demandez régulièrement : « Comment va ton équilibre entre vie professionnelle et personnelle ? » Cette question simple ouvre la discussion.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel est l'intérêt de rituels d'équipe à distance ?",
          ["Remplacer les échanges informels disparus", "Surveiller les connexions", "Éviter les objectifs", "Supprimer les points individuels"],
          0,
        ),
        sc(
          "Que faut-il envoyer avant une réunion ?",
          ["Un reproche", "L'ordre du jour", "Un questionnaire médical", "Un classement des membres"],
          1,
        ),
        mc(
          "Quels signes peuvent révéler un isolement ?",
          ["Participation en baisse", "Messages tardifs fréquents", "Demandes d'aide régulières", "Ton plus sec"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Suivre chacun à distance",
      description: "Points individuels et performance.",
      minutes: 60,
      lessons: [
        {
          title: "Adapter les points individuels",
          html: `<h3>Un temps privilégié</h3>
<p>À distance, le point individuel remplace les croisements dans le couloir. Il est d'autant plus important qu'il est le seul moment où la personne peut parler librement.</p>
<h3>Quelques bonnes pratiques</h3>
<ul>
<li>Utilisez la <strong>visioconférence avec caméra</strong> pour percevoir les émotions.</li>
<li>Commencez par un échange personnel de quelques minutes.</li>
<li>Posez des questions ouvertes : « Qu'est-ce qui te freine en ce moment ? »</li>
<li>Faites des silences : laissez le temps de répondre.</li>
<li>Évitez de consulter d'autres écrans pendant l'échange.</li>
</ul>
<h3>Adapter à chaque profil</h3>
<p>Certains apprécient l'autonomie complète, d'autres ont besoin de points plus fréquents. Demandez à chaque collaborateur sa préférence et ajustez le rythme. Un nouvel arrivant mérite un suivi plus resserré qu'un collaborateur expérimenté.</p>`,
        },
        {
          title: "Évaluer et reconnaître à distance",
          html: `<h3>Éviter les biais de proximité</h3>
<p>Un risque fréquent est de favoriser inconsciemment ceux que l'on voit le plus, au détriment des personnes éloignées ou en télétravail. On parle de biais de proximité.</p>
<h3>Comment rester équitable</h3>
<ol>
<li>Évaluez sur des résultats mesurables et des livrables, jamais sur la visibilité.</li>
<li>Tenez un carnet de réalisations pour chaque personne.</li>
<li>Donnez à chacun la même exposition auprès de la hiérarchie.</li>
<li>Répartissez équitablement les missions valorisantes.</li>
</ol>
<h3>Reconnaître</h3>
<p>Utilisez les canaux d'équipe pour féliciter publiquement un travail précis. À distance, la reconnaissance n'est pas spontanée : il faut la planifier. Une habitude simple consiste à terminer chaque réunion hebdomadaire par un « merci » adressé à un collègue.</p>
<blockquote>Sans reconnaissance explicite, le travail à distance devient invisible.</blockquote>`,
        },
      ],
      quiz: [
        sc(
          "Qu'est-ce que le biais de proximité ?",
          ["Favoriser inconsciemment ceux que l'on voit le plus", "Éviter les gens de son équipe", "Préférer les collègues éloignés", "Ignorer les résultats"],
          0,
        ),
        sc(
          "Pour évaluer à distance, sur quoi se fonder ?",
          ["Le temps de connexion", "Les résultats et livrables", "Le nombre de courriels", "La visibilité en réunion"],
          1,
        ),
        vf(
          "À distance, la reconnaissance se produit spontanément sans qu'il soit nécessaire de la planifier.",
          false,
          "Elle doit être organisée, faute de quoi le travail devient invisible.",
        ),
      ],
    },
  ],
  exam: [
    sc("Piloter à distance consiste surtout à :", ["Surveiller la connexion", "Suivre les résultats", "Multiplier les réunions", "Interdire le télétravail"], 1),
    vf("Un sujet sensible doit être traité par un canal riche comme l'appel.", true),
    sc("Quel est l'usage de la messagerie instantanée ?", ["Questions courtes et non urgentes", "Annonces de licenciement", "Évaluations annuelles", "Contrats"], 0),
    sc("Quelle durée convient à un point quotidien flash ?", ["Environ 10 minutes", "Trois heures", "Un jour complet", "Une semaine"], 0),
    mc("Quelles actions préviennent l'isolement ?", ["Points individuels réguliers", "Droit à la déconnexion respecté", "Messages le soir pour tester la réactivité", "Rencontres ponctuelles en présentiel"], [0, 1, 3]),
    sc("Que faut-il écrire à la fin d'une réunion ?", ["Un résumé des décisions et actions", "Rien", "Un blâme", "La liste des absents seulement"], 0),
    vf("Un nouvel arrivant a généralement besoin d'un suivi plus resserré.", true),
    sc("Comment limiter le biais de proximité ?", ["Évaluer sur des résultats mesurables", "Favoriser ceux qui répondent le plus vite", "Ne plus faire d'évaluation", "Évaluer selon la présence en visioconférence"], 0),
  ],
};

const INTERCULTUREL: SeedCourse = {
  title: "Management interculturel : diriger des équipes diverses",
  subtitle: "Comprendre les différences culturelles pour mieux communiquer et décider ensemble",
  description:
    "Dans une équipe composée de personnes de pays, de générations ou de cultures d'entreprise différentes, un même message peut être compris de façons opposées. Apprenez à décoder ces différences sans tomber dans les stéréotypes.",
  category: "Management",
  level: "advanced",
  minutes: 210,
  price: 31500,
  objectives: [
    "Définir la culture et distinguer culture nationale et culture d'entreprise",
    "Utiliser les dimensions d'Hofstede et d'Edward Hall comme repères",
    "Éviter les stéréotypes en observant les individus",
    "Adapter sa communication aux contextes forts ou faibles",
    "Conduire des réunions inclusives dans une équipe diverse",
  ],
  requirements: ["Expérience de travail avec des personnes de cultures différentes, même ponctuelle"],
  modules: [
    {
      title: "Comprendre la culture",
      description: "Concepts et modèles de référence.",
      minutes: 70,
      lessons: [
        {
          title: "Qu'est-ce que la culture ?",
          html: `<h3>L'iceberg culturel</h3>
<p>La culture est l'ensemble des valeurs, croyances et habitudes partagées par un groupe. On la compare à un iceberg : une petite partie est visible (langue, vêtements, cuisine, fêtes) et une grande partie reste cachée (rapport au temps, à l'autorité, à l'erreur, notion de politesse).</p>
<h3>Plusieurs niveaux de culture</h3>
<ul>
<li><strong>Nationale ou régionale</strong> : histoire, langue, religion.</li>
<li><strong>De métier</strong> : un ingénieur et un commercial ont des références différentes.</li>
<li><strong>D'entreprise</strong> : manière de décider, de communiquer, de célébrer.</li>
<li><strong>Générationnelle</strong> : rapport aux technologies et au travail.</li>
</ul>
<h3>Le piège du stéréotype</h3>
<p>Les modèles culturels décrivent des <strong>tendances moyennes</strong>, jamais des individus. Une personne peut s'écarter fortement de la norme de son pays. Utilisez ces repères comme des hypothèses à vérifier, pas comme des étiquettes.</p>`,
        },
        {
          title: "Les dimensions d'Hofstede",
          html: `<h3>Un modèle de comparaison</h3>
<p>Le chercheur néerlandais Geert Hofstede a comparé les valeurs professionnelles dans de nombreux pays et identifié plusieurs dimensions. Trois sont particulièrement utiles au manager.</p>
<ul>
<li><strong>La distance hiérarchique</strong> : dans quelle mesure les membres d'une société acceptent l'inégalité de pouvoir. Une forte distance suppose que l'on ne contredit pas son supérieur en public.</li>
<li><strong>L'individualisme ou le collectivisme</strong> : priorité donnée aux objectifs personnels ou à ceux du groupe.</li>
<li><strong>Le contrôle de l'incertitude</strong> : tolérance à l'ambiguïté et au changement ; certains attendent des règles précises.</li>
</ul>
<h3>Implications managériales</h3>
<p>Dans un contexte à forte distance hiérarchique, demander « êtes-vous d'accord ? » en réunion produira un silence poli et non un consentement. Sollicitez les avis par écrit ou en tête-à-tête.</p>
<p>Dans un contexte collectiviste, un éloge individuel public peut mettre mal à l'aise : valorisez plutôt l'équipe.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que représente la partie immergée de l'iceberg culturel ?",
          ["La langue parlée", "Les valeurs et normes implicites", "La cuisine", "Les vêtements"],
          1,
        ),
        sc(
          "Que mesure la distance hiérarchique ?",
          ["L'écart de salaire", "L'acceptation de l'inégalité de pouvoir", "La taille d'un organigramme", "La distance géographique entre bureaux"],
          1,
        ),
        vf(
          "Les modèles culturels décrivent des individus de façon précise.",
          false,
          "Ils décrivent des tendances moyennes, à vérifier pour chaque personne.",
        ),
      ],
    },
    {
      title: "Communiquer entre cultures",
      description: "Contexte, temps et feedback.",
      minutes: 70,
      lessons: [
        {
          title: "Cultures à contexte fort et faible",
          html: `<h3>Le modèle d'Edward Hall</h3>
<p>L'anthropologue Edward Hall distingue deux façons de communiquer.</p>
<ul>
<li><strong>Contexte faible</strong> : le message est explicite, direct, dans les mots. Ce qui n'est pas dit n'existe pas. Tendance rencontrée par exemple en Allemagne ou aux États-Unis.</li>
<li><strong>Contexte fort</strong> : une grande partie du sens est implicite, portée par la relation, le ton, les silences. Tendance rencontrée par exemple au Japon ou dans de nombreux pays arabes et africains.</li>
</ul>
<h3>Malentendus fréquents</h3>
<p>Une personne de contexte faible peut juger une personne de contexte fort « évasive » ; celle-ci peut trouver son interlocuteur « brutal » ou impoli.</p>
<h3>S'adapter</h3>
<ol>
<li>Reformulez les consignes importantes par écrit.</li>
<li>Posez des questions ouvertes plutôt que fermées.</li>
<li>Apprenez à interpréter un « oui » : il peut signifier « j'ai entendu » plutôt que « j'accepte ».</li>
</ol>`,
        },
        {
          title: "Rapport au temps et feedback",
          html: `<h3>Temps linéaire et temps flexible</h3>
<p>Dans certaines cultures, le temps est <strong>monochrone</strong> : on traite une chose à la fois, on respecte strictement les horaires. Dans d'autres, il est <strong>polychrone</strong> : plusieurs activités se mènent en parallèle, et la relation prime sur le respect de l'horaire.</p>
<p>Un manager monochrone peut y voir un manque de sérieux, alors que son collaborateur polychrone y voit de la considération pour la personne qui est en face de lui.</p>
<h3>Donner un feedback selon la culture</h3>
<ul>
<li>Cultures directes : le feedback correctif est énoncé clairement, parfois sans précaution.</li>
<li>Cultures indirectes : la critique est atténuée, souvent donnée en privé ou par un intermédiaire.</li>
</ul>
<h3>Une règle sûre</h3>
<p>Clarifiez les attentes en début de collaboration : « Dans notre équipe, voici comment nous gérons les délais et les retours. » Rendre les règles explicites évite que chacun applique sa norme implicite.</p>`,
        },
      ],
      quiz: [
        sc(
          "Dans une culture à contexte fort, le sens est :",
          ["Uniquement dans les mots", "En grande partie implicite", "Absent", "Toujours écrit"],
          1,
        ),
        sc(
          "Qu'est-ce que le temps polychrone ?",
          ["Faire une seule chose à la fois", "Mener plusieurs activités en parallèle en valorisant la relation", "Ne pas avoir d'horaires", "Travailler la nuit"],
          1,
        ),
        mc(
          "Que peut-on faire pour limiter les malentendus ?",
          ["Reformuler par écrit", "Poser des questions ouvertes", "Interpréter tous les « oui » comme des accords", "Expliciter les règles d'équipe"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Faire équipe dans la diversité",
      description: "Réunions inclusives et décisions partagées.",
      minutes: 70,
      lessons: [
        {
          title: "Des réunions inclusives",
          html: `<h3>Donner à chacun la chance de s'exprimer</h3>
<p>Dans une réunion internationale, ce sont souvent les personnes les plus à l'aise dans la langue commune ou les plus directes qui parlent. Les autres restent silencieuses, alors qu'elles ont parfois la meilleure idée.</p>
<h3>Quelques pratiques</h3>
<ul>
<li>Envoyez l'ordre du jour et les documents avant la réunion, pour permettre la préparation, surtout en langue étrangère.</li>
<li>Parlez lentement, évitez les expressions imagées et les abréviations.</li>
<li>Faites un tour de table ou invitez à contribuer par écrit.</li>
<li>Résumez régulièrement les points et confirmez la compréhension.</li>
<li>Tenez compte des fuseaux horaires et alternez les horaires pénibles.</li>
</ul>
<h3>Respecter les calendriers</h3>
<p>Prenez en compte les fêtes religieuses et jours fériés des différents pays au moment de fixer les échéances. Un détail simple montre le respect et évite les tensions.</p>`,
        },
        {
          title: "Prendre des décisions et créer une culture commune",
          html: `<h3>Des façons de décider différentes</h3>
<p>Certaines cultures décident rapidement au sommet puis appliquent. D'autres cherchent le consensus à tous les niveaux avant de décider, ce qui est plus lent mais facilite l'application. Aucun mode n'est supérieur.</p>
<h3>Clarifier le processus</h3>
<p>Dites explicitement : qui décide, après avoir consulté qui, et à quelle date. Cette clarté évite la frustration de ceux qui attendent d'être consultés ou, à l'inverse, d'être guidés.</p>
<h3>Bâtir une troisième culture</h3>
<p>Plutôt que d'imposer la culture du siège, construisez avec l'équipe quelques règles communes : langue de travail, délais de réponse, manière de donner un feedback. On parle de « troisième culture » : un mode de fonctionnement propre à l'équipe, accepté par tous.</p>
<ol>
<li>Identifiez les différences qui posent problème.</li>
<li>Discutez-en ouvertement, avec curiosité.</li>
<li>Convenez de règles communes écrites.</li>
</ol>`,
        },
      ],
      quiz: [
        sc(
          "Pourquoi envoyer les documents avant une réunion internationale ?",
          ["Pour permettre une préparation, surtout en langue étrangère", "Pour réduire la durée à zéro", "Pour éviter de décider", "Pour exclure certains participants"],
          0,
        ),
        sc(
          "Que désigne la « troisième culture » d'une équipe ?",
          ["La culture du siège imposée", "Un mode de fonctionnement propre à l'équipe et accepté par tous", "La culture d'un concurrent", "Le règlement intérieur légal"],
          1,
        ),
        vf(
          "Un mode de décision rapide est toujours supérieur à la recherche de consensus.",
          false,
          "Chaque mode a ses avantages et ses limites.",
        ),
      ],
    },
  ],
  exam: [
    sc("Un exemple d'élément visible de la culture est :", ["La langue", "Le rapport à l'autorité", "Le rapport à l'erreur", "Les valeurs implicites"], 0),
    vf("Les modèles culturels permettent de prédire exactement le comportement de chaque individu.", false),
    sc("Qui a proposé les dimensions de la distance hiérarchique et de l'individualisme ?", ["Geert Hofstede", "Henri Fayol", "Frederick Taylor", "Kurt Lewin"], 0),
    sc("Dans un contexte à forte distance hiérarchique, que produit « Êtes-vous d'accord ? » en réunion ?", ["Un silence poli, pas forcément un accord", "Un débat vif", "Un refus net", "Un vote"], 0),
    mc("Qu'est-ce qui caractérise les cultures à contexte fort ?", ["Sens souvent implicite", "Importance de la relation", "Messages toujours littéraux", "Rôle des silences et du ton"], [0, 1, 3]),
    sc("Que fait un manager monochrone ?", ["Traite une chose à la fois et respecte les horaires", "Mène tout en parallèle", "Ignore le temps", "Reporte tout"], 0),
    vf("Il est utile de tenir compte des jours fériés des différents pays pour fixer les échéances.", true),
    sc("Quelle règle limite les malentendus culturels ?", ["Rendre les règles de l'équipe explicites", "Imposer la culture du siège", "Éviter les réunions", "Ne jamais donner de feedback"], 0),
  ],
};

const COACHING: SeedCourse = {
  title: "Coacher ses collaborateurs : questionner plutôt que dire",
  subtitle: "Développer l'autonomie de chacun grâce à une posture et une méthode de coaching",
  description:
    "Le manager coach aide ses collaborateurs à trouver eux-mêmes des solutions au lieu de les leur donner. Vous apprendrez la posture, le modèle GROW, l'art du questionnement et de l'écoute pour développer durablement l'autonomie.",
  category: "Management",
  level: "advanced",
  minutes: 240,
  price: 24000,
  compareAtPrice: 32000,
  objectives: [
    "Distinguer coaching, conseil, mentorat et formation",
    "Adopter une posture de coach : écoute, neutralité, confiance",
    "Conduire une séance avec le modèle GROW",
    "Poser des questions ouvertes qui font réfléchir",
    "Formuler un plan d'action et suivre sa mise en oeuvre",
  ],
  requirements: ["Pratique de l'écoute active", "Avoir encadré au moins une personne"],
  modules: [
    {
      title: "La posture du manager coach",
      description: "Quand et comment coacher.",
      minutes: 80,
      lessons: [
        {
          title: "Coaching, conseil, mentorat : les différences",
          html: `<h3>Quatre façons d'accompagner</h3>
<ul>
<li><strong>La formation</strong> transmet des connaissances ou des méthodes standard.</li>
<li><strong>Le conseil</strong> apporte une solution d'expert : « Voici ce qu'il faut faire. »</li>
<li><strong>Le mentorat</strong> partage une expérience personnelle : « Voilà comment j'ai fait. »</li>
<li><strong>Le coaching</strong> aide la personne à trouver ses propres réponses grâce au questionnement.</li>
</ul>
<h3>Quand coacher ?</h3>
<p>Le coaching est adapté quand le collaborateur possède déjà les compétences de base et doit gagner en autonomie ou en réflexion. Face à un débutant ou à une urgence, mieux vaut expliquer ou montrer. Un manager efficace alterne entre ces postures selon la situation.</p>
<h3>Le principe</h3>
<p>Une solution trouvée par la personne elle-même est mieux appliquée qu'une solution imposée. Le coaching demande plus de temps à court terme, mais il réduit la dépendance du collaborateur envers son manager.</p>`,
        },
        {
          title: "La posture de coach",
          html: `<h3>Des attitudes clés</h3>
<ol>
<li><strong>La confiance</strong> : croire que la personne a les ressources pour avancer.</li>
<li><strong>La neutralité</strong> : ne pas imposer sa solution, accepter une approche différente de la sienne.</li>
<li><strong>L'écoute</strong> : être pleinement présent, sans préparer sa réponse pendant que l'autre parle.</li>
<li><strong>La bienveillance exigeante</strong> : soutenir tout en encourageant la personne à viser plus haut.</li>
</ol>
<h3>Ce qu'il faut éviter</h3>
<ul>
<li>Donner immédiatement la solution parce qu'on la connaît.</li>
<li>Poser des questions fermées ou orientées (« Tu ne crois pas que tu devrais... ? »).</li>
<li>Juger les idées de l'autre.</li>
<li>Interrompre les silences : ils servent à réfléchir.</li>
</ul>
<h3>Un test simple</h3>
<p>Dans une séance, qui parle le plus ? Dans un bon coaching, le collaborateur parle au moins deux tiers du temps.</p>`,
        },
      ],
      quiz: [
        sc(
          "Qu'est-ce qui caractérise le coaching par rapport au conseil ?",
          ["Le coach donne la solution", "Le coach aide la personne à trouver ses propres réponses", "Le coach ne pose aucune question", "Le coach remplace le manager"],
          1,
        ),
        sc(
          "Dans quelle situation vaut-il mieux expliquer que coacher ?",
          ["Face à un débutant ou à une urgence", "Face à un expert autonome", "Quand la personne a le temps de réfléchir", "Jamais"],
          0,
        ),
        vf(
          "Dans un bon coaching, le coach parle plus que la personne coachée.",
          false,
          "C'est le collaborateur qui doit parler le plus.",
        ),
      ],
    },
    {
      title: "La méthode GROW",
      description: "Un fil conducteur en quatre étapes.",
      minutes: 80,
      lessons: [
        {
          title: "Goal et Reality : objectif et situation actuelle",
          html: `<h3>Le modèle GROW</h3>
<p>GROW est un modèle de conversation de coaching en quatre étapes : <strong>G</strong>oal (objectif), <strong>R</strong>eality (réalité), <strong>O</strong>ptions et <strong>W</strong>ill (volonté ou plan d'action). Nous voyons ici les deux premières.</p>
<h3>Goal : clarifier l'objectif</h3>
<ul>
<li>Qu'aimeriez-vous obtenir à la fin de cette conversation ?</li>
<li>Quel résultat souhaitez-vous atteindre, et pour quand ?</li>
<li>À quoi verrez-vous que c'est réussi ?</li>
</ul>
<h3>Reality : décrire la situation actuelle</h3>
<ul>
<li>Où en êtes-vous aujourd'hui par rapport à cet objectif ?</li>
<li>Qu'avez-vous déjà essayé ? Qu'est-ce qui a fonctionné ?</li>
<li>Qu'est-ce qui vous empêche d'avancer ?</li>
</ul>
<p>Ne sautez pas ces étapes. Beaucoup de personnes se lancent dans la recherche de solutions avant d'avoir clarifié ce qu'elles veulent réellement, ce qui conduit à traiter le mauvais problème.</p>`,
        },
        {
          title: "Options et Will : choisir et s'engager",
          html: `<h3>Options : explorer les possibilités</h3>
<p>Invitez la personne à générer plusieurs pistes avant de choisir, sans les juger d'emblée.</p>
<ul>
<li>Quelles sont toutes les façons d'avancer ?</li>
<li>Que feriez-vous si vous aviez toutes les ressources ?</li>
<li>Qui pourrait vous aider ?</li>
</ul>
<p>Si la personne est bloquée, proposez prudemment une idée en demandant : « Souhaitez-vous que je partage une suggestion ? »</p>
<h3>Will : s'engager sur un plan</h3>
<ol>
<li>Quelle option choisissez-vous ?</li>
<li>Quelles seront vos premières étapes concrètes et à quelle date ?</li>
<li>Quels obstacles pourraient apparaître et comment les surmonter ?</li>
<li>Sur une échelle de 0 à 10, quel est votre niveau d'engagement ?</li>
</ol>
<p>Si la réponse est inférieure à 7, explorez ce qui manque pour augmenter la note ou ajustez le plan. Un engagement faible annonce un plan non réalisé.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie GROW ?",
          ["Goal, Reality, Options, Will", "Guide, Result, Order, Work", "Goal, Risk, Opinion, Wish", "Grow, Review, Observe, Win"],
          0,
        ),
        sc(
          "Quelle question relève de l'étape Reality ?",
          ["Quel résultat voulez-vous obtenir ?", "Qu'avez-vous déjà essayé jusqu'ici ?", "À quelle date commencerez-vous ?", "Que feriez-vous avec toutes les ressources ?"],
          1,
        ),
        mc(
          "Que doit contenir un plan d'action à l'étape Will ?",
          ["Des étapes concrètes datées", "Une analyse des obstacles", "Un niveau d'engagement", "Une critique des collègues"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "L'art du questionnement",
      description: "Questions, reformulation et suivi.",
      minutes: 80,
      lessons: [
        {
          title: "Poser des questions puissantes",
          html: `<h3>Questions ouvertes ou fermées</h3>
<p>Une question fermée appelle « oui » ou « non » et clôt la réflexion. Une question ouverte commence par <em>quoi</em>, <em>comment</em> ou <em>qu'est-ce qui</em> et ouvre l'exploration.</p>
<h3>Le piège du « pourquoi »</h3>
<p>« Pourquoi as-tu fait cela ? » peut ressembler à un reproche et déclencher une justification. Préférez : « Qu'est-ce qui vous a conduit à choisir cette option ? »</p>
<h3>Quelques questions puissantes</h3>
<ul>
<li>Qu'est-ce qui est vraiment important pour vous ici ?</li>
<li>Si cela se passait parfaitement, à quoi cela ressemblerait-il ?</li>
<li>Quelle est la première petite étape possible ?</li>
<li>Qu'avez-vous appris de cette expérience ?</li>
</ul>
<h3>Le silence</h3>
<p>Après une question, attendez. Les cinq à dix secondes de silence qui paraissent longues sont souvent celles où surgit la meilleure idée.</p>`,
        },
        {
          title: "Reformuler et assurer le suivi",
          html: `<h3>La reformulation</h3>
<p>Reformuler consiste à redire avec d'autres mots ce que la personne a exprimé. Elle montre que vous avez compris, aide l'autre à entendre sa propre pensée et permet de corriger un malentendu.</p>
<ul>
<li><strong>Reflet</strong> : « Tu te sens dépassé par le volume de demandes. »</li>
<li><strong>Résumé</strong> : « Si je résume, tu as trois priorités et un manque de temps pour la troisième. »</li>
<li><strong>Clarification</strong> : « Quand tu dis que le client est difficile, que veux-tu dire précisément ? »</li>
</ul>
<h3>Le suivi</h3>
<ol>
<li>Notez les engagements pris à la fin de la séance.</li>
<li>Commencez la séance suivante en revenant sur le plan : qu'est-ce qui a été fait ?</li>
<li>Valorisez les progrès et analysez les échecs sans juger : qu'est-ce que cela vous apprend ?</li>
</ol>
<p>Le coaching s'inscrit dans la durée : quelques séances courtes et régulières valent mieux qu'une longue séance isolée.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle question est la plus ouverte ?",
          ["Est-ce que tu es d'accord ?", "Qu'est-ce qui est important pour toi ici ?", "As-tu fini ?", "N'est-ce pas mieux ainsi ?"],
          1,
        ),
        sc(
          "Pourquoi éviter un « pourquoi » abrupt ?",
          ["Il peut sonner comme un reproche", "Il est interdit", "Il coûte cher", "Il est trop court"],
          0,
        ),
        vf(
          "Reformuler aide à vérifier la compréhension et à clarifier la pensée de l'autre.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc("Quelle approche aide la personne à trouver ses propres réponses ?", ["Le coaching", "Le conseil", "La sanction", "La consigne"], 0),
    vf("Face à un débutant, le coaching pur est toujours la meilleure approche.", false, "Un débutant a souvent besoin d'explications et de démonstrations."),
    sc("Que signifie le R de GROW ?", ["Reality", "Risk", "Result", "Review"], 0),
    sc("À quoi sert l'étape Goal ?", ["À clarifier ce que la personne veut obtenir", "À critiquer", "À conclure", "À éviter les questions"], 0),
    mc("Quelles questions relèvent de l'étape Options ?", ["Quelles sont toutes les façons d'avancer ?", "Qui pourrait vous aider ?", "À quelle date aurez-vous fini ?", "Que feriez-vous avec toutes les ressources ?"], [0, 1, 3]),
    sc("Quelle réponse d'engagement doit déclencher une exploration ?", ["Un score inférieur à 7 sur 10", "Un score de 10 sur 10", "Un score de 9 sur 10", "Un score de 8 sur 10"], 0),
    sc("Que faire après une question ouverte ?", ["Attendre en laissant le silence", "Répondre à la place de l'autre", "Poser dix autres questions", "Changer de sujet"], 0),
    vf("Un suivi des engagements au début de la séance suivante fait partie du coaching.", true),
  ],
};

const DELEGATION: SeedCourse = {
  title: "Déléguer et responsabiliser son équipe",
  subtitle: "Confier sans perdre le contrôle et faire grandir ses collaborateurs",
  description:
    "Déléguer est l'un des gestes les plus difficiles et les plus utiles du manager. Découvrez ce qu'il faut confier, à qui, comment briefer et suivre sans micro-manager, et comment traiter les erreurs.",
  category: "Management",
  level: "beginner",
  minutes: 150,
  price: 9500,
  objectives: [
    "Identifier les tâches à déléguer et celles à garder",
    "Choisir la bonne personne selon sa compétence et sa motivation",
    "Briefer clairement un collaborateur sur une tâche déléguée",
    "Suivre une délégation sans micro-management",
    "Transformer une erreur en occasion d'apprentissage",
  ],
  requirements: ["Aucun prérequis"],
  modules: [
    {
      title: "Décider de déléguer",
      description: "Pourquoi, quoi et à qui.",
      minutes: 50,
      lessons: [
        {
          title: "Pourquoi et quoi déléguer",
          html: `<h3>Les freins à la délégation</h3>
<p>Beaucoup de managers disent : « C'est plus rapide de le faire moi-même » ou « personne ne le fera aussi bien que moi ». C'est parfois vrai à court terme, mais cette attitude conduit à la surcharge et empêche l'équipe de progresser.</p>
<h3>Les bénéfices</h3>
<ul>
<li>Le manager se libère pour des tâches à plus forte valeur : stratégie, coaching, relations.</li>
<li>Les collaborateurs développent leurs compétences et leur motivation.</li>
<li>L'équipe devient plus autonome et résiliente.</li>
</ul>
<h3>Quoi déléguer ?</h3>
<ul>
<li>Les tâches <strong>récurrentes</strong> et bien définies.</li>
<li>Les tâches pour lesquelles un collaborateur a plus d'expertise que vous.</li>
<li>Les tâches qui permettent à quelqu'un de se développer.</li>
</ul>
<h3>Ce qu'on ne délègue pas</h3>
<p>Les décisions disciplinaires, les évaluations, les sujets confidentiels de gestion du personnel et, en général, la responsabilité finale de l'équipe.</p>`,
        },
        {
          title: "Choisir la bonne personne",
          html: `<h3>Compétence et motivation</h3>
<p>Pour chaque tâche, évaluez deux critères chez le collaborateur : sa <strong>compétence</strong> sur la tâche et sa <strong>motivation</strong>. Le niveau de délégation s'adapte.</p>
<ul>
<li>Compétent et motivé : délégation large, simple point final.</li>
<li>Motivé mais peu compétent : briefing détaillé, formation et points fréquents.</li>
<li>Compétent mais peu motivé : explorez la cause, donnez du sens à la tâche.</li>
<li>Peu compétent et peu motivé : tâche réduite, supervision étroite.</li>
</ul>
<h3>Répartir équitablement</h3>
<p>Évitez de toujours confier les tâches à la même personne fiable : elle se surcharge, et les autres stagnent. Répartissez aussi les missions valorisantes.</p>
<h3>Accepter une qualité différente</h3>
<p>Le collaborateur fera peut-être autrement que vous. Si le résultat répond aux critères convenus, c'est suffisant : le perfectionnisme du manager est un frein majeur à la délégation.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle tâche peut être déléguée ?",
          ["Une décision disciplinaire", "Une tâche récurrente et bien définie", "Une évaluation annuelle", "Un sujet confidentiel de personnel"],
          1,
        ),
        sc(
          "Pour un collaborateur motivé mais peu compétent, que faut-il prévoir ?",
          ["Aucun suivi", "Un briefing détaillé et des points fréquents", "Une délégation totale", "Un changement d'équipe"],
          1,
        ),
        vf(
          "Le manager garde la responsabilité finale même lorsqu'il délègue.",
          true,
        ),
      ],
    },
    {
      title: "Briefer et suivre",
      description: "Une consigne claire et un suivi adapté.",
      minutes: 50,
      lessons: [
        {
          title: "Le briefing de délégation",
          html: `<h3>Les éléments d'un bon briefing</h3>
<ol>
<li><strong>Le résultat attendu</strong> : à quoi ressemble une tâche réussie ?</li>
<li><strong>Le contexte et le sens</strong> : pourquoi cette tâche est importante.</li>
<li><strong>Les contraintes</strong> : budget, délais, règles à respecter.</li>
<li><strong>L'autonomie accordée</strong> : ce que la personne peut décider seule.</li>
<li><strong>Les ressources</strong> disponibles et les personnes à contacter.</li>
<li><strong>Les points de suivi</strong> convenus à l'avance.</li>
</ol>
<h3>Vérifier la compréhension</h3>
<p>Demandez à la personne de reformuler la mission et de proposer un plan d'action. Les questions qu'elle pose révèlent souvent ce qui est resté flou.</p>
<h3>Mettre par écrit</h3>
<p>Un court message récapitulatif (objectif, échéance, périmètre) évite les malentendus et sert de référence. Délégué verbalement dans le couloir, un sujet est rarement bien compris.</p>`,
        },
        {
          title: "Suivre sans micro-manager",
          html: `<h3>Le juste niveau de contrôle</h3>
<p>Déléguer ne veut pas dire abandonner. Un contrôle trop faible laisse les problèmes s'accumuler ; un contrôle trop serré enlève le sentiment de responsabilité.</p>
<h3>Des points d'étape planifiés</h3>
<ul>
<li>Convenez à l'avance de deux ou trois dates de point.</li>
<li>Demandez un état d'avancement bref : fait, prévu, difficultés.</li>
<li>Intervenez uniquement si les critères convenus ne sont pas respectés.</li>
</ul>
<h3>Répondre aux sollicitations</h3>
<p>Quand le collaborateur vous apporte un problème, évitez la « délégation inversée » en reprenant la tâche. Demandez : « Qu'as-tu envisagé ? Quelle est ta proposition ? » Puis soutenez sa décision si elle est raisonnable.</p>
<h3>La reconnaissance</h3>
<p>À la fin, reconnaissez le résultat et faites un court bilan : qu'est-ce qui a bien fonctionné, qu'est-ce qui peut être amélioré pour la prochaine fois ?</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel élément ne fait pas partie d'un briefing de délégation ?",
          ["Le résultat attendu", "Les contraintes de délai", "L'avis privé sur les autres collègues", "Les points de suivi"],
          2,
        ),
        sc(
          "Que faut-il faire quand un collaborateur apporte un problème ?",
          ["Reprendre la tâche immédiatement", "Lui demander quelle est sa proposition", "L'ignorer", "Le sanctionner"],
          1,
        ),
        mc(
          "Quels sont des bons réflexes de suivi ?",
          ["Fixer des dates de point à l'avance", "Demander un état d'avancement bref", "Contrôler chaque détail chaque jour", "Faire un bilan à la fin"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Erreurs et responsabilisation",
      description: "Apprendre et gagner en autonomie.",
      minutes: 50,
      lessons: [
        {
          title: "Traiter l'erreur",
          html: `<h3>Une erreur est une information</h3>
<p>Un collaborateur qui craint la sanction cachera ses erreurs ou ne prendra plus d'initiatives. Pour qu'une délégation fonctionne, l'erreur doit pouvoir être signalée tôt, sans crainte disproportionnée.</p>
<h3>Une conversation en trois temps</h3>
<ol>
<li><strong>Comprendre</strong> : que s'est-il passé, selon la personne ? Écoutez sans accuser.</li>
<li><strong>Analyser</strong> : quelles causes (consigne floue, manque de ressources, négligence) ?</li>
<li><strong>Décider</strong> : que change-t-on pour éviter que cela se reproduise ?</li>
</ol>
<h3>Distinguer les types d'erreurs</h3>
<ul>
<li>L'erreur d'<strong>apprentissage</strong> en terrain nouveau : normale, formatrice.</li>
<li>L'erreur par <strong>négligence</strong> répétée : appelle un feedback ferme.</li>
</ul>
<p>Assumez votre part : si la consigne manquait de clarté, dites-le. Cette honnêteté crée la confiance et encourage la franchise.</p>`,
        },
        {
          title: "Faire grandir l'autonomie",
          html: `<h3>Augmenter progressivement</h3>
<p>La délégation se construit par paliers. Au fur et à mesure que le collaborateur réussit, élargissez son périmètre.</p>
<ol>
<li><strong>Exécuter</strong> une tâche précise selon des instructions.</li>
<li><strong>Proposer</strong> une solution et attendre la validation.</li>
<li><strong>Décider et informer</strong> après coup.</li>
<li><strong>Décider seul</strong> dans un périmètre défini.</li>
</ol>
<h3>Donner de la visibilité</h3>
<p>Quand une personne mène un dossier, laissez-la le présenter à la direction ou aux clients. Cette exposition renforce sa confiance et sa reconnaissance.</p>
<h3>Mesurer le succès</h3>
<p>Une bonne délégation se juge à la capacité de l'équipe à fonctionner pendant votre absence. Si tout s'arrête quand vous partez en congé, il reste du travail à faire pour développer l'autonomie.</p>
<blockquote>Un bon manager se rend progressivement moins indispensable.</blockquote>`,
        },
      ],
      quiz: [
        sc(
          "Comment réagir face à une erreur d'apprentissage ?",
          ["Sanctionner sévèrement", "Comprendre, analyser et décider d'une amélioration", "Ignorer", "Reprendre la mission"],
          1,
        ),
        sc(
          "Quel palier correspond à « décider et informer après coup » ?",
          ["Exécuter", "Un niveau d'autonomie avancé", "Une absence de délégation", "Un contrôle serré"],
          1,
        ),
        vf(
          "Si tout s'arrête pendant l'absence du manager, la délégation est bien développée.",
          false,
          "C'est le signe d'une autonomie insuffisante.",
        ),
      ],
    },
  ],
  exam: [
    sc("Un frein fréquent à la délégation est :", ["Le perfectionnisme du manager", "Le manque de bureaux", "Les congés", "La météo"], 0),
    vf("Les décisions disciplinaires peuvent être déléguées à n'importe quel collaborateur.", false),
    sc("Quels critères évalue-t-on chez le collaborateur ?", ["Compétence et motivation", "Âge et ancienneté", "Taille et poids", "Nombre d'amis"], 0),
    mc("Quels éléments figurent dans un briefing ?", ["Le résultat attendu", "Le contexte et le sens", "Les contraintes", "Les rumeurs sur l'équipe"], [0, 1, 2]),
    sc("Que signifie « délégation inversée » ?", ["Le manager reprend la tâche qu'il avait confiée", "Le collaborateur délègue à son manager un dossier confié", "Une réorganisation", "Un refus de la hiérarchie"], 0),
    sc("Pourquoi planifier des points d'étape ?", ["Pour suivre sans micro-manager", "Pour contrôler chaque geste", "Pour éviter de déléguer", "Pour sanctionner"], 0),
    vf("Assumer sa part d'une consigne floue renforce la confiance.", true),
    sc("Quel est un bon indicateur de délégation réussie ?", ["L'équipe fonctionne en l'absence du manager", "Le manager travaille plus", "Aucune erreur", "Un contrôle quotidien"], 0),
  ],
};

export const MGT_1_COURSES: SeedCourse[] = [
  PREMIER_POSTE,
  MOTIVATION,
  RECRUTEMENT,
  ONBOARDING,
  FEEDBACK,
  CONFLITS,
  DISTANCE,
  INTERCULTUREL,
  COACHING,
  DELEGATION,
];
