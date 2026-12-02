import { vf, type SeedCourse } from "./types";

export const NEGOCIATION: SeedCourse = {
  title: "Négociation commerciale et gestion des objections",
  subtitle: "Préparer, argumenter, répondre aux objections et conclure des accords durables",
  description:
    "Une formation pour les commerciaux, les responsables de comptes et les entrepreneurs qui souhaitent mieux négocier. Vous apprendrez à préparer une négociation (BATNA, objectifs, marges), à découvrir les besoins du client, à argumenter et à traiter les objections, puis à conclure, gérer les concessions et fidéliser.",
  category: "Vente et négociation",
  level: "intermediate",
  minutes: 255,
  modules: [
    {
      title: "Préparer sa négociation",
      description:
        "Clarifier ses objectifs, ses marges de manœuvre et sa meilleure alternative avant d'entrer en discussion.",
      minutes: 85,
      lessons: [
        {
          title: "Les bases d'une négociation réussie",
          html: `<h3>Négocier, ce n'est pas s'affronter</h3>
<p>Une négociation est un processus par lequel deux parties aux intérêts en partie différents cherchent un accord. En vente, l'objectif n'est pas de « gagner » contre le client, mais de conclure un accord que les deux parties jugent satisfaisant et qui durera.</p>
<h3>Deux approches</h3>
<ul>
<li><strong>Distributive</strong> : on se partage un gâteau fixe, ce que l'un gagne, l'autre le perd. Elle se concentre sur le prix.</li>
<li><strong>Intégrative</strong> : on cherche à agrandir le gâteau en combinant d'autres variables (délai, volume, services, paiement), pour un résultat gagnant-gagnant.</li>
</ul>
<h3>Positions et intérêts</h3>
<p>La position est ce que le client demande (« je veux 10 % de remise »). L'intérêt est la raison profonde (« je dois rester dans mon budget trimestriel »). En travaillant sur les intérêts, on trouve plus de solutions que sur les positions.</p>
<blockquote>Une négociation réussie commence par la compréhension de ce que l'autre veut vraiment.</blockquote>`,
        },
        {
          title: "BATNA, objectifs et marges de manœuvre",
          html: `<h3>Savoir jusqu'où aller avant de s'asseoir</h3>
<p>Le BATNA (Best Alternative To a Negotiated Agreement, ou meilleure solution de rechange) est ce que vous ferez si la négociation échoue. Plus votre BATNA est solide, plus votre pouvoir de négociation est grand. Évaluez aussi celui du client : a-t-il d'autres fournisseurs ?</p>
<h3>Définir trois niveaux</h3>
<ul>
<li><strong>L'objectif idéal</strong> : le meilleur résultat réaliste.</li>
<li><strong>L'objectif acceptable</strong> : un résultat satisfaisant que vous visez.</li>
<li><strong>Le seuil de rupture</strong> : le point en dessous duquel vous refusez, car votre BATNA est préférable. Il se fonde sur votre marge minimale.</li>
</ul>
<p>La zone entre les seuils de rupture des deux parties s'appelle la ZOPA (zone d'accord possible). Si elle n'existe pas, aucun accord n'est possible.</p>
<h3>Préparer ses concessions</h3>
<ol>
<li>Lister ce que vous pouvez céder à faible coût et qui a de la valeur pour le client.</li>
<li>Prévoir des contreparties pour chaque concession.</li>
<li>Calculer l'impact de chaque remise sur votre marge avant la rencontre.</li>
</ol>`,
        },
        {
          title: "Connaître son interlocuteur et le contexte",
          html: `<h3>Plus on sait, mieux on négocie</h3>
<p>La préparation est la phase la plus rentable. Elle réduit les surprises et vous donne confiance.</p>
<h3>Les informations à rassembler</h3>
<ul>
<li><strong>Le client</strong> : activité, situation financière, projets, concurrents déjà en place.</li>
<li><strong>Les décideurs</strong> : qui décide, qui influence, qui utilise ? Un acheteur ne pense pas comme un utilisateur.</li>
<li><strong>Les enjeux</strong> : urgence, budget, contraintes internes, historique avec votre entreprise.</li>
<li><strong>Le marché</strong> : prix pratiqués par la concurrence, alternatives disponibles.</li>
</ul>
<h3>Organiser la rencontre</h3>
<ol>
<li>Fixer l'objectif de l'entretien et le résultat minimum à obtenir.</li>
<li>Préparer ses arguments et les réponses aux objections probables.</li>
<li>Prévoir l'agenda, la durée et les personnes présentes.</li>
<li>Décider qui parle pour votre équipe si vous êtes plusieurs.</li>
</ol>
<p>Une négociation improvisée se traite souvent au détriment de celui qui ne s'est pas préparé.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Que signifie BATNA ?",
          options: [
            {
              label: "La meilleure solution de rechange en cas d'échec de la négociation",
              correct: true,
            },
            { label: "Le budget annuel total de l'entreprise" },
            { label: "Le barème d'achat technique et normalisé" },
            { label: "Le bilan annuel des ventes" },
          ],
        },
        {
          statement:
            "Quelle approche cherche à agrandir le gâteau en jouant sur plusieurs variables ?",
          options: [
            { label: "L'approche distributive" },
            { label: "L'approche intégrative", correct: true },
            { label: "L'approche passive" },
            { label: "L'approche autoritaire" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Quels éléments faut-il définir avant une négociation ? (plusieurs réponses)",
          options: [
            { label: "L'objectif idéal", correct: true },
            { label: "Le seuil de rupture", correct: true },
            { label: "Les concessions possibles et leurs contreparties", correct: true },
            { label: "Le mot de passe du client" },
          ],
        },
        vf(
          "Un BATNA solide renforce le pouvoir de négociation.",
          true,
          "Si vous disposez d'une bonne alternative, vous pouvez refuser un mauvais accord.",
        ),
      ],
    },
    {
      title: "Découvrir, argumenter et traiter les objections",
      description:
        "Comprendre le besoin du client, présenter une proposition de valeur et répondre aux freins.",
      minutes: 90,
      lessons: [
        {
          title: "La découverte des besoins",
          html: `<h3>Écouter avant de proposer</h3>
<p>Un vendeur qui argumente trop tôt répond à des questions que personne n'a posées. La découverte permet de comprendre la situation, les enjeux et les critères de décision du client.</p>
<h3>Les types de questions</h3>
<ul>
<li><strong>Questions ouvertes</strong> (« Comment gérez-vous cela aujourd'hui ? ») : elles font parler et révèlent des informations.</li>
<li><strong>Questions fermées</strong> (« Votre budget est-il validé ? ») : elles vérifient un fait précis.</li>
<li><strong>Questions de reformulation</strong> : elles confirment la compréhension.</li>
</ul>
<h3>La méthode SONCAS</h3>
<p>Elle liste six motivations d'achat : <strong>S</strong>écurité, <strong>O</strong>rgueil, <strong>N</strong>ouveauté, <strong>C</strong>onfort, <strong>A</strong>rgent, <strong>S</strong>ympathie. Identifier la motivation dominante du client permet d'adapter les arguments.</p>
<h3>Bonnes pratiques</h3>
<ol>
<li>Poser des questions, puis écouter vraiment, sans interrompre.</li>
<li>Reformuler pour valider : « Si je comprends bien, votre priorité est... »</li>
<li>Quantifier les enjeux : coût du problème actuel, délai attendu.</li>
</ol>
<p>Plus le client parle de son besoin, plus il est convaincu par la solution qu'il contribue à définir.</p>`,
        },
        {
          title: "Argumenter avec la méthode CAB",
          html: `<h3>Parler bénéfices, pas seulement caractéristiques</h3>
<p>Le client n'achète pas un produit, il achète la solution à un problème. La méthode CAB structure un argument en trois temps :</p>
<ul>
<li><strong>C</strong>aractéristique : ce qu'est le produit ou le service (« Notre logiciel envoie des rappels automatiques »).</li>
<li><strong>A</strong>vantage : ce que cela permet (« Vos équipes n'ont plus à relancer à la main »).</li>
<li><strong>B</strong>énéfice : ce que cela apporte au client, en lien avec son besoin (« Vous réduisez de moitié les impayés que vous m'avez cités »).</li>
</ul>
<h3>Conseils pour des arguments efficaces</h3>
<ol>
<li>Choisir deux ou trois arguments seulement, liés aux besoins exprimés.</li>
<li>Appuyer avec des preuves : chiffres, références clients, démonstration, essai.</li>
<li>Utiliser le vocabulaire du client.</li>
<li>Vérifier l'adhésion : « Cela répond-il à votre attente ? »</li>
</ol>
<h3>Parler valeur plutôt que prix</h3>
<p>Quand le client compare uniquement les prix, ramenez la discussion au coût total et aux bénéfices : durée de vie, maintenance, gain de temps. Un prix élevé se justifie par une valeur démontrée.</p>`,
        },
        {
          title: "Traiter les objections",
          html: `<h3>Une objection est souvent un signal d'intérêt</h3>
<p>Un client qui objecte s'intéresse assez pour discuter. Il exprime un doute, un besoin d'information ou une résistance. Il faut le traiter sans défensive.</p>
<h3>Les grands types d'objections</h3>
<ul>
<li><strong>Le prix</strong> : « C'est trop cher. »</li>
<li><strong>Le temps</strong> : « Je dois y réfléchir, ce n'est pas le moment. »</li>
<li><strong>La confiance</strong> : « Je ne vous connais pas. »</li>
<li><strong>Le besoin</strong> : « Je n'en ai pas l'utilité. »</li>
</ul>
<h3>La méthode en cinq étapes</h3>
<ol>
<li><strong>Écouter</strong> jusqu'au bout, sans couper.</li>
<li><strong>Reformuler</strong> pour montrer que l'on a compris.</li>
<li><strong>Questionner</strong> pour identifier la vraie raison (« Trop cher par rapport à quoi ? »).</li>
<li><strong>Répondre</strong> avec une preuve ou un argument adapté.</li>
<li><strong>Vérifier</strong> que la réponse a levé le doute.</li>
</ol>
<p>Distinguez l'objection réelle de la fausse excuse : « Je vais réfléchir » cache souvent un doute non exprimé. Évitez de contredire frontalement le client, car il se braquerait.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Quel type de question invite le client à développer sa réponse ?",
          options: [
            { label: "La question fermée" },
            { label: "La question ouverte", correct: true },
            { label: "La question à choix unique imposé" },
            { label: "L'affirmation" },
          ],
        },
        {
          statement: "Dans la méthode CAB, que signifie le B ?",
          options: [
            { label: "Budget" },
            { label: "Brochure" },
            { label: "Bénéfice pour le client", correct: true },
            { label: "Bonjour" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement:
            "Quelles étapes font partie du traitement d'une objection ? (plusieurs réponses)",
          options: [
            { label: "Écouter sans interrompre", correct: true },
            { label: "Contredire immédiatement le client" },
            { label: "Reformuler l'objection", correct: true },
            { label: "Vérifier que la réponse a levé le doute", correct: true },
          ],
        },
        vf(
          "Une objection est toujours un refus définitif de la part du client.",
          false,
          "Elle exprime souvent un doute ou un besoin d'information, donc un intérêt.",
        ),
      ],
    },
    {
      title: "Conclure, négocier les concessions et fidéliser",
      description:
        "Obtenir l'accord, gérer les échanges de concessions et construire une relation durable.",
      minutes: 80,
      lessons: [
        {
          title: "Conclure la vente",
          html: `<h3>Oser demander l'engagement</h3>
<p>Beaucoup de ventes échouent faute d'avoir demandé la décision. Après avoir répondu aux objections, il faut proposer une suite concrète.</p>
<h3>Repérer les signaux d'achat</h3>
<ul>
<li>Le client pose des questions sur les modalités : livraison, délai, paiement.</li>
<li>Il se projette : « Quand pourrions-nous démarrer ? »</li>
<li>Il demande un détail sur les conditions ou une dernière garantie.</li>
</ul>
<h3>Techniques de conclusion</h3>
<ol>
<li><strong>La conclusion directe</strong> : « Souhaitez-vous que nous lancions la commande ? »</li>
<li><strong>Le choix alternatif</strong> : « Préférez-vous une livraison lundi ou jeudi ? » (les deux options supposent l'accord).</li>
<li><strong>Le résumé</strong> : récapituler les bénéfices validés, puis proposer la décision.</li>
</ol>
<h3>Après l'accord</h3>
<p>Confirmez par écrit : produit ou service, prix, délais, modalités. Un accord oral mal formalisé engendre des malentendus. Terminez en remerciant et en présentant les prochaines étapes concrètes.</p>
<blockquote>Un silence après votre proposition n'est pas un problème : laissez le client réfléchir.</blockquote>`,
        },
        {
          title: "Gérer les concessions",
          html: `<h3>Ne jamais céder gratuitement</h3>
<p>Chaque concession a un coût. Si vous cédez sans contrepartie, le client apprend qu'insister paie, et la valeur de votre offre baisse à ses yeux.</p>
<h3>Les règles d'or</h3>
<ul>
<li><strong>Conditionner</strong> : « Si vous passez de 50 à 80 unités, je peux vous accorder 5 % de remise. »</li>
<li><strong>Concéder progressivement</strong> et de moins en moins : un dernier geste plus petit signale que vous approchez de votre limite.</li>
<li><strong>Échanger sur d'autres variables</strong> que le prix : délai de paiement, durée d'engagement, volume, services.</li>
<li><strong>Valoriser chaque geste</strong> : présentez-le comme un effort de votre part.</li>
</ul>
<h3>Que faire face à un ultimatum ?</h3>
<ol>
<li>Rester calme et ne pas réagir sous la pression.</li>
<li>Questionner : « Qu'est-ce qui rend ce point indispensable pour vous ? »</li>
<li>Rappeler votre seuil de rupture et votre BATNA.</li>
<li>Proposer une alternative ou suspendre la discussion si nécessaire.</li>
</ol>
<p>Savoir dire non poliment fait partie du métier. Un mauvais accord est souvent pire que l'absence d'accord.</p>`,
        },
        {
          title: "Fidéliser après la vente",
          html: `<h3>La négociation ne s'arrête pas à la signature</h3>
<p>Conserver un client coûte généralement moins cher que d'en acquérir un nouveau, et un client satisfait achète à nouveau et recommande. La fidélisation fait partie de la stratégie de négociation.</p>
<h3>Les leviers de fidélisation</h3>
<ul>
<li><strong>Tenir ses promesses</strong> : délais, qualité, prix annoncés. La confiance se construit sur les actes.</li>
<li><strong>Suivre le client</strong> : un appel après la livraison, une enquête de satisfaction.</li>
<li><strong>Traiter vite les réclamations</strong> : un incident bien géré renforce parfois la relation.</li>
<li><strong>Apporter de la valeur régulièrement</strong> : conseils, nouveautés, informations utiles.</li>
<li><strong>Entretenir la relation</strong> avec plusieurs interlocuteurs de l'entreprise cliente.</li>
</ul>
<h3>Mesurer</h3>
<ol>
<li>Taux de rachat et de renouvellement.</li>
<li>Satisfaction, par exemple via le Net Promoter Score (NPS).</li>
<li>Nombre de recommandations obtenues.</li>
</ol>
<p>Un client fidèle est aussi plus ouvert à la discussion lors des renégociations, car la relation repose sur une confiance acquise.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Quelle est la bonne attitude face à une demande de remise ?",
          options: [
            { label: "Accepter tout de suite pour éviter le conflit" },
            { label: "Refuser sans expliquer" },
            { label: "Raccrocher" },
            {
              label: "Conditionner la remise à une contrepartie, comme un volume supérieur",
              correct: true,
            },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Quels éléments sont des signaux d'achat ? (plusieurs réponses)",
          options: [
            { label: "Le client demande les délais de livraison", correct: true },
            { label: "Le client regarde son téléphone sans rien dire" },
            { label: "Le client demande quand le démarrage est possible", correct: true },
            { label: "Le client s'informe sur les modalités de paiement", correct: true },
          ],
        },
        {
          statement:
            "Quelle technique de conclusion propose deux options qui supposent toutes deux l'accord ?",
          options: [
            { label: "Le choix alternatif", correct: true },
            { label: "Le silence prolongé" },
            { label: "La menace" },
            { label: "Le report" },
          ],
        },
        vf("Conserver un client coûte généralement moins cher que d'en acquérir un nouveau.", true),
      ],
    },
  ],
  exam: [
    {
      statement: "Quelle différence y a-t-il entre une position et un intérêt ?",
      options: [
        { label: "Il n'y en a aucune" },
        {
          label:
            "La position est la demande exprimée, l'intérêt est la raison profonde derrière elle",
          correct: true,
        },
        { label: "L'intérêt est le prix, la position est le délai" },
        { label: "La position est toujours cachée" },
      ],
    },
    {
      statement: "Qu'est-ce que le seuil de rupture ?",
      options: [
        { label: "Le prix catalogue" },
        { label: "Le premier prix proposé" },
        {
          label:
            "Le point en dessous duquel on refuse, car la meilleure alternative est préférable",
          correct: true,
        },
        { label: "La date de fin de la négociation" },
      ],
    },
    {
      kind: "MULTIPLE_CHOICE",
      statement: "Quelles informations préparer avant une négociation ? (plusieurs réponses)",
      options: [
        { label: "Les décideurs et les influenceurs du client", correct: true },
        { label: "Les prix pratiqués sur le marché", correct: true },
        { label: "La vie privée du client" },
        { label: "Ses propres marges et concessions possibles", correct: true },
      ],
    },
    {
      statement: "La méthode SONCAS sert à :",
      options: [
        { label: "Calculer le prix de revient" },
        { label: "Rédiger un contrat" },
        { label: "Identifier les motivations d'achat du client", correct: true },
        { label: "Planifier les livraisons" },
      ],
    },
    vf("Dans la méthode CAB, le bénéfice se rattache au besoin exprimé par le client.", true),
    {
      statement: "Un client dit « c'est trop cher ». Quelle est la meilleure première réaction ?",
      options: [
        { label: "Baisser immédiatement le prix" },
        {
          label: "Demander « trop cher par rapport à quoi ? » pour comprendre l'objection",
          correct: true,
        },
        { label: "Lui dire qu'il a tort" },
        { label: "Mettre fin à l'entretien" },
      ],
    },
    {
      statement: "Pourquoi faut-il éviter de céder une remise sans contrepartie ?",
      options: [
        { label: "Parce que la loi l'interdit" },
        {
          label: "Parce que le client apprend qu'insister paie et que la valeur de l'offre baisse",
          correct: true,
        },
        { label: "Parce que cela allonge la réunion" },
        { label: "Parce que le client sera plus content" },
      ],
    },
    {
      kind: "MULTIPLE_CHOICE",
      statement: "Quelles actions favorisent la fidélisation d'un client ? (plusieurs réponses)",
      options: [
        { label: "Tenir les promesses de délai et de qualité", correct: true },
        { label: "Ne plus donner de nouvelles après la signature" },
        { label: "Traiter rapidement les réclamations", correct: true },
        { label: "Mesurer la satisfaction, par exemple avec le NPS", correct: true },
      ],
    },
    vf(
      "Après un accord oral, il est inutile de le confirmer par écrit.",
      false,
      "Un écrit précisant prix, délais et modalités évite les malentendus.",
    ),
  ],
};
