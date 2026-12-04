import { vf, type SeedCourse, type SeedQuestion } from "../types";

/** Décalage déterministe des options (varie la position de la bonne réponse). */
const rotate = (statement: string, options: string[], correct: number[]): { labels: string[]; correct: number[] } => {
  let h = 0;
  for (const ch of statement) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  const k = h % options.length;
  const n = options.length;
  return {
    labels: options.map((_, i) => options[(i + k) % n] as string),
    correct: correct.map((c) => (c - k + n) % n),
  };
};

/** Question à choix unique : `correct` est l'indice de la bonne option (avant mélange). */
const sc = (
  statement: string,
  options: [string, string, string, string],
  correct: number,
  explanation?: string,
): SeedQuestion => {
  const r = rotate(statement, options, [correct]);
  return {
    statement,
    options: r.labels.map((label, i) => ({ label, correct: r.correct.includes(i) })),
    explanation: explanation ?? `Bonne réponse : « ${options[correct] as string} ».`,
  };
};

/** Question à choix multiples : `correct` liste les indices des bonnes options (avant mélange). */
const mc = (
  statement: string,
  options: [string, string, string, string],
  correct: number[],
  explanation?: string,
): SeedQuestion => {
  const r = rotate(statement, options, correct);
  return {
    kind: "MULTIPLE_CHOICE",
    statement,
    options: r.labels.map((label, i) => ({ label, correct: r.correct.includes(i) })),
    explanation: explanation ?? `Bonnes réponses : ${correct.map((c) => `« ${options[c] as string} »`).join(", ")}.`,
  };
};

const STRATEGIE_CONTENU: SeedCourse = {
  title: "Stratégie de content marketing",
  subtitle: "Attirer et fidéliser une audience avec des contenus utiles, planifiés et mesurés",
  description:
    "Construisez une stratégie de contenu cohérente : définir vos objectifs, comprendre votre audience, choisir vos formats et organiser la production. Une formation concrète pour les responsables marketing, les entrepreneurs et les équipes communication.",
  category: "Marketing",
  level: "intermediate",
  minutes: 270,
  price: 22000,
  compareAtPrice: 30000,
  objectives: [
    "Définir des objectifs de contenu alignés sur le parcours d'achat",
    "Construire des personas à partir de données réelles",
    "Choisir les formats et les canaux adaptés à chaque étape",
    "Planifier la production avec un calendrier éditorial",
    "Réutiliser un contenu pilier sous plusieurs formats",
  ],
  requirements: ["Notions de base en marketing", "Avoir une activité ou un projet à promouvoir"],
  modules: [
    {
      title: "Les fondations d'une stratégie de contenu",
      description: "Objectifs, audience et promesse éditoriale.",
      minutes: 85,
      lessons: [
        {
          title: "Pourquoi le content marketing ?",
          html: `<h3>Attirer plutôt qu'interrompre</h3>
<p>Le content marketing consiste à publier des contenus réellement utiles (articles, vidéos, guides, podcasts) pour attirer une audience, gagner sa confiance puis la convertir en clients. Contrairement à la publicité, qui s'arrête quand le budget s'arrête, un bon contenu continue de produire des visites pendant des mois.</p>
<h3>Un contenu, un objectif</h3>
<ul>
<li><strong>Notoriété</strong> : se faire connaître (articles de blog, vidéos courtes).</li>
<li><strong>Considération</strong> : prouver son expertise (guides, études de cas, webinaires).</li>
<li><strong>Conversion</strong> : aider à décider (comparatifs, démonstrations, témoignages).</li>
<li><strong>Fidélisation</strong> : garder le lien (newsletter, tutoriels d'utilisation).</li>
</ul>
<p>Avant de produire, posez-vous toujours la question : quel changement de comportement attend-on du lecteur après avoir consulté ce contenu ?</p>`,
        },
        {
          title: "Connaître son audience et ses personas",
          html: `<h3>Du public cible au persona</h3>
<p>Un persona est un portrait représentatif d'un segment de clients. Il ne s'invente pas : il se construit à partir d'entretiens, d'avis clients, de questions reçues par le service commercial et de statistiques d'audience.</p>
<h3>Ce qu'un persona doit contenir</h3>
<ul>
<li>Son contexte : métier, âge, outils utilisés, budget.</li>
<li>Ses <strong>objectifs</strong> et ses <strong>frustrations</strong>.</li>
<li>Les questions qu'il se pose avant d'acheter.</li>
<li>Les lieux où il s'informe : réseaux sociaux, moteurs de recherche, groupes, podcasts.</li>
</ul>
<h3>Un exemple</h3>
<p>Une gérante de restaurant veut attirer plus de clients en semaine. Elle cherche des idées concrètes et peu coûteuses, et consulte surtout Facebook et WhatsApp. Un guide pratique de dix idées d'animations lui sera plus utile qu'un long article théorique.</p>
<p>Deux ou trois personas bien documentés suffisent souvent pour démarrer.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel est l'avantage principal d'un contenu de qualité par rapport à une publicité payante ?",
          ["Il continue d'attirer des visiteurs après sa publication", "Il ne demande aucun travail", "Il est toujours viral", "Il remplace le produit"],
          0,
        ),
        sc(
          "Sur quoi doit se fonder un persona ?",
          ["Sur l'intuition du directeur", "Sur des données réelles : entretiens, avis, statistiques", "Sur les goûts de l'équipe marketing", "Sur un modèle copié chez un concurrent"],
          1,
          "Un persona est un portrait construit à partir d'observations, pas d'hypothèses.",
        ),
        vf("Un contenu de type « étude de cas » sert surtout l'objectif de notoriété de masse.", false, "Les études de cas servent plutôt la considération : elles prouvent l'expertise."),
      ],
    },
    {
      title: "Formats, canaux et ligne éditoriale",
      description: "Choisir quoi publier, où et avec quel ton.",
      minutes: 90,
      lessons: [
        {
          title: "Choisir ses formats et ses canaux",
          html: `<h3>Partir de l'audience, pas de la mode</h3>
<p>Il est inutile d'être présent partout. Le bon canal est celui où votre audience cherche des réponses et où vous pouvez publier régulièrement.</p>
<h3>Les familles de formats</h3>
<ul>
<li><strong>Écrit</strong> : articles, guides, études, newsletters. Excellents pour le référencement naturel.</li>
<li><strong>Visuel</strong> : infographies, carrousels, photos. Faciles à partager.</li>
<li><strong>Vidéo</strong> : tutoriels, interviews, témoignages. Forte capacité de démonstration.</li>
<li><strong>Audio</strong> : podcasts, notes vocales. Adaptés à l'écoute en mobilité.</li>
</ul>
<h3>La règle de la capacité</h3>
<p>Mieux vaut deux canaux animés avec constance que cinq comptes abandonnés après un mois. Commencez par un canal « maison » que vous maîtrisez (site ou newsletter) et un canal de diffusion (réseau social), puis élargissez quand le rythme est tenu.</p>`,
        },
        {
          title: "Définir sa ligne éditoriale",
          html: `<h3>Une promesse claire</h3>
<p>La ligne éditoriale décrit de quoi vous parlez, pour qui, avec quel ton et selon quelles règles. Elle garantit la cohérence entre auteurs et dans le temps.</p>
<h3>Les composantes</h3>
<ul>
<li><strong>Les thématiques</strong> : trois à cinq piliers de contenu maximum.</li>
<li><strong>Le ton</strong> : expert, chaleureux, direct, humoristique...</li>
<li><strong>Le point de vue</strong> : ce que votre marque défend et ce qu'elle refuse.</li>
<li><strong>Les règles de forme</strong> : longueur, vocabulaire, usage de l'humour, mentions obligatoires.</li>
</ul>
<h3>Le test de la différence</h3>
<p>Un contenu qui pourrait être signé par n'importe quel concurrent n'est pas différenciant. Cherchez un angle propre : votre expérience terrain, vos données, une position tranchée argumentée.</p>
<blockquote>Dire à tout le monde ce que tout le monde dit revient à ne rien dire.</blockquote>`,
        },
      ],
      quiz: [
        sc(
          "Quelle est la meilleure approche pour choisir ses canaux ?",
          ["Être présent sur tous les réseaux", "Choisir le canal le plus à la mode", "Choisir ceux où l'audience s'informe et que l'on peut animer régulièrement", "Copier les concurrents"],
          2,
        ),
        mc(
          "Quels éléments appartiennent à une ligne éditoriale ?",
          ["Les thématiques", "Le ton", "Le montant du capital social", "Les règles de forme"],
          [0, 1, 3],
          "La ligne éditoriale fixe sujets, ton, point de vue et règles de forme.",
        ),
        sc(
          "Combien de piliers thématiques est-il recommandé de retenir au maximum ?",
          ["Trois à cinq", "Dix à quinze", "Un seul", "Autant que de produits"],
          0,
        ),
      ],
    },
    {
      title: "Produire, diffuser et recycler",
      description: "Organiser la production et prolonger la vie des contenus.",
      minutes: 95,
      lessons: [
        {
          title: "Le calendrier éditorial",
          html: `<h3>Rendre la production prévisible</h3>
<p>Le calendrier éditorial liste, par date, ce qui sera publié, par qui, sur quel canal et dans quel but. Il évite l'improvisation de dernière minute et permet d'anticiper les temps forts (fêtes, salons, lancements, saisons).</p>
<h3>Les colonnes utiles</h3>
<ul>
<li>Date de publication et canal.</li>
<li>Sujet, format et persona visé.</li>
<li>Objectif et appel à l'action.</li>
<li>Responsable, statut (idée, rédaction, relecture, publié).</li>
</ul>
<h3>Bonnes pratiques</h3>
<ol>
<li>Planifiez un mois à l'avance, avec une vision à trois mois.</li>
<li>Gardez 20 % de place pour l'actualité.</li>
<li>Fixez une relecture avant toute publication.</li>
<li>Faites un point mensuel sur ce qui a fonctionné.</li>
</ol>
<p>Un tableur partagé suffit largement pour débuter. Dans ce tableur, ajoutez aussi une colonne « idées en réserve » : elle vous évite de partir de zéro lorsqu'un créneau reste vide.</p>`,
        },
        {
          title: "Contenu pilier et recyclage",
          html: `<h3>Produire une fois, diffuser plusieurs fois</h3>
<p>Un contenu pilier est une ressource longue et approfondie (guide complet, webinaire, étude) qui sert de matière première à de nombreux contenus plus courts.</p>
<h3>Exemple de déclinaison d'un webinaire</h3>
<ul>
<li>Un article de blog résumant les points clés.</li>
<li>Cinq courtes vidéos extraites de l'enregistrement.</li>
<li>Un carrousel présentant trois chiffres marquants.</li>
<li>Une série de messages pour la newsletter.</li>
<li>Un extrait audio pour un podcast.</li>
</ul>
<h3>Adapter, pas copier-coller</h3>
<p>Chaque canal a ses codes : une vidéo verticale de 30 secondes ne se construit pas comme un guide de 3 000 mots. Reprenez l'idée, reformulez le message et adaptez la forme.</p>
<p>Pensez aussi à <strong>mettre à jour</strong> vos anciens contenus performants : c'est souvent plus rentable que de créer à partir de zéro.</p>`,
        },
      ],
      quiz: [
        sc(
          "À quoi sert un calendrier éditorial ?",
          ["À afficher les prix", "À planifier et organiser les publications", "À remplacer la ligne éditoriale", "À mesurer le chiffre d'affaires"],
          1,
        ),
        sc(
          "Qu'est-ce qu'un contenu pilier ?",
          ["Un message publicitaire court", "Un commentaire de client", "Une ressource longue et approfondie déclinable en contenus plus courts", "Un contenu supprimé après un jour"],
          2,
        ),
        vf("Décliner un contenu pilier consiste à copier-coller le même texte sur tous les canaux.", false, "Il faut adapter la forme et le message aux codes de chaque canal."),
      ],
    },
  ],
  exam: [
    sc(
      "Quel objectif correspond à des guides comparatifs et des démonstrations ?",
      ["La conversion", "La notoriété", "La fidélisation uniquement", "La veille concurrentielle"],
      0,
    ),
    sc(
      "Un persona se construit à partir de :",
      ["Hypothèses non vérifiées", "Entretiens, avis clients et données d'audience", "Préférences personnelles du rédacteur", "Tendances des réseaux sociaux uniquement"],
      1,
    ),
    mc(
      "Quels éléments un persona doit-il contenir ?",
      ["Ses objectifs", "Ses frustrations", "Son numéro de carte bancaire", "Les lieux où il s'informe"],
      [0, 1, 3],
    ),
    sc(
      "Quelle pratique est la plus raisonnable pour démarrer ?",
      ["Ouvrir six comptes sociaux en même temps", "Animer régulièrement un ou deux canaux bien choisis", "Publier uniquement quand on a le temps", "Attendre d'avoir un gros budget"],
      1,
    ),
    sc(
      "Quel rôle joue la ligne éditoriale ?",
      ["Elle garantit cohérence de ton et de thèmes entre auteurs et dans le temps", "Elle fixe le prix des produits", "Elle remplace le calendrier", "Elle détermine le budget publicitaire"],
      0,
    ),
    vf("Un calendrier éditorial doit laisser une place à l'actualité.", true, "Une marge d'environ 20 % permet de réagir sans casser le planning."),
    sc(
      "Que faire d'un ancien article qui performe encore bien ?",
      ["Le supprimer", "Le mettre à jour pour prolonger ses résultats", "Le republier à l'identique sur tous les canaux", "L'ignorer"],
      1,
    ),
    sc(
      "Parmi ces déclinaisons d'un webinaire, laquelle est pertinente ?",
      ["Supprimer l'enregistrement", "Le republier tel quel dix fois", "Extraire de courtes vidéos et rédiger un article de synthèse", "Le traduire sans l'adapter"],
      2,
    ),
  ],
};

