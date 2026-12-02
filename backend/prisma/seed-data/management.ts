import { vf, type SeedCourse } from "./types";

export const MANAGEMENT: SeedCourse = {
  title: "Management d'équipe et leadership",
  subtitle: "Passer de collaborateur à manager : motiver, déléguer et conduire son équipe",
  description:
    "Une formation pratique pour les nouveaux managers et les chefs d'équipe. Vous y découvrirez le rôle du manager, les styles de management, les leviers de motivation, la délégation, la fixation d'objectifs, la conduite de réunions et la gestion des conflits, avec des méthodes directement applicables dès la semaine suivante.",
  category: "Management",
  level: "intermediate",
  minutes: 270,
  modules: [
    {
      title: "Devenir manager",
      description:
        "Comprendre son nouveau rôle, adapter son style de management et incarner l'exemplarité.",
      minutes: 85,
      lessons: [
        {
          title: "Le rôle du manager",
          html: `<h3>Faire faire, plutôt que faire soi-même</h3>
<p>Devenir manager, c'est changer de métier : votre réussite se mesure désormais aux résultats de votre équipe, plus à votre production individuelle. Le piège le plus courant du nouveau manager est de continuer à tout faire lui-même.</p>
<h3>Les quatre grandes missions</h3>
<ul>
<li><strong>Donner une direction</strong> : expliquer le sens, les priorités et les objectifs.</li>
<li><strong>Organiser</strong> : répartir le travail, fixer les règles de fonctionnement, clarifier les rôles.</li>
<li><strong>Animer</strong> : motiver, faire collaborer, réunir, communiquer.</li>
<li><strong>Développer</strong> : accompagner la montée en compétences de chaque collaborateur.</li>
</ul>
<h3>Les premiers 90 jours</h3>
<ol>
<li>Rencontrer chaque membre de l'équipe individuellement, écouter avant de décider.</li>
<li>Comprendre les processus, les clients et les contraintes réelles.</li>
<li>Obtenir une première réussite visible et partagée.</li>
<li>Poser un cadre clair : objectifs, règles, rituels d'équipe.</li>
</ol>
<p><strong>À retenir :</strong> le manager est responsable du résultat de l'équipe, même quand c'est un collaborateur qui exécute.</p>`,
        },
        {
          title: "Les styles de management",
          html: `<h3>Adapter son style à la situation</h3>
<p>Il n'existe pas de style unique et idéal. Le modèle du management situationnel (Hersey et Blanchard) propose d'adapter son style au niveau d'autonomie du collaborateur sur une tâche précise : compétence (sait-il faire ?) et motivation (veut-il faire ?).</p>
<h3>Les quatre styles</h3>
<ol>
<li><strong>Directif</strong> : le collaborateur est débutant et motivé. Le manager explique précisément quoi faire et comment, et contrôle de près.</li>
<li><strong>Persuasif (ou coach)</strong> : le collaborateur progresse mais doute. Le manager explique ses décisions, encourage, répond aux questions.</li>
<li><strong>Participatif</strong> : le collaborateur est compétent mais sa motivation varie. Le manager écoute, implique, décide avec lui.</li>
<li><strong>Délégatif</strong> : le collaborateur est autonome et motivé. Le manager fixe l'objectif et laisse faire.</li>
</ol>
<blockquote>Un même collaborateur peut demander des styles différents selon la tâche : expert sur un dossier, débutant sur un autre.</blockquote>
<p><strong>Exercice :</strong> pour chaque membre de votre équipe, identifiez une tâche et le style que vous utilisez aujourd'hui. Correspond-il à son niveau réel ?</p>`,
        },
        {
          title: "Posture et exemplarité",
          html: `<h3>Ce que vous faites parle plus fort que ce que vous dites</h3>
<p>L'équipe observe son manager en permanence. Votre ponctualité, votre façon de traiter les erreurs, votre respect des engagements deviennent des normes implicites pour tous.</p>
<h3>Les piliers d'une posture managériale solide</h3>
<ul>
<li><strong>La cohérence</strong> : agir en accord avec ce que l'on demande aux autres.</li>
<li><strong>L'équité</strong> : appliquer les mêmes règles à tous, expliquer les différences de traitement.</li>
<li><strong>La transparence</strong> : partager l'information utile, reconnaître ce que l'on ne sait pas.</li>
<li><strong>Le droit à l'erreur</strong> : une erreur est une occasion d'apprendre, pas de désigner un coupable.</li>
<li><strong>La reconnaissance</strong> : valoriser les efforts et les résultats, publiquement quand c'est approprié.</li>
</ul>
<h3>Les erreurs à éviter</h3>
<ul>
<li>Vouloir être l'ami de tous au détriment de l'autorité.</li>
<li>Critiquer un collaborateur devant l'équipe.</li>
<li>Changer de consigne sans prévenir.</li>
</ul>`,
        },
      ],
      quiz: [
        {
          statement:
            "Quelle est la principale évolution pour un collaborateur qui devient manager ?",
          options: [
            { label: "Sa réussite se mesure aux résultats de son équipe", correct: true },
            { label: "Il doit désormais tout faire lui-même" },
            { label: "Il n'a plus besoin de communiquer" },
            { label: "Il n'est plus responsable des résultats" },
          ],
        },
        {
          statement:
            "Un collaborateur débutant et très motivé sur une tâche nécessite plutôt un style :",
          options: [
            { label: "Délégatif" },
            { label: "Directif", correct: true },
            { label: "Participatif" },
            { label: "Absent" },
          ],
          explanation: "Il a besoin de consignes précises et d'un suivi rapproché.",
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement:
            "Quels éléments relèvent d'une posture managériale solide ? (plusieurs réponses)",
          options: [
            { label: "La cohérence entre les paroles et les actes", correct: true },
            { label: "L'équité dans l'application des règles", correct: true },
            { label: "La critique publique des erreurs" },
            { label: "La transparence sur l'information utile", correct: true },
          ],
        },
        vf(
          "Un même collaborateur peut demander des styles de management différents selon les tâches.",
          true,
        ),
      ],
    },
    {
      title: "Motiver et déléguer",
      description:
        "Activer les bons leviers de motivation, déléguer efficacement et suivre sans micro-manager.",
      minutes: 90,
      lessons: [
        {
          title: "Les leviers de motivation",
          html: `<h3>Ce qui motive vraiment</h3>
<p>Le psychologue Frederick Herzberg distingue deux familles de facteurs :</p>
<ul>
<li><strong>Les facteurs d'hygiène</strong> (salaire, conditions de travail, sécurité, relations) : leur absence démotive, leur présence ne suffit pas à motiver.</li>
<li><strong>Les facteurs de motivation</strong> (reconnaissance, responsabilités, intérêt du travail, progression) : ils créent l'engagement.</li>
</ul>
<p>Plus récemment, Daniel Pink a résumé trois moteurs de la motivation au travail : l'<strong>autonomie</strong> (choisir comment faire), la <strong>maîtrise</strong> (progresser dans son métier) et le <strong>sens</strong> (comprendre à quoi l'on contribue).</p>
<h3>Passer à l'action</h3>
<ol>
<li>Demandez à chaque collaborateur ce qui compte pour lui : on ne se motive pas tous pareil.</li>
<li>Expliquez le « pourquoi » des objectifs et le lien avec les clients ou la mission.</li>
<li>Confiez des responsabilités adaptées et des projets qui font grandir.</li>
<li>Reconnaissez les résultats rapidement et précisément (« Ton suivi client a permis de conserver ce contrat »).</li>
</ol>
<p><strong>À retenir :</strong> la reconnaissance sincère et régulière coûte peu et pèse lourd.</p>`,
        },
        {
          title: "Déléguer efficacement",
          html: `<h3>Déléguer n'est pas se débarrasser</h3>
<p>Déléguer, c'est confier une mission en transférant la responsabilité de la réaliser, tout en gardant la responsabilité finale du résultat. C'est un levier pour libérer du temps et pour faire progresser l'équipe.</p>
<h3>Les étapes d'une bonne délégation</h3>
<ol>
<li><strong>Choisir la tâche et la personne</strong> : compétence, charge de travail, envie de progresser.</li>
<li><strong>Expliquer le résultat attendu</strong> : objectif, qualité, délai, contexte.</li>
<li><strong>Préciser le cadre</strong> : moyens disponibles, marge de manœuvre, limites à ne pas dépasser.</li>
<li><strong>Convenir du suivi</strong> : points d'étape et modalités de compte rendu.</li>
<li><strong>Vérifier la compréhension</strong> en demandant à la personne de reformuler.</li>
<li><strong>Évaluer et remercier</strong> à la fin de la mission.</li>
</ol>
<h3>Ce qu'on ne délègue pas</h3>
<p>Les décisions stratégiques, l'évaluation individuelle, les sanctions et les situations de crise relèvent du manager.</p>
<p>Les freins courants sont le manque de temps pour expliquer, la peur de perdre le contrôle et la conviction « je le fais mieux et plus vite ». Expliquer une fois coûte moins que refaire à chaque fois.</p>`,
        },
        {
          title: "Suivre sans micro-manager",
          html: `<h3>Faire confiance, mais vérifier intelligemment</h3>
<p>Le micro-management consiste à contrôler chaque détail du travail des collaborateurs. Il décourage l'initiative, ralentit les décisions et épuise le manager.</p>
<h3>Mettre en place un suivi adapté</h3>
<ul>
<li><strong>Points d'étape planifiés</strong> à des moments clés plutôt que des contrôles permanents.</li>
<li><strong>Indicateurs clairs</strong> : quelques résultats mesurables, connus de tous.</li>
<li><strong>Entretiens individuels réguliers</strong> (par exemple 30 minutes toutes les deux semaines) pour parler du travail, des difficultés et du développement.</li>
<li><strong>Questions plutôt que consignes</strong> : « Qu'as-tu essayé ? Qu'est-ce qui te bloque ? De quoi as-tu besoin ? »</li>
</ul>
<h3>Ajuster selon l'autonomie</h3>
<p>Un collaborateur débutant nécessite un suivi plus fréquent ; un collaborateur expérimenté, un suivi plus léger centré sur les résultats. Ajustez le niveau de contrôle quand la situation change.</p>
<blockquote>Règle simple : contrôlez le résultat et les points de risque, pas chaque geste.</blockquote>`,
        },
      ],
      quiz: [
        {
          statement:
            "Selon Herzberg, que provoque l'absence de facteurs d'hygiène (conditions de travail, sécurité) ?",
          options: [
            { label: "De la démotivation", correct: true },
            { label: "Une forte motivation" },
            { label: "Aucun effet" },
            { label: "Une hausse de productivité" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement:
            "Quels sont les trois moteurs de la motivation décrits par Daniel Pink ? (plusieurs réponses)",
          options: [
            { label: "L'autonomie", correct: true },
            { label: "La maîtrise", correct: true },
            { label: "Le sens", correct: true },
            { label: "La surveillance" },
          ],
        },
        {
          statement:
            "Après une délégation, qui reste responsable du résultat final vis-à-vis de la hiérarchie ?",
          options: [
            { label: "Uniquement le collaborateur" },
            { label: "Le manager", correct: true },
            { label: "Personne" },
            { label: "Le client" },
          ],
        },
        vf(
          "Le micro-management améliore l'autonomie des collaborateurs.",
          false,
          "Il décourage l'initiative et ralentit les décisions.",
        ),
      ],
    },
    {
      title: "Conduire l'équipe",
      description:
        "Fixer des objectifs clairs, animer des réunions efficaces et traiter les conflits.",
      minutes: 95,
      lessons: [
        {
          title: "Fixer des objectifs SMART",
          html: `<h3>Un objectif clair se mesure</h3>
<p>Un objectif flou (« améliorer le service client ») ne guide personne. La méthode SMART aide à le formuler.</p>
<ul>
<li><strong>S</strong>pécifique : précis sur ce que l'on veut obtenir.</li>
<li><strong>M</strong>esurable : un indicateur permet de savoir si c'est atteint.</li>
<li><strong>A</strong>tteignable : ambitieux mais réaliste compte tenu des moyens.</li>
<li><strong>R</strong>éaliste (ou pertinent) : cohérent avec la stratégie et les enjeux de l'entreprise.</li>
<li><strong>T</strong>emporel : une échéance claire.</li>
</ul>
<h3>Exemple</h3>
<p>Au lieu de « améliorer le service client », on écrira : « Réduire le délai moyen de réponse aux demandes clients de 48 h à 24 h d'ici fin du trimestre. »</p>
<h3>Bonnes pratiques</h3>
<ol>
<li>Limiter le nombre d'objectifs (trois à cinq par personne).</li>
<li>Construire les objectifs avec le collaborateur pour favoriser l'adhésion.</li>
<li>Les relier aux objectifs de l'équipe et de l'entreprise.</li>
<li>Faire le point régulièrement et ajuster si le contexte change.</li>
</ol>`,
        },
        {
          title: "Animer des réunions efficaces",
          html: `<h3>Chaque réunion doit avoir une raison d'être</h3>
<p>Avant de convoquer, posez-vous la question : un e-mail ou un appel suffirait-il ? Si la réunion est utile, préparez-la.</p>
<h3>Avant</h3>
<ul>
<li>Définir l'objectif : informer, décider, résoudre un problème ou créer des idées.</li>
<li>Inviter uniquement les personnes nécessaires.</li>
<li>Envoyer un ordre du jour avec les durées prévues.</li>
</ul>
<h3>Pendant</h3>
<ul>
<li>Commencer à l'heure, rappeler l'objectif et les règles.</li>
<li>Désigner un gardien du temps et un rapporteur.</li>
<li>Donner la parole à chacun et éviter les monologues.</li>
<li>Terminer par la synthèse des décisions et des actions (qui, quoi, quand).</li>
</ul>
<h3>Après</h3>
<p>Envoyer le compte rendu rapidement et suivre les actions à l'échéance prévue.</p>
<blockquote>Une réunion de 45 minutes avec un objectif clair vaut mieux qu'une réunion d'une heure sans fin précise.</blockquote>`,
        },
        {
          title: "Gérer les conflits dans l'équipe",
          html: `<h3>Un conflit n'est pas toujours un problème</h3>
<p>Les désaccords sur les idées enrichissent le travail d'équipe. Le problème apparaît quand le désaccord devient personnel ou qu'il est ignoré.</p>
<h3>Les causes fréquentes</h3>
<ul>
<li>Objectifs ou rôles flous, charge de travail mal répartie.</li>
<li>Manque d'informations ou de communication.</li>
<li>Différences de valeurs ou de façons de travailler.</li>
<li>Sentiment d'injustice ou de manque de reconnaissance.</li>
</ul>
<h3>Une démarche en quatre étapes</h3>
<ol>
<li><strong>Intervenir tôt</strong> : un conflit ignoré s'envenime.</li>
<li><strong>Écouter chaque partie séparément</strong> pour comprendre les faits et les ressentis.</li>
<li><strong>Réunir les personnes</strong> et recentrer l'échange sur les faits, les besoins et l'objectif commun.</li>
<li><strong>Convenir d'un accord</strong> concret, écrit si nécessaire, puis assurer le suivi.</li>
</ol>
<p><strong>Posture du manager :</strong> neutre, ferme sur le cadre et sur le respect, sans prendre parti trop vite. En cas de harcèlement ou de violence, appliquez la procédure de l'entreprise et alertez les ressources humaines.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Quel objectif respecte la méthode SMART ?",
          options: [
            { label: "Être meilleur cette année" },
            { label: "Augmenter les ventes" },
            { label: "Passer de 40 à 50 ventes mensuelles d'ici le 30 juin", correct: true },
            { label: "Faire de son mieux" },
          ],
        },
        {
          statement: "Que doit contenir un ordre du jour envoyé avant une réunion ?",
          options: [
            { label: "Les sujets et les durées prévues", correct: true },
            { label: "La liste des fautes de l'équipe" },
            { label: "Rien, il se décide pendant la réunion" },
            { label: "Seulement la date" },
          ],
        },
        {
          statement: "Quelle est la première étape recommandée face à un conflit dans l'équipe ?",
          options: [
            { label: "Attendre qu'il se règle seul" },
            { label: "Intervenir tôt et écouter chaque partie", correct: true },
            { label: "Sanctionner immédiatement les deux personnes" },
            { label: "En parler à toute l'équipe" },
          ],
        },
        vf(
          "Tout conflit au sein d'une équipe est négatif et doit être évité à tout prix.",
          false,
          "Les désaccords sur les idées peuvent enrichir le travail ; c'est l'hostilité personnelle qui pose problème.",
        ),
      ],
    },
  ],
  exam: [
    {
      statement: "Parmi ces missions, laquelle n'est PAS une mission principale du manager ?",
      options: [
        { label: "Donner une direction", correct: false },
        { label: "Faire à la place de chacun pour aller plus vite", correct: true },
        { label: "Développer les compétences" },
        { label: "Animer l'équipe" },
      ],
    },
    {
      statement:
        "Un collaborateur compétent et motivé qui peut travailler seul relève plutôt d'un style :",
      options: [
        { label: "Délégatif", correct: true },
        { label: "Directif" },
        { label: "Contrôle permanent" },
        { label: "Persuasif" },
      ],
    },
    vf("Le droit à l'erreur fait partie d'une posture managériale constructive.", true),
    {
      statement:
        "Parmi ces éléments, lequel est un facteur de motivation (et non d'hygiène) selon Herzberg ?",
      options: [
        { label: "Les conditions matérielles de travail" },
        { label: "La reconnaissance du travail accompli", correct: true },
        { label: "La sécurité de l'emploi" },
        { label: "La qualité de l'éclairage" },
      ],
    },
    {
      kind: "MULTIPLE_CHOICE",
      statement: "Que faut-il préciser lors d'une délégation ? (plusieurs réponses)",
      options: [
        { label: "Le résultat attendu et le délai", correct: true },
        { label: "Le cadre et la marge de manœuvre", correct: true },
        { label: "Les modalités de suivi", correct: true },
        { label: "Que le manager ne veut plus en entendre parler" },
      ],
    },
    {
      statement: "Quel type de suivi convient le mieux à un collaborateur expérimenté ?",
      options: [
        { label: "Un suivi léger centré sur les résultats", correct: true },
        { label: "Un contrôle quotidien de chaque tâche" },
        { label: "Aucun échange" },
        { label: "Un suivi identique pour tous, sans adaptation" },
      ],
    },
    {
      statement: "Que signifie le « T » de SMART ?",
      options: [
        { label: "Temporel : une échéance est fixée", correct: true },
        { label: "Théorique" },
        { label: "Total" },
        { label: "Technique" },
      ],
    },
    {
      statement: "Quelle pratique rend une réunion plus efficace ?",
      options: [
        { label: "Terminer par la synthèse des décisions et des actions", correct: true },
        { label: "Inviter toute l'entreprise par précaution" },
        { label: "Ne fixer ni ordre du jour ni durée" },
        { label: "Laisser une seule personne parler" },
      ],
    },
    vf(
      "Face à un conflit, le manager doit rester neutre et recentrer l'échange sur les faits et l'objectif commun.",
      true,
    ),
  ],
};
