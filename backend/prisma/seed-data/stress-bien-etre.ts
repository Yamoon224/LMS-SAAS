import { vf, type SeedCourse } from "./types";

export const STRESS_BIEN_ETRE: SeedCourse = {
  title: "Gestion du stress et bien-être au travail",
  subtitle: "Reconnaître le stress, le réguler au quotidien et prévenir l'épuisement professionnel",
  description:
    "Une formation accessible à tous pour comprendre les mécanismes du stress et repérer ses signaux d'alerte. Vous y apprendrez des techniques de régulation simples (respiration, pauses, hygiène de vie), puis des moyens de prévenir l'épuisement en aménageant votre environnement et l'équilibre entre vie professionnelle et vie personnelle.",
  category: "Bien-être",
  level: "beginner",
  minutes: 210,
  modules: [
    {
      title: "Comprendre le stress",
      description:
        "Définir le stress, connaître ses mécanismes et repérer ses signaux d'alerte et ses sources au travail.",
      minutes: 70,
      lessons: [
        {
          title: "Qu'est-ce que le stress ?",
          html: `<h3>Une réaction d'adaptation</h3>
<p>Le stress est la réponse de l'organisme à une situation perçue comme une menace ou un défi. Face à elle, le corps libère de l'<strong>adrénaline</strong> et du <strong>cortisol</strong> : le cœur s'accélère, les muscles se tendent, l'attention se focalise. Cette réaction est utile à court terme.</p>
<h3>Stress positif et stress négatif</h3>
<ul>
<li><strong>L'eustress</strong> : un stress modéré et temporaire qui stimule, par exemple avant une présentation importante.</li>
<li><strong>Le distress</strong> : un stress intense ou prolongé qui dépasse nos ressources et finit par nuire à la santé.</li>
</ul>
<h3>Les trois phases de Selye</h3>
<p>Hans Selye a décrit le syndrome général d'adaptation :</p>
<ol>
<li><strong>L'alarme</strong> : mobilisation immédiate de l'organisme.</li>
<li><strong>La résistance</strong> : le corps tente de s'adapter à la pression qui dure.</li>
<li><strong>L'épuisement</strong> : les ressources s'amenuisent, les troubles apparaissent.</li>
</ol>
<p><strong>À retenir :</strong> le problème n'est pas le stress en soi, mais sa durée et son intensité sans temps de récupération.</p>`,
        },
        {
          title: "Reconnaître les signaux d'alerte",
          html: `<h3>Le stress s'exprime à plusieurs niveaux</h3>
<p>Repérer tôt les signaux permet d'agir avant que la situation ne s'aggrave. Chacun réagit différemment, mais les manifestations se regroupent en quatre familles.</p>
<ul>
<li><strong>Physiques</strong> : maux de tête, tensions dans la nuque et les épaules, troubles digestifs, palpitations, fatigue persistante.</li>
<li><strong>Émotionnels</strong> : irritabilité, anxiété, sensibilité excessive, sentiment d'être débordé.</li>
<li><strong>Cognitifs</strong> : difficultés de concentration, oublis, pensées qui tournent en boucle, difficulté à décider.</li>
<li><strong>Comportementaux</strong> : troubles du sommeil, isolement, retards, consommation accrue de café, de tabac ou d'alcool.</li>
</ul>
<blockquote>Un signal isolé n'est pas alarmant. C'est la répétition et la durée qui doivent alerter.</blockquote>
<p><strong>Exercice :</strong> notez pendant une semaine, chaque soir, votre niveau de stress de 0 à 10 et les trois signaux les plus présents. Vous identifierez vos signaux personnels et vos moments critiques.</p>`,
        },
        {
          title: "Les sources de stress au travail",
          html: `<h3>Des facteurs liés au travail, pas seulement à la personne</h3>
<p>Le stress professionnel naît souvent d'un déséquilibre entre les exigences du poste et les ressources dont on dispose. Le modèle de Karasek montre qu'une forte demande psychologique combinée à une faible latitude décisionnelle est particulièrement risquée : c'est la situation de tension au travail, ou <em>job strain</em>.</p>
<h3>Les sources fréquentes</h3>
<ul>
<li><strong>La charge de travail</strong> : volume excessif, délais irréalistes, interruptions constantes.</li>
<li><strong>Le manque de contrôle</strong> : peu d'autonomie sur la façon de faire.</li>
<li><strong>L'ambiguïté</strong> : objectifs flous, consignes contradictoires, rôle mal défini.</li>
<li><strong>Les relations</strong> : conflits, manque de soutien, absence de reconnaissance.</li>
<li><strong>Les changements</strong> : réorganisation, incertitude sur l'avenir du poste.</li>
</ul>
<p>Distinguer ce que l'on peut changer, ce que l'on peut influencer et ce que l'on doit accepter permet de choisir où investir son énergie.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Quelles hormones sont libérées en priorité lors de la réaction de stress ?",
          options: [
            { label: "Mélatonine et insuline" },
            { label: "Adrénaline et cortisol", correct: true },
            { label: "Œstrogène et testostérone" },
            { label: "Thyroxine et calcitonine" },
          ],
        },
        {
          statement:
            "Dans le syndrome général d'adaptation de Selye, quelle est la dernière phase ?",
          options: [
            { label: "L'alarme" },
            { label: "La résistance" },
            { label: "La récupération" },
            { label: "L'épuisement", correct: true },
          ],
          explanation: "Les trois phases sont l'alarme, la résistance puis l'épuisement.",
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement:
            "Parmi ces signes, lesquels peuvent être des signaux d'alerte du stress ? (plusieurs réponses)",
          options: [
            { label: "Des troubles du sommeil", correct: true },
            { label: "Des difficultés de concentration", correct: true },
            { label: "Une irritabilité inhabituelle", correct: true },
            { label: "Une envie passagère de boire de l'eau" },
          ],
        },
        vf(
          "Selon le modèle de Karasek, une forte demande psychologique avec une faible autonomie est une situation à risque.",
          true,
        ),
      ],
    },
    {
      title: "Techniques de régulation",
      description:
        "Pratiquer la respiration, structurer ses pauses et soigner son hygiène de vie pour mieux gérer la pression.",
      minutes: 75,
      lessons: [
        {
          title: "La respiration pour se calmer",
          html: `<h3>Agir sur le corps pour apaiser l'esprit</h3>
<p>La respiration est le seul levier du système nerveux autonome que l'on contrôle volontairement. Une expiration lente active le système parasympathique, celui du repos, et fait baisser le rythme cardiaque.</p>
<h3>La cohérence cardiaque</h3>
<p>La méthode dite « 365 » est simple à retenir :</p>
<ul>
<li><strong>3</strong> fois par jour,</li>
<li><strong>6</strong> respirations par minute (environ 5 secondes d'inspiration et 5 secondes d'expiration),</li>
<li>pendant <strong>5</strong> minutes.</li>
</ul>
<h3>Un exercice express en situation de tension</h3>
<ol>
<li>Asseyez-vous, les pieds bien posés au sol.</li>
<li>Inspirez par le nez en comptant jusqu'à 4.</li>
<li>Expirez lentement par la bouche en comptant jusqu'à 6 ou 8.</li>
<li>Répétez pendant une à deux minutes en relâchant les épaules.</li>
</ol>
<p><strong>À retenir :</strong> une expiration plus longue que l'inspiration est la clé de l'effet apaisant.</p>`,
        },
        {
          title: "Pauses et organisation du temps",
          html: `<h3>Récupérer pour rester performant</h3>
<p>La concentration soutenue baisse après une à deux heures sans coupure. Les pauses ne sont pas du temps perdu : elles protègent l'attention et limitent l'accumulation de fatigue.</p>
<h3>Des repères pratiques</h3>
<ul>
<li><strong>La technique Pomodoro</strong> : 25 minutes de travail concentré, puis 5 minutes de pause, avec une pause plus longue après quatre cycles.</li>
<li><strong>La règle 20-20-20</strong> pour les yeux : toutes les 20 minutes d'écran, regarder pendant 20 secondes un point situé à environ 6 mètres.</li>
<li><strong>Le déjeuner loin du poste</strong> : quitter l'écran permet une vraie coupure mentale.</li>
</ul>
<h3>Réduire la pression par l'organisation</h3>
<ol>
<li>Lister les tâches puis les classer selon l'urgence et l'importance.</li>
<li>Traiter les tâches exigeantes quand l'énergie est la plus haute.</li>
<li>Regrouper les messages à traiter plutôt que de réagir à chaque notification.</li>
<li>Apprendre à dire non ou à négocier un délai quand la charge est excessive.</li>
</ol>`,
        },
        {
          title: "Hygiène de vie : sommeil, activité, alimentation",
          html: `<h3>Le socle de la résistance au stress</h3>
<p>Un organisme fatigué ou mal nourri encaisse moins bien la pression. Trois piliers sont à soigner.</p>
<h3>Le sommeil</h3>
<p>Un adulte a besoin en moyenne de 7 à 9 heures par nuit. Pour mieux dormir : horaires réguliers, chambre fraîche et sombre, arrêt des écrans environ une heure avant le coucher, repas du soir léger.</p>
<h3>L'activité physique</h3>
<p>L'Organisation mondiale de la santé recommande au moins 150 minutes par semaine d'activité d'intensité modérée, comme la marche rapide. Bouger réduit les tensions et améliore l'humeur.</p>
<h3>L'alimentation et l'hydratation</h3>
<ul>
<li>Prendre un vrai petit-déjeuner et des repas réguliers.</li>
<li>Boire de l'eau tout au long de la journée.</li>
<li>Limiter la caféine, surtout l'après-midi, ainsi que l'alcool, qui perturbe le sommeil.</li>
</ul>
<blockquote>Le café et le tabac donnent une impression de soulagement, mais entretiennent la tension à long terme.</blockquote>`,
        },
      ],
      quiz: [
        {
          statement:
            "Dans la méthode de cohérence cardiaque « 365 », que représente le chiffre 6 ?",
          options: [
            { label: "Le nombre de séances par jour" },
            { label: "Le nombre de minutes par séance" },
            { label: "Le nombre de respirations par minute", correct: true },
            { label: "Le nombre de jours par semaine" },
          ],
        },
        {
          statement:
            "Dans la technique Pomodoro classique, quelle est la durée d'une période de travail ?",
          options: [
            { label: "25 minutes", correct: true },
            { label: "5 minutes" },
            { label: "60 minutes" },
            { label: "90 minutes" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Quelles pratiques favorisent un meilleur sommeil ? (plusieurs réponses)",
          options: [
            { label: "Des horaires de coucher réguliers", correct: true },
            { label: "Une chambre fraîche et sombre", correct: true },
            { label: "Consulter son téléphone au lit jusqu'à l'endormissement" },
            { label: "Arrêter les écrans environ une heure avant de dormir", correct: true },
          ],
        },
        vf(
          "Pour apaiser le stress par la respiration, l'expiration doit être plus longue que l'inspiration.",
          true,
          "Une expiration lente active le système parasympathique.",
        ),
      ],
    },
    {
      title: "Prévenir l'épuisement et trouver l'équilibre",
      description:
        "Repérer le burn-out, aménager son poste et préserver l'équilibre entre vie professionnelle et personnelle.",
      minutes: 65,
      lessons: [
        {
          title: "Reconnaître et prévenir le burn-out",
          html: `<h3>Un épuisement lié au travail</h3>
<p>Le burn-out, ou épuisement professionnel, résulte d'un stress chronique au travail non géré. L'Organisation mondiale de la santé le décrit, dans la CIM-11, comme un phénomène lié au travail et non comme une maladie. Selon la chercheuse Christina Maslach, il comporte trois dimensions :</p>
<ol>
<li><strong>L'épuisement émotionnel et physique</strong> : un sentiment d'être vidé, sans énergie.</li>
<li><strong>Le cynisme ou la dépersonnalisation</strong> : un détachement, une distance vis-à-vis du travail et des collègues.</li>
<li><strong>La baisse du sentiment d'accomplissement</strong> : l'impression de ne plus être efficace.</li>
</ol>
<h3>Agir tôt</h3>
<ul>
<li>En parler à une personne de confiance, à son manager, au médecin du travail ou à son médecin traitant.</li>
<li>Clarifier la charge et les priorités avec sa hiérarchie.</li>
<li>S'accorder de vraies périodes de récupération, congés compris.</li>
</ul>
<p><strong>À retenir :</strong> le burn-out s'installe progressivement. Demander de l'aide dès les premiers signes évite l'arrêt prolongé.</p>`,
        },
        {
          title: "Aménager son environnement de travail",
          html: `<h3>Un poste qui soulage plutôt qu'il ne fatigue</h3>
<p>L'environnement physique influence la fatigue, la concentration et les tensions musculaires. Quelques réglages simples font une vraie différence.</p>
<h3>L'ergonomie du poste</h3>
<ul>
<li>Le haut de l'écran se situe à hauteur des yeux ou légèrement en dessous, à une distance d'environ un bras tendu.</li>
<li>Les pieds reposent à plat au sol, les genoux forment un angle proche de 90 degrés.</li>
<li>Les avant-bras sont soutenus et le clavier est proche du corps.</li>
<li>Alterner position assise et debout, et se lever régulièrement.</li>
</ul>
<h3>Le cadre sensoriel</h3>
<ul>
<li>Privilégier la lumière naturelle et éviter les reflets sur l'écran.</li>
<li>Réduire le bruit avec un casque ou des zones calmes.</li>
<li>Garder un espace rangé : le désordre visuel sollicite l'attention.</li>
</ul>
<p>Vous pouvez demander ces aménagements à votre employeur : ils font partie de la prévention des risques professionnels.</p>`,
        },
        {
          title: "L'équilibre entre vie professionnelle et personnelle",
          html: `<h3>Poser des limites claires</h3>
<p>Les outils numériques brouillent la frontière entre travail et vie privée. Sans limites, on ne récupère plus, et le stress s'installe durablement.</p>
<h3>Des habitudes protectrices</h3>
<ul>
<li><strong>Fixer des horaires</strong> de début et de fin de journée, et s'y tenir autant que possible.</li>
<li><strong>Se déconnecter</strong> : couper les notifications professionnelles en soirée et pendant les congés. En France, le droit à la déconnexion est inscrit dans le Code du travail depuis 2016.</li>
<li><strong>Créer un rituel de fin de journée</strong> : noter les tâches du lendemain pour laisser le travail derrière soi.</li>
<li><strong>Protéger des temps personnels</strong> : famille, loisirs, sport, amis.</li>
</ul>
<h3>Cultiver ses ressources</h3>
<ol>
<li>Entretenir un réseau de soutien au travail et en dehors.</li>
<li>Pratiquer une activité qui procure du plaisir et du sens.</li>
<li>Célébrer ses réussites, même modestes.</li>
</ol>
<blockquote>L'équilibre n'est pas un partage égal du temps, mais un ajustement régulier selon les périodes de la vie.</blockquote>`,
        },
      ],
      quiz: [
        {
          statement: "Laquelle de ces propositions est une dimension du burn-out selon Maslach ?",
          options: [
            { label: "L'augmentation de l'efficacité" },
            { label: "Le cynisme ou la dépersonnalisation", correct: true },
            { label: "Le besoin accru de sommeil uniquement" },
            { label: "Le goût du risque" },
          ],
        },
        {
          statement: "Où se situe idéalement le haut de l'écran par rapport aux yeux ?",
          options: [
            { label: "Très au-dessus, pour garder la nuque en extension" },
            { label: "À la hauteur des yeux ou légèrement en dessous", correct: true },
            { label: "Très en dessous, posé sur le bureau" },
            { label: "Peu importe la hauteur" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement:
            "Quelles habitudes aident à préserver l'équilibre vie pro-perso ? (plusieurs réponses)",
          options: [
            { label: "Couper les notifications professionnelles en soirée", correct: true },
            { label: "Répondre aux messages de travail pendant les congés" },
            { label: "Fixer des horaires de fin de journée", correct: true },
            { label: "Protéger des temps personnels", correct: true },
          ],
        },
        vf(
          "Le burn-out apparaît toujours brutalement, sans signes avant-coureurs.",
          false,
          "Il s'installe le plus souvent progressivement, d'où l'intérêt de réagir tôt.",
        ),
      ],
    },
  ],
  exam: [
    {
      statement: "Quelle est la différence entre eustress et distress ?",
      options: [
        {
          label:
            "L'eustress est un stress modéré qui stimule, le distress un stress excessif qui nuit",
          correct: true,
        },
        { label: "L'eustress est toujours physique, le distress toujours mental" },
        { label: "Il n'y en a aucune, ce sont deux noms du même état" },
        { label: "L'eustress est un stress chronique, le distress un stress ponctuel" },
      ],
    },
    {
      statement:
        "Quelle phase du syndrome général d'adaptation correspond à la mobilisation immédiate de l'organisme ?",
      options: [
        { label: "L'épuisement" },
        { label: "La résistance" },
        { label: "L'alarme", correct: true },
        { label: "La récupération" },
      ],
    },
    {
      kind: "MULTIPLE_CHOICE",
      statement:
        "Quelles situations de travail constituent des sources fréquentes de stress ? (plusieurs réponses)",
      options: [
        { label: "Des objectifs flous ou contradictoires", correct: true },
        { label: "Une autonomie suffisante et un soutien de l'équipe" },
        { label: "Des interruptions constantes et des délais irréalistes", correct: true },
        { label: "Un manque de reconnaissance", correct: true },
      ],
    },
    vf(
      "Un seul signal isolé, comme un mal de tête passager, suffit à diagnostiquer un stress chronique.",
      false,
      "C'est la répétition et la durée des signaux qui doivent alerter.",
    ),
    {
      statement:
        "Combien de temps dure une séance de cohérence cardiaque dans la méthode « 365 » ?",
      options: [
        { label: "1 minute" },
        { label: "5 minutes", correct: true },
        { label: "15 minutes" },
        { label: "30 minutes" },
      ],
    },
    {
      kind: "MULTIPLE_CHOICE",
      statement:
        "Quels éléments relèvent de l'hygiène de vie qui aide à gérer le stress ? (plusieurs réponses)",
      options: [
        { label: "Dormir en moyenne 7 à 9 heures par nuit", correct: true },
        { label: "Pratiquer une activité physique régulière", correct: true },
        { label: "Augmenter la caféine l'après-midi pour tenir" },
        { label: "S'hydrater tout au long de la journée", correct: true },
      ],
    },
    vf(
      "La règle 20-20-20 consiste à regarder au loin pendant 20 secondes toutes les 20 minutes d'écran.",
      true,
    ),
    {
      statement:
        "Quelle est l'attitude la plus adaptée dès l'apparition de signes durables d'épuisement ?",
      options: [
        { label: "Attendre que cela passe en travaillant davantage" },
        { label: "Cacher son état pour ne pas inquiéter" },
        { label: "Démissionner immédiatement sans en parler" },
        {
          label: "En parler tôt à son manager, au médecin du travail ou à son médecin",
          correct: true,
        },
      ],
    },
    {
      statement: "Que prévoit le droit à la déconnexion inscrit dans le Code du travail français ?",
      options: [
        {
          label:
            "La possibilité de réguler l'usage des outils numériques en dehors du temps de travail",
          correct: true,
        },
        { label: "L'interdiction totale d'utiliser un ordinateur au travail" },
        { label: "Un congé supplémentaire de dix jours par an" },
        { label: "La fin obligatoire de toute réunion à 17 heures" },
      ],
    },
  ],
};
