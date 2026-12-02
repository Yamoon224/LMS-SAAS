import { vf, type SeedCourse } from "./types";

export const TELETRAVAIL: SeedCourse = {
  title: "Travail en équipe et télétravail efficace",
  subtitle: "S'organiser, communiquer et garder la cohésion quand l'équipe travaille à distance",
  description:
    "Une formation pratique pour toute personne qui travaille, même en partie, à distance. Vous apprendrez à organiser votre espace et vos horaires, à respecter le droit à la déconnexion, à choisir les bons outils de communication et à poser des règles d'équipe. Vous verrez aussi comment entretenir la confiance et suivre les résultats sans surveiller.",
  category: "Collaboration",
  level: "beginner",
  minutes: 180,
  modules: [
    {
      title: "S'organiser pour travailler à distance",
      description:
        "Aménager son espace, structurer ses journées et préserver l'équilibre entre vie pro et vie privée.",
      minutes: 55,
      lessons: [
        {
          title: "Aménager son espace de travail",
          html: `<h3>Un lieu dédié aide à se concentrer</h3>
<p>Travailler depuis le canapé ou le lit fatigue le corps et brouille la frontière entre repos et travail. Idéalement, réservez un coin précis, même petit, que vous quittez à la fin de la journée.</p>
<h3>Les points à soigner</h3>
<ul>
<li><strong>La posture</strong> : écran à hauteur des yeux, dos soutenu, pieds posés au sol, avant-bras à l'horizontale.</li>
<li><strong>La lumière</strong> : privilégiez la lumière naturelle, placez l'écran de côté par rapport à la fenêtre pour éviter les reflets.</li>
<li><strong>Le matériel</strong> : connexion internet fiable, casque avec micro, éventuellement un clavier et une souris séparés si vous utilisez un portable.</li>
<li><strong>Le calme</strong> : prévenez votre entourage de vos plages de concentration.</li>
</ul>
<p>Pensez aussi à la continuité d'électricité et de connexion : un téléphone en partage de connexion peut dépanner lors d'une coupure.</p>
<p><strong>À retenir :</strong> un espace stable et ergonomique est un investissement en santé et en productivité.</p>`,
        },
        {
          title: "Structurer ses journées",
          html: `<h3>Sans cadre, la journée se disperse</h3>
<p>À distance, personne ne voit à quelle heure vous commencez. C'est une liberté, mais aussi un risque : travailler trop, ou se laisser happer par les distractions.</p>
<h3>Quelques routines efficaces</h3>
<ol>
<li><strong>Fixer des horaires</strong> et les partager avec l'équipe, y compris les plages où vous êtes joignable.</li>
<li><strong>Planifier la veille ou le matin</strong> les trois priorités de la journée.</li>
<li><strong>Travailler par blocs</strong> de 45 à 90 minutes, notifications coupées, suivis de courtes pauses.</li>
<li><strong>Prendre une vraie pause déjeuner</strong>, loin de l'écran.</li>
<li><strong>Clore la journée</strong> par un bilan : ce qui est fait, ce qui reste, la priorité du lendemain.</li>
</ol>
<blockquote>Un rituel de début et de fin de journée, comme s'habiller ou marcher dix minutes, aide le cerveau à passer en mode travail puis en mode repos.</blockquote>
<p>Ajustez ensuite selon votre rythme : certains sont plus efficaces le matin, d'autres en fin de journée.</p>`,
        },
        {
          title: "Droit à la déconnexion et équilibre",
          html: `<h3>Le droit à la déconnexion</h3>
<p>En France, le droit à la déconnexion a été introduit par la loi du 8 août 2016. Il désigne le droit pour le salarié de ne pas être contraint de répondre à des sollicitations professionnelles (e-mails, appels, messages) en dehors de son temps de travail. Les entreprises doivent en définir les modalités lors de la négociation sur la qualité de vie au travail, ou, à défaut, par une charte.</p>
<h3>Les repères à connaître</h3>
<ul>
<li>Le repos quotidien minimal est de <strong>11 heures consécutives</strong>.</li>
<li>Une pause d'au moins 20 minutes est obligatoire dès que le temps de travail atteint 6 heures.</li>
</ul>
<h3>Bonnes pratiques</h3>
<ul>
<li>Désactiver les notifications professionnelles le soir et le week-end.</li>
<li>Programmer l'envoi des messages non urgents à l'heure ouvrée.</li>
<li>Utiliser un statut « indisponible » clair.</li>
</ul>
<p><strong>À retenir :</strong> se déconnecter protège la santé et la qualité du travail, et c'est aussi un exemple à donner à l'équipe.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Quelle disposition favorise une bonne posture devant un ordinateur ?",
          options: [
            { label: "Écran bas, posé sur les genoux" },
            { label: "Travailler allongé dans le lit" },
            { label: "Écran à hauteur des yeux et dos soutenu", correct: true },
            { label: "Écran placé face à une fenêtre ensoleillée" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement:
            "Quelles pratiques aident à structurer sa journée à distance ? (plusieurs réponses)",
          options: [
            { label: "Définir ses trois priorités du jour", correct: true },
            { label: "Travailler par blocs avec des pauses", correct: true },
            { label: "Garder toutes les notifications actives en permanence" },
            { label: "Faire un bilan de fin de journée", correct: true },
          ],
        },
        {
          statement: "Quel est le repos quotidien minimal prévu par le droit du travail français ?",
          options: [
            { label: "8 heures consécutives" },
            { label: "9 heures consécutives" },
            { label: "10 heures non consécutives" },
            { label: "11 heures consécutives", correct: true },
          ],
        },
        vf(
          "Le droit à la déconnexion permet de ne pas répondre aux sollicitations professionnelles en dehors du temps de travail.",
          true,
        ),
      ],
    },
    {
      title: "Communiquer et collaborer avec les bons outils",
      description:
        "Choisir le bon canal, réussir ses visioconférences et partager l'information sans perdre le fil.",
      minutes: 65,
      lessons: [
        {
          title: "Choisir le bon canal de communication",
          html: `<h3>Synchrone ou asynchrone ?</h3>
<p>La communication <strong>synchrone</strong> a lieu en direct (appel, visioconférence). La communication <strong>asynchrone</strong> n'exige pas de réponse immédiate (e-mail, message, document commenté). À distance, l'asynchrone est précieux : il respecte les fuseaux horaires et la concentration.</p>
<h3>Quel outil pour quel besoin ?</h3>
<ul>
<li><strong>Messagerie instantanée</strong> : questions rapides, coordination du quotidien.</li>
<li><strong>E-mail</strong> : messages formels, externes, avec trace durable.</li>
<li><strong>Visioconférence</strong> : sujets complexes, décisions, échanges sensibles, ateliers.</li>
<li><strong>Appel téléphonique</strong> : urgence, ou quand la connexion est faible.</li>
<li><strong>Document partagé</strong> : construire à plusieurs un même contenu.</li>
</ul>
<p>Un message clair contient le contexte, la demande précise et l'échéance. Évitez de traiter un désaccord par messages écrits : le ton se perd facilement, un appel est plus sûr.</p>
<p><strong>À retenir :</strong> choisissez le canal selon l'urgence et la complexité, pas selon l'habitude.</p>`,
        },
        {
          title: "Réussir ses visioconférences",
          html: `<h3>Avant</h3>
<ul>
<li>Envoyer un ordre du jour et préciser l'objectif : informer, décider ou travailler ensemble.</li>
<li>Limiter les invités à ceux qui sont réellement concernés.</li>
<li>Tester son micro, sa caméra et sa connexion quelques minutes avant.</li>
</ul>
<h3>Pendant</h3>
<ol>
<li>Commencer à l'heure et rappeler l'objectif.</li>
<li>Couper son micro quand on ne parle pas, pour limiter le bruit de fond.</li>
<li>Allumer la caméra quand c'est possible, surtout pour les échanges à fort enjeu relationnel.</li>
<li>Donner la parole à chacun, par exemple en faisant un tour de table.</li>
<li>Désigner un animateur et une personne qui prend des notes.</li>
</ol>
<h3>Après</h3>
<p>Envoyer un compte rendu bref avec les décisions et les actions : qui fait quoi, pour quand. Si une réunion n'a pas d'objectif clair, remplacez-la par un message écrit.</p>
<blockquote>Une visioconférence prolongée fatigue : prévoyez des pauses au-delà d'une heure.</blockquote>`,
        },
        {
          title: "Documents partagés et règles d'équipe",
          html: `<h3>Une seule version de la vérité</h3>
<p>Envoyer des pièces jointes en boucle crée des versions contradictoires. Un document stocké en ligne (suite bureautique collaborative, espace de stockage partagé) permet de travailler à plusieurs, de commenter et de consulter l'historique des modifications.</p>
<h3>Bonnes pratiques</h3>
<ul>
<li>Nommer les fichiers de façon claire et homogène, par exemple « 2026-03_Rapport_ventes_v2 ».</li>
<li>Organiser les dossiers selon une arborescence connue de tous.</li>
<li>Gérer les droits d'accès : lecture, commentaire, modification.</li>
<li>Ne pas partager de données sensibles sur des outils non validés par l'entreprise.</li>
</ul>
<h3>Rédiger une charte d'équipe</h3>
<p>Mettez par écrit quelques règles simples :</p>
<ol>
<li>les plages de disponibilité et les délais de réponse attendus ;</li>
<li>le canal à utiliser selon l'urgence ;</li>
<li>les rituels (point quotidien court, réunion hebdomadaire) ;</li>
<li>le lieu où se trouve chaque information.</li>
</ol>`,
        },
      ],
      quiz: [
        {
          statement:
            "Quel canal est le plus adapté pour traiter un désaccord délicat avec un collègue ?",
          options: [
            { label: "Un échange par appel ou visioconférence", correct: true },
            { label: "Une longue chaîne de messages écrits" },
            { label: "Un message envoyé à toute l'équipe" },
            { label: "Un message tard le soir" },
          ],
          explanation: "Le ton se perd facilement à l'écrit ; la voix limite les malentendus.",
        },
        {
          statement: "Qu'appelle-t-on communication asynchrone ?",
          options: [
            { label: "Un échange qui exige une réponse immédiate" },
            { label: "Un échange qui n'exige pas de réponse immédiate", correct: true },
            { label: "Une réunion en présentiel" },
            { label: "Un appel d'urgence" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement:
            "Quelles bonnes pratiques s'appliquent à une visioconférence ? (plusieurs réponses)",
          options: [
            { label: "Envoyer un ordre du jour à l'avance", correct: true },
            { label: "Couper son micro quand on ne parle pas", correct: true },
            { label: "Inviter toute l'entreprise par précaution" },
            { label: "Envoyer un compte rendu avec les actions", correct: true },
          ],
        },
        vf(
          "Envoyer de nombreuses pièces jointes est le meilleur moyen d'éviter les versions contradictoires d'un document.",
          false,
          "Un document partagé en ligne garde une seule version à jour.",
        ),
      ],
    },
    {
      title: "Cohésion, confiance et suivi des résultats",
      description:
        "Entretenir le lien social, instaurer la confiance et piloter par les résultats plutôt que par la surveillance.",
      minutes: 60,
      lessons: [
        {
          title: "Maintenir le lien et la cohésion",
          html: `<h3>L'isolement est le risque principal</h3>
<p>À distance, les échanges informels de couloir disparaissent. Sans les remplacer, l'équipe perd peu à peu le sentiment d'appartenance, et certains collaborateurs se sentent isolés.</p>
<h3>Des rituels simples</h3>
<ul>
<li><strong>Un point quotidien court</strong> (10 à 15 minutes) : ce que je fais aujourd'hui, ce qui me bloque.</li>
<li><strong>Un tour de météo</strong> en début de réunion : chacun dit en une phrase comment il va.</li>
<li><strong>Un canal informel</strong> pour partager actualités, photos ou bonnes nouvelles.</li>
<li><strong>Des moments conviviaux</strong> en ligne, comme un café virtuel, sans objectif de travail.</li>
<li><strong>Des rencontres physiques</strong> régulières quand c'est possible : un séminaire ou une journée d'équipe.</li>
</ul>
<h3>Intégrer les nouveaux</h3>
<p>Désignez un référent, organisez des échanges individuels avec chaque membre de l'équipe et documentez les usages.</p>
<p><strong>À retenir :</strong> la cohésion se construit volontairement, elle ne se fait plus spontanément.</p>`,
        },
        {
          title: "Construire la confiance à distance",
          html: `<h3>La confiance repose sur la fiabilité</h3>
<p>Quand on ne se voit pas, la confiance se construit par des actes visibles : tenir ses engagements, prévenir tôt d'un retard, répondre dans les délais convenus, reconnaître ses erreurs.</p>
<h3>Ce qui la renforce</h3>
<ul>
<li><strong>La transparence</strong> : partager l'avancement, les difficultés et les décisions.</li>
<li><strong>La clarté</strong> : rôles, objectifs et priorités connus de tous.</li>
<li><strong>La bienveillance</strong> : supposer une intention positive, poser la question avant de juger un message jugé sec.</li>
<li><strong>La reconnaissance</strong> : remercier et valoriser les contributions, y compris publiquement.</li>
</ul>
<h3>Ce qui l'abîme</h3>
<ul>
<li>Le contrôle excessif et la surveillance permanente.</li>
<li>Les messages ambigus sans suite.</li>
<li>L'information gardée pour soi.</li>
</ul>
<blockquote>Le manager qui contrôle les heures de connexion mesure la présence, pas le travail accompli.</blockquote>
<p>Un manager qui fait confiance obtient en retour de l'engagement et de l'initiative.</p>`,
        },
        {
          title: "Piloter par les résultats",
          html: `<h3>Mesurer ce qui est produit</h3>
<p>À distance, le temps passé devant l'écran n'indique rien sur la valeur du travail. Le pilotage par les résultats consiste à convenir d'objectifs clairs puis à évaluer ce qui est livré.</p>
<h3>Mettre en place le suivi</h3>
<ol>
<li><strong>Définir des objectifs précis</strong> : résultat attendu, qualité, échéance. La méthode SMART aide à les formuler.</li>
<li><strong>Découper en jalons</strong> pour repérer tôt les écarts.</li>
<li><strong>Rendre le travail visible</strong> grâce à un tableau de tâches partagé (à faire, en cours, terminé).</li>
<li><strong>Organiser des entretiens individuels réguliers</strong> : avancement, difficultés, charge, développement.</li>
<li><strong>Donner un retour rapide</strong> et factuel, positif comme correctif.</li>
</ol>
<h3>Veiller à la charge de travail</h3>
<p>Interrogez-vous sur les signes de surcharge ou de fatigue : messages tardifs, baisse de qualité, retrait. Le télétravailleur motivé a tendance à trop travailler.</p>
<p><strong>À retenir :</strong> on suit les résultats et le bien-être, pas la présence.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Quel est un risque majeur du travail à distance pour une équipe ?",
          options: [
            { label: "Une hausse automatique de la cohésion" },
            { label: "L'isolement et la perte du lien informel", correct: true },
            { label: "L'obligation de se rencontrer chaque jour" },
            { label: "L'impossibilité d'utiliser l'écrit" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement:
            "Qu'est-ce qui renforce la confiance au sein d'une équipe à distance ? (plusieurs réponses)",
          options: [
            { label: "Tenir ses engagements", correct: true },
            { label: "Surveiller les heures de connexion de chacun" },
            { label: "Partager l'avancement et les difficultés", correct: true },
            { label: "Reconnaître et remercier les contributions", correct: true },
          ],
        },
        {
          statement:
            "Quel indicateur reflète le mieux le travail réel d'un collaborateur à distance ?",
          options: [
            { label: "Le nombre d'heures de connexion" },
            { label: "Le nombre d'e-mails envoyés" },
            { label: "La rapidité à répondre aux messages" },
            { label: "Les résultats livrés par rapport aux objectifs", correct: true },
          ],
        },
        vf("Un rituel quotidien court peut aider une équipe à distance à rester coordonnée.", true),
      ],
    },
  ],
  exam: [
    {
      statement: "Pourquoi est-il utile de disposer d'un espace de travail dédié ?",
      options: [
        {
          label:
            "Cela permet de séparer le temps de travail du temps de repos et protège la posture",
          correct: true,
        },
        { label: "Cela dispense de respecter des horaires" },
        { label: "Cela interdit de faire des pauses" },
        { label: "Cela évite d'utiliser la visioconférence" },
      ],
    },
    {
      statement:
        "À partir de quelle durée de travail une pause d'au moins 20 minutes est-elle obligatoire en France ?",
      options: [
        { label: "4 heures" },
        { label: "5 heures" },
        { label: "6 heures", correct: true },
        { label: "8 heures" },
      ],
    },
    vf(
      "Le droit à la déconnexion concerne les sollicitations professionnelles en dehors du temps de travail.",
      true,
    ),
    {
      kind: "MULTIPLE_CHOICE",
      statement: "Quelles actions aident à se déconnecter le soir ? (plusieurs réponses)",
      options: [
        { label: "Désactiver les notifications professionnelles", correct: true },
        { label: "Programmer l'envoi des messages non urgents à l'heure ouvrée", correct: true },
        { label: "Répondre à tous les messages dès réception" },
        { label: "Afficher un statut indisponible", correct: true },
      ],
    },
    {
      statement: "Quel canal choisir pour poser une question rapide et non urgente à un collègue ?",
      options: [
        { label: "Une visioconférence de 1 heure" },
        { label: "Un courrier postal" },
        { label: "La messagerie instantanée", correct: true },
        { label: "Une réunion avec toute l'équipe" },
      ],
    },
    {
      statement: "Que doit contenir en priorité un compte rendu de réunion ?",
      options: [
        { label: "Les décisions et les actions : qui fait quoi, pour quand", correct: true },
        { label: "La liste de tout ce qui a été dit, mot à mot" },
        { label: "Les erreurs des participants" },
        { label: "Uniquement la date de la réunion" },
      ],
    },
    {
      statement: "Quel avantage principal offre un document partagé en ligne ?",
      options: [
        { label: "Il évite d'avoir à nommer les fichiers" },
        {
          label: "Il permet de travailler à plusieurs sur une seule version à jour",
          correct: true,
        },
        { label: "Il supprime toute gestion des droits d'accès" },
        { label: "Il oblige à se réunir en personne" },
      ],
    },
    {
      statement: "Quel est le meilleur moyen de suivre le travail d'un collaborateur à distance ?",
      options: [
        { label: "Vérifier en continu qu'il est connecté" },
        {
          label: "Convenir d'objectifs clairs, de jalons et d'entretiens réguliers",
          correct: true,
        },
        { label: "Lui envoyer des messages toutes les heures" },
        { label: "Ne jamais échanger avec lui" },
      ],
    },
    vf(
      "Dans une équipe à distance, la cohésion se construit sans effort et n'a pas besoin de rituels.",
      false,
      "Sans les échanges de couloir, il faut organiser volontairement des moments de lien.",
    ),
  ],
};