const COPYWRITING: SeedCourse = {
  title: "Copywriting : écrire pour vendre",
  subtitle: "Titres, accroches et appels à l'action qui donnent envie d'agir",
  description:
    "Apprenez les techniques d'écriture persuasive utilisées par les professionnels : comprendre le lecteur, rédiger des titres percutants, structurer un message de vente et terminer par un appel à l'action clair. Des exercices simples à appliquer dès aujourd'hui.",
  category: "Marketing",
  level: "beginner",
  minutes: 180,
  objectives: [
    "Rédiger des titres et des accroches qui retiennent l'attention",
    "Transformer des caractéristiques en bénéfices concrets",
    "Structurer un texte de vente avec la méthode AIDA",
    "Utiliser la preuve sociale pour renforcer la crédibilité",
    "Écrire un appel à l'action clair et unique",
  ],
  requirements: ["Savoir rédiger en français", "Avoir un produit ou un service à présenter"],
  modules: [
    {
      title: "Comprendre le lecteur et son message",
      description: "Écrire pour quelqu'un, et non pour soi.",
      minutes: 55,
      lessons: [
        {
          title: "Parler le langage du client",
          html: `<h3>Un texte écrit pour une seule personne</h3>
<p>Le copywriting est l'art d'écrire des textes qui poussent à une action précise : acheter, s'inscrire, appeler. Un bon texte commence par l'écoute : relisez les avis clients, les messages reçus, les questions posées au comptoir ou sur WhatsApp, et reprenez les mots exacts utilisés.</p>
<h3>Trois questions avant d'écrire</h3>
<ol>
<li>Qui lit ce texte et que veut-il vraiment ?</li>
<li>Quel problème ou quelle envie ce produit résout-il ?</li>
<li>Quelle action précise doit-il faire ensuite ?</li>
</ol>
<h3>Écrire en « vous »</h3>
<p>Privilégiez le « vous » au « nous ». Comparez : « Nous proposons des cours de comptabilité » et « Vous saurez lire un bilan en quatre semaines ». La deuxième phrase parle du lecteur, de son résultat et d'un délai.</p>
<p>Utilisez des mots simples et des phrases courtes : le lecteur parcourt avant de lire.</p>`,
        },
        {
          title: "Des caractéristiques aux bénéfices",
          html: `<h3>La différence qui change tout</h3>
<p>Une <strong>caractéristique</strong> décrit le produit. Un <strong>bénéfice</strong> décrit ce que le client y gagne. Les gens n'achètent pas une perceuse : ils achètent un trou propre dans le mur, ou une étagère montée sans stress.</p>
<h3>La méthode du « donc »</h3>
<p>Prenez chaque caractéristique et ajoutez « donc... » jusqu'à atteindre un bénéfice émotionnel ou concret.</p>
<ul>
<li>Batterie de 48 heures, <em>donc</em> pas besoin de chargeur en déplacement, <em>donc</em> aucune angoisse de panne.</li>
<li>Livraison en 24 heures, <em>donc</em> votre cadeau arrive à temps.</li>
</ul>
<h3>Rendre le bénéfice tangible</h3>
<p>Chiffrez quand c'est possible : « économisez 2 heures par semaine » est plus convaincant que « gagnez du temps ». Précisez qui en bénéficie et dans quel délai.</p>
<p>Gardez les caractéristiques techniques pour la fin, comme preuve.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle phrase est centrée sur le bénéfice client ?",
          ["Nous sommes leaders depuis 2005", "Notre équipe compte vingt personnes", "Vous préparez votre budget en 15 minutes chaque mois", "Notre application utilise la dernière technologie"],
          2,
        ),
        sc(
          "Où trouver les mots exacts à utiliser dans un texte de vente ?",
          ["Dans les avis et messages des clients", "Dans un dictionnaire de synonymes", "Dans le jargon technique interne", "Dans les textes des concurrents"],
          0,
        ),
        vf("Une caractéristique décrit le produit, un bénéfice décrit ce que le client y gagne.", true),
      ],
    },
    {
      title: "Titres, accroches et structure",
      description: "Retenir l'attention puis conduire le lecteur jusqu'au bout.",
      minutes: 65,
      lessons: [
        {
          title: "Rédiger des titres qui font lire",
          html: `<h3>Le titre décide de tout</h3>
<p>La majorité des lecteurs ne lisent que le titre. Son seul rôle est de donner envie de lire la première phrase, laquelle donne envie de lire la suivante.</p>
<h3>Quelques formules éprouvées</h3>
<ul>
<li><strong>Le bénéfice chiffré</strong> : « Rédigez votre premier devis en 10 minutes ».</li>
<li><strong>La question</strong> : « Perdez-vous des clients à cause de vos horaires ? ».</li>
<li><strong>Le « comment »</strong> : « Comment doubler vos abonnés sans publicité ».</li>
<li><strong>La liste</strong> : « 7 erreurs qui ruinent votre page de vente ».</li>
</ul>
<h3>Les règles à respecter</h3>
<ol>
<li>Soyez clair avant d'être malin : le lecteur doit comprendre l'offre.</li>
<li>Ne promettez que ce que vous tenez : un titre trompeur détruit la confiance.</li>
<li>Testez plusieurs versions et gardez la meilleure.</li>
</ol>
<p>Écrivez au moins dix titres avant de choisir.</p>`,
        },
        {
          title: "La structure AIDA et l'appel à l'action",
          html: `<h3>Un plan simple : AIDA</h3>
<p>La méthode AIDA organise un message de vente en quatre temps.</p>
<ol>
<li><strong>Attention</strong> : une accroche qui interpelle (un problème, un chiffre, une question).</li>
<li><strong>Intérêt</strong> : montrer que vous comprenez la situation du lecteur.</li>
<li><strong>Désir</strong> : présenter les bénéfices, des preuves, des témoignages.</li>
<li><strong>Action</strong> : dire précisément quoi faire maintenant.</li>
</ol>
<h3>L'appel à l'action (CTA)</h3>
<p>Un bon CTA commence par un verbe, est visible et concret : « Réservez ma place gratuite », « Recevoir le guide ». Évitez les formules vagues comme « Cliquez ici » ou « En savoir plus ».</p>
<p>N'en proposez qu'<strong>un seul</strong> par message : plusieurs demandes divisent l'attention et réduisent les réponses.</p>
<blockquote>Un texte sans appel à l'action est une conversation qui s'arrête au milieu.</blockquote>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie le « A » final d'AIDA ?",
          ["Argument", "Audience", "Achat", "Action"],
          3,
        ),
        sc(
          "Quel titre respecte le mieux les règles d'un bon titre ?",
          ["Une offre exceptionnelle !!!", "Réalisez votre bilan comptable en 4 étapes simples", "Découvrez la solution", "Notre entreprise vous présente son catalogue"],
          1,
        ),
        mc(
          "Quelles qualités doit avoir un bon appel à l'action ?",
          ["Il commence par un verbe", "Il est concret", "Il est unique par message", "Il reste volontairement vague"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Crédibilité et amélioration continue",
      description: "Prouver, lever les doutes et tester.",
      minutes: 60,
      lessons: [
        {
          title: "Preuve sociale et réponses aux objections",
          html: `<h3>Pourquoi vous croire ?</h3>
<p>Le lecteur doute par défaut. La <strong>preuve sociale</strong> montre que d'autres personnes ont déjà fait confiance et ont obtenu un résultat : témoignages, notes, nombre de clients, logos, études de cas.</p>
<h3>Une bonne preuve est précise</h3>
<ul>
<li>Un témoignage avec prénom, métier et résultat chiffré vaut mieux que « Super service ! ».</li>
<li>Un nombre exact (« 1 482 commandes livrées ») inspire plus confiance qu'un arrondi flou.</li>
<li>Une photo ou une vidéo réelle renforce l'authenticité.</li>
</ul>
<h3>Traiter les objections</h3>
<p>Listez les freins : prix, délai, peur de se tromper, manque de temps. Répondez-y dans le texte, par exemple avec une garantie « satisfait ou remboursé », une section de questions fréquentes ou une démonstration.</p>
<p>Ne jamais inventer un avis : c'est illégal dans de nombreux pays et ruine votre réputation.</p>`,
        },
        {
          title: "Relire, tester et améliorer",
          html: `<h3>Écrire, c'est réécrire</h3>
<p>Le premier jet sert à sortir les idées. Le travail de copywriter commence à la relecture : couper, simplifier, clarifier.</p>
<h3>Une liste de contrôle de relecture</h3>
<ul>
<li>Chaque phrase apporte-t-elle une information ou un bénéfice ?</li>
<li>Peut-on supprimer les adverbes et les mots creux (« très », « vraiment », « de manière à ») ?</li>
<li>Le texte est-il lisible à voix haute sans buter ?</li>
<li>L'appel à l'action est-il évident ?</li>
</ul>
<h3>Le test A/B</h3>
<p>Pour savoir quelle version est la meilleure, diffusez deux variantes à deux groupes équivalents en ne changeant <strong>qu'un seul élément</strong> à la fois (le titre, le bouton, la photo). Comparez ensuite le taux de clic ou de conversion, avec un échantillon suffisant.</p>
<p>Notez vos résultats : au fil du temps, vous construirez vos propres règles.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel témoignage est le plus convaincant ?",
          ["« Génial ! »", "« Très bon produit »", "« Je recommande »", "« Awa, couturière à Abidjan : mes commandes ont augmenté de 30 % en deux mois »"],
          3,
        ),
        sc(
          "Dans un test A/B, combien d'éléments doit-on changer à la fois ?",
          ["Un seul", "Tous", "Au moins cinq", "Aucun"],
          0,
          "Changer un seul élément permet d'attribuer la différence de résultat à cet élément.",
        ),
        vf("Il est acceptable d'inventer des avis clients si le produit est bon.", false, "Les faux avis sont trompeurs, souvent illégaux et détruisent la confiance."),
      ],
    },
  ],
  exam: [
    sc(
      "Pourquoi écrire en « vous » plutôt qu'en « nous » ?",
      ["Parce que c'est plus formel", "Parce que cela centre le texte sur le lecteur", "Parce que c'est obligatoire", "Parce que cela allonge le texte"],
      1,
    ),
    sc(
      "« Livraison en 24 heures, donc votre cadeau arrive à temps » illustre :",
      ["Un bénéfice dérivé d'une caractéristique", "Une objection", "Un test A/B", "Un slogan"],
      0,
    ),
    sc(
      "Quel est le rôle principal d'un titre ?",
      ["Résumer tout le texte", "Donner envie de lire la suite", "Présenter le prix", "Citer le nom de l'entreprise"],
      1,
    ),
    mc(
      "Quelles formules de titre sont citées dans la formation ?",
      ["Le bénéfice chiffré", "La liste", "La menace", "Le « comment »"],
      [0, 1, 3],
    ),
    sc(
      "Dans la méthode AIDA, que vise l'étape « Désir » ?",
      ["Présenter les bénéfices et les preuves", "Capter l'attention", "Demander l'achat", "Remercier le lecteur"],
      0,
    ),
    sc(
      "Quel appel à l'action est le plus efficace ?",
      ["En savoir plus", "Cliquez ici", "Voir", "Recevoir mon guide gratuit"],
      3,
    ),
    vf("Un message de vente devrait proposer plusieurs appels à l'action différents pour laisser le choix.", false, "Un seul appel à l'action concentre l'attention du lecteur."),
    sc(
      "Pour répondre à l'objection « et si je ne suis pas satisfait ? », on peut proposer :",
      ["Une longue liste de caractéristiques", "Un prix plus élevé", "Une garantie satisfait ou remboursé", "Un titre plus court"],
      2,
    ),
  ],
};

const STORYTELLING_MARQUE: SeedCourse = {
  title: "Storytelling de marque : bâtir un récit fédérateur",
  subtitle: "Donner du sens à votre marque grâce à une histoire cohérente et partagée",
  description:
    "Découvrez comment construire le récit d'une marque : son origine, sa mission, ses valeurs et ses héros. Vous apprendrez à utiliser des structures narratives éprouvées et à décliner votre histoire dans tous vos supports, de façon authentique.",
  category: "Marketing",
  level: "intermediate",
  minutes: 210,
  price: 17500,
  objectives: [
    "Distinguer l'histoire de marque d'une simple présentation d'entreprise",
    "Formuler une mission, des valeurs et une promesse cohérentes",
    "Appliquer une structure narrative pour raconter un parcours client",
    "Choisir un héros et un conflit crédibles",
    "Décliner un récit sur plusieurs supports en gardant la cohérence",
  ],
  requirements: ["Avoir une marque, un projet ou une organisation à valoriser"],
  modules: [
    {
      title: "Ce qu'est un récit de marque",
      description: "Les composantes d'une histoire qui engage.",
      minutes: 65,
      lessons: [
        {
          title: "De la présentation à l'histoire",
          html: `<h3>Pourquoi raconter ?</h3>
<p>Un être humain retient mieux une histoire qu'une liste de faits : un récit crée des images, des émotions et du sens. Une marque qui raconte donne une raison de la préférer au-delà du prix et des caractéristiques.</p>
<h3>Ce qu'est (et n'est pas) le storytelling de marque</h3>
<ul>
<li>Ce n'est <strong>pas</strong> la chronologie de l'entreprise (« fondée en 1998, puis agrandie en 2005 »).</li>
<li>Ce n'est <strong>pas</strong> inventer des légendes : le récit doit être vrai.</li>
<li>C'est expliquer <strong>pourquoi</strong> la marque existe, ce qu'elle veut changer et pour qui.</li>
</ul>
<h3>Les ingrédients</h3>
<p>Un bon récit comprend un contexte, un personnage avec un objectif, un obstacle, une transformation et un message final. Dans une marque, le client est souvent le héros et la marque son guide.</p>
<blockquote>Les gens n'achètent pas ce que vous faites, ils achètent pourquoi vous le faites.</blockquote>`,
        },
        {
          title: "Mission, valeurs et promesse",
          html: `<h3>Le socle du récit</h3>
<p>Avant de raconter, il faut savoir ce que l'on défend. Trois notions structurent le socle d'une marque.</p>
<ul>
<li><strong>La mission</strong> : la raison d'être, le problème que l'on s'efforce de résoudre.</li>
<li><strong>Les valeurs</strong> : trois à cinq principes qui guident les décisions, et qui se voient dans les actes.</li>
<li><strong>La promesse</strong> : l'engagement concret envers le client, que l'on doit pouvoir tenir.</li>
</ul>
<h3>Le test de l'authenticité</h3>
<p>Une valeur n'existe que si elle a un coût. Dire « nous sommes transparents » n'a de sens que si vous publiez vos prix, vos origines ou vos erreurs. Vérifiez que chaque valeur est illustrée par au moins un fait réel.</p>
<h3>Exemple</h3>
<p>Une coopérative de karité peut raconter sa mission (garantir un revenu juste aux productrices), ses valeurs (équité, qualité) et sa promesse (un beurre pur, traçable jusqu'au village).</p>`,
        },
      ],
      quiz: [
        sc(
          "Que doit principalement expliquer un récit de marque ?",
          ["La liste des produits", "L'organigramme", "Pourquoi la marque existe et ce qu'elle veut changer", "Les dates clés de l'entreprise"],
          2,
        ),
        sc(
          "Dans le storytelling de marque, qui est souvent le héros ?",
          ["Le client", "Le fondateur uniquement", "Le concurrent", "Le comptable"],
          0,
        ),
        vf("Le récit d'une marque peut inclure des éléments inventés tant qu'ils sont émouvants.", false, "Le récit doit rester vrai pour être crédible."),
      ],
    },
    {
      title: "Structures et personnages",
      description: "Les schémas narratifs qui fonctionnent.",
      minutes: 70,
      lessons: [
        {
          title: "Les structures narratives éprouvées",
          html: `<h3>Un schéma simple en cinq temps</h3>
<p>La plupart des récits efficaces suivent une trame proche du schéma narratif classique.</p>
<ol>
<li><strong>Situation initiale</strong> : le contexte, le personnage et son quotidien.</li>
<li><strong>Élément déclencheur</strong> : un problème ou une opportunité bouscule l'équilibre.</li>
<li><strong>Péripéties</strong> : essais, obstacles, doutes.</li>
<li><strong>Dénouement</strong> : la solution, avec l'aide de la marque.</li>
<li><strong>Situation finale</strong> : la transformation obtenue.</li>
</ol>
<h3>Le principe « avant / après »</h3>
<p>Une histoire efficace montre un contraste net : l'avant (frustration) et l'après (soulagement, fierté, liberté). Sans conflit, il n'y a pas d'histoire, seulement une publicité.</p>
<h3>Rester concret</h3>
<p>Préférez une scène précise (un prénom, un lieu, un détail) à une généralité. « Fatou comptait ses stocks à la main chaque dimanche soir » vaut mieux que « les commerçants perdent du temps ».</p>`,
        },
        {
          title: "Choisir son héros et son conflit",
          html: `<h3>Le client au centre</h3>
<p>Dans la plupart des histoires de marque, la marque n'est pas le héros mais le <strong>guide</strong> : elle comprend le problème, propose un plan et donne les moyens d'agir. Le héros, lui, accomplit la transformation.</p>
<h3>Trois types de héros</h3>
<ul>
<li><strong>Le client</strong> : le plus fréquent, très identifiable.</li>
<li><strong>Le fondateur</strong> : utile pour raconter l'origine et incarner les valeurs.</li>
<li><strong>L'équipe ou le producteur</strong> : pour valoriser savoir-faire et coulisses.</li>
</ul>
<h3>Un conflit crédible</h3>
<p>Le conflit est l'obstacle que le héros doit surmonter : un manque de temps, un doute, une injustice, un défi technique. Il doit être reconnaissable par votre audience, sinon elle ne s'identifiera pas.</p>
<p>Évitez de faire de la marque une sauveuse miraculeuse : la solution est un outil, le courage reste celui du héros.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel est l'élément qui déclenche réellement une histoire ?",
          ["La conclusion", "La présentation du prix", "Un problème ou une opportunité qui bouscule l'équilibre", "La signature"],
          2,
        ),
        sc(
          "Quel rôle joue habituellement la marque dans le récit centré sur le client ?",
          ["Le guide", "Le public", "L'adversaire", "Le narrateur extérieur sans lien"],
          0,
        ),
        mc(
          "Quels sont des héros possibles d'une histoire de marque ?",
          ["Le client", "Le fondateur", "L'équipe ou le producteur", "Le logo"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Décliner et maintenir son récit",
      description: "Cohérence, supports et authenticité dans la durée.",
      minutes: 75,
      lessons: [
        {
          title: "Raconter sur tous les supports",
          html: `<h3>Une histoire, plusieurs formes</h3>
<p>Le même récit s'exprime différemment selon le support. L'essentiel est de conserver le même fil conducteur : mission, valeurs, ton.</p>
<ul>
<li><strong>Site web</strong> : une page « À propos » centrée sur le pourquoi et sur des preuves.</li>
<li><strong>Réseaux sociaux</strong> : scènes courtes, coulisses, portraits de clients.</li>
<li><strong>Vidéo</strong> : témoignage ou film d'origine de deux minutes.</li>
<li><strong>Emballage et points de vente</strong> : une phrase d'histoire, un détail d'origine.</li>
<li><strong>Équipe commerciale</strong> : une version orale de 30 secondes à connaître par cœur.</li>
</ul>
<h3>Le pitch de 30 secondes</h3>
<p>Préparez une version courte : le problème, la solution, la preuve. Elle servira de base à toutes les autres déclinaisons.</p>
<p>Associez chaque support à un objectif (faire connaître, rassurer, convaincre) plutôt que de tout dire partout.</p>`,
        },
        {
          title: "Authenticité et cohérence dans le temps",
          html: `<h3>Un récit qui se vit</h3>
<p>Le plus grand risque du storytelling est l'écart entre le discours et la réalité. Une marque qui raconte un engagement écologique tout en négligeant ses emballages sera vite démentie sur les réseaux.</p>
<h3>Quelques garde-fous</h3>
<ul>
<li>Appuyez chaque affirmation sur un fait vérifiable.</li>
<li>Associez les équipes : si les employés ne se reconnaissent pas dans l'histoire, elle sonnera faux.</li>
<li>Reconnaissez vos limites : admettre une erreur renforce souvent la confiance.</li>
<li>Faites évoluer le récit sans trahir la mission : ajoutez des chapitres, ne réécrivez pas le début.</li>
</ul>
<h3>Mesurer l'effet</h3>
<p>Suivez la mémorisation de la marque, les partages, le temps passé sur la page « À propos » et les verbatims clients qui reprennent vos mots. Si vos clients racontent votre histoire à votre place, le récit fonctionne.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle est la finalité du pitch de 30 secondes ?",
          ["Remplacer le site web", "Servir de base courte à toutes les déclinaisons du récit", "Présenter les statuts juridiques", "Annoncer des promotions"],
          1,
        ),
        sc(
          "Quel est le principal risque du storytelling ?",
          ["Il coûte toujours trop cher", "Il est interdit par la loi", "Il n'intéresse jamais les jeunes", "Un écart entre le récit et la réalité"],
          3,
        ),
        vf("Faire évoluer un récit de marque signifie réécrire sa mission à chaque campagne.", false, "On ajoute des chapitres sans trahir la mission d'origine."),
      ],
    },
  ],
  exam: [
    sc(
      "Qu'est-ce qui distingue une histoire de marque d'une chronologie d'entreprise ?",
      ["Elle est plus longue", "Elle explique le pourquoi et la transformation", "Elle ne contient pas de dates", "Elle est rédigée par un journaliste"],
      1,
    ),
    sc(
      "Une valeur de marque n'est crédible que si :",
      ["Elle est affichée dans les locaux", "Elle est copiée d'un concurrent", "Elle est illustrée par des actes réels", "Elle est écrite en anglais"],
      2,
    ),
    mc(
      "Quels éléments composent le socle d'une marque ?",
      ["La mission", "Les valeurs", "La promesse", "Le budget publicitaire"],
      [0, 1, 2],
    ),
    sc(
      "Quel est le bon ordre simplifié d'un schéma narratif ?",
      ["Situation initiale, déclencheur, péripéties, dénouement, situation finale", "Dénouement, situation initiale, péripéties", "Déclencheur, situation finale, dénouement", "Péripéties, déclencheur, signature"],
      0,
    ),
    vf("Sans conflit ni obstacle, un texte est surtout une publicité et non une histoire.", true),
    sc(
      "Pourquoi préférer une scène précise à une généralité ?",
      ["Elle est plus courte", "Elle est plus concrète et facile à retenir", "Elle évite de parler du client", "Elle remplace la mission"],
      1,
    ),
    sc(
      "Que faire si l'équipe ne se reconnaît pas dans le récit ?",
      ["L'ignorer", "Le diffuser plus fort", "Le réviser avec les équipes pour qu'il soit sincère", "Embaucher une agence"],
      2,
    ),
    sc(
      "Quel indicateur montre que le récit fonctionne ?",
      ["Les clients reprennent votre histoire avec leurs propres mots", "Le nombre de pages du site", "La couleur du logo", "Le nombre de concurrents"],
      0,
    ),
  ],
};

const PODCAST: SeedCourse = {
  title: "Créer et lancer un podcast de marque",
  subtitle: "De l'idée au premier épisode : concept, enregistrement, diffusion et audience",
  description:
    "Apprenez à concevoir un podcast qui sert votre marque : choisir un concept et un format, s'équiper à petit budget, enregistrer et monter proprement, puis publier et faire grandir votre audience. Une méthode pas à pas, sans matériel coûteux.",
  category: "Marketing",
  level: "beginner",
  minutes: 195,
  price: 12500,
  objectives: [
    "Définir un concept de podcast clair, adapté à une audience précise",
    "Choisir un format d'épisode et une durée cohérents",
    "Enregistrer un son propre avec un équipement modeste",
    "Monter un épisode et le publier sur les plateformes d'écoute",
    "Promouvoir le podcast et suivre ses statistiques",
  ],
  requirements: ["Un ordinateur ou un smartphone", "Aucune expérience audio nécessaire"],
  modules: [
    {
      title: "Concevoir son podcast",
      description: "Concept, audience et format.",
      minutes: 60,
      lessons: [
        {
          title: "Trouver son concept et son audience",
          html: `<h3>Un podcast pour qui, pour quoi ?</h3>
<p>Un podcast est une émission audio diffusée à la demande, que l'on écoute en marchant, en conduisant ou en travaillant. Pour une marque, c'est un moyen de s'installer dans le quotidien de son audience et de prouver son expertise sur la durée.</p>
<h3>Trois questions pour fixer le concept</h3>
<ol>
<li><strong>Quelle audience</strong> visez-vous précisément ?</li>
<li><strong>Quelle promesse</strong> lui faites-vous (apprendre, s'inspirer, se divertir) ?</li>
<li><strong>Quel angle</strong> vous distingue des autres émissions sur le sujet ?</li>
</ol>
<h3>Formuler la promesse</h3>
<p>Rédigez-la en une phrase : « Chaque semaine, 20 minutes pour aider les artisans à trouver leurs premiers clients en ligne ». Si vous ne pouvez pas l'écrire simplement, le concept n'est pas encore assez clair.</p>
<p>Choisissez un titre court, facile à retenir et à épeler, et vérifiez qu'il n'est pas déjà utilisé.</p>`,
        },
        {
          title: "Formats, durée et rythme",
          html: `<h3>Le format structure l'effort</h3>
<p>Le format détermine le temps de préparation et la régularité possible.</p>
<ul>
<li><strong>Le solo</strong> : vous parlez seul. Simple à organiser, demande de la préparation.</li>
<li><strong>L'interview</strong> : un invité apporte son expertise et son public. Il faut préparer des questions.</li>
<li><strong>Le débat ou duo</strong> : dynamique, mais exige une bonne coordination.</li>
<li><strong>Le récit documentaire</strong> : très riche, mais long à produire.</li>
</ul>
<h3>Durée et régularité</h3>
<p>La durée idéale correspond à un moment d'écoute de votre audience : trajet, pause, sport. Entre 15 et 40 minutes convient à la plupart des cas. Mais la régularité compte davantage que la durée : mieux vaut un épisode toutes les deux semaines tenu pendant un an qu'un rythme hebdomadaire abandonné après trois épisodes.</p>
<p>Préparez une <strong>saison</strong> de 8 à 10 épisodes avant de lancer.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que doit contenir la promesse d'un podcast ?",
          ["Le budget du podcast", "La liste des invités", "Ce que l'audience va y gagner, formulé simplement", "Le nom du logiciel de montage"],
          2,
        ),
        sc(
          "Qu'est-ce qui compte le plus pour la réussite à long terme d'un podcast ?",
          ["La régularité de publication", "Un micro très coûteux", "Des épisodes toujours très longs", "Une musique originale"],
          0,
        ),
        vf("Le format interview repose sur l'expertise d'un invité et demande de préparer des questions.", true),
      ],
    },
    {
      title: "Enregistrer et monter",
      description: "Matériel, prise de son et post-production.",
      minutes: 70,
      lessons: [
        {
          title: "Équipement et prise de son",
          html: `<h3>La qualité du son prime</h3>
<p>Les auditeurs pardonnent une idée imparfaite, rarement un son mauvais. Heureusement, un bon résultat s'obtient avec peu de moyens.</p>
<h3>Le matériel minimal</h3>
<ul>
<li>Un <strong>micro USB</strong> dynamique ou un micro-cravate : plus efficace que le micro intégré d'un ordinateur.</li>
<li>Un <strong>casque fermé</strong> pour contrôler ce que vous enregistrez.</li>
<li>Un logiciel gratuit comme Audacity ou une application de smartphone.</li>
</ul>
<h3>Les bons réflexes</h3>
<ol>
<li>Choisissez une pièce calme, meublée (rideaux, tapis, canapé) : elle limite l'écho.</li>
<li>Placez le micro à une dizaine de centimètres de la bouche, légèrement sur le côté.</li>
<li>Coupez notifications, ventilateurs et climatiseurs.</li>
<li>Faites un test de 20 secondes et réécoutez-le au casque avant de commencer.</li>
</ol>
<p>Pour une interview à distance, demandez à l'invité d'enregistrer aussi de son côté.</p>`,
        },
        {
          title: "Montage et publication",
          html: `<h3>Un montage léger mais soigné</h3>
<p>Le montage retire les silences longs, les hésitations excessives et les erreurs, sans dénaturer la parole. Visez un rendu naturel.</p>
<h3>Les étapes</h3>
<ol>
<li>Écouter l'enregistrement et marquer les passages à couper.</li>
<li>Réduire le bruit de fond et équilibrer le volume des voix.</li>
<li>Ajouter un générique court et un appel à l'action à la fin.</li>
<li>Exporter en MP3 avec des métadonnées complètes (titre, description, numéro).</li>
</ol>
<h3>Publier sur les plateformes</h3>
<p>Vous téléversez vos épisodes chez un hébergeur de podcasts. Celui-ci génère un <strong>flux RSS</strong> que vous soumettez aux plateformes d'écoute (Spotify, Apple Podcasts, Deezer...). Une fois le flux validé, chaque nouvel épisode apparaît automatiquement partout.</p>
<p>Fournissez une image de couverture carrée, lisible même en petite taille.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel élément améliore le plus facilement la qualité sonore à petit budget ?",
          ["Enregistrer dans une pièce bruyante", "S'éloigner du micro", "Utiliser le haut-parleur du téléphone", "Un micro USB dans une pièce calme et meublée"],
          3,
        ),
        sc(
          "À quoi sert le flux RSS d'un podcast ?",
          ["À alimenter automatiquement les plateformes d'écoute", "À améliorer la qualité audio", "À supprimer les silences", "À créer le logo"],
          0,
        ),
        mc(
          "Quelles actions font partie du montage d'un épisode ?",
          ["Retirer les erreurs et longs silences", "Équilibrer le volume des voix", "Ajouter un générique et un appel à l'action", "Changer le sujet de l'épisode"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Faire grandir son audience",
      description: "Promotion et analyse des statistiques.",
      minutes: 65,
      lessons: [
        {
          title: "Promouvoir son podcast",
          html: `<h3>Le contenu ne se découvre pas seul</h3>
<p>Un épisode publié sans promotion reste invisible. Prévoyez la diffusion dès la préparation.</p>
<h3>Les leviers principaux</h3>
<ul>
<li><strong>Les invités</strong> : ils partagent l'épisode avec leur propre communauté.</li>
<li><strong>Les extraits</strong> : de courts passages en vidéo avec sous-titres pour les réseaux sociaux.</li>
<li><strong>Le site et la newsletter</strong> : une page par épisode avec résumé et transcription améliorent aussi le référencement.</li>
<li><strong>Les avis et notes</strong> : demandez poliment aux auditeurs de noter l'émission.</li>
<li><strong>Les échanges entre podcasts</strong> : recommandations croisées avec des émissions voisines.</li>
</ul>
<h3>Une règle d'or</h3>
<p>Concentrez-vous d'abord sur les trois premiers épisodes : publiez-les en même temps au lancement, pour que le nouvel auditeur puisse enchaîner. Le bouche-à-oreille reste le meilleur moteur de croissance d'un podcast.</p>`,
        },
        {
          title: "Mesurer et améliorer",
          html: `<h3>Les indicateurs utiles</h3>
<p>Votre hébergeur fournit des statistiques. Quelques-unes méritent une attention particulière.</p>
<ul>
<li><strong>Les écoutes par épisode</strong> (téléchargements) : mesure de la portée.</li>
<li><strong>Le taux de complétion</strong> : la part de l'épisode réellement écoutée.</li>
<li><strong>Les abonnés</strong> : l'audience fidèle qui revient.</li>
<li><strong>L'origine du trafic</strong> : plateformes, réseaux, site.</li>
</ul>
<h3>Interpréter sans se tromper</h3>
<p>Un nombre d'écoutes faible au début est normal. Analysez plutôt la <strong>tendance</strong> et les épisodes qui retiennent le plus longtemps : ils révèlent les sujets et les formats que votre audience préfère.</p>
<h3>Boucle d'amélioration</h3>
<ol>
<li>Repérer les trois épisodes les plus écoutés.</li>
<li>Identifier ce qu'ils ont en commun (sujet, invité, durée).</li>
<li>Reproduire ces réussites dans la saison suivante.</li>
<li>Interroger les auditeurs par un court sondage.</li>
</ol>`,
        },
      ],
      quiz: [
        sc(
          "Pourquoi les invités sont-ils un levier de promotion ?",
          ["Ils réduisent la durée", "Ils paient la production", "Ils partagent l'épisode avec leur propre communauté", "Ils remplacent le montage"],
          2,
        ),
        sc(
          "Que mesure le taux de complétion d'un épisode ?",
          ["Le nombre d'abonnés", "La part de l'épisode réellement écoutée", "Le nombre d'invités", "Le poids du fichier"],
          1,
        ),
        vf("Il vaut mieux observer la tendance des écoutes dans le temps qu'un chiffre isolé au lancement.", true, "Les débuts sont modestes ; la tendance est plus révélatrice."),
      ],
    },
  ],
  exam: [
    sc(
      "Quelle est la première étape pour concevoir un podcast ?",
      ["Choisir la musique", "Acheter un micro professionnel", "Définir l'audience visée et la promesse", "Ouvrir un compte publicitaire"],
      2,
    ),
    sc(
      "Quelle durée convient à la plupart des podcasts selon la formation ?",
      ["Entre 15 et 40 minutes, en fonction du moment d'écoute", "Plus de trois heures", "Moins d'une minute", "Exactement une heure"],
      0,
    ),
    mc(
      "Quels éléments font partie d'un équipement minimal ?",
      ["Un micro USB", "Un casque fermé", "Un logiciel d'enregistrement gratuit", "Un studio insonorisé de 50 m²"],
      [0, 1, 2],
    ),
    sc(
      "Que faire pour limiter l'écho lors de l'enregistrement ?",
      ["Enregistrer dans une salle vide et carrelée", "Parler très fort", "Choisir une pièce meublée avec rideaux et tapis", "Enregistrer dehors près d'une route"],
      2,
    ),
    sc(
      "Quel format de fichier est exporté pour la publication, selon la formation ?",
      ["DOCX", "MP3", "PDF", "ZIP"],
      1,
    ),
    vf("Une fois le flux RSS validé, chaque nouvel épisode apparaît automatiquement sur les plateformes.", true),
    sc(
      "Que faire des épisodes les plus écoutés ?",
      ["Les supprimer", "Les ignorer", "Identifier ce qu'ils ont en commun et le reproduire", "Les republier chaque jour"],
      2,
    ),
    sc(
      "Pourquoi publier trois épisodes au lancement ?",
      ["Pour que le nouvel auditeur puisse enchaîner", "Pour contourner le flux RSS", "Parce que c'est obligatoire", "Pour éviter de faire un montage"],
      0,
    ),
  ],
};

const VIDEO_MARKETING: SeedCourse = {
  title: "Vidéo marketing avec un smartphone",
  subtitle: "Scénariser, filmer et diffuser des vidéos courtes qui servent vos objectifs",
  description:
    "Produisez des vidéos efficaces sans équipe ni studio : définir un objectif, écrire un script court, filmer avec un smartphone, monter et sous-titrer, puis diffuser sur les bons canaux. Une formation pratique pour petites équipes et entrepreneurs.",
  category: "Marketing",
  level: "beginner",
  minutes: 180,
  price: 0,
  objectives: [
    "Définir l'objectif et le format d'une vidéo marketing",
    "Écrire un script court avec une accroche dans les premières secondes",
    "Filmer avec un smartphone en soignant lumière, cadre et son",
    "Monter et sous-titrer une vidéo verticale",
  ],
  requirements: ["Un smartphone récent", "Aucune expérience de tournage requise"],
  modules: [
    {
      title: "Préparer sa vidéo",
      description: "Objectif, format et script.",
      minutes: 55,
      lessons: [
        {
          title: "Objectif, public et format",
          html: `<h3>Pourquoi filmer ?</h3>
<p>La vidéo capte l'attention, montre un produit en situation et crée de la proximité. Mais une vidéo sans objectif est du temps perdu. Avant de filmer, répondez à trois questions : pour qui, pour quoi faire, où sera-t-elle vue ?</p>
<h3>Associer objectif et format</h3>
<ul>
<li><strong>Faire connaître</strong> : courte vidéo verticale de 15 à 45 secondes pour les réseaux.</li>
<li><strong>Convaincre</strong> : démonstration produit ou témoignage client d'une à deux minutes.</li>
<li><strong>Former et rassurer</strong> : tutoriel ou réponse aux questions fréquentes.</li>
<li><strong>Humaniser</strong> : coulisses, portrait de l'équipe.</li>
</ul>
<h3>Le format vertical</h3>
<p>La majorité des vidéos se regardent sur mobile : le format <strong>vertical 9:16</strong> occupe tout l'écran et convient aux formats courts. Pour un site ou une chaîne de longue durée, le format horizontal 16:9 reste adapté.</p>`,
        },
        {
          title: "Écrire un script court et accrocheur",
          html: `<h3>Les trois premières secondes</h3>
<p>Sur mobile, le spectateur décide très vite s'il reste ou s'il passe. Votre <strong>accroche</strong> doit donc apparaître immédiatement : une question, un résultat surprenant, un problème que le public reconnaît.</p>
<h3>Une structure simple</h3>
<ol>
<li><strong>Accroche</strong> : « Vous perdez du temps à répondre aux mêmes questions ? »</li>
<li><strong>Corps</strong> : une idée unique, développée en deux ou trois points.</li>
<li><strong>Preuve ou démonstration</strong> : montrer plutôt que dire.</li>
<li><strong>Appel à l'action</strong> : « Abonnez-vous » ou « Écrivez-nous ».</li>
</ol>
<h3>Conseils d'écriture</h3>
<ul>
<li>Une vidéo = une idée.</li>
<li>Écrivez comme vous parlez, avec des phrases courtes.</li>
<li>Prévoyez du texte à l'écran : beaucoup regardent sans le son.</li>
</ul>
<p>Préparez un plan de plans (liste des images à tourner) pour gagner du temps pendant le tournage.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel format convient le mieux à une vidéo courte destinée aux réseaux sociaux mobiles ?",
          ["Le format vertical 9:16", "Un format carré 1:10", "Une diapositive fixe", "Un format panoramique 32:9"],
          0,
        ),
        sc(
          "Pourquoi prévoir du texte à l'écran ?",
          ["Pour allonger la vidéo", "Parce que beaucoup de personnes regardent sans le son", "Pour masquer les défauts d'image", "Parce que c'est obligatoire"],
          1,
        ),
        vf("Une vidéo marketing efficace développe de nombreuses idées différentes pour informer au maximum.", false, "Une vidéo, une idée : la clarté retient l'attention."),
      ],
    },
    {
      title: "Filmer avec un smartphone",
      description: "Lumière, cadrage et son.",
      minutes: 60,
      lessons: [
        {
          title: "Lumière, cadre et stabilité",
          html: `<h3>La lumière avant tout</h3>
<p>La meilleure lumière est gratuite : la fenêtre. Placez-vous face à elle, jamais dos à la fenêtre, sinon votre visage sera sombre. Évitez le plein soleil de midi et les éclairages mixtes qui donnent des teintes étranges.</p>
<h3>Cadrer correctement</h3>
<ul>
<li>Placez l'objectif à hauteur des yeux.</li>
<li>Utilisez la <strong>règle des tiers</strong> : les yeux sur le tiers supérieur de l'image.</li>
<li>Laissez un peu d'espace au-dessus de la tête, sans en laisser trop.</li>
<li>Soignez l'arrière-plan : rangé, sobre, sans éléments distrayants.</li>
</ul>
<h3>Stabiliser</h3>
<p>Une image tremblante donne un rendu amateur. Utilisez un petit trépied ou posez le téléphone contre un support solide. Nettoyez l'objectif et filmez toujours à l'horizontale ou à la verticale choisie, sans changer en cours de tournage.</p>
<p>Activez la grille d'affichage de l'appareil photo pour vous aider à aligner l'image.</p>`,
        },
        {
          title: "Soigner le son",
          html: `<h3>Le son pèse plus que l'image</h3>
<p>Un spectateur supporte une image moyenne, mais quitte une vidéo dont le son est inaudible. Le micro intégré fonctionne s'il est proche de la source.</p>
<h3>Améliorer la prise de son</h3>
<ol>
<li>Filmez dans un lieu silencieux et fermez les fenêtres.</li>
<li>Rapprochez-vous du téléphone ou utilisez un micro-cravate à petit prix.</li>
<li>Évitez les pièces vides et réverbérantes.</li>
<li>Faites un test de dix secondes et réécoutez-le avant de lancer le tournage.</li>
</ol>
<h3>Une checklist avant de tourner</h3>
<ul>
<li>Batterie chargée et espace de stockage suffisant.</li>
<li>Mode avion pour éviter les appels et notifications.</li>
<li>Objectif nettoyé.</li>
<li>Script ou plan de plans à portée de main.</li>
</ul>
<p>Filmez toujours quelques plans de coupe (détails, gestes, produit) : ils faciliteront le montage.</p>`,
        },
      ],
      quiz: [
        sc(
          "Où se placer par rapport à la fenêtre pour une bonne lumière naturelle ?",
          ["Dos à la fenêtre", "Sous une lampe de plafond uniquement", "Dans un couloir sombre", "Face à la fenêtre"],
          3,
        ),
        sc(
          "Quelle règle de composition place les yeux sur le tiers supérieur de l'image ?",
          ["La règle des tiers", "La règle des quarts", "La règle de l'horizon", "La règle d'or du son"],
          0,
        ),
        mc(
          "Quelles pratiques améliorent la prise de son ?",
          ["Filmer dans un lieu silencieux", "Se rapprocher du micro", "Faire un test et le réécouter", "Filmer près d'une route passante"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Monter et diffuser",
      description: "Montage, sous-titres et mesure des résultats.",
      minutes: 65,
      lessons: [
        {
          title: "Montage et sous-titres",
          html: `<h3>Monter simplement</h3>
<p>Des applications gratuites sur smartphone suffisent : elles permettent de couper, d'assembler et d'ajouter du texte. L'objectif est un rythme dynamique.</p>
<h3>Les règles de base</h3>
<ul>
<li>Coupez les débuts et les fins inutiles : commencez directement par l'accroche.</li>
<li>Changez de plan toutes les 3 à 5 secondes pour relancer l'attention.</li>
<li>Gardez une musique discrète, libre de droits, qui ne couvre pas la voix.</li>
<li>Terminez par un appel à l'action clair.</li>
</ul>
<h3>Les sous-titres</h3>
<p>Ils rendent la vidéo compréhensible sans le son et accessible aux personnes sourdes ou malentendantes. Utilisez une police lisible, un contraste fort, et gardez deux lignes maximum à l'écran. Vérifiez toujours la transcription automatique : elle contient souvent des erreurs, notamment sur les noms propres.</p>
<p>Respectez les droits : n'utilisez que des musiques et images dont vous avez la licence.</p>`,
        },
        {
          title: "Diffuser et mesurer",
          html: `<h3>Adapter à chaque plateforme</h3>
<p>Chaque plateforme a ses usages : vidéos courtes et verticales pour les formats de type « reels » ou « shorts », contenus plus longs pour les chaînes de vidéo à la demande, extraits pour les messageries et la newsletter.</p>
<h3>Optimiser la publication</h3>
<ul>
<li>Rédigez un titre et une description clairs, avec des mots-clés que l'audience recherche.</li>
<li>Choisissez une image de couverture lisible.</li>
<li>Publiez à des moments où votre public est actif et testez plusieurs créneaux.</li>
</ul>
<h3>Les indicateurs</h3>
<ul>
<li><strong>Le nombre de vues</strong> : portée brute.</li>
<li><strong>Le taux de rétention</strong> : à quel moment les spectateurs quittent la vidéo.</li>
<li><strong>Les interactions</strong> : likes, partages, commentaires, enregistrements.</li>
<li><strong>Les actions</strong> : clics, messages, ventes liés à la vidéo.</li>
</ul>
<p>Si la plupart des spectateurs partent au bout de trois secondes, travaillez votre accroche.</p>`,
        },
      ],
      quiz: [
        sc(
          "Pourquoi ajouter des sous-titres à une vidéo ?",
          ["Pour qu'elle reste compréhensible sans le son et accessible", "Pour augmenter le poids du fichier", "Pour cacher l'image", "Pour remplacer la musique"],
          0,
        ),
        sc(
          "Que révèle un taux de rétention très faible au bout de 3 secondes ?",
          ["Que le sous-titrage est excellent", "Que l'accroche est à améliorer", "Que la vidéo est trop courte", "Que la musique est parfaite"],
          1,
        ),
        vf("On peut utiliser n'importe quelle musique trouvée en ligne dans une vidéo de marque.", false, "Il faut disposer de la licence ou utiliser des musiques libres de droits."),
      ],
    },
  ],
  exam: [
    sc(
      "Quelle question doit-on se poser avant de filmer ?",
      ["Quelle caméra coûte le plus cher ?", "Pour qui, pour quoi faire et où sera-t-elle vue ?", "Combien de plans de coupe a-t-on ?", "Quelle musique est à la mode ?"],
      1,
    ),
    sc(
      "Quel objectif convient à une démonstration produit ou un témoignage client ?",
      ["Humaniser", "Faire connaître en masse", "Convaincre", "Divertir uniquement"],
      2,
    ),
    sc(
      "Où doit apparaître l'accroche d'une vidéo courte ?",
      ["À la fin", "Dans les toutes premières secondes", "Au milieu", "Dans la description uniquement"],
      1,
    ),
    mc(
      "Quels éléments composent la structure d'un script court ?",
      ["Accroche", "Preuve ou démonstration", "Appel à l'action", "Générique de dix minutes"],
      [0, 1, 2],
    ),
    sc(
      "Quelle position est la meilleure pour filmer avec une fenêtre ?",
      ["Dos à la fenêtre", "Face à la fenêtre", "À côté d'une lampe de bureau uniquement", "Dans l'obscurité"],
      1,
    ),
    sc(
      "À quelle fréquence conseille-t-on de changer de plan pour garder l'attention ?",
      ["Toutes les 3 à 5 secondes", "Toutes les 2 minutes", "Jamais", "Une fois par vidéo"],
      0,
    ),
    vf("Il faut vérifier la transcription automatique des sous-titres, car elle contient souvent des erreurs.", true),
    sc(
      "Quel indicateur montre à quel moment les spectateurs quittent la vidéo ?",
      ["Le nombre d'abonnés", "La durée du fichier", "Le taux de rétention", "Le nombre de hashtags"],
      2,
    ),
  ],
};

const RELATIONS_PRESSE: SeedCourse = {
  title: "Relations presse : obtenir une couverture médiatique",
  subtitle: "Communiqués, dossiers de presse et relations avec les journalistes",
  description:
    "Apprenez à travailler avec les médias : trouver un angle d'actualité, rédiger un communiqué et un dossier de presse, constituer un fichier de journalistes, les contacter avec respect et réussir une interview. Pour les organisations qui veulent gagner en notoriété.",
  category: "Marketing",
  level: "intermediate",
  minutes: 225,
  price: 19500,
  compareAtPrice: 25000,
  objectives: [
    "Trouver un angle journalistique à partir d'une actualité de l'organisation",
    "Rédiger un communiqué de presse selon la règle de la pyramide inversée",
    "Constituer un dossier de presse et un fichier de contacts ciblé",
    "Contacter un journaliste et relancer avec tact",
    "Préparer des messages clés pour une interview",
    "Évaluer les retombées presse",
  ],
  requirements: ["Bonne maîtrise de l'écrit", "Avoir une organisation ou un projet dont parler"],
  modules: [
    {
      title: "Comprendre les médias et trouver son angle",
      description: "Ce que veulent les journalistes et ce qui fait une information.",
      minutes: 70,
      lessons: [
        {
          title: "Le travail du journaliste",
          html: `<h3>Un interlocuteur, pas un canal de publicité</h3>
<p>Les relations presse (RP) consistent à obtenir une couverture médiatique méritée, sans payer l'espace, en fournissant aux journalistes des informations utiles pour leur public. À la différence de la publicité, la marque ne contrôle ni le contenu ni la publication.</p>
<h3>Ce que cherche un journaliste</h3>
<ul>
<li>Une information <strong>nouvelle</strong> et vérifiable.</li>
<li>Un intérêt pour <strong>son public</strong> : lecteurs, auditeurs, téléspectateurs.</li>
<li>Des témoins, des chiffres et des sources fiables.</li>
<li>Du temps gagné : un contenu clair, des visuels, un contact joignable.</li>
</ul>
<h3>Les contraintes</h3>
<p>Les rédactions sont débordées et reçoivent des dizaines de sollicitations par jour. Le respect des horaires de bouclage et la disponibilité sont de précieux atouts. Ne demandez jamais de relire un article avant publication : c'est contraire à la déontologie journalistique.</p>`,
        },
        {
          title: "Trouver un angle d'actualité",
          html: `<h3>Une annonce n'est pas une information</h3>
<p>« Notre entreprise lance un nouveau produit » intéresse peu un journaliste. Il faut un <strong>angle</strong> : la manière de présenter le sujet pour montrer son intérêt pour le public.</p>
<h3>Les critères d'une bonne information</h3>
<ul>
<li><strong>La nouveauté</strong> : un premier, une innovation, un lancement.</li>
<li><strong>La proximité</strong> : un fait local ou touchant la vie quotidienne.</li>
<li><strong>L'impact</strong> : des chiffres, un effet sur l'emploi ou l'environnement.</li>
<li><strong>L'humain</strong> : un parcours, un témoignage.</li>
<li><strong>L'actualité</strong> : un lien avec un sujet déjà d'actualité (rentrée, saison, loi, événement).</li>
</ul>
<h3>Exemple</h3>
<p>Une coopérative agricole peut proposer : « Face à la hausse des prix des engrais, 200 producteurs adoptent le compost local ». Le sujet devient un fait de société, étayé par un chiffre et des témoins.</p>
<p>Si vous ne trouvez aucun de ces critères, patientez : mieux vaut ne pas solliciter que lasser les rédactions.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle différence principale entre relations presse et publicité ?",
          ["Elles sont identiques", "La publicité est gratuite", "Les RP sont toujours plus chères", "En RP, la marque ne contrôle ni le contenu ni la publication"],
          3,
        ),
        sc(
          "Quel critère fait un bon angle d'actualité ?",
          ["La nouveauté et l'intérêt pour le public du média", "Le nombre de salariés", "La couleur du logo", "La longueur du message"],
          0,
        ),
        vf("Il est normal de demander à relire un article avant sa publication.", false, "Cela contrevient à l'indépendance éditoriale et à la déontologie."),
      ],
    },
    {
      title: "Les outils des relations presse",
      description: "Communiqué, dossier de presse et fichier de contacts.",
      minutes: 80,
      lessons: [
        {
          title: "Rédiger un communiqué de presse",
          html: `<h3>Une page, une information</h3>
<p>Le communiqué est un document court (une page maximum) qui annonce une information. Il doit pouvoir être compris en vingt secondes.</p>
<h3>La pyramide inversée</h3>
<p>Placez l'essentiel en premier, puis les détails par ordre décroissant d'importance. Le journaliste peut ainsi couper la fin sans perdre le message.</p>
<ol>
<li><strong>Un titre</strong> informatif et factuel, avec un verbe.</li>
<li><strong>Un chapeau</strong> de deux à trois lignes : qui, quoi, quand, où, pourquoi.</li>
<li><strong>Le corps</strong> : détails, chiffres, citation d'un responsable.</li>
<li><strong>Le « à propos »</strong> : présentation de l'organisation en quelques lignes.</li>
<li><strong>Le contact presse</strong> : nom, téléphone, e-mail.</li>
</ol>
<h3>Style</h3>
<p>Phrases courtes, ton neutre, pas d'adjectifs à outrance (« révolutionnaire », « unique »). Chaque affirmation doit être étayée par un fait ou un chiffre. Joignez des visuels libres de droits en haute définition.</p>`,
        },
        {
          title: "Dossier de presse et fichier de journalistes",
          html: `<h3>Le dossier de presse</h3>
<p>Plus complet que le communiqué, il sert de référence à un journaliste qui veut approfondir : présentation de l'organisation, historique, chiffres clés, équipe, produits, témoignages, visuels, contacts. Il s'actualise à chaque événement majeur et doit être téléchargeable sur une page « presse » de votre site.</p>
<h3>Constituer un fichier de contacts ciblé</h3>
<ul>
<li>Identifiez les médias lus, écoutés ou regardés par votre audience.</li>
<li>Repérez le <strong>journaliste précis</strong> qui traite de votre sujet, à partir de ses articles récents.</li>
<li>Notez ses centres d'intérêt, son format préféré et vos échanges passés.</li>
</ul>
<h3>Cibler plutôt qu'arroser</h3>
<p>Un envoi massif et impersonnel à des centaines de contacts nuit à votre image. Préférez cinquante contacts bien choisis, avec un message personnalisé. Respectez les règles de protection des données : n'utilisez les coordonnées professionnelles que pour un usage légitime et permettez de se désabonner.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie la règle de la pyramide inversée ?",
          ["Placer les contacts en premier", "Placer l'information essentielle en premier", "Terminer par le titre", "Rédiger au passé"],
          1,
        ),
        sc(
          "Quelle longueur maximale est recommandée pour un communiqué ?",
          ["Dix pages", "Une page", "Cinq pages", "Trois paragraphes de dix lignes"],
          1,
        ),
        mc(
          "Que doit contenir un communiqué de presse ?",
          ["Un titre informatif", "Un chapeau répondant à qui, quoi, quand, où", "Un contact presse", "Le mot de passe du site"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Contacter, répondre et évaluer",
      description: "Relation avec les journalistes, interviews et bilan.",
      minutes: 75,
      lessons: [
        {
          title: "Contacter et relancer un journaliste",
          html: `<h3>Un message court et personnalisé</h3>
<p>Le premier contact se fait généralement par e-mail ou par téléphone, brièvement. L'objet du message doit résumer l'information et son intérêt pour le public du journaliste.</p>
<h3>Le message type</h3>
<ol>
<li>Une phrase qui montre que vous connaissez son travail (« Suite à votre article sur... »).</li>
<li>L'information en trois lignes, avec l'angle.</li>
<li>Ce que vous proposez : interview, visite, chiffres exclusifs.</li>
<li>Vos disponibilités et votre contact direct.</li>
</ol>
<h3>La relance</h3>
<p>Une seule relance, deux à trois jours après, est acceptable. Apportez un élément nouveau (un chiffre, un témoin) plutôt que de redemander « avez-vous reçu mon message ? ». Si la réponse est non, remerciez et conservez la relation.</p>
<p>Évitez d'appeler en fin de matinée ou à l'approche des heures de bouclage, et ne fixez jamais de condition de publication.</p>`,
        },
        {
          title: "Réussir une interview et mesurer les retombées",
          html: `<h3>Préparer ses messages clés</h3>
<p>Avant l'interview, définissez deux ou trois <strong>messages clés</strong> à faire passer, chacun illustré d'un exemple ou d'un chiffre. Anticipez les questions difficiles et préparez des réponses honnêtes.</p>
<h3>Pendant l'interview</h3>
<ul>
<li>Répondez de façon claire, sans jargon.</li>
<li>Revenez à vos messages clés avec des transitions naturelles.</li>
<li>Ne mentez jamais et ne dites pas « off » sans accord préalable explicite.</li>
<li>Si vous ignorez une réponse, proposez de revenir vers le journaliste.</li>
</ul>
<h3>Mesurer les retombées</h3>
<p>Tenez une revue de presse : nombre de parutions, qualité des médias, portée estimée, tonalité (positive, neutre, négative) et messages repris. Observez l'effet sur le trafic du site et les demandes reçues.</p>
<p>Remerciez les journalistes qui ont couvert votre sujet : une relation durable vaut plus qu'une parution isolée.</p>`,
        },
      ],
      quiz: [
        sc(
          "Combien de relances est-il raisonnable de faire auprès d'un journaliste ?",
          ["Une seule, avec un élément nouveau", "Une par jour", "Aucune, même sans réponse", "Dix, pour insister"],
          0,
        ),
        sc(
          "Que sont les messages clés ?",
          ["Les contacts presse", "Les idées essentielles à faire passer en interview", "Les titres des concurrents", "Les mots de passe"],
          1,
        ),
        vf("Une revue de presse peut mesurer la tonalité et la portée des retombées.", true),
      ],
    },
  ],
  exam: [
    sc(
      "Pourquoi un journaliste ignore-t-il souvent une simple annonce de lancement ?",
      ["Il n'aime pas les entreprises", "Elle n'apporte pas d'angle utile pour son public", "Elle est trop courte", "Elle n'est pas en couleur"],
      1,
    ),
    mc(
      "Quels critères font une information intéressante pour la presse ?",
      ["La nouveauté", "L'impact", "L'humain", "Le budget de communication"],
      [0, 1, 2],
    ),
    sc(
      "Dans un communiqué, où place-t-on l'information la plus importante ?",
      ["À la fin", "Au début", "Dans le contact presse", "Dans le « à propos »"],
      1,
    ),
    sc(
      "À quoi sert le dossier de presse ?",
      ["À remplacer toute prise de contact", "À offrir une référence complète à un journaliste qui approfondit", "À afficher les tarifs", "À être imprimé uniquement"],
      1,
    ),
    sc(
      "Quelle approche est préférable pour constituer un fichier de contacts ?",
      ["Cibler le journaliste qui traite réellement votre sujet", "Acheter une liste anonyme de milliers d'adresses", "Écrire à tous les médias du pays", "Contacter uniquement les directeurs"],
      0,
    ),
    sc(
      "Que faire si un journaliste ne répond pas à votre première proposition ?",
      ["Envoyer le même message chaque jour", "L'appeler cinq fois dans la journée", "Menacer de ne plus collaborer", "Relancer une fois en apportant un élément nouveau"],
      3,
    ),
    vf("Il est recommandé de définir deux ou trois messages clés avant une interview.", true),
    sc(
      "Quel indicateur appartient à une revue de presse ?",
      ["Le chiffre d'affaires global", "La tonalité des articles et leur portée estimée", "Le nombre de salariés", "La taille du logo"],
      1,
    ),
  ],
};

const COMMUNICATION_CRISE: SeedCourse = {
  title: "Communication de crise : anticiper et réagir",
  subtitle: "Préparer une cellule de crise, parler juste et protéger la réputation",
  description:
    "Une crise peut toucher n'importe quelle organisation. Cette formation vous apprend à anticiper les risques, à constituer une cellule de crise, à rédiger des messages clairs et à reconstruire la confiance après l'événement, avec des exemples concrets.",
  category: "Marketing",
  level: "advanced",
  minutes: 240,
  price: 32000,
  compareAtPrice: 42000,
  objectives: [
    "Identifier et hiérarchiser les risques de réputation d'une organisation",
    "Constituer une cellule de crise avec des rôles précis",
    "Rédiger une première déclaration rapide et factuelle",
    "Adapter son discours aux différents publics concernés",
    "Gérer la crise sur les réseaux sociaux",
    "Conduire un retour d'expérience pour reconstruire la confiance",
  ],
  requirements: ["Expérience de la communication ou du management", "Connaître le fonctionnement des réseaux sociaux"],
  modules: [
    {
      title: "Anticiper la crise",
      description: "Comprendre ce qu'est une crise et s'y préparer.",
      minutes: 75,
      lessons: [
        {
          title: "Qu'est-ce qu'une crise de réputation ?",
          html: `<h3>Un incident n'est pas une crise</h3>
<p>Un incident est un événement ponctuel que l'organisation maîtrise. Il devient une <strong>crise</strong> quand il menace sa réputation, ses clients, ses salariés ou son activité, qu'il attire l'attention des médias ou des réseaux et qu'il exige des décisions rapides sous pression.</p>
<h3>Quelques origines fréquentes</h3>
<ul>
<li>Accident, pollution, produit défectueux.</li>
<li>Erreur de communication ou publicité jugée choquante.</li>
<li>Propos d'un dirigeant ou d'un salarié devenus viraux.</li>
<li>Fuite de données, fraude, affaire judiciaire.</li>
<li>Conflit social ou polémique sur les pratiques de l'entreprise.</li>
</ul>
<h3>Pourquoi la rapidité compte</h3>
<p>À l'ère des réseaux sociaux, une information circule en quelques minutes. Si l'organisation se tait, d'autres racontent à sa place. Mais la rapidité ne signifie pas l'improvisation : il faut être rapide <em>et</em> exact.</p>`,
        },
        {
          title: "Cartographie des risques et cellule de crise",
          html: `<h3>Cartographier les risques</h3>
<p>La préparation commence par une liste des scénarios possibles, notés selon leur <strong>probabilité</strong> et leur <strong>gravité</strong>. Les risques les plus graves et les plus probables font l'objet d'un plan détaillé.</p>
<h3>La cellule de crise</h3>
<p>C'est un petit groupe qui se réunit dès l'alerte. Chaque rôle est défini à l'avance :</p>
<ul>
<li><strong>Le décideur</strong> (souvent le dirigeant) : tranche et valide.</li>
<li><strong>Le responsable communication</strong> : rédige et coordonne les messages.</li>
<li><strong>L'expert métier</strong> : fournit les faits techniques.</li>
<li><strong>Le juridique</strong> : vérifie les risques légaux.</li>
<li><strong>Le porte-parole</strong> : seule personne à s'exprimer publiquement.</li>
</ul>
<h3>Les outils à préparer</h3>
<p>Une liste de contacts à jour (y compris en dehors des heures de bureau), des modèles de messages, des accès aux comptes sociaux et un lieu de réunion. Entraînez-vous une fois par an avec une simulation.</p>`,
        },
      ],
      quiz: [
        sc(
          "À partir de quand un incident devient-il une crise ?",
          ["Dès qu'un client se plaint", "Quand il menace la réputation ou l'activité et exige des décisions rapides", "Quand il se produit un lundi", "Quand il est mineur et interne"],
          1,
        ),
        sc(
          "Qui doit s'exprimer publiquement au nom de l'organisation ?",
          ["Tous les salariés", "Le porte-parole désigné", "Les clients", "Le premier arrivé"],
          1,
        ),
        mc(
          "Quels critères servent à classer les scénarios de risque ?",
          ["La probabilité", "La gravité", "La couleur du logo", "Le nombre de pages du site"],
          [0, 1],
        ),
      ],
    },
    {
      title: "Réagir pendant la crise",
      description: "Premiers messages, publics et réseaux sociaux.",
      minutes: 85,
      lessons: [
        {
          title: "La première déclaration",
          html: `<h3>Parler vite, parler vrai</h3>
<p>La première déclaration doit intervenir rapidement, souvent dans l'heure qui suit la révélation du problème. Elle n'a pas à tout expliquer : elle doit montrer que l'organisation est présente, responsable et active.</p>
<h3>Le contenu minimal</h3>
<ol>
<li><strong>Les faits</strong> confirmés, sans spéculation.</li>
<li><strong>L'empathie</strong> envers les personnes touchées.</li>
<li><strong>Les actions</strong> déjà engagées.</li>
<li><strong>La suite</strong> : quand la prochaine information sera donnée.</li>
</ol>
<h3>Ce qu'il faut éviter</h3>
<ul>
<li>Nier ou minimiser sans preuve.</li>
<li>Rejeter la faute sur autrui.</li>
<li>Utiliser un jargon juridique ou technique opaque.</li>
<li>Promettre ce qu'on ne peut pas tenir.</li>
</ul>
<blockquote>Mieux vaut dire « nous ne savons pas encore, nous vous informerons à 16 heures » que de se taire ou de mentir.</blockquote>`,
        },
        {
          title: "Publics, réseaux sociaux et cohérence",
          html: `<h3>Parler à chaque public</h3>
<p>Une crise touche plusieurs publics, dont les attentes diffèrent. Le message de fond reste le même, mais la forme s'adapte.</p>
<ul>
<li><strong>Les personnes touchées</strong> : priorité absolue, contact direct et humain.</li>
<li><strong>Les salariés</strong> : informés avant les médias quand c'est possible.</li>
<li><strong>Les clients et partenaires</strong> : conséquences pratiques et solutions.</li>
<li><strong>Les médias</strong> : faits, porte-parole disponible.</li>
<li><strong>Les autorités</strong> : transparence et conformité.</li>
</ul>
<h3>Sur les réseaux sociaux</h3>
<p>Surveillez les mentions en continu. Répondez aux critiques sérieuses avec calme et publiez la déclaration officielle sur vos propres canaux. Suspendez les publications promotionnelles prévues, qui paraîtraient déplacées. Ne supprimez pas les commentaires négatifs légitimes : cela aggrave la polémique.</p>
<p>Gardez une <strong>cohérence parfaite</strong> : tous les canaux délivrent la même information, au même moment.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel élément doit figurer dans une première déclaration ?",
          ["Une accusation contre un concurrent", "Des hypothèses sur les causes", "Les faits confirmés et les actions engagées", "Une publicité pour un produit"],
          2,
        ),
        sc(
          "Que faire des publications promotionnelles programmées pendant une crise grave ?",
          ["Les maintenir absolument", "Les doubler", "Les suspendre", "Les rendre plus drôles"],
          2,
        ),
        vf("Il est conseillé de supprimer tous les commentaires négatifs, même légitimes, pour calmer la polémique.", false, "Supprimer des critiques légitimes aggrave souvent la crise."),
      ],
    },
    {
      title: "Après la crise",
      description: "Reconstruire la confiance et apprendre.",
      minutes: 80,
      lessons: [
        {
          title: "Reconstruire la confiance",
          html: `<h3>La crise ne s'arrête pas avec l'incident</h3>
<p>Quand l'urgence passe, la confiance reste fragile. La phase de sortie de crise consiste à prouver, par des actes, que les leçons ont été tirées.</p>
<h3>Les leviers de reconstruction</h3>
<ul>
<li><strong>Tenir ses engagements</strong> annoncés : indemnisation, correction, changement de procédure.</li>
<li><strong>Rendre compte</strong> : informer régulièrement des mesures prises et de leurs résultats.</li>
<li><strong>Écouter</strong> les personnes touchées et les salariés.</li>
<li><strong>Reprendre progressivement</strong> une communication normale, sans triomphalisme.</li>
</ul>
<h3>Excuses sincères</h3>
<p>Des excuses efficaces nomment l'erreur, reconnaissent l'impact, expliquent la correction et ne cherchent pas d'excuse. Elles doivent être validées par le juridique, mais sans devenir un texte vide.</p>
<p>Mesurez l'évolution de la réputation : sentiment des mentions, satisfaction client, nombre de plaintes, fidélité des partenaires.</p>`,
        },
        {
          title: "Le retour d'expérience",
          html: `<h3>Apprendre de chaque crise</h3>
<p>Dans les semaines qui suivent, réunissez la cellule de crise pour un <strong>retour d'expérience</strong> (RETEX), sans chercher de coupable mais pour comprendre ce qui a fonctionné et ce qui a manqué.</p>
<h3>Les questions à se poser</h3>
<ol>
<li>Comment l'alerte est-elle remontée, et en combien de temps ?</li>
<li>Les rôles étaient-ils clairs et la décision rapide ?</li>
<li>Les messages étaient-ils cohérents et compris ?</li>
<li>Les outils (contacts, modèles, accès) étaient-ils disponibles ?</li>
<li>Quelles actions de fond évitent que cela se reproduise ?</li>
</ol>
<h3>Mettre à jour le dispositif</h3>
<p>Complétez la cartographie des risques, améliorez les modèles de messages, formez les porte-parole et planifiez une nouvelle simulation. Partagez les enseignements avec toute l'organisation : la prévention est l'affaire de tous.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel est l'objectif principal d'un retour d'expérience ?",
          ["Désigner un coupable", "Supprimer le dossier", "Comprendre ce qui a fonctionné et ce qu'il faut améliorer", "Organiser une fête"],
          2,
        ),
        sc(
          "Qu'est-ce qui reconstruit durablement la confiance après une crise ?",
          ["Des actes cohérents avec les engagements annoncés", "Un silence prolongé", "Une campagne publicitaire agressive", "La suppression des archives"],
          0,
        ),
        mc(
          "Quels indicateurs suivent la réputation après la crise ?",
          ["Le sentiment des mentions", "La satisfaction client", "Le nombre de plaintes", "La météo du jour"],
          [0, 1, 2],
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quelle caractéristique définit une crise par rapport à un simple incident ?",
      ["Elle est toujours technique", "Elle menace la réputation ou l'activité et attire l'attention", "Elle se règle seul en cinq minutes", "Elle ne concerne que les médias"],
      1,
    ),
    sc(
      "Quel est le rôle de l'expert métier dans la cellule de crise ?",
      ["Valider le budget", "Parler aux journalistes", "Fournir les faits techniques", "Gérer les réseaux sociaux seul"],
      2,
    ),
    mc(
      "Quels éléments un bon dispositif de préparation comprend-il ?",
      ["Une liste de contacts à jour", "Des modèles de messages", "Des simulations régulières", "Le silence systématique"],
      [0, 1, 2],
    ),
    sc(
      "Que contient le minimum d'une première déclaration ?",
      ["Des faits confirmés, de l'empathie, des actions, la date de la prochaine information", "Uniquement des excuses juridiques", "Un récit détaillé des responsabilités", "Des promesses d'indemnisation sans analyse"],
      0,
    ),
    sc(
      "Qui doit-on informer en priorité lors d'un accident touchant des personnes ?",
      ["Les concurrents", "Les personnes touchées et leurs proches", "Les actionnaires lointains", "Les fournisseurs de papeterie"],
      1,
    ),
    vf("Tous les canaux de l'organisation doivent délivrer la même information, au même moment.", true),
    sc(
      "Parmi ces réactions, laquelle aggrave le plus une crise ?",
      ["Reconnaître un fait avéré", "Annoncer une prochaine information à heure fixe", "Écouter les critiques", "Nier un fait que l'on sait vrai"],
      3,
    ),
    sc(
      "Que doit-on faire des enseignements d'une crise ?",
      ["Les conserver secrets dans un tiroir", "Mettre à jour le dispositif et former les équipes", "Les oublier", "Les publier sans analyse"],
      1,
    ),
  ],
};

const MARQUE_EMPLOYEUR: SeedCourse = {
  title: "Marque employeur : attirer et fidéliser les talents",
  subtitle: "Construire une image d'employeur crédible, de la proposition de valeur au recrutement",
  description:
    "Une marque employeur forte réduit les coûts de recrutement et améliore la fidélité des équipes. Vous apprendrez à définir votre proposition de valeur employeur, à la communiquer avec authenticité et à mesurer son impact auprès des candidats et des salariés.",
  category: "Marketing",
  level: "intermediate",
  minutes: 195,
  price: 0,
  objectives: [
    "Définir la marque employeur et son lien avec la marque commerciale",
    "Réaliser un diagnostic de son image auprès des salariés et des candidats",
    "Formuler une proposition de valeur employeur crédible",
    "Faire des salariés des ambassadeurs sans les instrumentaliser",
    "Suivre des indicateurs de recrutement et de fidélisation",
  ],
  requirements: ["Notions de ressources humaines ou de communication"],
  modules: [
    {
      title: "Comprendre la marque employeur",
      description: "Définition, enjeux et diagnostic.",
      minutes: 60,
      lessons: [
        {
          title: "Définition et enjeux",
          html: `<h3>L'image de l'organisation comme employeur</h3>
<p>La marque employeur désigne la perception que les candidats, les salariés et les anciens collaborateurs ont d'une organisation en tant qu'employeur. Elle existe, que vous la travailliez ou non : les avis, le bouche-à-oreille et les réseaux professionnels la construisent chaque jour.</p>
<h3>Pourquoi s'en préoccuper ?</h3>
<ul>
<li><strong>Attirer</strong> plus de candidatures qualifiées, notamment sur les métiers en tension.</li>
<li><strong>Réduire</strong> le coût et la durée des recrutements.</li>
<li><strong>Fidéliser</strong> les équipes et diminuer le turn-over.</li>
<li><strong>Renforcer</strong> la marque commerciale : un salarié fier est le meilleur ambassadeur.</li>
</ul>
<h3>Cohérence avec la marque commerciale</h3>
<p>La marque employeur n'est pas une marque séparée : elle prolonge la mission et les valeurs de l'organisation. Une entreprise qui prône l'écoute de ses clients mais ne consulte jamais ses salariés perd rapidement sa crédibilité.</p>`,
        },
        {
          title: "Diagnostiquer son image d'employeur",
          html: `<h3>Écouter avant de communiquer</h3>
<p>Un diagnostic honnête évite de promettre ce que l'organisation ne tient pas. Il compare l'image <strong>perçue</strong> à la réalité <strong>vécue</strong>.</p>
<h3>Les sources d'information</h3>
<ul>
<li><strong>Les salariés</strong> : questionnaire anonyme, entretiens collectifs.</li>
<li><strong>Les candidats</strong> : retours après entretien, y compris les refus.</li>
<li><strong>Les anciens salariés</strong> : motifs de départ.</li>
<li><strong>Le web</strong> : avis sur les sites d'emploi, commentaires, réseaux professionnels.</li>
<li><strong>Les chiffres RH</strong> : turn-over, absentéisme, délais de recrutement.</li>
</ul>
<h3>Lire les résultats</h3>
<p>Repérez les forces réelles (formation, ambiance, mission, flexibilité) et les points faibles (communication interne, évolution, rémunération). Les premiers nourriront la communication, les seconds un plan d'amélioration.</p>
<p>Restituez les résultats aux salariés : cela montre que leur avis compte.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que désigne la marque employeur ?",
          ["Le logo des produits", "Le budget de formation", "La perception de l'organisation en tant qu'employeur", "Le nom commercial des services"],
          2,
        ),
        sc(
          "Pourquoi réaliser un diagnostic avant de communiquer ?",
          ["Pour éviter de promettre ce qui n'est pas vécu en interne", "Pour augmenter le budget publicitaire", "Pour supprimer les avis", "Parce que la loi l'exige toujours"],
          0,
        ),
        vf("Une organisation n'a pas de marque employeur tant qu'elle n'a pas lancé de campagne.", false, "La marque employeur existe déjà à travers les avis et le bouche-à-oreille."),
      ],
    },
    {
      title: "Construire et exprimer sa proposition de valeur",
      description: "La promesse faite aux talents et la manière de la raconter.",
      minutes: 65,
      lessons: [
        {
          title: "La proposition de valeur employeur",
          html: `<h3>Ce que l'on offre en échange du travail</h3>
<p>La proposition de valeur employeur (PVE) résume ce que l'organisation apporte à ses collaborateurs : pas seulement un salaire, mais un ensemble d'avantages matériels et immatériels.</p>
<h3>Les dimensions</h3>
<ul>
<li><strong>La rémunération et les avantages</strong> : salaire, primes, couverture santé, transport.</li>
<li><strong>Le développement</strong> : formation, mobilité, responsabilités.</li>
<li><strong>Le sens</strong> : mission, impact, fierté.</li>
<li><strong>Le cadre de travail</strong> : ambiance, flexibilité, équilibre vie professionnelle et personnelle.</li>
</ul>
<h3>Rédiger une PVE crédible</h3>
<ol>
<li>Choisissez trois à quatre points forts réels et vérifiables.</li>
<li>Faites-les valider par les salariés.</li>
<li>Formulez-les simplement, avec des preuves (chiffres, exemples).</li>
<li>Adaptez les accents selon les profils : un jeune diplômé et un cadre expérimenté n'attendent pas la même chose.</li>
</ol>
<p>Une PVE ne s'invente pas : elle se découvre et se confirme auprès des équipes.</p>`,
        },
        {
          title: "Ambassadeurs et canaux de communication",
          html: `<h3>Les salariés, premiers porte-parole</h3>
<p>Un témoignage de salarié est généralement jugé plus crédible qu'une annonce officielle. Mais l'ambassadeur doit agir volontairement : on ne force personne à publier.</p>
<h3>Les formats efficaces</h3>
<ul>
<li>Portraits et témoignages en vidéo courte.</li>
<li>Une page « carrières » claire : valeurs, métiers, process de recrutement.</li>
<li>Des coulisses du quotidien sur les réseaux professionnels.</li>
<li>Des événements : portes ouvertes, rencontres avec les écoles et universités.</li>
</ul>
<h3>Soigner l'expérience candidat</h3>
<p>L'image d'employeur se joue à chaque étape du recrutement : annonce claire, accusé de réception, délais annoncés et tenus, retour à chaque candidat, y compris en cas de refus. Un candidat bien traité, même refusé, parle positivement de l'organisation.</p>
<p>Donnez aux ambassadeurs un cadre simple (conseils, droit de réponse, protection de la vie privée) plutôt qu'un script imposé.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que contient une proposition de valeur employeur ?",
          ["Un ensemble d'avantages matériels et immatériels offerts aux collaborateurs", "Le seul salaire de base", "Le règlement intérieur complet", "Les prix des produits"],
          0,
        ),
        sc(
          "Pourquoi les témoignages de salariés sont-ils efficaces ?",
          ["Ils sont gratuits pour les candidats", "Ils sont jugés plus crédibles qu'une annonce officielle", "Ils remplacent les offres d'emploi", "Ils évitent les entretiens"],
          1,
        ),
        mc(
          "Quels moments font partie de l'expérience candidat ?",
          ["L'annonce", "L'accusé de réception", "Le retour après un refus", "La couleur de la voiture du recruteur"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Mesurer et faire vivre la marque employeur",
      description: "Indicateurs et amélioration continue.",
      minutes: 70,
      lessons: [
        {
          title: "Les indicateurs de la marque employeur",
          html: `<h3>Ce qui se mesure s'améliore</h3>
<p>Pour savoir si vos actions portent leurs fruits, suivez quelques indicateurs avant et après, sur une période suffisante.</p>
<h3>Côté recrutement</h3>
<ul>
<li>Nombre et qualité des candidatures par offre.</li>
<li>Part des candidatures spontanées.</li>
<li>Délai moyen de recrutement et coût par embauche.</li>
<li>Taux d'acceptation des offres.</li>
</ul>
<h3>Côté fidélisation</h3>
<ul>
<li>Taux de turn-over, en particulier la première année.</li>
<li>Résultats d'enquêtes d'engagement et de recommandation interne.</li>
<li>Part des recrutements par cooptation.</li>
</ul>
<h3>Côté image</h3>
<p>Notes et commentaires sur les sites d'avis, audience des publications « carrière », évolution des abonnés des pages employeur.</p>
<p>Attention à la causalité : un meilleur résultat peut aussi provenir d'un contexte économique favorable. Croisez plusieurs indicateurs avant de conclure.</p>`,
        },
        {
          title: "Garder la marque vivante",
          html: `<h3>Une démarche continue</h3>
<p>La marque employeur n'est pas une campagne ponctuelle. Elle se nourrit de la vie réelle de l'organisation et se mesure dans la durée.</p>
<h3>Quatre habitudes à adopter</h3>
<ol>
<li><strong>Enquêter chaque année</strong> pour suivre l'évolution du ressenti.</li>
<li><strong>Répondre aux avis</strong> publics, y compris négatifs, avec respect et précision.</li>
<li><strong>Faire de l'intégration</strong> un moment fort : parcours d'accueil, parrain ou marraine, point à 30, 60 et 90 jours.</li>
<li><strong>Soigner les départs</strong> : un ancien salarié bien traité reste un ambassadeur, voire un futur collaborateur.</li>
</ol>
<h3>Faire le lien avec les managers</h3>
<p>Le manager est le premier visage de l'employeur. Formez-le à l'écoute, au feedback et à la reconnaissance : une belle campagne ne compense pas un management défaillant.</p>
<blockquote>Une promesse employeur vaut ce que valent les managers qui la tiennent au quotidien.</blockquote>`,
        },
      ],
      quiz: [
        sc(
          "Quel indicateur de fidélisation est cité ?",
          ["Le nombre de pages du site", "Le taux de turn-over", "La couleur du logo", "Le budget publicitaire"],
          1,
        ),
        sc(
          "Pourquoi croiser plusieurs indicateurs ?",
          ["Pour compliquer l'analyse", "Parce qu'un indicateur unique est interdit", "Parce qu'une amélioration peut avoir d'autres causes que les actions menées", "Pour augmenter les coûts"],
          2,
        ),
        vf("Un ancien salarié bien traité peut rester un ambassadeur de l'organisation.", true),
      ],
    },
  ],
  exam: [
    sc(
      "Quel est l'un des bénéfices d'une marque employeur forte ?",
      ["La disparition de tout turn-over", "Des candidatures plus qualifiées et un recrutement moins coûteux", "L'absence de concurrents", "Des prix plus élevés"],
      1,
    ),
    sc(
      "Quelle approche décrit le diagnostic de marque employeur ?",
      ["Comparer l'image perçue à la réalité vécue", "Copier l'image d'un concurrent", "Publier d'abord, écouter ensuite", "Se limiter aux avis positifs"],
      0,
    ),
    mc(
      "Quelles sont des sources d'information du diagnostic ?",
      ["Les salariés", "Les candidats", "Les anciens salariés", "Les horoscopes"],
      [0, 1, 2],
    ),
    sc(
      "Combien de points forts conseille-t-on de retenir dans une proposition de valeur ?",
      ["Trois à quatre, réels et vérifiables", "Vingt", "Aucun", "Un seul, inventé"],
      0,
    ),
    sc(
      "Quelle dimension relève du développement des collaborateurs ?",
      ["La couverture santé", "La formation et la mobilité", "Le montant du loyer", "La couleur des bureaux"],
      1,
    ),
    vf("Il est recommandé d'imposer à chaque salarié de publier un script identique sur les réseaux.", false, "Les ambassadeurs agissent volontairement, avec un cadre simple plutôt qu'un script imposé."),
    sc(
      "Quel rôle joue le manager dans la marque employeur ?",
      ["Aucun rôle", "Il est le premier visage de l'employeur au quotidien", "Il remplace le service RH", "Il gère uniquement les salaires"],
      1,
    ),
    sc(
      "Que faire face à un avis négatif public d'un ancien salarié ?",
      ["Répondre avec respect et précision", "Le supprimer à tout prix", "Menacer l'auteur", "Publier un faux avis positif"],
      0,
    ),
  ],
};

const POSITIONNEMENT_MARQUE: SeedCourse = {
  title: "Positionnement et plateforme de marque",
  subtitle: "Se différencier durablement : cible, promesse, preuves et personnalité",
  description:
    "Construisez une plateforme de marque solide : analyser le marché et la concurrence, choisir un positionnement distinctif, formuler une promesse et une personnalité, puis la traduire en règles de communication. Pour les dirigeants et responsables marketing.",
  category: "Marketing",
  level: "advanced",
  minutes: 255,
  price: 28500,
  compareAtPrice: 36000,
  objectives: [
    "Analyser un marché, une concurrence et des attentes clients",
    "Choisir un positionnement différenciant et défendable",
    "Rédiger une promesse de marque appuyée sur des preuves",
    "Définir la personnalité et le ton de la marque",
    "Documenter une plateforme de marque et la faire appliquer",
  ],
  requirements: ["Bases du marketing (cible, offre, concurrence)", "Avoir une marque ou une offre à positionner"],
  modules: [
    {
      title: "Analyser avant de se positionner",
      description: "Marché, concurrence et attentes.",
      minutes: 80,
      lessons: [
        {
          title: "Marché, concurrence et cible",
          html: `<h3>Se positionner, c'est choisir</h3>
<p>Le positionnement est la place que la marque occupe dans l'esprit de sa cible par rapport aux concurrents. On ne peut pas être tout pour tout le monde : se positionner, c'est renoncer à certains segments pour être le meilleur choix pour d'autres.</p>
<h3>Les trois analyses de départ</h3>
<ul>
<li><strong>Le marché</strong> : taille, tendances, segments, évolution des usages.</li>
<li><strong>La concurrence</strong> : offres, prix, promesses, canaux, forces et faiblesses. Incluez les concurrents indirects (une autre manière de répondre au même besoin).</li>
<li><strong>La cible</strong> : besoins, critères de choix, freins, attentes non satisfaites.</li>
</ul>
<h3>La carte perceptuelle</h3>
<p>Placez les concurrents sur un graphique à deux axes (par exemple prix et niveau de service). Les zones vides, si elles correspondent à une demande réelle, révèlent des opportunités de positionnement.</p>
<p>Une zone vide sans demande n'est pas une opportunité : c'est un désert.</p>`,
        },
        {
          title: "Trouver sa différence",
          html: `<h3>Les sources de différenciation</h3>
<p>Pour se distinguer, une marque s'appuie sur un avantage que la cible valorise, que les concurrents n'offrent pas ou mal, et que l'on peut prouver.</p>
<ul>
<li><strong>Le produit</strong> : qualité, innovation, spécialisation.</li>
<li><strong>Le service</strong> : rapidité, accompagnement, garantie.</li>
<li><strong>Le prix</strong> : accessibilité ou, au contraire, exclusivité.</li>
<li><strong>L'origine ou le savoir-faire</strong> : local, artisanal, certifié.</li>
<li><strong>Les valeurs</strong> : engagement social, environnemental.</li>
</ul>
<h3>Le test des trois critères</h3>
<ol>
<li><strong>Pertinent</strong> : la cible s'en soucie-t-elle ?</li>
<li><strong>Distinctif</strong> : les concurrents peuvent-ils dire la même chose ?</li>
<li><strong>Crédible</strong> : avons-nous les preuves pour le démontrer ?</li>
</ol>
<p>Un avantage qui échoue à l'un des trois tests ne fait pas un bon positionnement. Les slogans comme « la qualité au meilleur prix » ne sont ni distinctifs ni crédibles.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie se positionner ?",
          ["Occuper une place distincte dans l'esprit de la cible face aux concurrents", "Baisser tous ses prix", "Copier le leader", "Cibler tout le monde"],
          0,
        ),
        sc(
          "À quoi sert une carte perceptuelle ?",
          ["À calculer les impôts", "À situer les concurrents sur deux axes pour repérer des opportunités", "À planifier les congés", "À rédiger un contrat"],
          1,
        ),
        mc(
          "Quels sont les trois critères d'un bon axe de différenciation ?",
          ["Pertinent", "Distinctif", "Crédible", "Coûteux"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Formuler la plateforme de marque",
      description: "Promesse, preuves, personnalité et ton.",
      minutes: 85,
      lessons: [
        {
          title: "Énoncé de positionnement et promesse",
          html: `<h3>Une phrase pour tout structurer</h3>
<p>L'énoncé de positionnement résume en une phrase à qui s'adresse la marque, dans quel cadre, quel bénéfice distinctif elle apporte et pourquoi on peut la croire.</p>
<h3>Un modèle classique</h3>
<blockquote>Pour [cible], qui [besoin], [marque] est [catégorie] qui [bénéfice distinctif], parce que [preuve].</blockquote>
<p>Exemple : « Pour les petits commerçants qui veulent vendre en ligne sans compétence technique, Boutik est la solution de boutique clés en main qui met un catalogue en ligne en une journée, parce que son assistant guide chaque étape en français. »</p>
<h3>La promesse et ses preuves</h3>
<ul>
<li>La <strong>promesse</strong> est l'engagement concret envers le client.</li>
<li>Les <strong>preuves</strong> la rendent crédible : chiffres, certifications, garanties, témoignages, processus.</li>
</ul>
<p>Une promesse sans preuve est une prétention. Une promesse impossible à tenir détruit la confiance : mieux vaut promettre moins et dépasser les attentes.</p>`,
        },
        {
          title: "Personnalité, valeurs et ton",
          html: `<h3>La marque comme une personne</h3>
<p>La personnalité de marque décrit comment la marque se comporte et s'exprime, à travers quelques traits de caractère. Elle crée de la cohérence et de l'attachement.</p>
<h3>Définir la personnalité</h3>
<ul>
<li>Choisissez trois à cinq <strong>traits</strong> (par exemple chaleureuse, rigoureuse, audacieuse).</li>
<li>Précisez pour chacun ce qu'il implique et ce qu'il <strong>exclut</strong> (« chaleureuse, mais jamais familière »).</li>
<li>Reliez-les aux valeurs de la marque.</li>
</ul>
<h3>Le ton de voix</h3>
<p>Il se décline selon la situation : plus sobre pour une réclamation, plus enjoué pour un lancement. Le ton varie, la personnalité reste la même.</p>

<p>Documentez des exemples : une bonne et une mauvaise formulation pour chaque situation (réponse à un client mécontent, annonce, remerciement). Cela rend le guide utilisable par tous.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle structure suit l'énoncé de positionnement classique ?",
          ["Prix, délai, garantie", "Pour [cible] qui [besoin], [marque] est [catégorie] qui [bénéfice], parce que [preuve]", "Nom, logo, couleur", "Histoire, produit, prix"],
          1,
        ),
        sc(
          "Qu'est-ce qui rend une promesse crédible ?",
          ["Son caractère vague", "Sa longueur", "Les preuves qui l'appuient", "Son usage de superlatifs"],
          2,
        ),
        vf("Le ton de voix peut varier selon la situation, alors que la personnalité reste la même.", true),
      ],
    },
    {
      title: "Faire vivre la plateforme",
      description: "Documenter, diffuser et défendre le positionnement.",
      minutes: 90,
      lessons: [
        {
          title: "Documenter la plateforme de marque",
          html: `<h3>Un document de référence</h3>
<p>La plateforme de marque rassemble les éléments fondateurs dans un document court, accessible à toute personne qui s'exprime au nom de la marque : salariés, agences, partenaires.</p>
<h3>Les rubriques essentielles</h3>
<ol>
<li><strong>Raison d'être</strong> : pourquoi la marque existe.</li>
<li><strong>Vision et mission</strong> : où elle va et ce qu'elle fait.</li>
<li><strong>Valeurs</strong> : trois à cinq, illustrées par des comportements.</li>
<li><strong>Cible et positionnement</strong>.</li>
<li><strong>Promesse et preuves</strong>.</li>
<li><strong>Personnalité et ton</strong>.</li>
<li><strong>Règles d'expression</strong> : vocabulaire, éléments visuels, exemples à suivre et à éviter.</li>
</ol>
<h3>Un document vivant</h3>
<p>Limitez-vous à quelques pages claires : un document de soixante pages ne sera jamais lu. Faites-le valider par la direction, présentez-le aux équipes et révisez-le au moins une fois par an.</p>`,
        },
        {
          title: "Déployer et protéger son positionnement",
          html: `<h3>La cohérence fait la force</h3>
<p>Un positionnement n'existe que s'il est perçu. Il doit se retrouver dans le produit, le prix, le service, la distribution et la communication, à chaque point de contact.</p>
<h3>Le déploiement</h3>
<ul>
<li>Présenter la plateforme aux équipes et former celles en contact avec les clients.</li>
<li>Vérifier que les offres, les tarifs et l'expérience client reflètent la promesse.</li>
<li>Briefer les agences et partenaires avec le document de référence.</li>
</ul>
<h3>Mesurer la perception</h3>
<p>Réalisez des enquêtes régulières sur la notoriété, l'image perçue, les mots associés à la marque et la préférence. Comparez la perception réelle à celle visée.</p>
<h3>Quand repositionner ?</h3>
<p>Un repositionnement se justifie quand le marché change profondément, que la cible évolue ou que l'avantage distinctif est copié. Il se prépare avec prudence : changer trop souvent brouille l'image et fait perdre les clients attachés à l'identité actuelle.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle est la qualité d'une bonne plateforme de marque écrite ?",
          ["Un document de soixante pages", "Un document court, clair et accessible à tous", "Un texte réservé à la direction", "Une liste de prix"],
          1,
        ),
        sc(
          "Où le positionnement doit-il se retrouver ?",
          ["Uniquement dans le logo", "Uniquement dans les publicités", "À chaque point de contact : produit, prix, service, communication", "Uniquement sur le site"],
          2,
        ),
        sc(
          "Dans quel cas un repositionnement est-il justifié ?",
          ["À chaque nouvelle campagne", "Quand le marché ou la cible évoluent profondément", "Quand un concurrent change de logo", "Chaque trimestre par principe"],
          1,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Que suppose un positionnement clair ?",
      ["De cibler tous les segments", "De renoncer à certains segments pour être le meilleur choix pour d'autres", "De copier le leader", "De ne jamais évoluer"],
      1,
    ),
    mc(
      "Quelles analyses précèdent le choix d'un positionnement ?",
      ["Le marché", "La concurrence", "La cible", "Le calendrier des fêtes"],
      [0, 1, 2],
    ),
    sc(
      "Que révèle une zone vide sur une carte perceptuelle correspondant à une demande réelle ?",
      ["Une opportunité de positionnement", "Une erreur de calcul", "Un marché saturé", "Un concurrent indirect"],
      0,
    ),
    sc(
      "Pourquoi « la qualité au meilleur prix » est-il un mauvais axe de différenciation ?",
      ["Il est trop précis", "Il n'est ni distinctif ni crédible", "Il est interdit", "Il est trop court"],
      1,
    ),
    sc(
      "Quelle partie de l'énoncé de positionnement rend l'engagement crédible ?",
      ["La preuve", "Le nom de domaine", "La date", "La typographie"],
      0,
    ),
    vf("Une promesse sans preuve reste une simple prétention.", true),
    sc(
      "À quoi sert de préciser ce qu'un trait de personnalité exclut ?",
      ["À allonger le document", "À éviter les dérives, par exemple une chaleur qui devient familiarité", "À supprimer le ton de voix", "À changer les valeurs"],
      1,
    ),
    sc(
      "Quel est le risque de repositionner trop souvent la marque ?",
      ["Un excès de notoriété", "Brouiller l'image et perdre les clients attachés", "Une baisse de coûts", "Une hausse mécanique des ventes"],
      1,
    ),
  ],
};

const REDACTION_WEB: SeedCourse = {
  title: "Rédiger pour le web : articles de blog qui se lisent et se trouvent",
  subtitle: "Structurer, écrire et optimiser un article pour les lecteurs et les moteurs de recherche",
  description:
    "Apprenez à écrire des articles de blog efficaces : choisir un sujet utile, construire un plan, rédiger de façon claire et lisible à l'écran, puis optimiser le titre et la mise en forme pour être trouvé. Une méthode simple, avec des exemples concrets.",
  category: "Marketing",
  level: "beginner",
  minutes: 165,
  price: 0,
  objectives: [
    "Choisir un sujet d'article à partir des questions de l'audience",
    "Construire un plan clair avant de rédiger",
    "Écrire des paragraphes courts et lisibles sur écran",
    "Rédiger un titre et une méta-description efficaces",
    "Relire et mettre à jour un article publié",
  ],
  requirements: ["Savoir écrire en français", "Disposer d'un blog ou d'un espace de publication"],
  modules: [
    {
      title: "Préparer son article",
      description: "Sujet, intention de recherche et plan.",
      minutes: 50,
      lessons: [
        {
          title: "Choisir un sujet utile",
          html: `<h3>Partir des questions de l'audience</h3>
<p>Un bon article répond à une question que se pose réellement votre lecteur. Pour trouver des sujets, écoutez : questions reçues par e-mail ou WhatsApp, remarques des clients, commentaires sur les réseaux, suggestions du moteur de recherche lorsque vous tapez un début de requête.</p>
<h3>L'intention de recherche</h3>
<p>Derrière chaque requête se cache une intention. Elle détermine le type de contenu attendu.</p>
<ul>
<li><strong>Informationnelle</strong> : « comment calculer une marge » appelle un guide.</li>
<li><strong>Comparative</strong> : « meilleur logiciel de facturation » appelle un comparatif.</li>
<li><strong>Transactionnelle</strong> : « acheter machine à coudre » appelle une page de vente.</li>
</ul>
<h3>Une idée, un article</h3>
<p>Limitez chaque article à une question principale. Vérifiez ce que proposent déjà les premiers résultats et cherchez ce que vous pouvez faire de mieux : plus clair, plus complet, plus actuel ou plus pratique.</p>`,
        },
        {
          title: "Construire un plan clair",
          html: `<h3>Planifier avant d'écrire</h3>
<p>Un plan évite les digressions et rend la rédaction plus rapide. Il aide aussi le lecteur à parcourir le texte, car la plupart des internautes balayent la page avant de lire.</p>
<h3>Un modèle d'article</h3>
<ol>
<li><strong>Introduction</strong> : le problème, la promesse de l'article, en quelques lignes.</li>
<li><strong>Développement</strong> : trois à six parties, chacune avec un intertitre explicite.</li>
<li><strong>Exemples</strong> : cas concrets, chiffres, captures d'écran.</li>
<li><strong>Conclusion</strong> : l'essentiel à retenir et une action à faire.</li>
</ol>
<h3>Soigner les intertitres</h3>
<p>Un intertitre doit se comprendre seul et annoncer le contenu : « Calculer sa marge en trois étapes » est plus utile que « Étape 2 ». En lisant uniquement les intertitres, on doit saisir le fil de l'article.</p>
<p>Prévoyez une longueur adaptée au sujet : assez longue pour répondre complètement, pas davantage.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle est l'intention de recherche de « comment calculer une marge » ?",
          ["Transactionnelle", "Informationnelle", "Navigationnelle", "Publicitaire"],
          1,
        ),
        sc(
          "Quel intertitre est le plus utile pour le lecteur ?",
          ["Partie 2", "Suite", "Calculer sa marge en trois étapes", "Autre chose"],
          2,
        ),
        vf("Un article doit idéalement répondre à plusieurs questions principales sans lien entre elles.", false, "Une idée, un article : cela clarifie le propos et l'optimisation."),
      ],
    },
    {
      title: "Écrire pour l'écran",
      description: "Clarté, lisibilité et style.",
      minutes: 55,
      lessons: [
        {
          title: "Lisibilité et mise en forme",
          html: `<h3>On parcourt avant de lire</h3>
<p>Lire sur écran fatigue. Le lecteur cherche vite la réponse à sa question, et quitte la page s'il ne la trouve pas. La mise en forme est donc un outil de service.</p>
<h3>Les règles de lisibilité</h3>
<ul>
<li>Des <strong>paragraphes courts</strong> : trois à cinq lignes maximum.</li>
<li>Des <strong>phrases simples</strong> : une idée par phrase, environ 15 à 20 mots.</li>
<li>Des <strong>listes</strong> pour les énumérations et les étapes.</li>
<li>Des mots importants en <strong>gras</strong>, avec modération.</li>
<li>Des visuels qui éclairent le texte : schémas, captures, tableaux.</li>
</ul>
<h3>Le style</h3>
<p>Préférez la voix active (« Nous avons testé ce logiciel ») à la voix passive, les verbes précis aux formulations vagues et les mots courants au jargon. Si un terme technique est indispensable, expliquez-le à sa première utilisation.</p>
<p>Lisez votre texte à voix haute : si vous butez, le lecteur butera aussi.</p>`,
        },
        {
          title: "Introduction, preuves et appel à l'action",
          html: `<h3>Soigner les premières lignes</h3>
<p>L'introduction a un rôle : prouver au lecteur qu'il est au bon endroit. Évitez les longs préambules. Commencez par le problème, annoncez ce qu'il va apprendre, puis entrez dans le sujet.</p>
<h3>Étayer chaque affirmation</h3>
<ul>
<li>Donnez un <strong>exemple</strong> ou un chiffre pour chaque idée importante.</li>
<li>Citez vos sources lorsque vous reprenez une donnée.</li>
<li>Ajoutez des <strong>liens utiles</strong> vers vos autres articles et vers des sources fiables.</li>
</ul>
<h3>Conclure par une action</h3>
<p>Un article ne se termine pas par un « voilà ». Proposez la prochaine étape logique : télécharger un modèle, s'abonner à la newsletter, lire un article lié, demander un devis. L'action doit correspondre à l'intention du lecteur, pas seulement à vos besoins commerciaux.</p>
<p>Respectez le droit d'auteur : ne copiez jamais un texte ou une image sans autorisation.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle longueur de paragraphe est recommandée à l'écran ?",
          ["Une page entière", "Trois à cinq lignes maximum", "Un seul mot", "Dix paragraphes d'affilée"],
          1,
        ),
        mc(
          "Quelles pratiques améliorent la lisibilité d'un article ?",
          ["Des listes pour les énumérations", "Des phrases simples", "Des paragraphes très longs", "Des intertitres explicites"],
          [0, 1, 3],
        ),
        sc(
          "Comment doit se terminer un article efficace ?",
          ["Par un silence", "Par une action cohérente avec l'intention du lecteur", "Par un nouveau sujet sans lien", "Par l'historique de l'entreprise"],
          1,
        ),
      ],
    },
    {
      title: "Optimiser et entretenir",
      description: "Titre, méta-description et mise à jour.",
      minutes: 60,
      lessons: [
        {
          title: "Titre, URL et méta-description",
          html: `<h3>Ce qui apparaît dans les résultats</h3>
<p>Dans un moteur de recherche, votre article se présente avec un titre, une adresse et un court texte. Ces éléments décident du clic.</p>
<h3>Le titre</h3>
<ul>
<li>Placez le <strong>mot-clé principal</strong> naturellement, de préférence au début.</li>
<li>Gardez-le sous 60 caractères environ pour éviter qu'il soit tronqué.</li>
<li>Promettez un bénéfice clair, sans tromper.</li>
</ul>
<h3>L'URL et la méta-description</h3>
<ul>
<li>Une <strong>URL courte et lisible</strong> : /calculer-sa-marge plutôt que /article?id=4875.</li>
<li>Une <strong>méta-description</strong> d'environ 150 caractères qui résume l'article et donne envie de cliquer.</li>
</ul>
<h3>Le bon sens avant tout</h3>
<p>Écrivez d'abord pour les humains. Répéter le mot-clé de façon artificielle dans tout le texte, une pratique appelée bourrage de mots-clés, dégrade la lecture et peut être pénalisé par les moteurs de recherche.</p>`,
        },
        {
          title: "Relire, publier et mettre à jour",
          html: `<h3>Une checklist avant publication</h3>
<ul>
<li>Orthographe, grammaire et ponctuation vérifiées.</li>
<li>Chiffres et noms propres contrôlés.</li>
<li>Liens fonctionnels et ouverts vers des pages utiles.</li>
<li>Images avec un texte alternatif décrivant leur contenu, utile aux personnes malvoyantes.</li>
<li>Test d'affichage sur mobile.</li>
</ul>
<h3>Après la publication</h3>
<p>Partagez l'article là où se trouve votre audience : newsletter, réseaux sociaux, communautés. Puis observez ses performances : visites, durée de lecture, clics sur l'appel à l'action.</p>
<h3>Entretenir ses articles</h3>
<p>Un contenu vieillit : chiffres dépassés, outils disparus. Révisez chaque année vos articles les plus consultés, corrigez les informations, ajoutez des exemples et republiez avec une date de mise à jour. C'est souvent plus rentable que d'écrire un nouvel article.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle longueur approximative est conseillée pour un titre de page ?",
          ["Moins de 60 caractères", "Plus de 200 caractères", "Un seul caractère", "Exactement 500 caractères"],
          0,
        ),
        sc(
          "À quoi sert le texte alternatif d'une image ?",
          ["À augmenter la taille de l'image", "À décrire l'image, notamment pour les personnes malvoyantes", "À supprimer le droit d'auteur", "À remplacer le titre"],
          1,
        ),
        vf("Répéter artificiellement un mot-clé partout améliore toujours le référencement.", false, "Le bourrage de mots-clés dégrade la lecture et peut être pénalisé."),
      ],
    },
  ],
  exam: [
    sc(
      "D'où partir pour trouver des sujets d'articles pertinents ?",
      ["Des questions réelles de l'audience", "Des goûts du rédacteur uniquement", "Du hasard", "D'un tirage au sort"],
      0,
    ),
    sc(
      "Une requête « meilleur logiciel de facturation » correspond à une intention :",
      ["Informationnelle simple", "Comparative", "Humoristique", "Juridique"],
      1,
    ),
    sc(
      "Quel est l'intérêt d'un plan avant de rédiger ?",
      ["Il évite les digressions et facilite la lecture", "Il supprime l'introduction", "Il remplace la relecture", "Il augmente la longueur"],
      0,
    ),
    mc(
      "Quels éléments sont des règles de lisibilité à l'écran ?",
      ["Paragraphes courts", "Listes", "Gras utilisé avec modération", "Texte justifié sans aucun intertitre"],
      [0, 1, 2],
    ),
    sc(
      "Quelle voix grammaticale est préférable ?",
      ["La voix passive systématique", "La voix active", "Le futur antérieur uniquement", "Aucune voix"],
      1,
    ),
    sc(
      "Quelle longueur approximative pour une méta-description ?",
      ["10 caractères", "Environ 150 caractères", "Plus de 1000 caractères", "Aucun texte"],
      1,
    ),
    vf("Une URL courte et lisible est préférable à une adresse composée de chiffres sans signification.", true),
    sc(
      "Pourquoi mettre à jour régulièrement ses articles les plus consultés ?",
      ["Pour les rendre plus longs sans raison", "Pour corriger les informations dépassées et prolonger leurs résultats", "Pour effacer les commentaires", "Pour changer le sujet"],
      1,
    ),
  ],
};

const MESURER_CONTENU: SeedCourse = {
  title: "Mesurer la performance de ses contenus",
  subtitle: "Choisir les bons indicateurs, lire ses statistiques et décider d'améliorer",
  description:
    "Publier ne suffit pas : il faut savoir ce qui fonctionne. Cette formation vous apprend à relier chaque contenu à un objectif, à choisir des indicateurs fiables, à construire un tableau de bord simple et à transformer les chiffres en décisions éditoriales.",
  category: "Marketing",
  level: "advanced",
  minutes: 225,
  price: 26000,
  objectives: [
    "Associer un indicateur pertinent à chaque objectif de contenu",
    "Distinguer indicateurs de vanité et indicateurs de performance",
    "Mettre en place un suivi des conversions avec des liens balisés",
    "Construire un tableau de bord lisible et régulier",
    "Conduire un audit de contenu et décider quoi garder, mettre à jour ou supprimer",
  ],
  requirements: ["Avoir déjà publié des contenus", "Être à l'aise avec un tableur"],
  modules: [
    {
      title: "Choisir les bons indicateurs",
      description: "Relier objectifs et métriques.",
      minutes: 70,
      lessons: [
        {
          title: "Des objectifs aux indicateurs",
          html: `<h3>On ne mesure pas pour mesurer</h3>
<p>Chaque contenu sert un objectif ; l'indicateur doit refléter cet objectif. Mesurer le nombre de vues d'un contenu destiné à générer des demandes de devis revient à regarder le mauvais cadran.</p>
<h3>Objectif et indicateur associé</h3>
<ul>
<li><strong>Notoriété</strong> : portée, impressions, visiteurs uniques, abonnés.</li>
<li><strong>Engagement</strong> : temps de lecture, taux de rebond, partages, commentaires.</li>
<li><strong>Génération de contacts</strong> : inscriptions à la newsletter, téléchargements, demandes de contact.</li>
<li><strong>Vente</strong> : conversions, chiffre d'affaires attribué, coût par acquisition.</li>
<li><strong>Fidélisation</strong> : taux d'ouverture, taux de réachat, désabonnements.</li>
</ul>
<h3>Fixer un objectif chiffré</h3>
<p>Formulez-le de façon précise : « Obtenir 150 inscriptions à la newsletter via le blog d'ici trois mois ». Un objectif mesurable, daté et réaliste permet de juger du succès.</p>`,
        },
        {
          title: "Indicateurs de vanité et de performance",
          html: `<h3>Gros chiffres, petit sens</h3>
<p>Un indicateur de vanité est flatteur mais n'éclaire aucune décision : nombre total d'abonnés, de likes ou de vues sans contexte. Un indicateur de performance, lui, est lié à un résultat d'affaires ou à un comportement utile.</p>
<h3>Exemples de comparaison</h3>
<ul>
<li>Vues d'une vidéo (vanité) contre taux de clic vers la page produit (performance).</li>
<li>Nombre d'abonnés (vanité) contre taux d'engagement par abonné (performance).</li>
<li>Visites du blog (vanité) contre inscriptions générées par visite (performance).</li>
</ul>
<h3>Les rapports qui éclairent</h3>
<ol>
<li><strong>Un taux</strong> plutôt qu'un volume : il permet de comparer.</li>
<li><strong>Une tendance</strong> plutôt qu'un chiffre isolé.</li>
<li><strong>Une comparaison</strong> avec une période précédente ou un objectif.</li>
</ol>
<p>Un volume élevé avec un faible taux de conversion montre souvent un mauvais ciblage plutôt qu'un succès.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel indicateur convient le mieux à un contenu visant à générer des contacts ?",
          ["Le nombre de likes", "Le nombre d'inscriptions ou de demandes de contact", "La couleur des illustrations", "Le nombre de mots"],
          1,
        ),
        sc(
          "Qu'est-ce qu'un indicateur de vanité ?",
          ["Un indicateur flatteur qui n'éclaire aucune décision", "Un indicateur de coût", "Un indicateur juridique", "Un indicateur lié aux ventes"],
          0,
        ),
        vf("Un objectif de contenu gagne à être chiffré, daté et réaliste.", true),
      ],
    },
    {
      title: "Collecter et analyser les données",
      description: "Suivi, attribution et tableau de bord.",
      minutes: 80,
      lessons: [
        {
          title: "Suivre le parcours avec des liens balisés",
          html: `<h3>Savoir d'où vient le trafic</h3>
<p>Pour relier un contenu à un résultat, il faut identifier la source de chaque visite. Les <strong>paramètres UTM</strong> ajoutés à une adresse web indiquent à l'outil d'analyse la provenance du clic.</p>
<h3>Les principaux paramètres</h3>
<ul>
<li><strong>utm_source</strong> : l'origine (newsletter, facebook, partenaire).</li>
<li><strong>utm_medium</strong> : le type de canal (email, social, affiliation).</li>
<li><strong>utm_campaign</strong> : le nom de la campagne ou du contenu.</li>
</ul>
<h3>Définir ses conversions</h3>
<p>Une conversion est une action de valeur : formulaire envoyé, achat, téléchargement, appel. Configurez-les dans l'outil d'analyse comme des objectifs ou événements.</p>
<h3>Rester rigoureux</h3>
<p>Adoptez une convention de nommage unique et notez-la dans un tableur partagé : « Newsletter » et « newsletter » seraient comptés comme deux sources. Respectez le consentement des internautes et la réglementation sur les données personnelles.</p>`,
        },
        {
          title: "Construire un tableau de bord utile",
          html: `<h3>Moins de chiffres, plus de décisions</h3>
<p>Un tableau de bord rassemble les quelques indicateurs qui pilotent vos actions. Cinq à dix chiffres suffisent, organisés selon vos objectifs.</p>
<h3>La structure recommandée</h3>
<ol>
<li><strong>Objectif</strong> et valeur cible.</li>
<li><strong>Indicateur</strong> et valeur du mois.</li>
<li><strong>Évolution</strong> par rapport au mois précédent.</li>
<li><strong>Commentaire</strong> : explication et action décidée.</li>
</ol>
<h3>Rythme de lecture</h3>
<ul>
<li>Un point <strong>hebdomadaire</strong> rapide sur la dynamique.</li>
<li>Un bilan <strong>mensuel</strong> pour ajuster le calendrier éditorial.</li>
<li>Une revue <strong>trimestrielle</strong> pour réviser la stratégie.</li>
</ul>
<p>Un chiffre sans commentaire reste un chiffre. Ajoutez toujours une interprétation : pourquoi cette hausse ? que fait-on ensuite ? Utilisez des graphiques simples (courbes pour les tendances, barres pour les comparaisons) et évitez les effets décoratifs.</p>`,
        },
      ],
      quiz: [
        sc(
          "À quoi servent les paramètres UTM ?",
          ["À compresser les images", "À corriger l'orthographe", "À chiffrer les e-mails", "À identifier la source d'une visite"],
          3,
        ),
        sc(
          "Combien d'indicateurs principaux un tableau de bord utile contient-il ?",
          ["Environ cinq à dix", "Plus de cent", "Un seul, toujours le même", "Aucun"],
          0,
        ),
        mc(
          "Quels éléments structurent une ligne de tableau de bord ?",
          ["L'objectif et la cible", "L'évolution par rapport à la période précédente", "Un commentaire et une action", "La couleur du logo du fournisseur d'outils"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Décider et améliorer",
      description: "Audit de contenu et boucle d'amélioration.",
      minutes: 75,
      lessons: [
        {
          title: "L'audit de contenu",
          html: `<h3>Faire le tri dans l'existant</h3>
<p>Un audit de contenu consiste à inventorier toutes les pages et publications, puis à évaluer leur performance et leur qualité. Il conduit à des décisions claires plutôt qu'à une accumulation sans fin.</p>
<h3>La méthode</h3>
<ol>
<li><strong>Inventorier</strong> : liste de toutes les pages dans un tableur (adresse, titre, date, thème).</li>
<li><strong>Mesurer</strong> : visites, durée de lecture, conversions sur douze mois.</li>
<li><strong>Évaluer</strong> : exactitude, utilité, cohérence avec la ligne éditoriale.</li>
<li><strong>Décider</strong> pour chaque contenu.</li>
</ol>
<h3>Les quatre décisions possibles</h3>
<ul>
<li><strong>Garder</strong> : le contenu performe et reste exact.</li>
<li><strong>Mettre à jour</strong> : le sujet est bon, mais le contenu est vieilli.</li>
<li><strong>Fusionner</strong> : plusieurs articles se concurrencent sur le même sujet.</li>
<li><strong>Supprimer ou rediriger</strong> : contenu obsolète, sans valeur ni trafic.</li>
</ul>
<p>Lorsque vous supprimez une page ayant des liens entrants, redirigez-la vers une page proche pour conserver les visiteurs.</p>`,
        },
        {
          title: "La boucle d'amélioration continue",
          html: `<h3>Mesurer, apprendre, ajuster</h3>
<p>La mesure n'a de valeur que si elle change vos décisions. Instaurez un cycle régulier qui transforme les chiffres en actions.</p>
<h3>Les étapes du cycle</h3>
<ol>
<li><strong>Observer</strong> : repérer les contenus qui dépassent ou qui déçoivent les objectifs.</li>
<li><strong>Comprendre</strong> : formuler des hypothèses (sujet, titre, canal, moment de publication).</li>
<li><strong>Tester</strong> : changer un seul élément à la fois et comparer.</li>
<li><strong>Décider</strong> : généraliser ce qui marche, abandonner ce qui échoue.</li>
</ol>
<h3>Attention aux biais</h3>
<ul>
<li>Ne tirez pas de conclusion d'un échantillon trop petit.</li>
<li>Distinguez corrélation et causalité : deux courbes qui montent ensemble n'ont pas forcément un lien de cause à effet.</li>
<li>Tenez compte de la saisonnalité avant de comparer deux périodes.</li>
</ul>
<p>Documentez ce que vous apprenez : ce savoir est un actif précieux pour toute l'équipe.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que faire d'un article performant mais dont les chiffres sont dépassés ?",
          ["Le supprimer", "Le mettre à jour", "Le republier tel quel", "L'ignorer"],
          1,
        ),
        sc(
          "Que faut-il faire d'une page supprimée qui reçoit des liens entrants ?",
          ["La rediriger vers une page proche", "Afficher une page blanche", "Doubler son contenu", "La rendre privée sans explication"],
          0,
        ),
        vf("Deux courbes qui évoluent ensemble prouvent toujours une relation de cause à effet.", false, "Corrélation n'est pas causalité : d'autres facteurs peuvent expliquer l'évolution."),
      ],
    },
  ],
  exam: [
    sc(
      "Pourquoi associer un indicateur à chaque objectif ?",
      ["Pour avoir plus de graphiques", "Pour juger la réussite sur ce qui compte vraiment", "Pour éviter de publier", "Pour supprimer l'analyse"],
      1,
    ),
    sc(
      "Quel indicateur de performance est lié à la fidélisation ?",
      ["Le nombre de pages vues du site", "Le taux de réachat ou d'ouverture des e-mails", "La longueur d'un article", "Le nombre de hashtags"],
      1,
    ),
    sc(
      "Pourquoi préférer un taux à un volume brut ?",
      ["Il permet de comparer entre périodes ou contenus", "Il est toujours plus élevé", "Il ne nécessite aucun outil", "Il remplace l'objectif"],
      0,
    ),
    mc(
      "Quels paramètres UTM sont cités dans la formation ?",
      ["utm_source", "utm_medium", "utm_campaign", "utm_budget"],
      [0, 1, 2],
    ),
    sc(
      "Pourquoi adopter une convention de nommage pour les liens balisés ?",
      ["Pour éviter que « Newsletter » et « newsletter » soient comptés comme deux sources", "Pour accélérer le site", "Pour masquer les données", "Pour contourner la loi"],
      0,
    ),
    sc(
      "Quelle décision d'audit correspond à plusieurs articles concurrents sur le même sujet ?",
      ["Les garder tous", "Les fusionner", "Les dupliquer", "Les traduire"],
      1,
    ),
    vf("Il faut tenir compte de la saisonnalité avant de comparer deux périodes.", true),
    sc(
      "Dans un test d'amélioration, combien d'éléments faut-il changer à la fois ?",
      ["Le plus possible", "Un seul", "Tous les éléments", "Aucun, jamais"],
      1,
    ),
  ],
};

export const MKT_2_COURSES: SeedCourse[] = [
  STRATEGIE_CONTENU,
  COPYWRITING,
  STORYTELLING_MARQUE,
  PODCAST,
  VIDEO_MARKETING,
  RELATIONS_PRESSE,
  COMMUNICATION_CRISE,
  MARQUE_EMPLOYEUR,
  POSITIONNEMENT_MARQUE,
  REDACTION_WEB,
  MESURER_CONTENU,
];
