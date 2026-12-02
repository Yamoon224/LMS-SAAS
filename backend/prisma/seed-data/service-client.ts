import { vf, type SeedCourse } from "./types";

export const SERVICE_CLIENT: SeedCourse = {
  title: "Excellence du service client",
  subtitle: "Accueillir, traiter les réclamations, mesurer la satisfaction et fidéliser",
  description:
    "Une formation pratique pour toute personne en contact avec des clients, en magasin, au téléphone ou en ligne. Vous y apprendrez à cerner les attentes, à accueillir avec professionnalisme, à traiter une réclamation avec une méthode simple et à gérer un client mécontent. Vous découvrirez aussi comment mesurer la satisfaction avec le NPS et le CSAT, puis comment fidéliser durablement.",
  category: "Relation client",
  level: "beginner",
  minutes: 210,
  modules: [
    {
      title: "Comprendre le client et bien l'accueillir",
      description:
        "Identifier les attentes du client, soigner le premier contact et communiquer avec clarté.",
      minutes: 65,
      lessons: [
        {
          title: "Les attentes du client",
          html: `<h3>Au-delà du produit</h3>
<p>Un client n'achète pas seulement un produit ou un service : il attend aussi une expérience. Ses attentes se situent à plusieurs niveaux, et les ignorer est la première cause d'insatisfaction.</p>
<h3>Les grandes familles d'attentes</h3>
<ul>
<li><strong>Attentes explicites</strong> : ce que le client dit clairement (un délai, un prix, une fonction).</li>
<li><strong>Attentes implicites</strong> : ce qu'il juge évident sans l'exprimer (de la politesse, un produit qui fonctionne, des informations exactes).</li>
<li><strong>Attentes émotionnelles</strong> : se sentir écouté, respecté, rassuré.</li>
</ul>
<h3>Découvrir le besoin réel</h3>
<p>Pour aller au-delà de la demande de départ, posez des questions ouvertes (« Que cherchez-vous à obtenir ? », « Dans quel contexte l'utiliserez-vous ? ») puis reformulez pour valider votre compréhension.</p>
<blockquote>Le client satisfait est celui dont l'expérience a répondu à ses attentes, pas seulement à sa demande écrite.</blockquote>
<p><strong>À retenir :</strong> les attentes implicites ne sont jamais formulées, mais leur non-respect est immédiatement remarqué.</p>`,
        },
        {
          title: "Réussir le premier contact",
          html: `<h3>Les premières secondes comptent</h3>
<p>L'impression laissée lors des premiers instants influence toute la suite de la relation. Que l'accueil soit physique, téléphonique ou écrit, quelques règles simples s'appliquent.</p>
<h3>Les gestes de l'accueil</h3>
<ol>
<li><strong>Accueillir rapidement</strong> : regard, sourire, salutation, même si vous êtes occupé. Un client qui attend doit être reconnu.</li>
<li><strong>Se présenter</strong> : donner son prénom ou son service.</li>
<li><strong>Écouter sans interrompre</strong> : laisser le client exposer sa demande jusqu'au bout.</li>
<li><strong>Reformuler</strong> pour confirmer la demande.</li>
<li><strong>Orienter ou agir</strong> : traiter la demande ou indiquer précisément qui s'en charge et dans quel délai.</li>
</ol>
<h3>Au téléphone</h3>
<p>Décrochez rapidement, annoncez l'entreprise et votre nom, et souriez : le sourire s'entend dans la voix. Avant de mettre quelqu'un en attente, demandez-lui son accord.</p>
<p><strong>À retenir :</strong> on n'a jamais une seconde chance de faire une première impression.</p>`,
        },
        {
          title: "Communiquer avec clarté et positivité",
          html: `<h3>Le choix des mots</h3>
<p>La manière de dire une chose compte autant que la chose elle-même. Un langage positif donne au client le sentiment que l'on cherche à l'aider.</p>
<h3>Privilégier le langage positif</h3>
<ul>
<li>Plutôt que « Ce n'est pas possible avant jeudi », dire « Je peux vous livrer jeudi ».</li>
<li>Plutôt que « Vous avez mal compris », dire « Permettez-moi de préciser ».</li>
<li>Plutôt que « Ce n'est pas mon service », dire « Je vous mets en relation avec la personne compétente ».</li>
</ul>
<h3>Rester clair et précis</h3>
<ol>
<li>Évitez le jargon interne et les sigles que le client ne connaît pas.</li>
<li>Ne promettez que ce que vous pouvez tenir : un délai annoncé doit être respecté.</li>
<li>Confirmez par écrit les engagements importants.</li>
</ol>
<p>La communication non verbale compte aussi : posture ouverte, regard, ton calme. Une phrase aimable prononcée sur un ton agacé sera perçue comme agacée.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Qu'appelle-t-on une attente implicite du client ?",
          options: [
            { label: "Une exigence écrite dans le contrat" },
            { label: "Une demande formulée à voix haute" },
            {
              label: "Ce qu'il juge évident sans l'exprimer, comme un produit qui fonctionne",
              correct: true,
            },
            { label: "Une réduction de prix" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Quels gestes font partie d'un bon accueil ? (plusieurs réponses)",
          options: [
            { label: "Saluer rapidement le client", correct: true },
            { label: "Reformuler sa demande", correct: true },
            { label: "Lui couper la parole pour gagner du temps" },
            { label: "Se présenter", correct: true },
          ],
        },
        {
          statement: "Parmi ces phrases, laquelle relève du langage positif ?",
          options: [
            { label: "« Ce n'est pas possible »" },
            { label: "« Ce n'est pas mon service »" },
            { label: "« Vous vous êtes trompé »" },
            { label: "« Je peux vous livrer jeudi »", correct: true },
          ],
          explanation: "Elle indique ce qui est possible plutôt que ce qui ne l'est pas.",
        },
        vf(
          "Avant de mettre un client en attente au téléphone, il faut lui demander son accord.",
          true,
        ),
      ],
    },
    {
      title: "Traiter les réclamations et gérer le client mécontent",
      description:
        "Appliquer une méthode simple d'écoute, de reformulation et de solution, même sous tension.",
      minutes: 75,
      lessons: [
        {
          title: "La réclamation, une opportunité",
          html: `<h3>Pourquoi une réclamation est précieuse</h3>
<p>Un client qui se plaint vous donne une chance de corriger le problème et de conserver la relation. Beaucoup de clients insatisfaits ne disent rien : ils partent simplement, souvent sans explication.</p>
<h3>Les principes de base</h3>
<ul>
<li><strong>Ne pas prendre personnellement</strong> : la colère vise la situation ou l'entreprise, rarement vous.</li>
<li><strong>Considérer la réclamation comme une information</strong> sur un dysfonctionnement à corriger.</li>
<li><strong>Agir vite</strong> : plus le traitement tarde, plus l'insatisfaction grandit.</li>
</ul>
<h3>Ce que le client attend</h3>
<ol>
<li>Être écouté et reconnu dans son ressenti.</li>
<li>Comprendre ce qui s'est passé.</li>
<li>Obtenir une solution concrète, dans un délai annoncé.</li>
</ol>
<blockquote>Un problème bien résolu peut renforcer la confiance du client plus qu'une relation sans incident.</blockquote>
<p>Pensez à enregistrer chaque réclamation : l'analyse des causes récurrentes permet d'améliorer durablement le service.</p>`,
        },
        {
          title: "La méthode : écouter, reformuler, proposer une solution",
          html: `<h3>Quatre étapes pour traiter une réclamation</h3>
<ol>
<li><strong>Écouter</strong> : laissez le client s'exprimer sans l'interrompre ni vous justifier. Prenez des notes. Montrez votre attention par le regard et de courtes marques d'intérêt.</li>
<li><strong>Reconnaître et reformuler</strong> : « Si je comprends bien, votre colis est arrivé abîmé et vous l'attendiez depuis une semaine. » La reformulation montre que vous avez compris et corrige les erreurs d'interprétation.</li>
<li><strong>Questionner si besoin</strong> : précisez les faits (date, référence, circonstances) avec des questions factuelles.</li>
<li><strong>Proposer une solution</strong> : remplacement, remboursement, geste commercial, rappel. Annoncez un délai précis et tenez-le.</li>
</ol>
<h3>Terminer correctement</h3>
<p>Vérifiez que la solution convient, remerciez le client d'avoir signalé le problème, puis assurez le suivi : un appel ou un message après résolution marque la différence.</p>
<p><strong>À retenir :</strong> s'excuser pour la gêne occasionnée n'est pas reconnaître une faute juridique, c'est reconnaître le ressenti du client.</p>`,
        },
        {
          title: "Gérer un client en colère",
          html: `<h3>Face à la colère</h3>
<p>Un client très en colère n'est pas en état d'entendre des arguments. L'objectif est d'abord de faire redescendre l'émotion, puis seulement de traiter le fond.</p>
<h3>Les bons réflexes</h3>
<ul>
<li><strong>Garder son calme</strong> : parlez lentement, avec une voix posée. Votre ton influence celui du client.</li>
<li><strong>Laisser le client évacuer</strong> sans l'interrompre, puis reconnaître son émotion : « Je comprends que ce soit très agaçant ».</li>
<li><strong>Éviter de dire</strong> « calmez-vous », qui est perçu comme une provocation.</li>
<li><strong>Se concentrer sur les faits</strong> et sur ce que vous pouvez faire.</li>
</ul>
<h3>Quand passer la main</h3>
<p>Si le client devient insultant ou menaçant, rappelez calmement le cadre de la relation. Si cela continue, mettez fin à l'échange poliment et faites intervenir un responsable. Votre sécurité et votre dignité passent avant la satisfaction du client.</p>
<p><strong>À retenir :</strong> on s'adresse d'abord à l'émotion, ensuite à la raison.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Quelle est la bonne séquence pour traiter une réclamation ?",
          options: [
            { label: "Proposer une solution, puis écouter" },
            { label: "Écouter, reformuler, proposer une solution", correct: true },
            { label: "Se justifier, puis clore l'échange" },
            { label: "Transférer immédiatement à un collègue" },
          ],
        },
        {
          statement: "Face à un client très en colère, que faut-il faire en premier ?",
          options: [
            { label: "Lui expliquer que l'erreur est de sa faute" },
            { label: "Lui dire de se calmer" },
            { label: "Le laisser s'exprimer et reconnaître son émotion", correct: true },
            { label: "Raccrocher" },
          ],
          explanation: "On calme d'abord l'émotion, on traite le fond ensuite.",
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement:
            "Que peut-on proposer pour clore une réclamation justifiée ? (plusieurs réponses)",
          options: [
            { label: "Un remplacement du produit", correct: true },
            { label: "Un remboursement", correct: true },
            { label: "Ignorer la réclamation" },
            { label: "Un geste commercial avec un délai précis", correct: true },
          ],
        },
        vf(
          "S'excuser pour la gêne occasionnée revient toujours à reconnaître une faute juridique.",
          false,
          "Cela reconnaît le ressenti du client, pas une responsabilité juridique.",
        ),
      ],
    },
    {
      title: "Mesurer la satisfaction et fidéliser",
      description:
        "Utiliser le NPS et le CSAT, exploiter les retours et construire une relation durable.",
      minutes: 70,
      lessons: [
        {
          title: "Mesurer avec le NPS et le CSAT",
          html: `<h3>Pourquoi mesurer</h3>
<p>Ce qui n'est pas mesuré est rarement amélioré. Deux indicateurs sont très répandus.</p>
<h3>Le CSAT (Customer Satisfaction Score)</h3>
<p>Il mesure la satisfaction après une interaction précise : « Dans quelle mesure êtes-vous satisfait de... ? », avec une échelle de 1 à 5. Le score est généralement le pourcentage de réponses « satisfait » (4 ou 5) parmi l'ensemble des réponses.</p>
<h3>Le NPS (Net Promoter Score)</h3>
<p>Il mesure la propension à recommander : « Sur une échelle de 0 à 10, recommanderiez-vous notre entreprise ? »</p>
<ul>
<li><strong>Promoteurs</strong> : notes de 9 à 10.</li>
<li><strong>Passifs</strong> : notes de 7 à 8.</li>
<li><strong>Détracteurs</strong> : notes de 0 à 6.</li>
</ul>
<p>Le NPS est égal au pourcentage de promoteurs moins le pourcentage de détracteurs. Il varie donc de -100 à +100, et les passifs ne comptent pas dans le calcul.</p>
<p><strong>Exemple :</strong> 50 % de promoteurs et 20 % de détracteurs donnent un NPS de 30.</p>`,
        },
        {
          title: "Exploiter les retours clients",
          html: `<h3>Collecter, analyser, agir</h3>
<p>Une enquête n'a de valeur que si elle conduit à des actions. Collecter des avis sans jamais y répondre abîme la confiance.</p>
<h3>Les sources de retours</h3>
<ul>
<li>Enquêtes courtes après un achat ou une prise en charge.</li>
<li>Réclamations et échanges avec le support.</li>
<li>Avis en ligne et réseaux sociaux.</li>
<li>Échanges directs avec les équipes en contact avec la clientèle.</li>
</ul>
<h3>La boucle de retour</h3>
<ol>
<li><strong>Collecter</strong> les avis, avec une question ouverte pour comprendre les raisons de la note.</li>
<li><strong>Analyser</strong> les causes récurrentes plutôt que les cas isolés.</li>
<li><strong>Agir</strong> sur les problèmes les plus fréquents ou les plus coûteux.</li>
<li><strong>Informer</strong> les clients de ce qui a changé grâce à eux.</li>
</ol>
<p>Pensez à recontacter les détracteurs : comprendre leur insatisfaction et leur proposer une solution peut en transformer certains en clients fidèles.</p>`,
        },
        {
          title: "Fidéliser durablement",
          html: `<h3>Fidéliser coûte moins cher qu'acquérir</h3>
<p>Il est généralement plus économique de conserver un client existant que d'en conquérir un nouveau. Un client fidèle achète plus souvent et recommande davantage.</p>
<h3>Les leviers de fidélisation</h3>
<ul>
<li><strong>La qualité constante</strong> du produit et du service : la fidélité naît de la fiabilité.</li>
<li><strong>La personnalisation</strong> : se souvenir de l'historique, appeler le client par son nom, proposer des offres adaptées.</li>
<li><strong>La proactivité</strong> : prévenir d'un retard avant que le client ne s'en plaigne.</li>
<li><strong>La reconnaissance</strong> : programme de fidélité, avantages, remerciements.</li>
<li><strong>La facilité</strong> : réduire l'effort demandé au client pour obtenir de l'aide.</li>
</ul>
<h3>Un indicateur complémentaire</h3>
<p>Le CES (Customer Effort Score) mesure l'effort ressenti pour résoudre un problème. Moins le client fournit d'effort, plus il reste fidèle.</p>
<p><strong>À retenir :</strong> un client fidèle est le meilleur ambassadeur de l'entreprise.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Comment se calcule le NPS ?",
          options: [
            { label: "Promoteurs plus passifs" },
            { label: "Pourcentage de détracteurs seul" },
            { label: "Moyenne de toutes les notes" },
            { label: "Pourcentage de promoteurs moins pourcentage de détracteurs", correct: true },
          ],
        },
        {
          statement: "Quelles notes correspondent à un promoteur dans le NPS ?",
          options: [
            { label: "9 et 10", correct: true },
            { label: "7 et 8" },
            { label: "0 à 6" },
            { label: "5 à 7" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Quels sont des leviers de fidélisation ? (plusieurs réponses)",
          options: [
            { label: "La personnalisation de la relation", correct: true },
            { label: "La proactivité, par exemple prévenir d'un retard", correct: true },
            { label: "Ne jamais répondre aux avis" },
            { label: "La réduction de l'effort demandé au client", correct: true },
          ],
        },
        vf(
          "Un NPS peut être négatif.",
          true,
          "Il varie de -100 à +100 : il est négatif quand il y a plus de détracteurs que de promoteurs.",
        ),
      ],
    },
  ],
  exam: [
    {
      statement: "Une attente émotionnelle du client consiste à :",
      options: [
        { label: "Obtenir une remise" },
        { label: "Se sentir écouté, respecté et rassuré", correct: true },
        { label: "Connaître le prix exact" },
        { label: "Recevoir un catalogue" },
      ],
    },
    {
      kind: "MULTIPLE_CHOICE",
      statement: "Quelles pratiques améliorent le premier contact ? (plusieurs réponses)",
      options: [
        { label: "Se présenter", correct: true },
        { label: "Écouter sans interrompre", correct: true },
        { label: "Ignorer le client tant qu'on est occupé" },
        { label: "Reconnaître rapidement le client qui attend", correct: true },
      ],
    },
    vf(
      "Ne promettre que ce que l'on peut tenir fait partie d'une communication claire avec le client.",
      true,
    ),
    {
      statement: "Quelle reformulation illustre la méthode de traitement d'une réclamation ?",
      options: [
        { label: "« Ce n'est pas notre faute. »" },
        { label: "« Vous devriez lire les conditions. »" },
        { label: "« Rappelez plus tard. »" },
        { label: "« Si je comprends bien, votre colis est arrivé abîmé. »", correct: true },
      ],
      explanation: "La reformulation montre que l'on a compris et valide les faits.",
    },
    {
      statement: "Un client devient insultant malgré un rappel du cadre. Que faire ?",
      options: [
        {
          label: "Mettre fin poliment à l'échange et faire intervenir un responsable",
          correct: true,
        },
        { label: "Répondre sur le même ton" },
        { label: "Lui accorder tout ce qu'il demande" },
        { label: "Continuer sans réagir" },
      ],
    },
    {
      kind: "MULTIPLE_CHOICE",
      statement: "Quelles étapes composent la boucle de retour client ? (plusieurs réponses)",
      options: [
        { label: "Collecter les avis", correct: true },
        { label: "Analyser les causes récurrentes", correct: true },
        { label: "Archiver sans y répondre" },
        { label: "Informer les clients des changements", correct: true },
      ],
    },
    {
      statement:
        "Sur 100 répondants au NPS, 60 sont promoteurs, 25 passifs et 15 détracteurs. Quel est le NPS ?",
      options: [{ label: "85" }, { label: "60" }, { label: "45", correct: true }, { label: "25" }],
      explanation: "60 % de promoteurs moins 15 % de détracteurs donnent 45.",
    },
    vf("Le CSAT mesure la satisfaction après une interaction précise.", true),
    {
      statement: "Que mesure le Customer Effort Score (CES) ?",
      options: [
        { label: "Le nombre de produits achetés" },
        {
          label: "L'effort ressenti par le client pour obtenir ce dont il a besoin",
          correct: true,
        },
        { label: "Le chiffre d'affaires par client" },
        { label: "Le temps de travail du conseiller" },
      ],
    },
  ],
};
