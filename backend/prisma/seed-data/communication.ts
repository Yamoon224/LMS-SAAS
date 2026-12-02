import { vf, type SeedCourse } from "./types";

export const COMMUNICATION: SeedCourse = {
  title: "Communication professionnelle efficace",
  subtitle: "Écouter, écrire et s'exprimer pour être compris et obtenir des résultats",
  description:
    "Cette formation vous donne les réflexes essentiels pour communiquer clairement au travail : comprendre ce qui se joue dans un échange, rédiger des e-mails et des comptes rendus utiles, prendre la parole en réunion et donner un feedback constructif. Chaque module alterne repères théoriques, exemples concrets et exercices d'application, puis se termine par un quiz.",
  category: "Soft skills",
  level: "beginner",
  minutes: 240,
  modules: [
    {
      title: "Les fondamentaux de la communication",
      description: "Comprendre comment un message circule, écouter vraiment et lire le non verbal.",
      minutes: 75,
      lessons: [
        {
          title: "Le schéma de la communication",
          html: `<h3>Un message n'est pas toujours un message reçu</h3>
<p>Communiquer, ce n'est pas seulement parler : c'est faire en sorte que l'autre comprenne ce que l'on voulait dire. Le schéma classique de la communication décrit cinq éléments.</p>
<ul>
<li><strong>L'émetteur</strong> : la personne qui formule le message.</li>
<li><strong>Le message</strong> : ce que l'on veut transmettre, mis en mots, en gestes, en images.</li>
<li><strong>Le canal</strong> : oral, e-mail, messagerie instantanée, réunion, appel téléphonique.</li>
<li><strong>Le récepteur</strong> : la personne qui reçoit et interprète.</li>
<li><strong>Le retour (feedback)</strong> : la réaction qui permet de vérifier que le message a été compris.</li>
</ul>
<h3>Les « bruits » qui déforment le message</h3>
<p>Entre ce que l'on pense, ce que l'on dit, ce que l'autre entend et ce qu'il comprend, une partie de l'information se perd : vocabulaire technique, fatigue, stress, mauvaise connexion, préjugés, surcharge d'informations.</p>
<blockquote>Bonne pratique : choisir le canal adapté au message (une urgence se dit à voix haute, une décision importante s'écrit) et toujours vérifier la compréhension.</blockquote>
<p><strong>À retenir :</strong> la responsabilité de la clarté revient d'abord à celui qui émet. Demandez un retour : « Pour être sûr de m'être bien fait comprendre, peux-tu me redire ce que tu retiens ? »</p>`,
        },
        {
          title: "L'écoute active",
          html: `<h3>Écouter, ce n'est pas attendre son tour de parler</h3>
<p>L'écoute active consiste à se concentrer pleinement sur ce que dit l'autre, pour comprendre son point de vue avant de répondre. Elle réduit les malentendus et crée la confiance.</p>
<h3>Quatre techniques simples</h3>
<ol>
<li><strong>Le silence</strong> : laisser l'autre finir sa phrase, accepter une pause sans la combler.</li>
<li><strong>La reformulation</strong> : redire avec ses propres mots (« Si je comprends bien, tu souhaites... »).</li>
<li><strong>Les questions ouvertes</strong> : « Comment... ? », « Qu'est-ce qui... ? » invitent à développer, contrairement aux questions fermées (oui/non).</li>
<li><strong>L'empathie</strong> : reconnaître l'émotion exprimée (« Je vois que cette situation te préoccupe »).</li>
</ol>
<h3>Les erreurs fréquentes</h3>
<ul>
<li>Couper la parole ou terminer les phrases de l'interlocuteur.</li>
<li>Préparer sa réponse pendant que l'autre parle.</li>
<li>Consulter son téléphone ou ses e-mails pendant l'échange.</li>
<li>Donner un conseil avant d'avoir compris le problème.</li>
</ul>
<p><strong>Exercice :</strong> lors de votre prochaine conversation, reformulez une fois, posez une question ouverte et notez l'effet sur l'échange.</p>`,
        },
        {
          title: "Le langage non verbal",
          html: `<h3>Ce que le corps dit en plus des mots</h3>
<p>En face à face, le message passe par trois canaux : les mots, la voix (ton, rythme, volume) et le corps (regard, posture, gestes, expressions du visage). Quand ils se contredisent, l'interlocuteur a tendance à croire le non verbal.</p>
<p><em>Précision utile :</em> on cite souvent la règle « 7 % mots, 38 % voix, 55 % corps ». Elle ne vaut que pour l'expression des émotions et des attitudes lorsque les signaux sont incohérents. Elle ne signifie pas que le contenu compte peu dans une présentation.</p>
<h3>Quelques repères</h3>
<ul>
<li><strong>Le regard</strong> : un contact visuel régulier montre l'attention, sans fixer.</li>
<li><strong>La posture</strong> : dos droit, épaules relâchées, bras ouverts inspirent l'assurance ; les bras croisés peuvent être perçus comme une fermeture.</li>
<li><strong>La voix</strong> : varier le rythme et marquer des pauses donne du relief au discours.</li>
<li><strong>Les gestes</strong> : ils illustrent le propos ; trop nombreux, ils distraient.</li>
</ul>
<p>Attention aux interprétations hâtives : un geste isolé ne prouve rien. Observez des <strong>ensembles de signaux</strong> et tenez compte de la culture et de la personnalité de chacun.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Dans le schéma de la communication, que permet le feedback ?",
          options: [
            { label: "Vérifier que le message a été compris", correct: true },
            { label: "Allonger l'échange" },
            { label: "Choisir le canal de communication" },
            { label: "Réduire le nombre de participants" },
          ],
          explanation:
            "Le retour du récepteur permet à l'émetteur de s'assurer de la bonne compréhension.",
        },
        {
          statement: "Laquelle de ces questions est une question ouverte ?",
          options: [
            { label: "Est-ce que le délai te convient ?" },
            { label: "Qu'est-ce qui te pose problème dans ce délai ?", correct: true },
            { label: "Le projet est-il terminé ?" },
            { label: "As-tu reçu mon e-mail ?" },
          ],
          explanation:
            "Une question ouverte commence souvent par « comment », « pourquoi » ou « qu'est-ce que » et appelle un développement.",
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Quelles pratiques relèvent de l'écoute active ? (plusieurs réponses)",
          options: [
            { label: "Reformuler ce que dit l'interlocuteur", correct: true },
            { label: "Laisser des silences", correct: true },
            { label: "Préparer sa réponse pendant qu'il parle" },
            { label: "Poser des questions ouvertes", correct: true },
          ],
        },
        vf(
          "Un geste isolé suffit à connaître les intentions réelles d'une personne.",
          false,
          "Il faut observer un ensemble de signaux et tenir compte du contexte et de la personnalité.",
        ),
      ],
    },
    {
      title: "Écrire pour être lu",
      description:
        "Rédiger des e-mails clairs, structurer ses idées et produire des comptes rendus utiles.",
      minutes: 80,
      lessons: [
        {
          title: "L'e-mail professionnel",
          html: `<h3>Un bon e-mail se décide avant d'être écrit</h3>
<p>Un e-mail efficace a un seul objectif, un destinataire clairement identifié et une action attendue. Avant d'écrire, posez-vous : « Que doit faire le lecteur après m'avoir lu ? »</p>
<h3>La structure recommandée</h3>
<ol>
<li><strong>L'objet</strong> : précis et informatif (« Validation du devis client Alpha avant vendredi 12h »), jamais vide ni vague (« Question »).</li>
<li><strong>La formule d'appel</strong> : adaptée à la relation (« Bonjour Awa, »).</li>
<li><strong>Le corps</strong> : le contexte en une phrase, puis la demande ou l'information principale, puis les détails.</li>
<li><strong>L'action attendue et l'échéance</strong> : qui doit faire quoi, pour quand.</li>
<li><strong>La formule de politesse et la signature</strong>.</li>
</ol>
<h3>Bonnes pratiques</h3>
<ul>
<li>Une idée, un paragraphe ; phrases courtes.</li>
<li>Utiliser « À » pour les personnes qui doivent agir et « Cc » pour les personnes simplement informées.</li>
<li>N'utiliser « Répondre à tous » que si tout le monde a besoin de votre réponse.</li>
<li>Se relire avant d'envoyer : fautes, pièces jointes, ton. Un e-mail écrit sous le coup de l'émotion se garde en brouillon.</li>
</ul>`,
        },
        {
          title: "Structurer un message : la méthode pyramidale",
          html: `<h3>Commencer par l'essentiel</h3>
<p>Le lecteur pressé veut savoir tout de suite où vous voulez en venir. La méthode pyramidale consiste à donner la conclusion en premier, puis à la justifier.</p>
<h3>Trois niveaux</h3>
<ol>
<li><strong>Le message clé</strong> : votre conclusion ou votre demande en une ou deux phrases.</li>
<li><strong>Les arguments</strong> : deux à quatre raisons qui soutiennent le message clé.</li>
<li><strong>Les faits et détails</strong> : chiffres, exemples, éléments de preuve, à lire seulement si nécessaire.</li>
</ol>
<h3>Exemple</h3>
<blockquote>« Je propose de reporter le lancement au 15 mars. Trois raisons : la phase de tests n'est pas terminée, deux fournisseurs ont du retard et l'équipe support n'est pas encore formée. Le détail des tests figure ci-dessous. »</blockquote>
<p>Cette façon de faire s'applique aux e-mails, aux présentations et aux prises de parole. Elle évite de noyer le lecteur dans le contexte avant de lui livrer ce qui compte.</p>
<p><strong>Astuce :</strong> avant de rédiger, écrivez votre message clé en une phrase. Si vous n'y arrivez pas, c'est que votre idée n'est pas encore claire.</p>`,
        },
        {
          title: "Rédiger un compte rendu utile",
          html: `<h3>À quoi sert un compte rendu ?</h3>
<p>Un compte rendu garde la mémoire de ce qui a été décidé et permet à chacun de savoir ce qu'il doit faire. Il n'est pas la retranscription de la réunion.</p>
<h3>Les rubriques indispensables</h3>
<ul>
<li><strong>Cadre</strong> : date, lieu ou lien, participants, absents excusés.</li>
<li><strong>Décisions prises</strong> : formulées simplement et sans ambiguïté.</li>
<li><strong>Plan d'actions</strong> : pour chaque action, un responsable, une échéance et, si besoin, un livrable attendu.</li>
<li><strong>Points ouverts</strong> : sujets reportés ou à approfondir.</li>
<li><strong>Prochaine réunion</strong> : date et ordre du jour prévisionnel.</li>
</ul>
<h3>Conseils</h3>
<ul>
<li>L'envoyer dans les 24 à 48 heures, tant que les échanges sont frais.</li>
<li>Rester factuel : on rapporte les décisions, pas les opinions de chacun.</li>
<li>Présenter le plan d'actions sous forme de tableau ou de liste numérotée.</li>
</ul>
<p>Exemple d'action bien écrite : « Fatou envoie le devis révisé au client avant le jeudi 18 h. »</p>`,
        },
      ],
      quiz: [
        {
          statement: "Quel objet d'e-mail est le plus efficace ?",
          options: [
            { label: "Question" },
            { label: "Urgent !!!" },
            { label: "Validation du budget formation avant mercredi 17 h", correct: true },
            { label: "Bonjour" },
          ],
          explanation:
            "L'objet doit annoncer le sujet et, si possible, l'action et l'échéance attendues.",
        },
        {
          statement: "Dans la méthode pyramidale, que place-t-on en premier ?",
          options: [
            { label: "Le contexte historique" },
            { label: "Les détails chiffrés" },
            { label: "Le message clé ou la conclusion", correct: true },
            { label: "Les remerciements" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement:
            "Quels éléments doit contenir une action dans un compte rendu ? (plusieurs réponses)",
          options: [
            { label: "Un responsable", correct: true },
            { label: "Une échéance", correct: true },
            { label: "L'opinion personnelle du rédacteur" },
            { label: "Une description claire de ce qui est attendu", correct: true },
          ],
        },
        vf(
          "Il vaut mieux utiliser « Répondre à tous » systématiquement pour que tout le monde soit informé.",
          false,
          "Cela encombre les boîtes de réception : on ne l'utilise que si tous ont besoin de la réponse.",
        ),
      ],
    },
    {
      title: "S'exprimer à l'oral",
      description:
        "Prendre la parole en réunion, présenter avec impact et donner un feedback constructif.",
      minutes: 85,
      lessons: [
        {
          title: "Prendre la parole en réunion",
          html: `<h3>Être entendu sans monopoliser</h3>
<p>En réunion, une intervention courte et structurée a plus d'effet qu'un long discours. Préparez-vous en trois étapes.</p>
<ol>
<li><strong>Définir son message clé</strong> : ce que les participants doivent retenir en une phrase.</li>
<li><strong>Choisir deux ou trois arguments</strong> : la « règle de trois » aide à structurer et à mémoriser.</li>
<li><strong>Prévoir une conclusion</strong> : une proposition, une décision à prendre ou une question ouverte.</li>
</ol>
<h3>Pendant l'intervention</h3>
<ul>
<li>Annoncer le plan : « Je voudrais aborder deux points : le délai puis le coût. »</li>
<li>Parler lentement et marquer des pauses pour laisser le temps de comprendre.</li>
<li>S'adresser à l'ensemble du groupe, pas uniquement au responsable.</li>
<li>Rester dans le temps annoncé.</li>
</ul>
<h3>Quand on est peu à l'aise</h3>
<p>Prenez la parole tôt, même brièvement : la première intervention est la plus difficile. Pour réagir à une idée, utilisez la formule « J'ajoute que... », « Je suis d'accord sur... et j'ajouterais... ». Vous gagnerez progressivement en confiance.</p>`,
        },
        {
          title: "Présenter avec impact",
          html: `<h3>Une présentation raconte une histoire</h3>
<p>Une bonne présentation a un début, un milieu et une fin, et répond à une question : « Pourquoi mon auditoire devrait-il s'y intéresser ? »</p>
<h3>La structure</h3>
<ol>
<li><strong>L'ouverture</strong> (10 %) : accrocher avec un chiffre marquant, une question, un cas concret.</li>
<li><strong>Le développement</strong> (80 %) : deux à quatre idées, chacune illustrée d'un exemple.</li>
<li><strong>La conclusion</strong> (10 %) : résumer l'essentiel et proposer une action.</li>
</ol>
<h3>Les supports</h3>
<ul>
<li>Une idée par diapositive ; peu de texte, des visuels lisibles.</li>
<li>Le support accompagne l'orateur, il ne le remplace pas : ne lisez pas vos diapositives.</li>
</ul>
<h3>Gérer le trac</h3>
<p>Le trac est normal et peut être canalisé : répétez à voix haute, respirez profondément avant de commencer, repérez trois visages bienveillants dans la salle et acceptez de ne pas être parfait. Une pause ou une gorgée d'eau est invisible pour le public mais très utile pour vous.</p>`,
        },
        {
          title: "Donner et recevoir un feedback",
          html: `<h3>Le feedback, un outil de progrès</h3>
<p>Un feedback utile est précis, factuel et orienté vers l'amélioration. Il porte sur un <strong>comportement observable</strong>, jamais sur la personne.</p>
<h3>La méthode SCI (Situation – Comportement – Impact)</h3>
<ol>
<li><strong>Situation</strong> : quand et où cela s'est passé (« Lors de la réunion de lundi... »).</li>
<li><strong>Comportement</strong> : ce que vous avez observé (« ... tu as présenté les résultats en dépassant le temps prévu... »).</li>
<li><strong>Impact</strong> : l'effet produit (« ... et nous n'avons pas pu traiter le dernier point. »).</li>
</ol>
<p>On termine par une question ou une suggestion : « Comment pourrais-tu l'organiser la prochaine fois ? »</p>
<h3>Recevoir un feedback</h3>
<ul>
<li>Écouter jusqu'au bout sans se justifier immédiatement.</li>
<li>Remercier et poser des questions pour comprendre.</li>
<li>Décider ensuite de ce que l'on en fait, sans obligation de tout accepter.</li>
</ul>
<p><strong>À éviter :</strong> les généralisations (« Tu es toujours en retard »), les jugements (« Tu es désorganisé ») et le feedback donné devant tout le monde pour un sujet sensible.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Que signifie le « C » de la méthode SCI ?",
          options: [
            { label: "Conclusion" },
            { label: "Comportement observé", correct: true },
            { label: "Collègue" },
            { label: "Conflit" },
          ],
        },
        {
          statement: "Quelle formulation de feedback est la plus constructive ?",
          options: [
            { label: "Tu es toujours en retard." },
            { label: "Tu n'es pas fiable." },
            {
              label:
                "Hier, tu es arrivé à 9 h 20 alors que la réunion commençait à 9 h ; nous avons dû t'attendre pour démarrer.",
              correct: true,
            },
            { label: "Fais un effort." },
          ],
          explanation:
            "Elle décrit une situation précise, un comportement observable et son impact, sans jugement.",
        },
        {
          statement:
            "Quelle proportion approximative d'une présentation devrait être consacrée au développement ?",
          options: [
            { label: "Environ 10 %" },
            { label: "Environ 50 %" },
            { label: "Environ 80 %", correct: true },
            { label: "100 %" },
          ],
        },
        vf(
          "Pour gérer le trac, il est préférable de lire ses diapositives mot à mot.",
          false,
          "Le support accompagne l'orateur ; la lecture mot à mot coupe le lien avec le public.",
        ),
      ],
    },
  ],
  exam: [
    {
      statement: "Quel est le rôle du « bruit » dans le schéma de la communication ?",
      options: [
        { label: "Il désigne tout ce qui perturbe ou déforme le message", correct: true },
        { label: "Il désigne le canal utilisé" },
        { label: "Il désigne la réaction du récepteur" },
        { label: "Il désigne uniquement le bruit sonore" },
      ],
    },
    {
      statement:
        "Quelle technique consiste à redire avec ses propres mots ce que l'autre a exprimé ?",
      options: [
        { label: "La reformulation", correct: true },
        { label: "L'interruption" },
        { label: "Le conseil" },
        { label: "La synthèse finale" },
      ],
    },
    vf(
      "Quand les mots et le langage corporel se contredisent, l'interlocuteur tend à croire le non verbal.",
      true,
    ),
    {
      statement: "Que doit permettre un bon objet d'e-mail ?",
      options: [
        {
          label: "Comprendre le sujet et l'action attendue avant d'ouvrir le message",
          correct: true,
        },
        { label: "Faire paraître le message plus long" },
        { label: "Remplacer le corps du message" },
        { label: "Cacher l'urgence" },
      ],
    },
    {
      statement: "Dans la méthode pyramidale, dans quel ordre présente-t-on l'information ?",
      options: [
        { label: "Détails, arguments, conclusion" },
        { label: "Conclusion, arguments, détails", correct: true },
        { label: "Arguments, détails, conclusion" },
        { label: "Contexte, détails, conclusion" },
      ],
    },
    {
      kind: "MULTIPLE_CHOICE",
      statement:
        "Quelles informations figurent dans un plan d'actions de compte rendu ? (plusieurs réponses)",
      options: [
        { label: "Ce qui doit être fait", correct: true },
        { label: "La personne responsable", correct: true },
        { label: "L'échéance", correct: true },
        { label: "Le détail des opinions exprimées" },
      ],
    },
    {
      statement:
        "Combien d'arguments recommande-t-on généralement de prévoir pour une intervention courte en réunion ?",
      options: [
        { label: "Deux ou trois", correct: true },
        { label: "Dix" },
        { label: "Un seul, sans exemple" },
        { label: "Autant que possible" },
      ],
    },
    {
      statement: "Que décrit le « I » de la méthode SCI pour un feedback ?",
      options: [
        { label: "L'impact du comportement", correct: true },
        { label: "L'intention de la personne" },
        { label: "L'information confidentielle" },
        { label: "L'ignorance du sujet" },
      ],
    },
    vf(
      "Un feedback efficace porte sur un comportement observable plutôt que sur la personne.",
      true,
    ),
  ],
};
