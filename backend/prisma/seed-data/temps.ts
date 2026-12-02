import { vf, type SeedCourse } from "./types";

export const TEMPS: SeedCourse = {
  title: "Gestion du temps et productivité",
  subtitle: "Prioriser, s'organiser et rester concentré pour faire plus avec moins de stress",
  description:
    "Apprenez à faire le point sur l'utilisation de votre temps, à prioriser avec la matrice d'Eisenhower, à planifier votre semaine et à protéger votre concentration grâce à des méthodes simples comme la règle des 2 minutes ou la technique Pomodoro. Une formation courte et très pratique, utilisable dès le lendemain.",
  category: "Productivité",
  level: "beginner",
  minutes: 210,
  modules: [
    {
      title: "Comprendre son rapport au temps",
      description:
        "Faire le point sur ses habitudes, repérer les voleurs de temps et appliquer la loi de Pareto.",
      minutes: 65,
      lessons: [
        {
          title: "Faire le point sur son emploi du temps",
          html: `<h3>Mesurer avant d'améliorer</h3>
<p>Nous avons tous l'impression de manquer de temps, mais nous estimons rarement avec justesse où il passe. La première étape consiste à observer.</p>
<h3>Exercice : le journal de bord</h3>
<ol>
<li>Pendant cinq jours, notez vos activités par tranches de 30 minutes (réunions, e-mails, travail de fond, déplacements, pauses).</li>
<li>Classez-les en catégories : tâches à forte valeur, tâches courantes, interruptions, pertes de temps.</li>
<li>Calculez le pourcentage de votre temps consacré à chaque catégorie.</li>
<li>Repérez vos pics d'énergie : à quel moment êtes-vous le plus concentré ?</li>
</ol>
<h3>Ce que l'on découvre souvent</h3>
<ul>
<li>Beaucoup de temps passé en réactivité (e-mails, messages, demandes imprévues).</li>
<li>Peu de plages protégées pour le travail de fond.</li>
<li>Des tâches répétées qui pourraient être simplifiées ou déléguées.</li>
</ul>
<p><strong>À retenir :</strong> on ne gère pas le temps, on gère ses priorités et ses comportements dans le temps disponible.</p>`,
        },
        {
          title: "Les voleurs de temps",
          html: `<h3>Ce qui grignote vos journées</h3>
<p>Un voleur de temps est une activité qui consomme du temps sans produire de valeur proportionnelle. Les plus fréquents :</p>
<ul>
<li><strong>Les interruptions</strong> : collègues, appels, notifications.</li>
<li><strong>Les réunions mal préparées</strong> sans objectif ni ordre du jour.</li>
<li><strong>Les e-mails consultés en continu</strong>, qui fragmentent l'attention.</li>
<li><strong>Le perfectionnisme</strong> : passer deux heures sur un détail qui n'en vaut que dix minutes.</li>
<li><strong>La procrastination</strong> : repousser les tâches difficiles et se réfugier dans des tâches faciles.</li>
<li><strong>Le désordre</strong> : chercher un document ou une information.</li>
<li><strong>La difficulté à dire non</strong> : accepter toutes les demandes.</li>
</ul>
<h3>Que faire ?</h3>
<ol>
<li>Identifier vos trois principaux voleurs de temps grâce à votre journal de bord.</li>
<li>Choisir une action simple pour chacun (couper les notifications, limiter les e-mails à trois plages par jour, bloquer une heure sans interruption).</li>
<li>Tester pendant deux semaines puis ajuster.</li>
</ol>`,
        },
        {
          title: "La loi de Pareto (80/20)",
          html: `<h3>Peu de causes, beaucoup d'effets</h3>
<p>L'économiste Vilfredo Pareto a observé qu'environ 80 % des effets proviennent de 20 % des causes. Appliquée à la gestion du temps, cette règle est un repère : <strong>une petite partie de vos activités produit l'essentiel de vos résultats</strong>.</p>
<p>Ce ratio n'est pas une loi exacte, mais il aide à se poser les bonnes questions.</p>
<h3>Exemples</h3>
<ul>
<li>20 % des clients génèrent environ 80 % du chiffre d'affaires.</li>
<li>20 % des tâches contribuent à 80 % des résultats d'un projet.</li>
</ul>
<h3>Comment l'utiliser</h3>
<ol>
<li>Listez vos tâches et activités de la semaine.</li>
<li>Repérez les 20 % qui apportent le plus de valeur (clients clés, projets prioritaires, actions à fort impact).</li>
<li>Protégez-les : planifiez-les aux moments où vous êtes le plus efficace.</li>
<li>Réduisez, regroupez ou déléguez les activités à faible valeur.</li>
</ol>
<p><strong>Question à se poser chaque matin :</strong> « Quelle est l'activité qui, si je la réalise aujourd'hui, aura le plus d'impact ? »</p>`,
        },
      ],
      quiz: [
        {
          statement: "Quelle est la première étape pour mieux gérer son temps ?",
          options: [
            { label: "Observer et mesurer comment on l'utilise", correct: true },
            { label: "Acheter un nouvel agenda" },
            { label: "Travailler plus tard le soir" },
            { label: "Refuser toutes les réunions" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Lesquels sont des voleurs de temps fréquents ? (plusieurs réponses)",
          options: [
            { label: "Les interruptions et notifications", correct: true },
            { label: "Les réunions sans objectif", correct: true },
            { label: "Le travail de fond planifié et protégé" },
            { label: "La procrastination", correct: true },
          ],
        },
        {
          statement:
            "Selon la loi de Pareto appliquée au temps, qu'est-ce qui produit l'essentiel des résultats ?",
          options: [
            { label: "Environ 20 % des activités", correct: true },
            { label: "Toutes les activités à parts égales" },
            { label: "Les tâches les plus faciles" },
            { label: "Les tâches urgentes uniquement" },
          ],
        },
        vf(
          "On ne peut pas « gérer le temps » en lui-même : on gère surtout ses priorités et ses comportements.",
          true,
        ),
      ],
    },
    {
      title: "Organiser et prioriser",
      description:
        "Trier avec la matrice d'Eisenhower, planifier sa semaine et tenir une liste de tâches efficace.",
      minutes: 70,
      lessons: [
        {
          title: "La matrice d'Eisenhower",
          html: `<h3>Urgent n'est pas toujours important</h3>
<p>La matrice d'Eisenhower classe les tâches selon deux critères : l'<strong>urgence</strong> (une échéance proche) et l'<strong>importance</strong> (la contribution à vos objectifs).</p>
<ol>
<li><strong>Important et urgent</strong> : à faire immédiatement (crise, échéance proche, problème client).</li>
<li><strong>Important mais non urgent</strong> : à planifier (préparation, formation, relations clés, prévention). C'est la zone qui construit les résultats à long terme.</li>
<li><strong>Urgent mais peu important</strong> : à déléguer ou à traiter rapidement (certains appels, demandes d'autrui).</li>
<li><strong>Ni urgent ni important</strong> : à limiter ou supprimer (navigation sans but, tâches inutiles).</li>
</ol>
<h3>Le piège</h3>
<p>Beaucoup de personnes vivent dans l'urgence et négligent les tâches importantes mais non urgentes, qui deviennent ensuite des urgences. Réservez chaque semaine des plages pour cette catégorie.</p>
<p><strong>Exercice :</strong> triez vos dix prochaines tâches dans les quatre cases. Qu'est-ce qui se trouve dans la deuxième case ? L'avez-vous planifié ?</p>`,
        },
        {
          title: "Planifier sa semaine",
          html: `<h3>Un agenda qui reflète vos priorités</h3>
<p>Un agenda ne sert pas qu'à noter les réunions : il doit contenir les plages de travail sur vos priorités.</p>
<h3>La méthode en cinq étapes</h3>
<ol>
<li><strong>Lister</strong> les objectifs et tâches importantes de la semaine (trois à cinq priorités).</li>
<li><strong>Bloquer</strong> d'abord les engagements fixes (réunions, rendez-vous, déplacements).</li>
<li><strong>Planifier</strong> les tâches importantes aux moments où votre énergie est la meilleure.</li>
<li><strong>Prévoir une marge</strong> d'environ 20 à 30 % du temps pour les imprévus.</li>
<li><strong>Faire un bilan</strong> le vendredi : ce qui a été fait, ce qui est reporté et pourquoi.</li>
</ol>
<h3>Bonnes pratiques</h3>
<ul>
<li>Estimer honnêtement la durée de chaque tâche (on la sous-estime souvent).</li>
<li>Regrouper les tâches similaires : e-mails, appels, démarches administratives.</li>
<li>Faire une courte revue chaque matin (10 minutes) pour ajuster la journée.</li>
</ul>`,
        },
        {
          title: "Tenir une liste de tâches efficace",
          html: `<h3>Sortir les tâches de sa tête</h3>
<p>Garder ses engagements en mémoire crée de la charge mentale. Une liste unique, tenue à jour, libère l'esprit.</p>
<h3>Les règles d'une bonne liste</h3>
<ul>
<li><strong>Un seul endroit</strong> : carnet, application ou agenda, mais pas dix supports.</li>
<li><strong>Des actions concrètes</strong> commençant par un verbe : « Envoyer le devis à M. Diallo » plutôt que « Devis ».</li>
<li><strong>Découper</strong> les grosses tâches en étapes de moins de deux heures.</li>
<li><strong>Prioriser</strong> : trois tâches clés par jour au maximum.</li>
</ul>
<h3>La règle des 2 minutes</h3>
<p>Si une tâche prend moins de deux minutes, faites-la immédiatement plutôt que de la noter : le coût de la gestion dépasse celui de l'exécution. Au-delà, notez-la, planifiez-la ou déléguez-la.</p>
<h3>Faire la revue</h3>
<p>Chaque jour, cochez ce qui est fait et reportez le reste en connaissance de cause. Une tâche reportée cinq fois doit être redéfinie, déléguée ou abandonnée.</p>`,
        },
      ],
      quiz: [
        {
          statement:
            "Dans la matrice d'Eisenhower, que faire d'une tâche importante mais non urgente ?",
          options: [
            { label: "La planifier", correct: true },
            { label: "La supprimer" },
            { label: "La déléguer systématiquement" },
            { label: "L'ignorer jusqu'à ce qu'elle devienne urgente" },
          ],
        },
        {
          statement:
            "Quelle marge de temps est recommandée dans un planning hebdomadaire pour les imprévus ?",
          options: [
            { label: "Aucune" },
            { label: "Environ 20 à 30 %", correct: true },
            { label: "Environ 90 %" },
            { label: "Une journée entière chaque jour" },
          ],
        },
        {
          statement: "Que dit la règle des 2 minutes ?",
          options: [
            { label: "Une tâche de moins de 2 minutes se fait tout de suite", correct: true },
            { label: "Il faut travailler au maximum 2 minutes d'affilée" },
            { label: "Toute tâche doit être planifiée 2 minutes à l'avance" },
            { label: "Les réunions durent 2 minutes" },
          ],
        },
        vf("Une bonne tâche dans une liste commence par un verbe d'action.", true),
      ],
    },
    {
      title: "Rester concentré",
      description:
        "Travailler en profondeur, maîtriser les sollicitations et préserver son énergie.",
      minutes: 75,
      lessons: [
        {
          title: "La technique Pomodoro",
          html: `<h3>Travailler par séquences courtes</h3>
<p>La technique Pomodoro, créée par Francesco Cirillo, consiste à alterner des périodes de travail intense et de courtes pauses.</p>
<h3>Le principe</h3>
<ol>
<li>Choisissez une tâche précise.</li>
<li>Réglez un minuteur sur <strong>25 minutes</strong> et travaillez sans interruption.</li>
<li>À la sonnerie, faites une <strong>pause de 5 minutes</strong> (marchez, respirez, buvez).</li>
<li>Après quatre séquences, prenez une <strong>pause plus longue</strong> de 15 à 30 minutes.</li>
</ol>
<h3>Pourquoi ça marche</h3>
<ul>
<li>Un temps limité réduit la procrastination : « je commence pour 25 minutes ».</li>
<li>Les pauses régulières préservent l'attention.</li>
<li>Le comptage des séquences permet d'estimer le temps nécessaire aux tâches.</li>
</ul>
<h3>Conseils</h3>
<p>Notez les distractions qui surviennent pendant une séquence et traitez-les après. Ajustez la durée (par exemple 45 minutes de travail, 10 minutes de pause) si 25 minutes vous paraissent trop courtes.</p>`,
        },
        {
          title: "Maîtriser les sollicitations",
          html: `<h3>Protéger son attention</h3>
<p>Chaque interruption coûte plus que sa durée : il faut ensuite plusieurs minutes pour retrouver sa concentration. Réduire les sollicitations est donc un gain de temps réel.</p>
<h3>Les e-mails et les messages</h3>
<ul>
<li>Désactiver les notifications et consulter la messagerie à des moments fixes (par exemple trois fois par jour).</li>
<li>Traiter chaque message une seule fois : répondre, déléguer, planifier ou archiver.</li>
<li>Utiliser des dossiers ou des étiquettes simples.</li>
</ul>
<h3>Les collègues et les demandes</h3>
<ul>
<li>Définir des plages sans interruption et les signaler à l'équipe.</li>
<li>Apprendre à dire non avec respect : « Je ne suis pas disponible maintenant, je peux te répondre à 15 h. »</li>
<li>Proposer une alternative plutôt qu'un refus sec : déléguer, reporter, réduire la demande.</li>
</ul>
<h3>L'environnement</h3>
<p>Rangez votre espace de travail, éloignez le téléphone et gardez sous la main uniquement ce dont vous avez besoin pour la tâche en cours.</p>`,
        },
        {
          title: "Énergie, pauses et équilibre",
          html: `<h3>Gérer son énergie autant que son temps</h3>
<p>Deux heures de travail à un moment de forte énergie valent souvent plus que quatre heures de fatigue. La productivité durable repose sur le repos, l'alimentation et l'équilibre de vie.</p>
<h3>Les fondamentaux</h3>
<ul>
<li><strong>Le sommeil</strong> : sept à huit heures pour la plupart des adultes.</li>
<li><strong>L'activité physique</strong> : même une marche de 20 minutes améliore la concentration.</li>
<li><strong>L'hydratation et l'alimentation</strong> : éviter les repas lourds avant un travail exigeant.</li>
<li><strong>Les pauses</strong> : s'éloigner de l'écran toutes les heures environ.</li>
</ul>
<h3>Rythmes et organisation</h3>
<ol>
<li>Identifier ses heures de pic d'énergie et y placer le travail exigeant.</li>
<li>Réserver les moments de baisse aux tâches simples (administratif, e-mails).</li>
<li>Définir des horaires de fin de journée et s'y tenir autant que possible.</li>
</ol>
<h3>Prévenir l'épuisement</h3>
<p>Fatigue persistante, irritabilité, perte de motivation : ce sont des signaux d'alerte. Parlez-en à votre manager ou à un professionnel de santé. Prendre soin de soi n'est pas du temps perdu, c'est la condition de la performance.</p>`,
        },
      ],
      quiz: [
        {
          statement:
            "Dans la technique Pomodoro classique, quelle est la durée d'une séquence de travail ?",
          options: [
            { label: "5 minutes" },
            { label: "25 minutes", correct: true },
            { label: "2 heures" },
            { label: "10 secondes" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Quelles pratiques aident à limiter les sollicitations ? (plusieurs réponses)",
          options: [
            { label: "Désactiver les notifications", correct: true },
            { label: "Consulter les e-mails à des horaires fixes", correct: true },
            { label: "Répondre immédiatement à chaque message" },
            { label: "Définir des plages sans interruption", correct: true },
          ],
        },
        {
          statement: "Où est-il préférable de placer le travail exigeant ?",
          options: [
            { label: "Pendant ses heures de pic d'énergie", correct: true },
            { label: "Toujours en fin de journée" },
            { label: "Pendant les pauses" },
            { label: "Peu importe, l'énergie ne compte pas" },
          ],
        },
        vf(
          "Prendre des pauses régulières est une perte de temps qui réduit la productivité.",
          false,
          "Les pauses préservent l'attention et l'énergie sur la durée.",
        ),
      ],
    },
  ],
  exam: [
    {
      statement: "Pourquoi tenir un journal de bord de son temps pendant quelques jours ?",
      options: [
        { label: "Pour mesurer réellement où passe son temps", correct: true },
        { label: "Pour justifier ses retards" },
        { label: "Pour remplacer l'agenda" },
        { label: "Pour contrôler ses collègues" },
      ],
    },
    {
      kind: "MULTIPLE_CHOICE",
      statement: "Quels éléments font partie des voleurs de temps ? (plusieurs réponses)",
      options: [
        { label: "Les interruptions répétées", correct: true },
        { label: "Le perfectionnisme excessif", correct: true },
        { label: "Une planification hebdomadaire" },
        { label: "La difficulté à dire non", correct: true },
      ],
    },
    {
      statement: "Que cherche à identifier la loi de Pareto dans la gestion du temps ?",
      options: [
        { label: "Les quelques activités qui produisent l'essentiel des résultats", correct: true },
        { label: "Les tâches les plus longues" },
        { label: "Les tâches les plus faciles" },
        { label: "Les tâches à déléguer à tout prix" },
      ],
    },
    {
      statement:
        "Dans la matrice d'Eisenhower, quelle catégorie construit les résultats à long terme ?",
      options: [
        { label: "Important mais non urgent", correct: true },
        { label: "Urgent mais peu important" },
        { label: "Ni urgent ni important" },
        { label: "Important et urgent uniquement" },
      ],
    },
    vf(
      "Il est conseillé de remplir son planning à 100 % sans aucune marge.",
      false,
      "Prévoir 20 à 30 % de marge permet d'absorber les imprévus.",
    ),
    {
      statement: "Une tâche qui prend moins de deux minutes doit être :",
      options: [
        { label: "Faite immédiatement", correct: true },
        { label: "Planifiée la semaine suivante" },
        { label: "Déléguée systématiquement" },
        { label: "Ignorée" },
      ],
    },
    {
      statement:
        "Combien de séquences de travail précèdent la pause longue dans la technique Pomodoro ?",
      options: [
        { label: "Quatre", correct: true },
        { label: "Une" },
        { label: "Dix" },
        { label: "Aucune" },
      ],
    },
    {
      statement:
        "Quelle réponse est la plus adaptée à une sollicitation pendant une plage de concentration ?",
      options: [
        { label: "« Je ne suis pas disponible maintenant, je te réponds à 15 h. »", correct: true },
        { label: "Ignorer la personne sans explication" },
        { label: "Tout arrêter immédiatement" },
        { label: "Se mettre en colère" },
      ],
    },
    vf(
      "La gestion de l'énergie (sommeil, pauses, activité physique) contribue à la productivité.",
      true,
    ),
  ],
};
