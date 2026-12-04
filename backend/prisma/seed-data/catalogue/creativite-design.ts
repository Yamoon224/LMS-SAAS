import { vf, type SeedCourse, type SeedOption, type SeedQuestion } from "../types";

type Four = [string, string, string, string];

/**
 * Fait tourner les options selon la longueur de l'énoncé afin que la position
 * de la bonne réponse varie d'une question à l'autre (déterministe).
 */
const rotate = (statement: string, options: Four, correct: number[]): { labels: string[]; ok: Set<number> } => {
  const shift = statement.length % 4;
  const labels = options.map((_, i) => options[(i + shift) % 4] as string);
  const ok = new Set(correct.map((c) => (c - shift + 4) % 4));
  return { labels, ok };
};

/** Question à choix unique : `correct` est l'indice (0-3) de la bonne réponse dans la liste écrite. */
const sc = (statement: string, options: Four, correct: number, explanation?: string): SeedQuestion => {
  const { labels, ok } = rotate(statement, options, [correct]);
  return {
    statement,
    options: labels.map((label, i): SeedOption => (ok.has(i) ? { label, correct: true } : { label })),
    explanation,
  };
};

/** Question à choix multiples : `correct` liste les indices (0-3) des bonnes réponses. */
const mc = (statement: string, options: Four, correct: number[], explanation?: string): SeedQuestion => {
  const full = `${statement} (plusieurs réponses)`;
  const { labels, ok } = rotate(full, options, correct);
  return {
    kind: "MULTIPLE_CHOICE",
    statement: full,
    options: labels.map((label, i): SeedOption => (ok.has(i) ? { label, correct: true } : { label })),
    explanation,
  };
};

export const CREATIVITE_DESIGN_COURSES: SeedCourse[] = [
  // ───────────────────────── 1. UX / UI ─────────────────────────
  {
    title: "Bases du design UX/UI",
    subtitle: "Comprendre les utilisateurs et concevoir des interfaces claires, lisibles et utilisables",
    description:
      "Découvrez la différence entre UX et UI, apprenez à connaître vos utilisateurs, à organiser une interface avec une hiérarchie visuelle claire et à la tester avec de vrais utilisateurs. Une introduction concrète, sans prérequis technique.",
    category: "Design",
    level: "beginner",
    minutes: 150,
    price: 0,
    objectives: [
      "Distinguer l'expérience utilisateur (UX) de l'interface utilisateur (UI)",
      "Construire un persona à partir d'entretiens avec des utilisateurs",
      "Organiser une page avec une hiérarchie visuelle lisible",
      "Choisir des couleurs et des typographies suffisamment contrastées",
      "Évaluer une interface avec les heuristiques de Nielsen",
      "Mener un test d'utilisabilité simple avec cinq personnes",
    ],
    requirements: ["Aucune connaissance en design n'est nécessaire", "Un ordinateur ou un smartphone pour observer des interfaces"],
    modules: [
      {
        title: "Comprendre l'UX et l'UI",
        description: "Définir les deux disciplines et apprendre à connaître les personnes pour qui l'on conçoit.",
        minutes: 45,
        lessons: [
          {
            title: "UX et UI : quelle différence ?",
            html: `<h3>Deux disciplines complémentaires</h3>
<p>L'<strong>UX</strong> (User Experience) désigne l'expérience globale d'une personne avec un produit : trouver une information, acheter, se faire aider. L'<strong>UI</strong> (User Interface) concerne l'aspect visible et manipulable : boutons, couleurs, typographies, icônes, espacements.</p>
<h3>Une image utile</h3>
<p>Pensez à une maison. L'UX correspond à l'agencement des pièces et à la facilité d'y circuler. L'UI correspond à la peinture, aux meubles et à la décoration. Une jolie maison où l'on ne trouve pas la cuisine reste frustrante.</p>
<h3>Ce que fait chaque métier</h3>
<ul>
<li><strong>UX</strong> : recherche utilisateur, parcours, structure de l'information, tests.</li>
<li><strong>UI</strong> : maquettes graphiques, systèmes de composants, cohérence visuelle.</li>
</ul>
<blockquote>Un bon design n'est pas celui qui se remarque, c'est celui qui permet d'atteindre son but sans effort.</blockquote>
<p>Dans beaucoup d'équipes, une même personne assure les deux rôles. L'essentiel est de partir du besoin de l'utilisateur avant de choisir une couleur.</p>`,
          },
          {
            title: "Connaître ses utilisateurs",
            html: `<h3>Concevoir pour des personnes réelles</h3>
<p>Un produit conçu « pour tout le monde » ne convient en pratique à personne. Il faut identifier qui l'utilise, dans quel contexte et pour quel objectif.</p>
<h3>Recueillir des informations</h3>
<ul>
<li><strong>Entretiens</strong> individuels de 20 à 30 minutes, avec des questions ouvertes (« Racontez-moi la dernière fois que vous avez... »).</li>
<li><strong>Observation</strong> : regarder comment la personne s'y prend réellement.</li>
<li><strong>Questionnaires</strong> pour valider une tendance sur un plus grand nombre de personnes.</li>
</ul>
<h3>Le persona</h3>
<p>Un persona est un portrait fictif mais réaliste, construit à partir de ces données : un prénom, un contexte, des objectifs, des frustrations. Il aide l'équipe à décider en se demandant : « Est-ce que cela aiderait Awa ? »</p>
<h3>Le parcours utilisateur</h3>
<ol>
<li>Listez les étapes du début à la fin de la tâche.</li>
<li>Notez ce que la personne fait, pense et ressent.</li>
<li>Repérez les moments de blocage : ce sont vos priorités de conception.</li>
</ol>`,
          },
        ],
        quiz: [
          sc(
            "Qu'est-ce que l'UI désigne principalement ?",
            ["La stratégie commerciale du produit", "L'aspect visible et manipulable de l'interface", "Le serveur qui héberge l'application", "Le budget du projet"],
            1,
          ),
          mc(
            "Quelles méthodes permettent de recueillir des informations sur les utilisateurs ?",
            ["Les entretiens individuels", "L'observation en situation réelle", "Le choix de la couleur du logo", "Les questionnaires"],
            [0, 1, 3],
          ),
          vf("Un persona est un portrait fictif construit à partir de données réelles sur les utilisateurs.", true),
        ],
      },
      {
        title: "Structurer une interface",
        description: "Organiser l'information, guider le regard et garantir la lisibilité.",
        minutes: 55,
        lessons: [
          {
            title: "La hiérarchie visuelle",
            html: `<h3>Guider le regard</h3>
<p>Face à un écran, l'œil cherche d'abord ce qui est grand, contrasté ou isolé. La hiérarchie visuelle consiste à rendre évident ce qui est le plus important.</p>
<h3>Les leviers principaux</h3>
<ul>
<li><strong>La taille</strong> : un titre plus grand qu'un paragraphe.</li>
<li><strong>Le contraste</strong> : un bouton coloré sur fond neutre ressort.</li>
<li><strong>L'espace</strong> : les éléments liés sont rapprochés, les groupes distincts sont séparés.</li>
<li><strong>L'alignement</strong> : une grille régulière donne une impression d'ordre.</li>
</ul>
<h3>Une action principale par écran</h3>
<p>Si trois boutons ont le même style, l'utilisateur hésite. Réservez la couleur la plus forte à l'action principale (« Payer », « Envoyer ») et donnez un style plus discret aux actions secondaires (« Annuler »).</p>
<h3>Le test des yeux plissés</h3>
<p>Plissez les yeux devant votre maquette : les éléments qui restent visibles sont ceux que l'on remarque en premier. Sont-ils les bons ?</p>`,
          },
          {
            title: "Couleurs, typographie et lisibilité",
            html: `<h3>Des choix au service de la lecture</h3>
<p>La couleur et la typographie portent l'identité d'un produit, mais leur première fonction est d'être lisibles par tous.</p>
<h3>Typographie</h3>
<ul>
<li>Limitez-vous à <strong>deux familles</strong> de caractères, une pour les titres et une pour le texte.</li>
<li>Prévoyez une taille de texte courant d'environ 16 px sur écran.</li>
<li>Gardez des lignes de 50 à 75 caractères pour un confort de lecture.</li>
</ul>
<h3>Couleurs et contraste</h3>
<p>Les règles d'accessibilité WCAG (niveau AA) demandent un rapport de contraste d'au moins <strong>4,5:1</strong> pour le texte courant et <strong>3:1</strong> pour le grand texte. Du gris clair sur fond blanc échoue souvent à ce test.</p>
<ul>
<li>Choisissez une couleur principale, une couleur d'accent et des neutres.</li>
<li>Ne transmettez jamais une information par la couleur seule : ajoutez une icône ou un texte (erreur en rouge et message explicite).</li>
</ul>
<p>Des outils gratuits de vérification du contraste existent en ligne : utilisez-les systématiquement.</p>`,
          },
        ],
        quiz: [
          sc(
            "Comment mettre en avant l'action principale d'un écran ?",
            ["Donner le même style à tous les boutons", "Utiliser la couleur la plus forte pour cette seule action", "La cacher dans un menu", "La rendre très petite"],
            1,
          ),
          sc(
            "Quel rapport de contraste minimal WCAG AA demande-t-on pour le texte courant ?",
            ["1,5:1", "2:1", "4,5:1", "21:1"],
            2,
            "Le niveau AA demande 4,5:1 pour le texte courant et 3:1 pour le grand texte.",
          ),
          vf(
            "Il est recommandé de signaler une erreur uniquement par la couleur rouge.",
            false,
            "Certaines personnes ne distinguent pas les couleurs : ajoutez un texte ou une icône.",
          ),
        ],
      },
      {
        title: "Évaluer et améliorer",
        description: "Repérer les défauts d'utilisabilité avec des critères reconnus et des tests réels.",
        minutes: 50,
        lessons: [
          {
            title: "Les heuristiques de Nielsen",
            html: `<h3>Dix règles d'or</h3>
<p>Jakob Nielsen a formulé dix principes généraux d'utilisabilité, utilisés pour évaluer rapidement une interface sans organiser de test.</p>
<h3>Quelques-unes à connaître</h3>
<ul>
<li><strong>Visibilité de l'état du système</strong> : indiquer ce qui se passe (chargement, confirmation d'envoi).</li>
<li><strong>Correspondance avec le monde réel</strong> : utiliser le vocabulaire de l'utilisateur plutôt que du jargon.</li>
<li><strong>Contrôle et liberté</strong> : permettre d'annuler ou de revenir en arrière.</li>
<li><strong>Cohérence</strong> : une même action a toujours la même apparence.</li>
<li><strong>Prévention des erreurs</strong> : mieux vaut éviter l'erreur que bien la signaler.</li>
<li><strong>Reconnaissance plutôt que rappel</strong> : afficher les options au lieu de forcer à les mémoriser.</li>
</ul>
<h3>Comment les utiliser</h3>
<ol>
<li>Parcourez un écran et notez chaque problème.</li>
<li>Associez-le à l'heuristique concernée.</li>
<li>Classez-le par gravité : bloquant, gênant, cosmétique.</li>
</ol>`,
          },
          {
            title: "Tester avec de vrais utilisateurs",
            html: `<h3>Observer plutôt que demander</h3>
<p>Les gens disent rarement ce qu'ils font vraiment. Le test d'utilisabilité consiste à leur donner une tâche et à les regarder essayer, sans les aider.</p>
<h3>Combien de personnes ?</h3>
<p>D'après les travaux de Nielsen, <strong>cinq personnes</strong> suffisent à révéler environ 85 % des problèmes d'un parcours. Mieux vaut plusieurs petits tests successifs qu'un gros test unique.</p>
<h3>Déroulé d'une séance</h3>
<ol>
<li>Accueillez la personne et précisez que l'on teste le produit, pas elle.</li>
<li>Donnez un scénario : « Vous voulez commander deux billets pour samedi. »</li>
<li>Demandez de penser à voix haute.</li>
<li>Observez sans intervenir, notez les hésitations et les erreurs.</li>
<li>Terminez par quelques questions ouvertes.</li>
</ol>
<h3>Après les séances</h3>
<p>Regroupez les problèmes observés plusieurs fois, corrigez les plus graves, puis retestez. Un problème vu par trois personnes sur cinq est une priorité.</p>`,
          },
        ],
        quiz: [
          sc(
            "Quelle heuristique demande d'indiquer à l'utilisateur ce qui se passe ?",
            ["La visibilité de l'état du système", "La cohérence", "L'esthétique minimaliste", "L'aide et la documentation"],
            0,
          ),
          sc(
            "Combien d'utilisateurs suffisent selon Nielsen pour révéler environ 85 % des problèmes ?",
            ["Un seul", "Cinq", "Cinquante", "Cinq cents"],
            1,
          ),
          vf("Pendant un test d'utilisabilité, l'animateur doit guider la personne dès qu'elle hésite.", false, "Il faut observer sans intervenir pour voir les vrais blocages."),
        ],
      },
    ],
    exam: [
      sc(
        "Quelle affirmation décrit le mieux l'UX ?",
        ["L'expérience globale vécue avec un produit", "Le choix des polices uniquement", "Le code de l'application", "Le logo de la marque"],
        0,
      ),
      sc(
        "Pourquoi construire un persona ?",
        ["Pour décorer la maquette", "Pour décider en pensant à un utilisateur réaliste", "Pour remplacer les tests", "Pour réduire le budget"],
        1,
      ),
      mc(
        "Quels leviers renforcent la hiérarchie visuelle ?",
        ["La taille des éléments", "Le contraste", "L'espace entre les groupes", "Un style identique pour tout"],
        [0, 1, 2],
      ),
      sc(
        "Combien de familles typographiques est-il conseillé d'utiliser au maximum dans une interface simple ?",
        ["Une dizaine", "Environ cinq", "Deux", "Aucune"],
        2,
      ),
      vf("Un rapport de contraste de 4,5:1 est le minimum WCAG AA pour le texte courant.", true),
      sc(
        "Que signifie l'heuristique « prévention des erreurs » ?",
        ["Afficher un message d'erreur très détaillé", "Concevoir pour éviter que l'erreur se produise", "Supprimer les formulaires", "Ajouter un manuel d'utilisation"],
        1,
      ),
      sc(
        "Quel est l'intérêt de demander à la personne de penser à voix haute pendant un test ?",
        ["Gagner du temps", "Comprendre ses attentes et ses doutes", "Mesurer sa vitesse de frappe", "L'aider à réussir"],
        1,
      ),
      vf("Il vaut mieux faire plusieurs petits tests successifs qu'un seul gros test.", true, "Chaque série de corrections peut être vérifiée par le test suivant."),
    ],
  },

  // ───────────────────────── 2. Figma ─────────────────────────
  {
    title: "Maquettes d'interfaces avec Figma",
    subtitle: "Créer des maquettes propres, des composants réutilisables et des prototypes interactifs",
    description:
      "Prenez en main Figma pour dessiner des écrans, construire un système de composants avec auto layout et variantes, puis relier vos écrans dans un prototype cliquable. Vous apprendrez aussi à collaborer avec les développeurs.",
    category: "Design",
    level: "intermediate",
    minutes: 240,
    price: 15000,
    compareAtPrice: 20000,
    objectives: [
      "Organiser un fichier Figma avec des frames et des calques bien nommés",
      "Construire des mises en page adaptables grâce à l'auto layout",
      "Créer des composants avec variantes pour garantir la cohérence",
      "Définir des styles et des variables de couleur et d'espacement",
      "Relier des écrans dans un prototype interactif",
      "Partager un fichier et préparer la transmission aux développeurs",
    ],
    requirements: ["Un compte Figma gratuit", "Avoir déjà consulté des maquettes d'applications ou de sites"],
    modules: [
      {
        title: "Découvrir l'espace de travail",
        description: "Frames, formes, calques et mise en page adaptable avec l'auto layout.",
        minutes: 80,
        lessons: [
          {
            title: "Frames, formes et calques",
            html: `<h3>La frame, base de tout écran</h3>
<p>Dans Figma, un écran se dessine dans une <strong>frame</strong> (raccourci F). Elle fonctionne comme un plan de travail : elle fixe la taille de l'écran (par exemple 390 × 844 pour un téléphone) et peut contenir d'autres éléments.</p>
<h3>Les outils de base</h3>
<ul>
<li><strong>Rectangle, ellipse, ligne</strong> pour les formes.</li>
<li><strong>Texte</strong> (T) pour les contenus.</li>
<li><strong>Déplacement</strong> (V) pour sélectionner et ajuster.</li>
</ul>
<h3>Bien organiser ses calques</h3>
<ol>
<li>Nommez vos calques de façon explicite (« Bouton Connexion » plutôt que « Rectangle 12 »).</li>
<li>Regroupez les éléments liés (Ctrl/Cmd + G).</li>
<li>Utilisez les contraintes pour décider comment un élément réagit au redimensionnement de sa frame.</li>
</ol>
<p>Un fichier bien rangé se relit en quelques secondes, ce qui compte dès qu'une équipe y travaille.</p>`,
          },
          {
            title: "L'auto layout",
            html: `<h3>Des blocs qui s'adaptent</h3>
<p>L'<strong>auto layout</strong> (Maj + A) transforme une sélection en conteneur qui organise automatiquement ses enfants, en ligne ou en colonne, avec des espacements réguliers.</p>
<h3>Les réglages essentiels</h3>
<ul>
<li><strong>Direction</strong> : horizontale ou verticale.</li>
<li><strong>Espacement</strong> entre les éléments (gap).</li>
<li><strong>Marges internes</strong> (padding) autour du contenu.</li>
<li><strong>Redimensionnement</strong> : « Hug contents » ajuste le conteneur à son contenu, « Fill container » étire l'élément pour occuper l'espace disponible.</li>
</ul>
<h3>Exemple : un bouton</h3>
<p>Un bouton avec auto layout s'agrandit tout seul quand vous allongez son texte, et le padding reste identique. Plus besoin de redessiner le rectangle à la main.</p>
<h3>Imbriquer</h3>
<p>Vous pouvez placer des auto layouts dans d'autres : une carte contient une image, un bloc de texte et une rangée de boutons. C'est la méthode la plus proche du fonctionnement du CSS Flexbox, ce qui facilite le dialogue avec les développeurs.</p>`,
          },
        ],
        quiz: [
          sc("Quel élément Figma sert de plan de travail pour un écran ?", ["Le groupe", "La frame", "Le commentaire", "Le plugin"], 1),
          sc("Quel raccourci ajoute un auto layout à une sélection ?", ["Maj + A", "Ctrl + Z", "Ctrl + S", "Maj + Q"], 0),
          vf("Avec « Hug contents », un conteneur s'ajuste à la taille de son contenu.", true),
        ],
      },
      {
        title: "Composants et styles",
        description: "Construire un système réutilisable pour gagner du temps et rester cohérent.",
        minutes: 80,
        lessons: [
          {
            title: "Composants et variantes",
            html: `<h3>Créer une fois, réutiliser partout</h3>
<p>Un <strong>composant</strong> est un élément conçu une seule fois (bouton, champ, carte) dont on place des copies appelées <strong>instances</strong>. Si vous modifiez le composant principal, toutes les instances se mettent à jour.</p>
<h3>Créer un composant</h3>
<p>Sélectionnez votre élément et utilisez Ctrl/Cmd + Alt + K. Placez ensuite vos composants dans une page dédiée du fichier.</p>
<h3>Les variantes</h3>
<p>Les variantes regroupent plusieurs états d'un même composant : un bouton « principal » ou « secondaire », « normal », « survolé » ou « désactivé ». On définit des <strong>propriétés</strong> (type, état, taille), puis on choisit la combinaison dans le panneau de droite.</p>
<h3>Les surcharges</h3>
<p>Dans une instance, vous pouvez changer le texte ou l'icône sans casser le lien avec le composant. Évitez de « détacher » une instance : elle ne bénéficierait plus des mises à jour.</p>
<ul>
<li>Nommez les propriétés de façon claire.</li>
<li>Commencez par les composants les plus utilisés.</li>
</ul>`,
          },
          {
            title: "Styles et variables",
            html: `<h3>Centraliser les décisions visuelles</h3>
<p>Plutôt que de saisir une couleur ou une taille à la main à chaque fois, on la définit une seule fois et on la réutilise.</p>
<h3>Les styles</h3>
<ul>
<li><strong>Styles de couleur</strong> : palette principale, neutres, états (succès, erreur).</li>
<li><strong>Styles de texte</strong> : titre 1, titre 2, corps, légende.</li>
<li><strong>Styles d'effet</strong> : ombres portées, flous.</li>
</ul>
<h3>Les variables</h3>
<p>Les variables de Figma stockent des valeurs de plusieurs types : couleurs, nombres, chaînes de texte et booléens. Elles servent à définir des espacements, des rayons de bordure, ou encore un thème clair et un thème sombre grâce aux <strong>modes</strong>.</p>
<h3>Nommer avec méthode</h3>
<ol>
<li>Utilisez des noms par rôle : « couleur/fond/principal » plutôt que « bleu foncé ».</li>
<li>Gardez une échelle d'espacement simple (4, 8, 16, 24, 32).</li>
<li>Appliquez les variables à vos composants.</li>
</ol>
<p>Changer l'identité d'un produit devient alors une affaire de minutes.</p>`,
          },
        ],
        quiz: [
          sc("Que se passe-t-il quand on modifie un composant principal ?", ["Rien", "Les instances se mettent à jour", "Le fichier est supprimé", "Seule la dernière instance change"], 1),
          mc(
            "Quels types de valeurs une variable Figma peut-elle stocker ?",
            ["Des couleurs", "Des nombres", "Des vidéos", "Des booléens"],
            [0, 1, 3],
          ),
          sc(
            "À quoi servent les variantes d'un composant ?",
            ["À regrouper plusieurs états ou versions d'un même élément", "À exporter en PDF", "À commenter le fichier", "À supprimer les calques"],
            0,
          ),
        ],
      },
      {
        title: "Prototyper et collaborer",
        description: "Rendre les maquettes cliquables, recueillir des retours et transmettre aux développeurs.",
        minutes: 80,
        lessons: [
          {
            title: "Créer un prototype interactif",
            html: `<h3>Simuler le produit</h3>
<p>Un prototype relie vos écrans pour reproduire un parcours. On peut le tester sur ordinateur ou sur téléphone, avant d'écrire la moindre ligne de code.</p>
<h3>Passer en mode prototype</h3>
<p>Dans l'onglet « Prototype », tirez un fil depuis un élément (un bouton, par exemple) vers l'écran de destination.</p>
<ul>
<li><strong>Déclencheur</strong> : au clic, au survol, après un délai, au glissement.</li>
<li><strong>Action</strong> : naviguer vers, ouvrir une superposition, revenir en arrière.</li>
<li><strong>Animation</strong> : instantanée, fondu, glissement ou « Smart animate », qui anime automatiquement les différences entre deux écrans.</li>
</ul>
<h3>Définir le point de départ</h3>
<p>Choisissez l'écran initial (« flow starting point »), puis lancez la présentation avec le bouton de lecture.</p>
<h3>Bonnes pratiques</h3>
<ol>
<li>Prototypez un seul parcours précis, pas toute l'application.</li>
<li>Reliez les états de vos variantes pour simuler les interactions réelles.</li>
<li>Faites tester le prototype par une personne extérieure à l'équipe.</li>
</ol>`,
          },
          {
            title: "Collaboration et transmission aux développeurs",
            html: `<h3>Travailler à plusieurs</h3>
<p>Figma fonctionne dans le navigateur : plusieurs personnes peuvent éditer le même fichier en même temps, chaque curseur étant visible.</p>
<h3>Recueillir des retours</h3>
<ul>
<li>Les <strong>commentaires</strong> (touche C) s'épinglent sur un élément précis et peuvent être résolus.</li>
<li>Les <strong>liens de partage</strong> permettent de donner un accès en lecture seule ou en édition.</li>
</ul>
<h3>Préparer la transmission</h3>
<p>Le <strong>Dev Mode</strong> offre aux développeurs une vue dédiée : mesures, couleurs, styles de texte et extraits de code.</p>
<ol>
<li>Utilisez des composants, des styles et des variables nommés clairement.</li>
<li>Marquez les écrans prêts à être développés.</li>
<li>Marquez les éléments à exporter (icônes en SVG, images en PNG ou WebP).</li>
<li>Rédigez une courte note sur les comportements non visibles : erreurs, états vides, chargement.</li>
</ol>
<p>Un fichier propre évite de nombreux allers-retours et accélère la livraison.</p>`,
          },
        ],
        quiz: [
          sc("Quelle option anime automatiquement les différences entre deux écrans ?", ["Smart animate", "Auto layout", "Dev Mode", "Détacher l'instance"], 0),
          sc("Quel format est adapté à l'export d'une icône vectorielle ?", ["MP3", "SVG", "DOCX", "ZIP"], 1),
          vf("Les commentaires Figma peuvent être épinglés sur un élément précis du fichier.", true),
        ],
      },
    ],
    exam: [
      sc("Quel raccourci crée une frame ?", ["F", "Z", "M", "P"], 0),
      sc(
        "Quel avantage principal apporte l'auto layout ?",
        ["Il imprime les maquettes", "Il adapte automatiquement l'organisation des éléments à leur contenu", "Il supprime les couleurs", "Il compresse les images"],
        1,
      ),
      sc(
        "Quelle est la meilleure pratique pour nommer un calque ?",
        ["Garder le nom par défaut", "Utiliser un nom explicite décrivant son rôle", "Utiliser uniquement des chiffres", "Laisser le nom vide"],
        1,
      ),
      mc(
        "Parmi ces propositions, lesquelles sont des propriétés de variantes typiques d'un bouton ?",
        ["Type principal ou secondaire", "État normal, survol ou désactivé", "Poids du fichier en Mo", "Taille petite ou grande"],
        [0, 1, 3],
      ),
      vf("Détacher une instance la prive des mises à jour du composant principal.", true),
      sc(
        "Pourquoi nommer ses variables par rôle (par exemple « fond/principal ») ?",
        ["Pour que le fichier pèse moins", "Pour changer l'apparence globale sans tout modifier à la main", "Pour masquer les couleurs", "Pour éviter les composants"],
        1,
      ),
      sc(
        "Quel mode de Figma offre aux développeurs les mesures et extraits de code ?",
        ["Dev Mode", "Mode présentation uniquement", "Mode brouillon", "Mode impression"],
        0,
      ),
      vf("Un prototype doit toujours couvrir toute l'application dès la première version.", false, "Il vaut mieux prototyper un parcours précis pour le tester rapidement."),
    ],
  },

  // ───────────────────────── 3. Photographie ─────────────────────────
  {
    title: "Photographie pour débutants",
    subtitle: "Maîtriser l'exposition, la composition et la lumière pour réussir de belles photos",
    description:
      "Comprenez le triangle d'exposition, la mise au point et la composition, puis exploitez la lumière naturelle et réalisez une retouche de base. Valable avec un reflex, un hybride ou un smartphone récent en mode manuel.",
    category: "Photo et vidéo",
    level: "beginner",
    minutes: 180,
    price: 0,
    objectives: [
      "Régler l'ouverture, la vitesse et la sensibilité ISO selon la situation",
      "Réaliser une mise au point nette sur le sujet voulu",
      "Appliquer la règle des tiers et les lignes directrices",
      "Choisir un point de vue et un arrière-plan qui servent le sujet",
      "Exploiter la lumière naturelle aux meilleurs moments de la journée",
      "Retoucher une photo : recadrage, exposition et balance des blancs",
    ],
    requirements: ["Un appareil photo ou un smartphone", "Aucune expérience préalable"],
    modules: [
      {
        title: "Maîtriser l'exposition",
        description: "Comprendre comment la lumière est captée par l'appareil et comment la régler.",
        minutes: 70,
        lessons: [
          {
            title: "Le triangle d'exposition",
            html: `<h3>Trois réglages liés</h3>
<p>L'exposition correspond à la quantité de lumière reçue par le capteur. Elle dépend de trois réglages qui s'équilibrent.</p>
<h3>L'ouverture</h3>
<p>Elle se note f/1.8, f/4, f/8... Plus le nombre est <strong>petit</strong>, plus l'ouverture est grande : il entre plus de lumière et l'arrière-plan est plus flou (faible profondeur de champ). Utile pour les portraits.</p>
<h3>La vitesse d'obturation</h3>
<p>C'est la durée d'exposition : 1/1000 s fige un mouvement rapide, 1/30 s produit du flou si l'appareil bouge. Une règle courante pour éviter le flou de bougé : ne pas descendre sous 1/focale (1/50 s avec un 50 mm).</p>
<h3>La sensibilité ISO</h3>
<p>Une valeur élevée (1600, 3200) éclaircit l'image mais ajoute du <strong>bruit</strong> (grain). Gardez l'ISO le plus bas possible tant que la lumière le permet.</p>
<blockquote>Si vous augmentez la vitesse pour figer un mouvement, il faut compenser par une plus grande ouverture ou un ISO plus élevé.</blockquote>`,
          },
          {
            title: "Mise au point et mesure de la lumière",
            html: `<h3>Une image nette</h3>
<p>La mise au point détermine ce qui est net dans l'image. Pour un portrait, placez toujours le point de netteté sur <strong>l'œil le plus proche</strong>.</p>
<h3>Les modes de mise au point</h3>
<ul>
<li><strong>Ponctuel</strong> (AF-S) : l'appareil fait la mise au point une fois, idéal pour un sujet immobile.</li>
<li><strong>Continu</strong> (AF-C) : il suit le sujet en mouvement, utile pour le sport ou les enfants.</li>
<li><strong>Manuel</strong> : vous tournez la bague vous-même, pratique en macro ou en faible lumière.</li>
</ul>
<h3>Lire la lumière</h3>
<p>L'appareil affiche une échelle d'exposition. Le <strong>zéro</strong> indique l'exposition jugée correcte par son posemètre, mais il se trompe devant une scène très claire (neige, plage) ou très sombre : corrigez alors avec la compensation d'exposition (+ ou −).</p>
<h3>L'histogramme</h3>
<p>Ce graphique montre la répartition des tons, des ombres (à gauche) aux hautes lumières (à droite). Une courbe collée au bord droit signale des zones brûlées, sans détails.</p>`,
          },
        ],
        quiz: [
          sc("Quelle ouverture laisse entrer le plus de lumière ?", ["f/16", "f/8", "f/2", "f/22"], 2, "Plus le nombre f est petit, plus l'ouverture est grande."),
          mc(
            "Quels effets a une sensibilité ISO élevée ?",
            ["L'image est plus claire", "Du bruit (grain) apparaît", "Le flou d'arrière-plan disparaît toujours", "On peut photographier avec moins de lumière"],
            [0, 1, 3],
          ),
          vf("Sur un portrait, on place généralement la mise au point sur l'œil le plus proche.", true),
        ],
      },
      {
        title: "Composer l'image",
        description: "Organiser les éléments dans le cadre pour guider le regard.",
        minutes: 55,
        lessons: [
          {
            title: "Règle des tiers et lignes directrices",
            html: `<h3>Éviter le sujet toujours au centre</h3>
<p>Divisez mentalement l'image en trois colonnes et trois lignes égales. La <strong>règle des tiers</strong> conseille de placer le sujet sur l'une des lignes ou à un point d'intersection, ce qui donne une image plus dynamique.</p>
<h3>Les horizons</h3>
<ul>
<li>Placez l'horizon sur le tiers inférieur pour mettre en valeur un beau ciel.</li>
<li>Placez-le sur le tiers supérieur pour mettre en valeur le premier plan.</li>
<li>Veillez à ce qu'il soit droit : un horizon penché se remarque tout de suite.</li>
</ul>
<h3>Les lignes directrices</h3>
<p>Une route, une rivière, une clôture ou un mur peuvent conduire le regard vers le sujet. Placez-vous de façon que ces lignes convergent vers lui.</p>
<h3>Le cadre dans le cadre</h3>
<p>Une porte, une fenêtre ou un feuillage peuvent entourer le sujet et renforcer la profondeur.</p>
<p>Ces règles sont des repères, pas des obligations : apprenez-les pour savoir quand les contourner.</p>`,
          },
          {
            title: "Cadrage, point de vue et arrière-plan",
            html: `<h3>Changer de position</h3>
<p>Avant de déclencher, bougez : accroupissez-vous, montez sur une marche, avancez. Le point de vue transforme l'impression produite par une photo.</p>
<h3>Quelques effets du point de vue</h3>
<ul>
<li><strong>Plongée</strong> (de haut) : le sujet paraît plus petit, plus fragile.</li>
<li><strong>Contre-plongée</strong> (de bas) : le sujet paraît plus grand, plus imposant.</li>
<li><strong>Hauteur des yeux</strong> : pour un enfant ou un animal, descendez à sa hauteur pour créer de la proximité.</li>
</ul>
<h3>Surveiller l'arrière-plan</h3>
<p>Un poteau qui semble sortir de la tête du sujet ou un objet lumineux en fond détournent l'attention. Déplacez-vous de quelques pas, ou utilisez une grande ouverture pour flouter le fond.</p>
<h3>Remplir le cadre</h3>
<p>Rapprochez-vous plutôt que de compter sur un recadrage ultérieur. Un cadrage serré élimine les éléments inutiles. Prenez aussi quelques photos en format vertical et en format horizontal.</p>`,
          },
        ],
        quiz: [
          sc("Que conseille la règle des tiers ?", ["Toujours centrer le sujet", "Placer le sujet sur une ligne ou une intersection d'une grille 3 × 3", "Utiliser trois flashs", "Prendre trois photos du même sujet"], 1),
          sc(
            "Quel effet produit généralement une contre-plongée ?",
            ["Le sujet paraît plus imposant", "Le sujet paraît plus fragile", "L'image devient noir et blanc", "Le flou disparaît"],
            0,
          ),
          vf("Il est inutile de vérifier l'arrière-plan avant de déclencher.", false, "Un arrière-plan encombré détourne l'attention du sujet."),
        ],
      },
      {
        title: "Lumière et retouche",
        description: "Utiliser la lumière naturelle et finaliser ses images avec une retouche mesurée.",
        minutes: 55,
        lessons: [
          {
            title: "Exploiter la lumière naturelle",
            html: `<h3>La lumière, matière première</h3>
<p>La même scène peut être banale ou superbe selon la lumière qui la touche. Observez sa direction, sa dureté et sa couleur.</p>
<h3>Les moments de la journée</h3>
<ul>
<li><strong>Heure dorée</strong> : peu après le lever du soleil et avant son coucher, la lumière est douce, chaude et rasante.</li>
<li><strong>Midi</strong> : le soleil haut crée des ombres dures sous les yeux. Cherchez l'ombre ouverte d'un mur ou d'un arbre.</li>
<li><strong>Ciel nuageux</strong> : les nuages diffusent la lumière, ce qui flatte les portraits.</li>
</ul>
<h3>La direction</h3>
<ol>
<li><strong>Éclairage de face</strong> : peu d'ombres, image plate.</li>
<li><strong>Éclairage latéral</strong> : révèle les volumes et les textures.</li>
<li><strong>Contre-jour</strong> : silhouettes et halos, mais exposition délicate, car le sujet devient sombre.</li>
</ol>
<p>Pour éclaircir les ombres d'un portrait, utilisez un réflecteur : un carton blanc ou une feuille d'aluminium froissée suffit.</p>`,
          },
          {
            title: "Retouche de base",
            html: `<h3>Retoucher sans dénaturer</h3>
<p>La retouche corrige et sublime une bonne prise de vue, mais elle ne sauve pas une photo floue. Elle s'effectue avec un logiciel gratuit ou une application mobile.</p>
<h3>RAW ou JPEG ?</h3>
<p>Le format <strong>RAW</strong> conserve toutes les données du capteur et offre une grande marge de correction. Le <strong>JPEG</strong> est plus léger et directement utilisable, mais plus limité en retouche.</p>
<h3>L'ordre de travail</h3>
<ol>
<li><strong>Recadrer</strong> et redresser l'horizon.</li>
<li><strong>Exposition</strong> : corriger la luminosité générale.</li>
<li><strong>Balance des blancs</strong> : supprimer une dominante trop chaude ou trop froide.</li>
<li><strong>Contraste</strong>, hautes lumières et ombres.</li>
<li><strong>Netteté</strong> légère en dernier.</li>
</ol>
<h3>Conseils</h3>
<ul>
<li>Évitez les curseurs poussés à l'extrême.</li>
<li>Gardez toujours l'original.</li>
<li>Gardez un style cohérent d'une photo à l'autre pour un même projet.</li>
</ul>`,
          },
        ],
        quiz: [
          sc("Quand la lumière est-elle généralement douce et chaude ?", ["À midi en plein été", "Pendant l'heure dorée", "En pleine nuit", "Sous un néon"], 1),
          sc("Quel format conserve toutes les données du capteur ?", ["GIF", "RAW", "BMP", "PDF"], 1),
          vf("Il est conseillé de conserver une copie de la photo originale avant de la retoucher.", true),
        ],
      },
    ],
    exam: [
      sc("Quelle vitesse d'obturation fige le mieux un sujet qui court ?", ["1/4 s", "1/30 s", "1/1000 s", "2 s"], 2),
      sc(
        "Quel effet a une ouverture de f/1.8 par rapport à f/11 ?",
        ["Plus de lumière et un arrière-plan plus flou", "Moins de lumière et tout net", "Aucun effet", "Une image toujours sombre"],
        0,
      ),
      mc(
        "Quels réglages composent le triangle d'exposition ?",
        ["L'ouverture", "La vitesse d'obturation", "La sensibilité ISO", "Le nom du fichier"],
        [0, 1, 2],
      ),
      sc(
        "Quel mode de mise au point est adapté à un sujet en mouvement ?",
        ["Ponctuel (AF-S)", "Continu (AF-C)", "Aucun", "Uniquement manuel en toute situation"],
        1,
      ),
      vf("Une courbe d'histogramme collée au bord droit peut indiquer des hautes lumières brûlées.", true),
      sc(
        "Où est-il conseillé de placer un horizon pour valoriser un beau ciel ?",
        ["Sur le tiers inférieur de l'image", "Exactement au centre", "En dehors du cadre", "Toujours incliné"],
        0,
      ),
      sc(
        "Quelle est la première étape conseillée dans l'ordre de retouche ?",
        ["Ajouter de la netteté", "Recadrer et redresser", "Exporter", "Supprimer l'original"],
        1,
      ),
      vf("Le contre-jour rend l'exposition du sujet plus délicate.", true, "Le sujet peut devenir très sombre si l'on ne corrige pas l'exposition."),
    ],
  },

  // ───────────────────────── 4. Montage vidéo ─────────────────────────
  {
    title: "Montage vidéo : du rush au film terminé",
    subtitle: "Organiser ses rushes, construire un récit rythmé et exporter une vidéo prête à diffuser",
    description:
      "Apprenez la méthode d'un monteur : dérusher, structurer un récit, couper avec rythme, soigner le son et l'étalonnage, puis exporter pour le web ou les réseaux sociaux. Les principes s'appliquent à tout logiciel de montage.",
    category: "Photo et vidéo",
    level: "intermediate",
    minutes: 240,
    price: 20000,
    objectives: [
      "Organiser et dérusher des rushes avant de monter",
      "Construire une structure narrative avec début, milieu et fin",
      "Appliquer les coupes en J et en L ainsi que les plans de coupe",
      "Équilibrer dialogues, musique et ambiances sonores",
      "Corriger puis étalonner l'image pour harmoniser les plans",
      "Exporter une vidéo adaptée à la plateforme visée",
    ],
    requirements: ["Un logiciel de montage (gratuit ou payant)", "Quelques séquences vidéo à monter"],
    modules: [
      {
        title: "Préparer le montage",
        description: "Ranger les rushes et décider de l'histoire avant de couper.",
        minutes: 75,
        lessons: [
          {
            title: "Organiser et dérusher",
            html: `<h3>Un montage commence avant le premier clip</h3>
<p>Les <strong>rushes</strong> sont les images brutes tournées. Plus vous les organisez tôt, moins vous perdrez de temps à chercher.</p>
<h3>Structurer son projet</h3>
<ol>
<li>Copiez les fichiers sur deux supports différents (sauvegarde).</li>
<li>Créez des dossiers : vidéos, sons, musiques, images, exports.</li>
<li>Renommez les clips de manière parlante (« interview-awa-01 »).</li>
<li>Dans le logiciel, créez des chutiers (« bins ») par scène ou par thème.</li>
</ol>
<h3>Le dérushage</h3>
<p>Il consiste à visionner tous les rushes et à marquer les meilleurs passages : étiquettes de couleur, marqueurs, notes. Une règle simple : un plan est soit <em>retenu</em>, soit <em>écarté</em>, soit <em>à revoir</em>.</p>
<h3>Régler la séquence</h3>
<p>Choisissez dès le départ la fréquence d'images et la résolution de la séquence selon votre source : 25 images par seconde est courant en Europe et en Afrique francophone, 30 aux États-Unis, 24 pour un rendu cinéma.</p>`,
          },
          {
            title: "Construire le récit",
            html: `<h3>Une histoire avant des effets</h3>
<p>Un bon montage sert un message. Avant de couper, répondez à trois questions : que veut-on raconter, à qui, et avec quelle émotion ?</p>
<h3>La structure en trois temps</h3>
<ul>
<li><strong>Début</strong> : présenter le contexte et accrocher le spectateur dès les premières secondes.</li>
<li><strong>Milieu</strong> : développer, montrer l'obstacle ou le contenu principal.</li>
<li><strong>Fin</strong> : conclure, résoudre, inviter à agir.</li>
</ul>
<h3>Préparer un plan de montage</h3>
<ol>
<li>Écrivez le fil conducteur en quelques phrases.</li>
<li>Pour une vidéo parlée, retranscrivez les passages utiles et construisez le « pré-montage » sur le texte.</li>
<li>Ajoutez ensuite les images qui illustrent chaque idée.</li>
</ol>
<h3>Garder le rythme</h3>
<p>Supprimez tout ce qui n'apporte rien : hésitations, longueurs, plans redondants. En cas de doute, coupez. Une vidéo plus courte et dense est presque toujours préférable à une vidéo longue et diluée.</p>`,
          },
        ],
        quiz: [
          sc("Que sont les rushes ?", ["Les images brutes tournées", "Les effets de transition", "Les sous-titres", "Le fichier final"], 0),
          sc(
            "Quelle est la première précaution à prendre avec des rushes ?",
            ["Les effacer de la carte", "Les copier sur deux supports", "Les compresser à fond", "Les monter sans les voir"],
            1,
          ),
          vf("Avant de couper, il est utile de définir le message et la structure de la vidéo.", true),
        ],
      },
      {
        title: "Couper, rythmer et sonoriser",
        description: "Enchaîner les plans avec fluidité et soigner la bande-son.",
        minutes: 85,
        lessons: [
          {
            title: "Coupes et rythme",
            html: `<h3>Couper au bon moment</h3>
<p>La coupe est l'outil de base du monteur. Une coupe réussie passe presque inaperçue : le spectateur suit l'histoire sans remarquer le montage.</p>
<h3>Quelques techniques</h3>
<ul>
<li><strong>Coupe en J</strong> : le son du plan suivant démarre avant son image.</li>
<li><strong>Coupe en L</strong> : le son du plan précédent continue sur l'image suivante.</li>
<li><strong>Plan de coupe</strong> : un gros plan de détail ou une image d'illustration qui masque une coupe dans une interview.</li>
<li><strong>Jump cut</strong> : coupe volontairement visible au sein d'un même plan, courante dans les vidéos dynamiques.</li>
</ul>
<h3>Le rythme</h3>
<p>Des plans courts créent de l'énergie, des plans longs installent le calme ou l'émotion. Variez la durée selon le contenu et, si vous utilisez de la musique, calez les coupes sur les temps forts.</p>
<h3>Les transitions</h3>
<p>Le fondu enchaîné suggère un passage du temps. Les effets spectaculaires (rotation, zoom) doivent rester rares, sinon ils fatiguent et vieillissent la vidéo.</p>`,
          },
          {
            title: "Le son et la musique",
            html: `<h3>Le son fait la moitié du film</h3>
<p>Le public pardonne une image moyenne, mais rarement un son inaudible. Veillez à ce que la voix soit toujours claire.</p>
<h3>Les couches sonores</h3>
<ul>
<li><strong>Dialogues ou voix off</strong> : priorité absolue.</li>
<li><strong>Musique</strong> : crée l'ambiance, mais doit baisser quand quelqu'un parle.</li>
<li><strong>Ambiances et bruitages</strong> : donnent de la présence au lieu.</li>
</ul>
<h3>Régler les niveaux</h3>
<ol>
<li>Nettoyez la voix : réduisez le bruit de fond avec un filtre adapté.</li>
<li>Placez la musique nettement plus bas que la voix (la différence se règle à l'oreille, souvent autour de 15 à 20 dB).</li>
<li>Pour la diffusion web, visez un volume global proche de −14 LUFS, référence de nombreuses plateformes.</li>
<li>Évitez que le signal dépasse 0 dB, sous peine de saturation.</li>
</ol>
<h3>Droits d'auteur</h3>
<p>N'utilisez que de la musique libre de droits, sous licence ou composée par vous, afin d'éviter un blocage de la vidéo.</p>`,
          },
        ],
        quiz: [
          sc("Qu'est-ce qu'une coupe en L ?", ["Le son du plan précédent continue sur l'image suivante", "Une transition en forme de L", "Un plan filmé de côté", "Une coupe sans son"], 0),
          mc(
            "Quelles sont des couches sonores d'un montage ?",
            ["Les dialogues", "La musique", "Les ambiances", "Le titre du fichier"],
            [0, 1, 2],
          ),
          vf("La musique doit rester plus forte que la voix pour créer l'ambiance.", false, "La voix doit toujours rester claire et prioritaire."),
        ],
      },
      {
        title: "Finaliser et exporter",
        description: "Harmoniser l'image, ajouter les titres et choisir les bons paramètres d'export.",
        minutes: 80,
        lessons: [
          {
            title: "Correction colorimétrique et titres",
            html: `<h3>Corriger, puis étalonner</h3>
<p>La <strong>correction</strong> rend les plans cohérents entre eux : même exposition, mêmes blancs, mêmes couleurs de peau. L'<strong>étalonnage</strong> ajoute ensuite une intention esthétique (ambiance chaude, froide, contrastée).</p>
<h3>Méthode</h3>
<ol>
<li>Réglez l'exposition : noirs, tons moyens, blancs.</li>
<li>Corrigez la balance des blancs d'après un élément censé être neutre.</li>
<li>Harmonisez chaque plan avec le précédent.</li>
<li>Appliquez enfin un style global, de manière légère.</li>
</ol>
<p>Les oscilloscopes intégrés aux logiciels (forme d'onde, vectorscope) permettent de vérifier objectivement l'image plutôt que de se fier à son écran.</p>
<h3>Titres et sous-titres</h3>
<ul>
<li>Choisissez une police lisible et un contraste élevé avec le fond.</li>
<li>Laissez une marge de sécurité par rapport aux bords de l'image.</li>
<li>Ajoutez des sous-titres : une grande part du public regarde sans le son sur mobile.</li>
</ul>`,
          },
          {
            title: "Exporter pour le web et les réseaux",
            html: `<h3>Un format adapté à la destination</h3>
<p>L'exportation transforme votre projet en un fichier vidéo unique. Un mauvais réglage peut ruiner des heures de travail.</p>
<h3>Réglages usuels</h3>
<ul>
<li><strong>Conteneur et codec</strong> : MP4 avec le codec H.264, accepté partout.</li>
<li><strong>Résolution</strong> : 1920 × 1080 pour une vidéo horizontale ; 1080 × 1920 pour un format vertical (9:16) destiné aux stories ou aux vidéos courtes.</li>
<li><strong>Fréquence d'images</strong> : celle de la séquence, sans la modifier.</li>
<li><strong>Débit</strong> : plus il est élevé, meilleure est la qualité et plus le fichier est lourd.</li>
</ul>
<h3>Avant de diffuser</h3>
<ol>
<li>Regardez l'export complet, du début à la fin, sur un autre appareil.</li>
<li>Vérifiez le son, les titres et les sous-titres.</li>
<li>Conservez le projet et les rushes pour de futures modifications.</li>
</ol>
<p>Pour une connexion limitée, privilégiez un fichier de taille raisonnable : une vidéo qui se charge vite sera vue davantage.</p>`,
          },
        ],
        quiz: [
          sc("Quel est le but de la correction colorimétrique ?", ["Rendre les plans cohérents entre eux", "Ajouter de la musique", "Réduire la durée", "Changer de logiciel"], 0),
          sc("Quelle résolution convient à une vidéo verticale 9:16 pour mobile ?", ["1920 × 1080", "1080 × 1920", "640 × 640", "3840 × 1080"], 1),
          vf("Il est utile de regarder l'export complet avant de le diffuser.", true),
        ],
      },
    ],
    exam: [
      sc("Pourquoi renommer les clips avec des noms explicites ?", ["Pour les retrouver rapidement", "Pour réduire leur poids", "Pour changer leur résolution", "Pour supprimer le son"], 0),
      sc(
        "Quelle structure narrative simple convient à la plupart des vidéos ?",
        ["Début, milieu et fin", "Uniquement des effets", "Un seul plan fixe", "Musique seule"],
        0,
      ),
      sc(
        "Dans une coupe en J, que se passe-t-il ?",
        ["Le son du plan suivant démarre avant son image", "L'image reste noire", "Le son est supprimé", "La vidéo est inversée"],
        0,
      ),
      mc(
        "Quels éléments aident à masquer une coupe dans une interview ?",
        ["Un plan de coupe", "Une image d'illustration", "Un long silence noir", "Un gros plan de détail"],
        [0, 1, 3],
      ),
      vf("Une vidéo plus courte et dense est souvent préférable à une longue vidéo diluée.", true),
      sc(
        "Quel volume global vise-t-on couramment pour une diffusion web ?",
        ["Environ −14 LUFS", "Environ +10 LUFS", "Le maximum possible", "Aucun réglage"],
        0,
      ),
      sc(
        "Quelle combinaison est la plus compatible pour exporter une vidéo web ?",
        ["MP4 avec H.264", "Un fichier texte", "Un PDF animé", "Un format propriétaire inconnu"],
        0,
      ),
      vf("Les sous-titres sont inutiles car personne ne regarde de vidéos sans le son.", false, "Beaucoup de personnes regardent sans le son sur mobile."),
    ],
  },

  // ───────────────────────── 5. Canva ─────────────────────────
  {
    title: "Graphisme avec Canva",
    subtitle: "Créer rapidement des visuels professionnels pour vos réseaux sociaux et vos supports",
    description:
      "Apprenez à choisir le bon format, à composer un visuel équilibré, à appliquer une identité visuelle cohérente et à exporter vos créations. Une formation pratique pour réaliser affiches, publications et présentations sans être graphiste.",
    category: "Marketing créatif",
    level: "beginner",
    minutes: 120,
    price: 0,
    objectives: [
      "Choisir le format et le modèle adaptés à chaque support",
      "Aligner, espacer et hiérarchiser les éléments d'un visuel",
      "Appliquer une palette de couleurs et des polices cohérentes",
      "Concevoir des publications et des stories pour les réseaux sociaux",
      "Exporter au bon format selon l'usage : web ou impression",
    ],
    requirements: ["Un compte Canva gratuit", "Un navigateur web ou l'application mobile"],
    modules: [
      {
        title: "Prendre en main Canva",
        description: "Formats, modèles, éléments et mise en page de base.",
        minutes: 40,
        lessons: [
          {
            title: "Choisir le format et le modèle",
            html: `<h3>Commencer par la bonne taille</h3>
<p>Chaque plateforme impose ses dimensions. Partir du bon format évite les recadrages et les images déformées.</p>
<h3>Formats courants</h3>
<ul>
<li><strong>Publication Instagram</strong> : 1080 × 1080 px (carré) ou 1080 × 1350 px (portrait).</li>
<li><strong>Story ou vidéo verticale</strong> : 1080 × 1920 px.</li>
<li><strong>Présentation</strong> : 1920 × 1080 px (16:9).</li>
<li><strong>Affiche A4</strong> : 21 × 29,7 cm.</li>
</ul>
<h3>Utiliser un modèle intelligemment</h3>
<p>Les modèles accélèrent le travail, mais ne les utilisez pas tels quels, sinon votre visuel ressemblera à des milliers d'autres.</p>
<ol>
<li>Choisissez un modèle dont la structure correspond à votre message.</li>
<li>Remplacez les textes et les images.</li>
<li>Adaptez les couleurs et les polices à votre identité.</li>
<li>Supprimez les éléments qui n'apportent rien.</li>
</ol>
<p>Vous pouvez aussi redimensionner un design existant pour un autre format, selon votre offre Canva.</p>`,
          },
          {
            title: "Éléments, texte et alignement",
            html: `<h3>Composer avec méthode</h3>
<p>Un visuel réussi repose sur quelques principes simples : un message principal, un alignement net et de l'espace libre.</p>
<h3>Les outils de l'éditeur</h3>
<ul>
<li><strong>Éléments</strong> : formes, icônes, illustrations, graphiques.</li>
<li><strong>Texte</strong> : titres, sous-titres et paragraphes.</li>
<li><strong>Importations</strong> : vos propres photos et logos.</li>
<li><strong>Calques</strong> et <strong>position</strong> : ordre d'empilement et alignement.</li>
</ul>
<h3>Les règles d'or</h3>
<ol>
<li>Un seul message principal, mis en valeur par sa taille.</li>
<li>Alignez les éléments : Canva affiche des guides roses quand ils sont alignés.</li>
<li>Gardez des marges suffisantes avec les bords.</li>
<li>Laissez du vide : un visuel aéré se lit mieux qu'un visuel chargé.</li>
</ol>
<p>Pour une image avec du texte dessus, placez un calque semi-transparent entre les deux afin d'assurer la lisibilité.</p>`,
          },
        ],
        quiz: [
          sc("Quelles dimensions correspondent à une story ?", ["1080 × 1920 px", "800 × 800 px", "1920 × 1080 px", "21 × 29,7 cm"], 0),
          sc(
            "Que faire d'un modèle trouvé dans Canva ?",
            ["L'utiliser sans rien changer", "L'adapter à son message et à son identité", "Le supprimer", "L'imprimer en l'état"],
            1,
          ),
          vf("Laisser de l'espace vide dans un visuel améliore souvent sa lisibilité.", true),
        ],
      },
      {
        title: "Construire une identité visuelle",
        description: "Couleurs, polices et logo pour des créations reconnaissables.",
        minutes: 40,
        lessons: [
          {
            title: "Palette et kit de marque",
            html: `<h3>Rester reconnaissable</h3>
<p>Une identité visuelle cohérente permet d'être reconnu en un coup d'œil, même sans voir le logo.</p>
<h3>Définir la palette</h3>
<ul>
<li><strong>Une couleur principale</strong> pour votre marque.</li>
<li><strong>Une ou deux couleurs secondaires</strong> pour les accents.</li>
<li><strong>Des neutres</strong> (blanc, gris, noir) pour les fonds et les textes.</li>
</ul>
<p>Une règle utile : environ 60 % de couleur dominante, 30 % de couleur secondaire et 10 % d'accent.</p>
<h3>Le kit de marque</h3>
<p>Canva propose un espace où enregistrer couleurs, polices et logos (selon l'offre, certaines options sont réservées aux abonnements payants). Même en version gratuite, vous pouvez noter vos codes couleur hexadécimaux, par exemple #1B4D8F, et les saisir à chaque création.</p>
<h3>Cohérence entre supports</h3>
<p>Utilisez toujours la même palette sur vos publications, votre affiche et votre présentation : la répétition construit la mémoire visuelle.</p>`,
          },
          {
            title: "Typographie et hiérarchie",
            html: `<h3>Choisir des polices</h3>
<p>La police exprime la personnalité de votre marque : sérieuse, joyeuse, élégante, technique.</p>
<h3>Les règles de base</h3>
<ul>
<li>Limitez-vous à <strong>deux polices</strong> : une pour les titres, une pour le texte.</li>
<li>Associez des styles différents : par exemple une police à empattements pour le titre et une police sans empattement pour le texte.</li>
<li>Évitez les polices décoratives pour les paragraphes.</li>
<li>Prévoyez un texte assez grand pour être lu sur téléphone.</li>
</ul>
<h3>La hiérarchie en trois niveaux</h3>
<ol>
<li><strong>Titre</strong> : grand et gras, qui capte l'attention.</li>
<li><strong>Sous-titre</strong> : taille intermédiaire, qui précise.</li>
<li><strong>Texte</strong> : plus petit, pour le détail.</li>
</ol>
<h3>Lisibilité</h3>
<p>Évitez le texte clair sur fond clair. Limitez le texte en majuscules à de courtes expressions. Et alignez le texte à gauche pour les paragraphes : le texte centré est difficile à lire sur plusieurs lignes.</p>`,
          },
        ],
        quiz: [
          sc("Combien de polices est-il conseillé d'utiliser dans un visuel ?", ["Une dizaine", "Deux", "Aucune", "Une par mot"], 1),
          sc(
            "Que représente la couleur #1B4D8F ?",
            ["Un code couleur hexadécimal", "Une taille de police", "Une dimension d'image", "Un format de fichier"],
            0,
          ),
          vf("Utiliser la même palette sur tous ses supports renforce la reconnaissance de la marque.", true),
        ],
      },
      {
        title: "Créer et publier",
        description: "Concevoir des visuels pour les réseaux sociaux puis les exporter et les partager.",
        minutes: 40,
        lessons: [
          {
            title: "Visuels pour les réseaux sociaux",
            html: `<h3>Capter l'attention en quelques secondes</h3>
<p>Sur un fil d'actualité, vous disposez d'un instant pour retenir le regard. Votre visuel doit se comprendre d'un coup d'œil.</p>
<h3>Les ingrédients d'une bonne publication</h3>
<ul>
<li>Un <strong>message unique</strong> et court, lisible sur un petit écran.</li>
<li>Une <strong>image forte</strong> : photo de qualité ou illustration claire.</li>
<li>Un <strong>appel à l'action</strong> si nécessaire : « Réservez », « Découvrez », « Écrivez-nous ».</li>
<li>Votre <strong>logo discret</strong>, placé au même endroit à chaque fois.</li>
</ul>
<h3>Les carrousels</h3>
<p>Un carrousel est une série de visuels que l'on fait défiler. Structurez-le comme une mini-histoire :</p>
<ol>
<li>Une première image accrocheuse avec une promesse.</li>
<li>Une idée par diapositive.</li>
<li>Une dernière diapositive avec une invitation à agir.</li>
</ol>
<h3>Zones de sécurité</h3>
<p>Dans une story, évitez de placer du texte tout en haut et tout en bas : l'interface de l'application peut le masquer.</p>`,
          },
          {
            title: "Exporter et partager",
            html: `<h3>Le bon format pour le bon usage</h3>
<p>Quand votre design est prêt, l'export détermine la qualité du résultat final.</p>
<h3>Les formats principaux</h3>
<ul>
<li><strong>PNG</strong> : bonne qualité, gère la transparence ; idéal pour les logos et les visuels avec texte.</li>
<li><strong>JPG</strong> : plus léger ; idéal pour les photos destinées au web.</li>
<li><strong>PDF</strong> : adapté aux documents et à l'impression ; l'option « PDF impression » conserve la qualité.</li>
<li><strong>MP4 ou GIF</strong> : pour les animations et les vidéos.</li>
</ul>
<h3>Imprimer</h3>
<p>Pour l'impression, visez une résolution d'environ 300 ppp et vérifiez les marges. Une image conçue pour l'écran paraîtra souvent floue en grand format.</p>
<h3>Collaborer</h3>
<ol>
<li>Partagez un lien de consultation ou de modification avec votre équipe.</li>
<li>Laissez des commentaires sur les éléments à corriger.</li>
<li>Nommez vos fichiers clairement : « affiche-ete-v2 ».</li>
</ol>`,
          },
        ],
        quiz: [
          sc("Quel format gère la transparence ?", ["JPG", "PNG", "TXT", "MP3"], 1),
          mc(
            "Quels éléments composent une bonne publication ?",
            ["Un message unique", "Une image forte", "Dix messages différents", "Un appel à l'action si nécessaire"],
            [0, 1, 3],
          ),
          vf("Pour imprimer en grand format, une résolution d'environ 300 ppp est recommandée.", true),
        ],
      },
    ],
    exam: [
      sc("Quel format convient à un document destiné à l'impression ?", ["PDF", "GIF", "MP3", "ZIP"], 0),
      sc(
        "Quelle dimension convient à un post carré Instagram ?",
        ["1080 × 1080 px", "1920 × 1080 px", "3000 × 500 px", "100 × 100 px"],
        0,
      ),
      sc(
        "Pourquoi limiter le nombre de polices ?",
        ["Pour que le visuel reste cohérent et lisible", "Pour économiser de l'espace disque", "Parce que Canva l'impose", "Pour éviter les couleurs"],
        0,
      ),
      mc(
        "Quels éléments composent généralement une palette de marque ?",
        ["Une couleur principale", "Des couleurs secondaires", "Des neutres", "Une couleur différente pour chaque publication"],
        [0, 1, 2],
      ),
      vf("Il faut centrer tous les paragraphes pour faciliter la lecture.", false, "Le texte centré est difficile à lire sur plusieurs lignes."),
      sc(
        "Comment structurer un carrousel ?",
        ["Une accroche, une idée par diapositive, puis un appel à l'action", "Un seul grand texte sur la première image", "Des images sans lien", "Uniquement des logos"],
        0,
      ),
      sc(
        "Pourquoi éviter le texte tout en haut ou en bas d'une story ?",
        ["L'interface de l'application peut le masquer", "Canva refuse d'exporter", "Les polices sont plus petites", "Cela change la résolution"],
        0,
      ),
      vf("Un visuel doit contenir le plus de texte possible pour être efficace.", false),
    ],
  },

  // ───────────────────────── 6. Dessin et croquis ─────────────────────────
  {
    title: "Dessin et croquis pour tous",
    subtitle: "Apprendre à observer, construire des volumes et croquer rapidement sur le vif",
    description:
      "Une initiation progressive au dessin : tenue du crayon, formes de base, proportions, perspective, ombres et croquis d'observation. Des exercices courts à pratiquer chaque jour pour progresser sans talent inné.",
    category: "Design",
    level: "beginner",
    minutes: 150,
    price: 8500,
    objectives: [
      "Choisir le matériel adapté et tenir le crayon sans crispation",
      "Décomposer un objet en formes simples avant de le détailler",
      "Respecter les proportions d'un visage ou d'un objet",
      "Construire une scène en perspective à un point de fuite",
      "Rendre le volume grâce aux valeurs et aux hachures",
      "Tenir un carnet de croquis et mesurer sa progression",
    ],
    requirements: ["Du papier et un crayon HB ou 2B", "Dix minutes de pratique par jour"],
    modules: [
      {
        title: "Observer et tracer",
        description: "Le matériel, le geste et les formes de base.",
        minutes: 45,
        lessons: [
          {
            title: "Matériel et tenue du crayon",
            html: `<h3>Un équipement simple suffit</h3>
<p>Pas besoin de matériel coûteux pour débuter : un carnet, deux crayons, une gomme et un taille-crayon.</p>
<h3>Les crayons graphite</h3>
<p>La lettre indique la dureté de la mine. <strong>H</strong> (hard) est dure et donne un trait pâle ; <strong>B</strong> (black) est grasse et donne un trait foncé. HB se situe au milieu. Pour commencer, prenez un HB et un 2B.</p>
<h3>Le papier</h3>
<ul>
<li>Un papier de 90 à 120 g pour les croquis.</li>
<li>Un papier plus épais et légèrement granuleux pour les ombres soignées.</li>
</ul>
<h3>Tenir le crayon</h3>
<ol>
<li>Pour les croquis, tenez le crayon un peu plus loin de la pointe et laissez travailler l'épaule et le coude, pas seulement le poignet.</li>
<li>Pour les détails, rapprochez la main de la pointe.</li>
<li>Relâchez les doigts : un trait tendu et crispé est un trait raide.</li>
</ol>
<p>Entraînez-vous avec des lignes droites, des courbes et des cercles : un exercice d'échauffement de deux minutes suffit.</p>`,
          },
          {
            title: "Formes de base et construction",
            html: `<h3>Tout objet se décompose</h3>
<p>Un verre, une maison, un visage peuvent se ramener à quelques formes simples : <strong>cube, sphère, cylindre, cône</strong>. Avant de dessiner les détails, construisez cette structure.</p>
<h3>La méthode pas à pas</h3>
<ol>
<li>Observez l'ensemble : quelle forme générale domine ?</li>
<li>Esquissez cette forme avec un trait léger, facile à effacer.</li>
<li>Ajoutez les formes secondaires et vérifiez leurs positions relatives.</li>
<li>Affinez le contour seulement à la fin, en appuyant davantage.</li>
</ol>
<h3>Les lignes de construction</h3>
<p>Dessinez une ligne centrale pour vérifier la symétrie, ou des lignes de repère pour comparer des hauteurs. Elles sont temporaires : on les efface ou on les laisse très claires.</p>
<h3>Dessiner ce que l'on voit</h3>
<p>Le cerveau a tendance à dessiner des symboles (un œil en amande, un nez en triangle). Comparez sans cesse avec le modèle : dessinez les vraies formes et les vraies distances, pas l'idée que vous vous en faites.</p>`,
          },
        ],
        quiz: [
          sc("Quel crayon donne le trait le plus foncé ?", ["Un 4H", "Un HB", "Un 4B", "Un 2H"], 2, "La lettre B désigne une mine grasse, donc foncée."),
          sc(
            "Que faire en premier lors de la construction d'un dessin ?",
            ["Les détails", "Une forme générale avec un trait léger", "Les ombres", "La signature"],
            1,
          ),
          vf("Les lignes de construction doivent rester appuyées et bien visibles à la fin.", false),
        ],
      },
      {
        title: "Proportions, perspective et volumes",
        description: "Donner de la justesse, de la profondeur et du relief à vos dessins.",
        minutes: 55,
        lessons: [
          {
            title: "Proportions et perspective",
            html: `<h3>Mesurer avant de dessiner</h3>
<p>Une astuce classique consiste à tendre le bras, crayon à la main, et à utiliser le crayon comme règle pour comparer des tailles : la hauteur d'un élément par rapport à un autre.</p>
<h3>Les proportions du visage</h3>
<ul>
<li>Les yeux se situent environ à la <strong>moitié de la hauteur</strong> de la tête.</li>
<li>Entre les deux yeux, il y a à peu près la largeur d'un œil.</li>
<li>Le nez se place environ à mi-chemin entre les yeux et le menton.</li>
</ul>
<h3>La perspective à un point de fuite</h3>
<p>Quand on regarde une route droite ou un couloir, les lignes qui s'éloignent semblent converger vers un même point situé sur la <strong>ligne d'horizon</strong>, qui correspond à la hauteur de vos yeux.</p>
<ol>
<li>Tracez l'horizon, puis placez le point de fuite dessus.</li>
<li>Dessinez la face avant de votre objet (un carré).</li>
<li>Reliez ses coins au point de fuite avec des lignes légères.</li>
<li>Fermez l'objet avec une parallèle à la face avant.</li>
</ol>`,
          },
          {
            title: "Ombre, lumière et hachures",
            html: `<h3>Donner du relief</h3>
<p>Un simple contour reste plat. Pour suggérer le volume, il faut représenter la façon dont la lumière frappe l'objet.</p>
<h3>Les valeurs</h3>
<p>Les valeurs sont les degrés de clair et de sombre. Pour une sphère éclairée d'un côté, on distingue :</p>
<ul>
<li><strong>La lumière</strong> : la zone la plus claire, voire le blanc du papier.</li>
<li><strong>Le ton moyen</strong> : la transition.</li>
<li><strong>L'ombre propre</strong> : la zone sombre de l'objet, opposée à la lumière.</li>
<li><strong>L'ombre portée</strong> : l'ombre projetée sur le support.</li>
</ul>
<h3>Techniques de rendu</h3>
<ol>
<li><strong>Hachures</strong> : lignes parallèles, plus serrées pour les zones sombres.</li>
<li><strong>Hachures croisées</strong> : deux séries de lignes qui se croisent pour assombrir.</li>
<li><strong>Estompage</strong> : fondu avec le doigt ou un estompe en papier.</li>
</ol>
<p>Commencez par une échelle de valeurs de cinq cases, du plus clair au plus sombre, pour vous habituer à doser la pression.</p>`,
          },
        ],
        quiz: [
          sc("Où se situent environ les yeux dans un visage ?", ["Au quart de la hauteur de la tête", "À la moitié de la hauteur de la tête", "Tout en haut", "Au niveau du menton"], 1),
          sc(
            "Où se place le point de fuite dans une perspective à un point de fuite ?",
            ["Sur la ligne d'horizon", "Sous la feuille", "Dans un coin quelconque", "Au centre de l'objet seulement"],
            0,
          ),
          mc(
            "Quelles techniques permettent de rendre une ombre ?",
            ["Les hachures", "Les hachures croisées", "L'estompage", "La gomme uniquement"],
            [0, 1, 2],
          ),
        ],
      },
      {
        title: "Croquer sur le vif",
        description: "Dessiner vite, régulièrement, et suivre ses progrès.",
        minutes: 50,
        lessons: [
          {
            title: "Le croquis d'observation",
            html: `<h3>Capter l'essentiel</h3>
<p>Le croquis rapide ne cherche pas la perfection mais l'énergie : la posture, le mouvement, la masse générale. Il se pratique sur des temps courts.</p>
<h3>Des exercices chronométrés</h3>
<ul>
<li><strong>30 secondes</strong> : une pose, un trait continu, l'essentiel du geste.</li>
<li><strong>2 minutes</strong> : ajoutez les proportions principales.</li>
<li><strong>10 minutes</strong> : ajoutez quelques ombres et détails clés.</li>
</ul>
<h3>Conseils pratiques</h3>
<ol>
<li>Regardez le modèle plus que votre feuille.</li>
<li>Commencez par le grand mouvement, puis les détails.</li>
<li>N'effacez pas : superposez et corrigez par de nouveaux traits.</li>
<li>Dessinez des sujets variés : mains, objets du quotidien, passants, plantes.</li>
</ol>
<h3>Où croquer ?</h3>
<p>Au marché, dans un transport, à la terrasse d'un café ou chez vous : le plus important est d'avoir toujours un carnet à portée de main. Un croquis imparfait vaut mieux qu'un dessin parfait jamais commencé.</p>`,
          },
          {
            title: "Carnet de croquis et progression",
            html: `<h3>Une pratique régulière</h3>
<p>La progression en dessin tient à la fréquence plus qu'à la durée : quinze minutes chaque jour valent mieux qu'une longue séance par mois.</p>
<h3>Le carnet</h3>
<ul>
<li>Choisissez un format pratique (A5, par exemple) qui tient dans un sac.</li>
<li>Datez chaque page : vous verrez les progrès au fil des mois.</li>
<li>Autorisez-vous les ratés : le carnet est un laboratoire, pas une vitrine.</li>
</ul>
<h3>Se fixer des défis</h3>
<ol>
<li>Un objet par jour pendant trente jours.</li>
<li>Une semaine consacrée à un thème : mains, arbres, visages.</li>
<li>Recopier un dessin d'artiste pour comprendre sa méthode, en citant la source si vous le partagez.</li>
</ol>
<h3>Analyser</h3>
<p>Une fois par mois, comparez vos premières pages aux plus récentes. Notez trois points forts et deux points à travailler, puis choisissez les exercices du mois suivant en conséquence.</p>`,
          },
        ],
        quiz: [
          sc("Quel est l'objectif principal d'un croquis rapide de 30 secondes ?", ["Capter l'essentiel du geste", "Dessiner chaque détail", "Colorier", "Corriger les erreurs avec la gomme"], 0),
          sc(
            "Qu'est-ce qui favorise le plus la progression ?",
            ["Une pratique régulière", "Un matériel très cher", "Un seul dessin par an", "Éviter les erreurs"],
            0,
          ),
          vf("Dater les pages d'un carnet permet de visualiser ses progrès.", true),
        ],
      },
    ],
    exam: [
      sc("Que signifie la lettre H sur un crayon graphite ?", ["Une mine dure au trait pâle", "Une mine grasse très foncée", "Une mine colorée", "Une mine humide"], 0),
      sc(
        "Quelles formes de base utilise-t-on pour décomposer les objets ?",
        ["Cube, sphère, cylindre, cône", "Uniquement des lettres", "Des mots", "Des photographies"],
        0,
      ),
      sc(
        "À quoi correspond la ligne d'horizon en perspective ?",
        ["À la hauteur des yeux de l'observateur", "Au bord de la feuille", "À la signature", "À l'ombre portée"],
        0,
      ),
      mc(
        "Quelles sont des zones de valeur sur une sphère éclairée ?",
        ["La lumière", "Le ton moyen", "L'ombre propre", "Le papier journal"],
        [0, 1, 2],
      ),
      vf("Dans un croquis d'observation, on peut superposer les traits au lieu de gommer.", true),
      sc(
        "Quel exercice aide à doser la pression du crayon ?",
        ["Une échelle de valeurs", "Un long texte", "Un calcul", "Une photocopie"],
        0,
      ),
      sc(
        "Pourquoi comparer sans cesse son dessin avec le modèle ?",
        ["Pour dessiner ce que l'on voit et non un symbole", "Pour aller plus vite", "Pour supprimer les ombres", "Pour changer le papier"],
        0,
      ),
      vf("Quinze minutes de dessin quotidien sont généralement plus efficaces qu'une séance mensuelle.", true),
    ],
  },

  // ───────────────────────── 7. Design thinking ─────────────────────────
  {
    title: "Design thinking : innover à partir des besoins",
    subtitle: "Empathiser, définir, idéer, prototyper et tester pour résoudre de vrais problèmes",
    description:
      "Maîtrisez la démarche en cinq étapes popularisée par l'école de design de Stanford et par IDEO. Vous apprendrez à mener des entretiens, formuler un problème, produire et sélectionner des idées, puis prototyper et tester rapidement.",
    category: "Design",
    level: "intermediate",
    minutes: 210,
    price: 12500,
    compareAtPrice: 18000,
    objectives: [
      "Décrire les cinq étapes du design thinking et leur enchaînement",
      "Mener un entretien d'empathie avec des questions ouvertes",
      "Formuler un problème sous la forme d'un point de vue clair",
      "Animer une séance de brainstorming productive",
      "Sélectionner des idées avec une matrice impact et effort",
      "Prototyper à bas coût et tester auprès d'utilisateurs",
    ],
    requirements: ["Un défi ou un problème concret à explorer", "Idéalement, un petit groupe pour les exercices"],
    modules: [
      {
        title: "Empathiser et définir",
        description: "Comprendre en profondeur les personnes concernées, puis cadrer le vrai problème.",
        minutes: 70,
        lessons: [
          {
            title: "Comprendre l'utilisateur par l'empathie",
            html: `<h3>Les cinq étapes</h3>
<p>Le design thinking propose cinq étapes : <strong>empathiser, définir, idéer, prototyper, tester</strong>. Elles ne sont pas strictement linéaires : on revient en arrière quand on apprend quelque chose de nouveau.</p>
<h3>Pourquoi commencer par l'empathie ?</h3>
<p>Beaucoup de projets échouent parce qu'ils résolvent un problème qui n'existe pas. L'empathie consiste à se mettre à la place des personnes concernées, sans hypothèse préconçue.</p>
<h3>Mener un entretien</h3>
<ul>
<li>Posez des <strong>questions ouvertes</strong> : « Comment s'est passée la dernière fois ? »</li>
<li>Demandez « pourquoi ? » plusieurs fois pour aller au-delà de la réponse de surface.</li>
<li>Demandez des histoires et des exemples concrets plutôt que des opinions.</li>
<li>Écoutez et gardez le silence : ne suggérez pas la réponse.</li>
</ul>
<h3>Observer</h3>
<p>Observez aussi ce que les gens font : détournements d'objets, gestes répétés, contournements. Ces comportements révèlent des besoins que personne ne formule.</p>`,
          },
          {
            title: "Définir le problème",
            html: `<h3>Passer des observations au cadrage</h3>
<p>Après l'empathie, on dispose de beaucoup de matière. L'étape « définir » la transforme en un énoncé clair du problème à résoudre.</p>
<h3>Synthétiser</h3>
<ol>
<li>Notez chaque observation sur une note adhésive.</li>
<li>Regroupez les notes par thème (affinités).</li>
<li>Repérez les besoins, les frustrations et les contradictions.</li>
</ol>
<h3>Le point de vue (POV)</h3>
<p>Un POV s'écrit ainsi : <em>[Utilisateur] a besoin de [besoin] parce que [découverte].</em> Exemple : « Une vendeuse de marché a besoin de suivre ses ventes sans cahier, parce qu'elle n'a pas le temps d'écrire entre deux clients. »</p>
<h3>La question « Comment pourrions-nous... ? »</h3>
<p>Transformez le POV en question ouverte qui stimule la créativité : « Comment pourrions-nous aider une vendeuse à enregistrer ses ventes en dix secondes ? » Elle ne doit être ni trop large (« améliorer le commerce »), ni trop étroite (elle imposerait déjà une solution).</p>`,
          },
        ],
        quiz: [
          sc("Quelles sont les cinq étapes du design thinking ?", ["Empathiser, définir, idéer, prototyper, tester", "Vendre, livrer, facturer, relancer, clôturer", "Planifier, coder, tester, livrer, maintenir", "Observer, copier, imprimer, vendre, oublier"], 0),
          sc(
            "Quel type de question privilégie-t-on lors d'un entretien d'empathie ?",
            ["Des questions fermées oui/non", "Des questions ouvertes", "Des questions suggérant la réponse", "Aucune question"],
            1,
          ),
          vf("Un POV relie un utilisateur, un besoin et une découverte.", true),
        ],
      },
      {
        title: "Idéer et choisir",
        description: "Produire beaucoup d'idées puis retenir les plus prometteuses.",
        minutes: 70,
        lessons: [
          {
            title: "Un brainstorming productif",
            html: `<h3>La quantité d'abord</h3>
<p>Le brainstorming vise à produire un grand nombre d'idées avant de les juger. Il a été formalisé dans les années 1950 par Alex Osborn.</p>
<h3>Les règles d'or</h3>
<ul>
<li><strong>Différer le jugement</strong> : aucune critique pendant la séance.</li>
<li><strong>Viser la quantité</strong> : plus il y a d'idées, plus il y a de chances d'en trouver de bonnes.</li>
<li><strong>Rebondir</strong> sur les idées des autres (« oui, et... »).</li>
<li><strong>Encourager les idées folles</strong> : elles ouvrent des pistes réalistes.</li>
<li>Rester centré sur la question posée.</li>
</ul>
<h3>Organisation</h3>
<ol>
<li>Rappelez la question « Comment pourrions-nous... ? ».</li>
<li>Laissez deux minutes de réflexion silencieuse : cela évite que les personnes dominantes imposent leurs idées.</li>
<li>Chacun écrit ses idées sur des notes (une par note).</li>
<li>Partagez, regroupez, puis relancez avec une contrainte : « et si c'était gratuit ? », « et si on n'avait qu'un jour ? ».</li>
</ol>
<p>Une séance dure en général de 20 à 45 minutes.</p>`,
          },
          {
            title: "Sélectionner les meilleures idées",
            html: `<h3>Convergence</h3>
<p>Après avoir élargi, il faut resserrer. La sélection doit rester transparente et fondée sur des critères connus du groupe.</p>
<h3>Le vote par points</h3>
<p>Chaque participant reçoit trois ou cinq pastilles autocollantes et les place sur les idées qui lui semblent les plus prometteuses. Les idées qui se détachent sont discutées.</p>
<h3>La matrice impact et effort</h3>
<p>Placez chaque idée sur un graphique à deux axes : l'<strong>impact</strong> pour l'utilisateur (faible à fort) et l'<strong>effort</strong> de réalisation (faible à fort).</p>
<ul>
<li><strong>Fort impact, faible effort</strong> : les gains rapides, à lancer en priorité.</li>
<li><strong>Fort impact, fort effort</strong> : les projets de fond à planifier.</li>
<li><strong>Faible impact, faible effort</strong> : à faire si le temps le permet.</li>
<li><strong>Faible impact, fort effort</strong> : à abandonner.</li>
</ul>
<h3>Critères complémentaires</h3>
<p>Interrogez-vous aussi sur trois dimensions : la <em>désirabilité</em> (les gens en ont-ils besoin ?), la <em>faisabilité</em> (peut-on la réaliser ?) et la <em>viabilité</em> (le modèle économique tient-il ?).</p>`,
          },
        ],
        quiz: [
          sc("Quelle règle s'applique pendant un brainstorming ?", ["Critiquer chaque idée immédiatement", "Différer le jugement", "Se limiter à une idée", "Interdire les idées folles"], 1),
          sc(
            "Dans une matrice impact/effort, quelles idées lance-t-on en priorité ?",
            ["Fort impact et faible effort", "Faible impact et fort effort", "Aucun impact", "Fort effort uniquement"],
            0,
          ),
          vf("Une courte réflexion silencieuse avant le partage limite l'influence des personnes dominantes.", true),
        ],
      },
      {
        title: "Prototyper et tester",
        description: "Rendre les idées tangibles rapidement et apprendre des retours.",
        minutes: 70,
        lessons: [
          {
            title: "Prototyper vite et à bas coût",
            html: `<h3>Penser avec les mains</h3>
<p>Un prototype est une version simple d'une idée, construite pour apprendre. Son but n'est pas d'être beau, mais de rendre l'idée assez concrète pour qu'on puisse réagir.</p>
<h3>Des formes variées</h3>
<ul>
<li><strong>Maquette en papier ou en carton</strong> pour un objet.</li>
<li><strong>Dessins d'écrans</strong> sur papier, présentés dans l'ordre, pour une application.</li>
<li><strong>Jeu de rôle</strong> ou scénario joué pour un service.</li>
<li><strong>Storyboard</strong> : bande dessinée montrant l'usage.</li>
</ul>
<h3>Principes</h3>
<ol>
<li>Prototyper pour répondre à une question précise : « Les gens comprennent-ils cet écran ? »</li>
<li>Y consacrer peu de temps et d'argent : on doit pouvoir le jeter sans regret.</li>
<li>Construire plusieurs prototypes plutôt que s'attacher à un seul.</li>
<li>Lui donner assez de réalisme pour provoquer des réactions sincères.</li>
</ol>
<p>Plus on échoue tôt et à petit coût, moins l'erreur est chère.</p>`,
          },
          {
            title: "Tester et itérer",
            html: `<h3>Apprendre des retours</h3>
<p>Le test consiste à confronter le prototype à des utilisateurs réels pour savoir ce qui fonctionne, ce qui ne fonctionne pas et pourquoi.</p>
<h3>Préparer le test</h3>
<ul>
<li>Définissez ce que vous voulez vérifier.</li>
<li>Recrutez cinq personnes proches de votre cible.</li>
<li>Préparez un scénario sans donner d'explication sur le fonctionnement.</li>
</ul>
<h3>Pendant le test</h3>
<ol>
<li>Observez, silencieusement.</li>
<li>Notez les hésitations, les erreurs et les paroles.</li>
<li>Demandez « qu'attendiez-vous ? » plutôt que de justifier votre choix.</li>
</ol>
<h3>Après le test</h3>
<p>Classez les retours dans quatre cadres : ce qui a plu, ce qui a posé problème, les questions soulevées et les nouvelles idées. Décidez ensuite : améliorer, changer de direction (pivoter) ou abandonner.</p>
<p>Le design thinking est un cycle : chaque test alimente une nouvelle version, jusqu'à obtenir une solution à la fois désirable, faisable et viable.</p>`,
          },
        ],
        quiz: [
          sc("Quel est le but principal d'un prototype en design thinking ?", ["Apprendre rapidement des réactions des utilisateurs", "Impressionner par son esthétique", "Remplacer le produit final", "Éviter tout test"], 0),
          mc(
            "Quels sont des exemples de prototypes à bas coût ?",
            ["Une maquette en carton", "Des écrans dessinés sur papier", "Un storyboard", "Une usine de production"],
            [0, 1, 2],
          ),
          vf("Après un test, on peut décider d'améliorer, de pivoter ou d'abandonner l'idée.", true),
        ],
      },
    ],
    exam: [
      sc("Quelle est la première étape du design thinking ?", ["Tester", "Empathiser", "Prototyper", "Idéer"], 1),
      sc(
        "Quelle formulation correspond à un point de vue (POV) ?",
        ["[Utilisateur] a besoin de [besoin] parce que [découverte]", "Nous devons vendre plus", "Il faut une application", "Les clients sont difficiles"],
        0,
      ),
      sc(
        "Que doit éviter une question « Comment pourrions-nous... ? » ?",
        ["D'être ouverte", "D'imposer déjà une solution", "De mentionner l'utilisateur", "D'être courte"],
        1,
      ),
      mc(
        "Quelles règles favorisent un bon brainstorming ?",
        ["Différer le jugement", "Viser la quantité", "Rebondir sur les idées des autres", "Rejeter toute idée inhabituelle"],
        [0, 1, 2],
      ),
      vf("Une idée à faible impact et fort effort est à abandonner en priorité.", true),
      sc(
        "Quelles dimensions permettent d'évaluer une solution en design thinking ?",
        ["Désirabilité, faisabilité, viabilité", "Couleur, taille, poids", "Rapidité, bruit, prix", "Aucune"],
        0,
      ),
      sc(
        "Pourquoi prototyper avec peu de moyens ?",
        ["Pour pouvoir échouer tôt à faible coût", "Parce que les prototypes ne servent à rien", "Pour éviter de rencontrer les utilisateurs", "Pour supprimer les tests"],
        0,
      ),
      vf("Les étapes du design thinking ne sont jamais reprises une fois terminées.", false, "On revient souvent en arrière quand un test révèle de nouveaux besoins."),
    ],
  },

  // ───────────────────────── 8. Motion design ─────────────────────────
  {
    title: "Introduction à l'animation et au motion design",
    subtitle: "Donner vie aux images : principes d'animation, images clés et production d'une courte séquence",
    description:
      "Découvrez les fondamentaux du mouvement : les douze principes de l'animation, le timing et l'accélération, les images clés, puis la préparation et l'export d'une animation graphique courte. Les notions s'appliquent à After Effects comme à d'autres logiciels.",
    category: "Photo et vidéo",
    level: "intermediate",
    minutes: 270,
    price: 25000,
    compareAtPrice: 35000,
    objectives: [
      "Expliquer les principes fondamentaux de l'animation",
      "Régler le timing et l'accélération d'un mouvement",
      "Animer position, échelle, rotation et opacité avec des images clés",
      "Organiser un projet avec des calques et des précompositions",
      "Préparer une animation avec un storyboard et un animatic",
      "Exporter l'animation dans le format adapté à son usage",
    ],
    requirements: ["Un logiciel d'animation ou de motion design", "Des notions de base de graphisme ou de montage"],
    modules: [
      {
        title: "Les principes du mouvement",
        description: "Comprendre ce qui rend un mouvement crédible et agréable.",
        minutes: 90,
        lessons: [
          {
            title: "Les principes de l'animation",
            html: `<h3>Un héritage de l'animation classique</h3>
<p>Les animateurs Ollie Johnston et Frank Thomas, des studios Disney, ont décrit <strong>douze principes de l'animation</strong> dans le livre <em>The Illusion of Life</em> (1981). Ils restent la base du mouvement en motion design.</p>
<h3>Quelques principes essentiels</h3>
<ul>
<li><strong>Écrasement et étirement</strong> (squash and stretch) : déformer un objet pour suggérer sa souplesse et sa vitesse.</li>
<li><strong>Anticipation</strong> : un petit mouvement inverse avant l'action principale (reculer avant de sauter).</li>
<li><strong>Mise en scène</strong> : diriger le regard vers l'élément important.</li>
<li><strong>Chevauchement</strong> (follow through) : certaines parties continuent de bouger après l'arrêt du corps principal.</li>
<li><strong>Arcs</strong> : la plupart des mouvements naturels suivent des courbes plutôt que des lignes droites.</li>
<li><strong>Exagération</strong> : accentuer pour clarifier.</li>
</ul>
<h3>Appliquer au motion design</h3>
<p>Même un simple logo animé gagne en qualité si l'on prévoit une anticipation, un arrêt doux et un léger dépassement final.</p>`,
          },
          {
            title: "Timing et accélération (easing)",
            html: `<h3>Le temps donne le caractère</h3>
<p>Le <strong>timing</strong> est le nombre d'images pendant lesquelles se déroule un mouvement. Moins d'images, c'est plus rapide ; plus d'images, c'est plus lent et plus lourd.</p>
<h3>Repères de durée</h3>
<ul>
<li>Un élément d'interface apparaît en général en 0,2 à 0,5 seconde.</li>
<li>Un titre qui entre à l'écran peut durer de 0,5 à 1 seconde.</li>
<li>Un mouvement trop long fatigue ; un mouvement trop court est illisible.</li>
</ul>
<h3>L'accélération</h3>
<p>Dans la nature, rien ne démarre ni ne s'arrête instantanément. Le <strong>easing</strong> règle la vitesse au cours du temps :</p>
<ol>
<li><strong>Ease in</strong> : départ lent, puis accélération.</li>
<li><strong>Ease out</strong> : arrivée en douceur, la vitesse diminue à la fin.</li>
<li><strong>Ease in-out</strong> : départ et arrivée doux.</li>
<li><strong>Linéaire</strong> : vitesse constante, d'aspect mécanique.</li>
</ol>
<p>Pour un élément qui entre à l'écran, l'ease out est le plus naturel : il arrive vite puis se stabilise.</p>`,
          },
        ],
        quiz: [
          sc("Quel ouvrage a décrit les douze principes de l'animation ?", ["The Illusion of Life", "Le Petit Prince", "Les Misérables", "Design Patterns"], 0),
          sc(
            "Que désigne l'anticipation ?",
            ["Un petit mouvement préparatoire avant l'action principale", "La fin de l'animation", "Le son du film", "L'export final"],
            0,
          ),
          vf("Un mouvement linéaire donne généralement une impression plus mécanique qu'un mouvement avec easing.", true),
        ],
      },
      {
        title: "Images clés et organisation",
        description: "Animer des propriétés et structurer son projet.",
        minutes: 90,
        lessons: [
          {
            title: "Les images clés",
            html: `<h3>Définir le début et la fin</h3>
<p>Une <strong>image clé</strong> (keyframe) enregistre la valeur d'une propriété à un instant précis. Le logiciel calcule les images intermédiaires entre deux images clés : c'est l'<em>interpolation</em>.</p>
<h3>Les propriétés animables</h3>
<ul>
<li><strong>Position</strong> : déplacer un élément.</li>
<li><strong>Échelle</strong> : agrandir ou réduire.</li>
<li><strong>Rotation</strong> : faire tourner.</li>
<li><strong>Opacité</strong> : faire apparaître ou disparaître.</li>
</ul>
<h3>Méthode</h3>
<ol>
<li>Placez le curseur de temps au début, activez le chronomètre de la propriété pour créer une première image clé.</li>
<li>Avancez dans le temps et modifiez la valeur : une seconde image clé se crée.</li>
<li>Lisez l'aperçu, puis affinez les courbes de vitesse.</li>
<li>Décalez légèrement les départs de plusieurs éléments pour un effet fluide (cascade).</li>
</ol>
<p>Le <strong>graphique de vitesse</strong> permet de visualiser et d'ajuster l'accélération : une courbe douce donne un mouvement doux.</p>`,
          },
          {
            title: "Calques, formes et précompositions",
            html: `<h3>Construire un projet lisible</h3>
<p>Un projet de motion design peut vite compter des dizaines d'éléments. Une bonne organisation évite les erreurs.</p>
<h3>Les calques</h3>
<p>Chaque élément (forme, texte, image) occupe un calque. Leur ordre définit ce qui se trouve devant ou derrière. Les animer séparément donne un contrôle précis.</p>
<h3>Les calques de forme et les masques</h3>
<ul>
<li>Les <strong>formes vectorielles</strong> restent nettes à toute taille.</li>
<li>Un <strong>masque</strong> révèle seulement une partie d'un calque ; animé, il crée des révélations de texte ou d'image.</li>
<li>Un <strong>calque parent</strong> entraîne ses enfants : en déplaçant le parent, tout le groupe suit.</li>
</ul>
<h3>Les précompositions</h3>
<p>Elles regroupent plusieurs calques en un seul bloc, comme un dossier. Utilisez-les pour animer un ensemble (une icône complète) ou pour réutiliser un élément.</p>
<h3>Bonnes habitudes</h3>
<ol>
<li>Nommez tous vos calques.</li>
<li>Utilisez des couleurs d'étiquette.</li>
<li>Enregistrez régulièrement des versions successives du projet.</li>
</ol>`,
          },
        ],
        quiz: [
          sc("Que fait le logiciel entre deux images clés ?", ["Il calcule les images intermédiaires", "Il supprime les calques", "Il exporte automatiquement", "Il coupe le son"], 0),
          mc(
            "Quelles propriétés peut-on animer avec des images clés ?",
            ["La position", "L'échelle", "L'opacité", "Le nom du projet"],
            [0, 1, 2],
          ),
          vf("Une précomposition permet de regrouper plusieurs calques dans un seul bloc.", true),
        ],
      },
      {
        title: "Produire et exporter",
        description: "Préparer l'animation, la fabriquer et la diffuser.",
        minutes: 90,
        lessons: [
          {
            title: "Storyboard et animatic",
            html: `<h3>Préparer avant d'animer</h3>
<p>Animer coûte du temps. Sans préparation, on risque de refaire plusieurs fois un travail long. Deux outils réduisent ce risque.</p>
<h3>Le storyboard</h3>
<p>C'est une suite de vignettes dessinées, une par moment clé, qui montre cadrage, mouvement et texte. Même des dessins simples suffisent.</p>
<ol>
<li>Écrivez le message en une phrase.</li>
<li>Découpez-le en 4 à 8 scènes.</li>
<li>Dessinez chaque scène et notez sa durée prévue.</li>
</ol>
<h3>L'animatic</h3>
<p>C'est un montage des vignettes du storyboard sur la bande-son, avec les durées prévues. Il permet de vérifier le rythme avant de produire les animations.</p>
<h3>Les ressources graphiques</h3>
<ul>
<li>Préparez les illustrations en calques séparés dans un logiciel vectoriel.</li>
<li>Définissez une palette et des polices limitées.</li>
<li>Prévoyez les durées : une courte annonce de 15 secondes compte 375 images à 25 images par seconde.</li>
</ul>`,
          },
          {
            title: "Exporter et diffuser",
            html: `<h3>Choisir le bon format</h3>
<p>Le format d'export dépend de l'usage final : une vidéo pour les réseaux sociaux, une animation intégrée à un site ou à une application, une séquence pour la télévision.</p>
<h3>Les principaux formats</h3>
<ul>
<li><strong>MP4 (H.264)</strong> : vidéo universelle, légère, adaptée au web et aux réseaux.</li>
<li><strong>GIF</strong> : boucle courte et sans son ; limité à 256 couleurs, donc de qualité modeste.</li>
<li><strong>Lottie (JSON)</strong> : animation vectorielle légère, lue dans les applications mobiles et les sites ; elle reste nette à toute taille.</li>
<li><strong>Séquence PNG ou vidéo avec transparence</strong> : pour superposer l'animation à un autre montage.</li>
</ul>
<h3>Réglages à vérifier</h3>
<ol>
<li>La résolution : 1920 × 1080 pour l'horizontal, 1080 × 1920 pour le vertical.</li>
<li>La fréquence d'images : 25 ou 30 pour le web.</li>
<li>Le poids du fichier : à optimiser pour les connexions lentes.</li>
</ol>
<p>Visionnez toujours l'export final en entier et sur plusieurs appareils avant diffusion.</p>`,
          },
        ],
        quiz: [
          sc("Quel outil permet de vérifier le rythme avant de produire les animations ?", ["L'animatic", "Le GIF", "Le logo", "La sauvegarde"], 0),
          sc(
            "Quel format d'animation vectoriel léger est lu par des applications et des sites ?",
            ["Lottie", "BMP", "TXT", "DOC"],
            0,
          ),
          vf("Le GIF est limité à 256 couleurs.", true),
        ],
      },
    ],
    exam: [
      sc("Que décrivent les douze principes de l'animation ?", ["Les bases d'un mouvement crédible et expressif", "Les douze logiciels du marché", "Les douze formats d'export", "Les douze polices classiques"], 0),
      sc(
        "Quel easing donne une arrivée en douceur ?",
        ["Ease out", "Aucun easing", "Ease in uniquement au départ", "Saut brutal"],
        0,
      ),
      sc(
        "Qu'est-ce qu'une image clé ?",
        ["La valeur d'une propriété enregistrée à un instant précis", "Une image de fond", "Un fichier audio", "Un format d'export"],
        0,
      ),
      mc(
        "Quelles bonnes habitudes aident à organiser un projet d'animation ?",
        ["Nommer les calques", "Utiliser des précompositions", "Enregistrer des versions successives", "Laisser tous les calques sans nom"],
        [0, 1, 2],
      ),
      vf("Un calque parent entraîne ses calques enfants quand on le déplace.", true),
      sc(
        "Combien d'images compte une séquence de 10 secondes à 25 images par seconde ?",
        ["250", "25", "100", "1000"],
        0,
        "10 × 25 = 250 images.",
      ),
      sc(
        "Quel format est le plus adapté à une vidéo universelle pour les réseaux sociaux ?",
        ["MP4 (H.264)", "GIF pour toutes les vidéos avec son", "TXT", "PSD"],
        0,
      ),
      vf("Il est inutile de préparer un storyboard : animer directement est toujours plus rapide.", false, "Sans préparation, on risque de refaire un long travail d'animation."),
    ],
  },

  // ───────────────────────── 9. Rédaction créative ─────────────────────────
  {
    title: "Rédaction créative et écriture de contenu",
    subtitle: "Trouver des idées, captiver dès la première phrase et écrire des textes qui se lisent avec plaisir",
    description:
      "Entraînez-vous à cibler un message, à trouver des idées, à rédiger des accroches et des histoires qui retiennent l'attention, puis à retravailler vos textes. Pensée pour les contenus de marque, les réseaux sociaux et les articles.",
    category: "Marketing créatif",
    level: "beginner",
    minutes: 150,
    price: 9500,
    objectives: [
      "Définir une cible et un message unique avant d'écrire",
      "Générer des idées avec le freewriting et la carte mentale",
      "Rédiger des titres et des accroches qui donnent envie de lire",
      "Structurer un récit avec une situation, un obstacle et une résolution",
      "Écrire dans un style clair, concret et vivant",
      "Relire et réduire un texte pour le rendre plus percutant",
    ],
    requirements: ["Une bonne maîtrise de base du français écrit"],
    modules: [
      {
        title: "Trouver l'idée",
        description: "Cibler son lecteur et débloquer l'inspiration.",
        minutes: 45,
        lessons: [
          {
            title: "Cible, objectif et message",
            html: `<h3>Écrire pour quelqu'un</h3>
<p>Un texte qui s'adresse à tout le monde ne touche personne. Avant d'écrire, précisez pour qui et pourquoi.</p>
<h3>Les trois questions de départ</h3>
<ol>
<li><strong>Qui</strong> est mon lecteur ? Son âge, son métier, ses connaissances, ses préoccupations.</li>
<li><strong>Quel est mon objectif</strong> ? Informer, convaincre, faire réagir, divertir, faire acheter.</li>
<li><strong>Quel est mon message</strong> ? Une seule idée principale, formulable en une phrase.</li>
</ol>
<h3>Le test de la phrase</h3>
<p>Si vous ne pouvez pas résumer votre texte en une phrase, c'est que votre idée n'est pas encore claire. Écrivez : « Je veux que mon lecteur retienne que... »</p>
<h3>Adapter le ton</h3>
<ul>
<li>Un public jeune sur les réseaux : ton direct, vocabulaire simple, phrases courtes.</li>
<li>Un public de dirigeants : ton précis, argumenté, chiffré.</li>
</ul>
<p>Le même sujet peut donner deux textes très différents : la cible détermine le vocabulaire, les exemples et le niveau de détail.</p>`,
          },
          {
            title: "Techniques pour trouver des idées",
            html: `<h3>Vaincre la page blanche</h3>
<p>Attendre l'inspiration ne fonctionne pas : la créativité se travaille avec des techniques.</p>
<h3>Le freewriting</h3>
<p>Réglez un minuteur sur dix minutes et écrivez sans vous arrêter, sans corriger, sans juger. L'objectif est de faire sortir les idées ; le tri se fera plus tard.</p>
<h3>La carte mentale</h3>
<ol>
<li>Écrivez le thème au centre d'une feuille.</li>
<li>Tracez des branches pour les grands axes.</li>
<li>Complétez par des mots-clés, des exemples, des questions.</li>
</ol>
<h3>Autres pistes</h3>
<ul>
<li><strong>Les associations</strong> : notez tout ce que le mot vous évoque.</li>
<li><strong>Les « et si... »</strong> : et si le produit parlait ? et si on racontait du point de vue du client ?</li>
<li><strong>Les contraintes</strong> : écrire en 50 mots, sans adjectifs, en commençant par une question.</li>
<li><strong>La veille</strong> : lisez, observez, notez les expressions entendues dans la rue.</li>
</ul>
<p>Tenez un carnet d'idées : une bonne idée oubliée est perdue pour de bon.</p>`,
          },
        ],
        quiz: [
          sc("Quelle est la première question à se poser avant d'écrire ?", ["Pour qui j'écris", "Combien de mots je dois remplir", "Quelle police utiliser", "Quand publier"], 0),
          sc(
            "En quoi consiste le freewriting ?",
            ["Écrire sans s'arrêter ni corriger pendant un temps donné", "Corriger chaque phrase avant de continuer", "Copier un texte existant", "Écrire seulement le titre"],
            0,
          ),
          vf("Un texte doit idéalement porter une idée principale résumable en une phrase.", true),
        ],
      },
      {
        title: "Écrire pour captiver",
        description: "Accroches, titres et récits qui retiennent l'attention.",
        minutes: 55,
        lessons: [
          {
            title: "Titres et accroches",
            html: `<h3>Gagner l'attention</h3>
<p>Le titre et la première phrase décident si le texte sera lu. Ils doivent promettre un bénéfice ou éveiller la curiosité.</p>
<h3>Quelques formules de titres</h3>
<ul>
<li><strong>Le bénéfice</strong> : « Réussir vos photos au smartphone en trois gestes ».</li>
<li><strong>La question</strong> : « Pourquoi vos e-mails restent-ils sans réponse ? »</li>
<li><strong>Le chiffre</strong> : « 5 erreurs à éviter pour votre premier site ».</li>
<li><strong>Le contraste</strong> : « Moins de texte, plus de résultats ».</li>
</ul>
<h3>La structure AIDA</h3>
<p>Ce modèle publicitaire classique suit quatre temps : <strong>Attention</strong> (accroche), <strong>Intérêt</strong> (un fait ou un problème qui concerne le lecteur), <strong>Désir</strong> (le bénéfice, la preuve) et <strong>Action</strong> (l'invitation à agir).</p>
<h3>Conseils</h3>
<ol>
<li>Écrivez dix titres avant de choisir.</li>
<li>Soyez précis plutôt que vague.</li>
<li>Ne promettez que ce que le texte tient : le « putaclic » détruit la confiance.</li>
</ol>`,
          },
          {
            title: "Le storytelling",
            html: `<h3>Les histoires se retiennent mieux que les arguments</h3>
<p>Un récit crée de l'émotion et de la mémoire. Les marques l'utilisent pour rendre leurs messages humains.</p>
<h3>La structure de base</h3>
<ol>
<li><strong>Situation initiale</strong> : un personnage dans son quotidien.</li>
<li><strong>Élément déclencheur</strong> : un événement qui perturbe l'équilibre.</li>
<li><strong>Obstacle</strong> : une difficulté, des tentatives qui échouent.</li>
<li><strong>Résolution</strong> : le changement obtenu, la leçon apprise.</li>
</ol>
<h3>Montrer plutôt qu'affirmer</h3>
<p>Au lieu de dire « Fatou était stressée », écrivez : « Fatou relisait pour la quatrième fois le même e-mail sans l'envoyer. » Les détails concrets rendent la scène vivante.</p>
<h3>Qui est le héros ?</h3>
<p>Dans un contenu de marque, le héros est le plus souvent le client ; la marque joue le rôle de guide qui l'aide à surmonter son obstacle.</p>
<ul>
<li>Choisissez un personnage auquel le lecteur peut s'identifier.</li>
<li>Gardez un seul fil narratif.</li>
<li>Terminez sur un message clair.</li>
</ul>`,
          },
        ],
        quiz: [
          sc("Que signifie le A de AIDA ?", ["Attention", "Argent", "Action seulement", "Algorithme"], 0),
          sc(
            "Quelle phrase illustre le principe « montrer plutôt qu'affirmer » ?",
            ["Fatou relisait pour la quatrième fois le même e-mail sans l'envoyer.", "Fatou était stressée.", "Fatou n'allait pas bien.", "Il y avait du stress."],
            0,
          ),
          mc(
            "Quelles sont des formules de titres efficaces ?",
            ["Le bénéfice", "La question", "Le chiffre", "Un titre sans rapport avec le texte"],
            [0, 1, 2],
          ),
        ],
      },
      {
        title: "Style et relecture",
        description: "Écrire clair et concret, puis retravailler son texte.",
        minutes: 50,
        lessons: [
          {
            title: "Un style clair et concret",
            html: `<h3>Écrire pour être compris</h3>
<p>Une belle écriture est d'abord une écriture claire. Chaque mot doit mériter sa place.</p>
<h3>Les principes de base</h3>
<ul>
<li><strong>Phrases courtes</strong> : visez en moyenne 15 à 20 mots, et variez le rythme.</li>
<li><strong>Verbes actifs</strong> : « L'équipe a lancé le produit » plutôt que « Le produit a été lancé par l'équipe ».</li>
<li><strong>Mots concrets</strong> : « un client sur trois » plutôt que « une part importante ».</li>
<li><strong>Peu d'adverbes et d'adjectifs</strong> : ils affaiblissent souvent plus qu'ils ne renforcent.</li>
</ul>
<h3>Chasser le jargon et les clichés</h3>
<p>Remplacez « mettre en œuvre une solution innovante à forte valeur ajoutée » par ce que vous faites réellement. Si une expression pourrait figurer dans n'importe quelle publicité, elle n'apporte rien.</p>
<h3>Le rythme</h3>
<p>Alternez phrases longues et phrases courtes. Une phrase très courte, placée après une longue, produit un effet de chute. Lisez à voix haute : l'oreille détecte les lourdeurs que l'œil laisse passer.</p>`,
          },
          {
            title: "Relire, couper, améliorer",
            html: `<h3>Écrire, c'est réécrire</h3>
<p>Le premier jet sert à poser des idées. La qualité vient de la relecture. Laissez reposer le texte au moins quelques heures, puis reprenez-le avec un regard neuf.</p>
<h3>Une relecture en trois passes</h3>
<ol>
<li><strong>Le fond</strong> : le message est-il clair ? Chaque paragraphe sert-il l'objectif ? La structure est-elle logique ?</li>
<li><strong>Le style</strong> : coupez les mots inutiles, simplifiez les tournures, supprimez les répétitions.</li>
<li><strong>La forme</strong> : orthographe, grammaire, ponctuation, mise en page.</li>
</ol>
<h3>Couper sans regret</h3>
<p>Visez de réduire un texte d'environ 10 à 20 % lors de la révision. Si une phrase ne fait pas avancer le message, supprimez-la, même si elle est jolie.</p>
<h3>Aides à la relecture</h3>
<ul>
<li>Lire à voix haute.</li>
<li>Changer la police ou imprimer pour voir le texte autrement.</li>
<li>Demander à une personne de la cible de le lire et d'en dire l'idée principale.</li>
<li>Utiliser un correcteur, sans lui faire une confiance aveugle.</li>
</ul>`,
          },
        ],
        quiz: [
          sc("Quelle phrase est à la voix active ?", ["L'équipe a lancé le produit.", "Le produit a été lancé par l'équipe.", "Le produit fut lancé.", "Le lancement a été effectué."], 0),
          sc(
            "Pourquoi lire son texte à voix haute ?",
            ["Pour repérer les lourdeurs et les maladresses", "Pour augmenter le nombre de mots", "Pour économiser du temps", "Pour supprimer la ponctuation"],
            0,
          ),
          vf("La relecture se limite à corriger l'orthographe.", false, "Elle porte aussi sur le fond et le style."),
        ],
      },
    ],
    exam: [
      sc("Quelles questions précèdent l'écriture d'un texte ?", ["Pour qui, pour quel objectif, avec quel message", "Quelle imprimante, quel papier, quelle encre", "Quel logiciel, quel fond d'écran", "Aucune"], 0),
      sc(
        "Laquelle de ces techniques aide à trouver des idées ?",
        ["La carte mentale", "La suppression du titre", "La copie intégrale d'un article", "Le silence total"],
        0,
      ),
      mc(
        "Que signifient les lettres de AIDA ?",
        ["Attention", "Intérêt", "Désir", "Annulation"],
        [0, 1, 2],
      ),
      sc(
        "Quelle est la structure de base d'un récit ?",
        ["Situation, déclencheur, obstacle, résolution", "Conclusion, introduction, titre, fin", "Nom, prix, adresse, téléphone", "Image, son, vidéo, texte"],
        0,
      ),
      vf("Dans un contenu de marque, le héros de l'histoire est souvent le client.", true),
      sc(
        "Quel conseil améliore le style ?",
        ["Privilégier les phrases courtes et les verbes actifs", "Multiplier les adverbes", "Utiliser le plus de jargon possible", "Écrire des phrases de cent mots"],
        0,
      ),
      sc(
        "Quelle durée de repos avant relecture est utile ?",
        ["Quelques heures au moins", "Aucune", "Dix secondes", "Un an"],
        0,
      ),
      vf("Promettre dans un titre ce que le texte ne tient pas nuit à la confiance du lecteur.", true),
    ],
  },

  // ───────────────────────── 10. Identité de marque ─────────────────────────
  {
    title: "Identité de marque et branding",
    subtitle: "Définir la plateforme, l'identité visuelle et la voix d'une marque cohérente et mémorable",
    description:
      "Construisez une marque de A à Z : plateforme stratégique, positionnement, logo, couleurs, typographies, charte graphique, ton de voix et déploiement. Un parcours avancé, illustré d'exercices pour une marque de votre choix.",
    category: "Marketing créatif",
    level: "advanced",
    minutes: 300,
    price: 30000,
    objectives: [
      "Rédiger une plateforme de marque : mission, vision, valeurs et promesse",
      "Définir un positionnement différenciant face à la concurrence",
      "Concevoir un logo et une palette cohérents avec la stratégie",
      "Rédiger une charte graphique exploitable par d'autres personnes",
      "Définir un ton de voix et des règles d'expression",
      "Mesurer la cohérence de la marque sur tous ses points de contact",
    ],
    requirements: ["Une marque, un projet ou une entreprise à étudier", "Des bases en communication ou en graphisme"],
    modules: [
      {
        title: "La stratégie de marque",
        description: "Poser les fondations : raison d'être, valeurs, cible et positionnement.",
        minutes: 100,
        lessons: [
          {
            title: "La plateforme de marque",
            html: `<h3>Une marque, ce n'est pas qu'un logo</h3>
<p>La marque est l'ensemble des perceptions qu'ont les gens d'une entreprise, d'un produit ou d'une personne. Le logo n'en est que le signe visible. Avant de dessiner quoi que ce soit, il faut poser la stratégie.</p>
<h3>Les éléments de la plateforme</h3>
<ul>
<li><strong>Mission</strong> : ce que la marque fait au quotidien, et pour qui.</li>
<li><strong>Vision</strong> : le futur que la marque veut contribuer à construire.</li>
<li><strong>Valeurs</strong> : trois à cinq principes qui guident les décisions et les comportements.</li>
<li><strong>Promesse</strong> : l'engagement envers le client, mesurable et tenable.</li>
<li><strong>Personnalité</strong> : les traits de caractère, comme si la marque était une personne.</li>
</ul>
<h3>Le test de la valeur</h3>
<p>Une valeur n'a de sens que si elle peut entraîner un choix difficile. Se dire « innovant » ne coûte rien ; refuser un client qui exige de sacrifier la qualité prouve l'attachement à la valeur « exigence ».</p>
<p>Un modèle utile consiste à partir du « pourquoi » : pourquoi existons-nous, au-delà du profit ?</p>`,
          },
          {
            title: "Cible et positionnement",
            html: `<h3>Choisir sa place dans l'esprit du client</h3>
<p>Le positionnement est la place précise que la marque veut occuper, par rapport à ses concurrents, dans l'esprit d'une cible donnée.</p>
<h3>Les étapes</h3>
<ol>
<li><strong>Segmenter</strong> le marché : besoins, usages, budgets, valeurs.</li>
<li><strong>Cibler</strong> un segment prioritaire que l'on peut servir mieux que les autres.</li>
<li><strong>Analyser la concurrence</strong> : promesses, prix, ton, identité visuelle.</li>
<li><strong>Se différencier</strong> sur un point important pour la cible et défendable dans la durée.</li>
</ol>
<h3>La carte de positionnement</h3>
<p>Placez les marques sur deux axes pertinents (par exemple prix et niveau de service, ou tradition et modernité). Cherchez une zone peu occupée qui correspond à une attente réelle.</p>
<h3>Énoncer le positionnement</h3>
<p>Une phrase type : <em>Pour [cible], [marque] est la [catégorie] qui [bénéfice distinctif] parce que [preuve].</em></p>
<blockquote>Une marque qui veut plaire à tout le monde finit par ne marquer personne.</blockquote>`,
          },
        ],
        quiz: [
          sc("Quel élément décrit l'engagement de la marque envers ses clients ?", ["La promesse", "Le favicon", "L'ombre portée", "Le débit"], 0),
          mc(
            "Quels éléments appartiennent à une plateforme de marque ?",
            ["La mission", "La vision", "Les valeurs", "Le code HTML du site"],
            [0, 1, 2],
          ),
          vf("Un bon positionnement vise à plaire à tous les segments à la fois.", false, "Il se construit sur une cible précise et un avantage distinctif."),
        ],
      },
      {
        title: "L'identité visuelle",
        description: "Traduire la stratégie en signes : logo, couleurs, typographies et charte graphique.",
        minutes: 100,
        lessons: [
          {
            title: "Logo, couleurs et typographies",
            html: `<h3>Rendre la stratégie visible</h3>
<p>Chaque choix visuel doit découler de la plateforme de marque. Une marque qui se veut chaleureuse n'adoptera pas des formes froides et anguleuses sans raison.</p>
<h3>Le logo</h3>
<p>Un bon logo est <strong>simple, mémorable, lisible en petit comme en grand</strong> et décliné en plusieurs versions : horizontale, verticale, monochrome, icône seule (pour les profils de réseaux sociaux).</p>
<h3>Les couleurs</h3>
<ul>
<li>Les couleurs évoquent des associations, mais celles-ci varient selon les cultures : il faut les vérifier auprès de la cible.</li>
<li>Définissez une couleur principale, des couleurs secondaires et des neutres.</li>
<li>Précisez chaque couleur dans plusieurs systèmes : <strong>RVB</strong> et hexadécimal pour l'écran, <strong>CMJN</strong> pour l'impression, <strong>Pantone</strong> pour les teintes spéciales.</li>
</ul>
<h3>Les typographies</h3>
<p>Choisissez une famille pour les titres et une pour les textes, avec des licences adaptées à l'usage prévu (web, impression, application). Une police gratuite n'est pas toujours libre pour un usage commercial : vérifiez-le.</p>`,
          },
          {
            title: "La charte graphique",
            html: `<h3>Un mode d'emploi de la marque</h3>
<p>La charte graphique rassemble les règles d'utilisation de l'identité visuelle. Elle permet à des prestataires, des équipes ou des partenaires de produire des supports cohérents, sans avoir à interroger le créateur.</p>
<h3>Contenu type</h3>
<ol>
<li><strong>Le logo</strong> : versions, zone de protection (espace libre autour), taille minimale.</li>
<li><strong>Les erreurs à éviter</strong> : déformer, recolorer, ajouter des effets ou placer sur un fond peu contrasté.</li>
<li><strong>La palette</strong> : codes couleur et proportions d'usage.</li>
<li><strong>Les typographies</strong> : hiérarchie des titres et des textes.</li>
<li><strong>Les éléments graphiques</strong> : icônes, motifs, style photographique, illustrations.</li>
<li><strong>Les exemples</strong> : cartes de visite, publications, signature d'e-mail, enseigne.</li>
</ol>
<h3>Qualités d'une bonne charte</h3>
<ul>
<li>Claire et illustrée plutôt que théorique.</li>
<li>Complète, mais pas excessive : elle doit être lue et appliquée.</li>
<li>Évolutive : on la met à jour et on en tient la version à jour.</li>
</ul>
<p>Partagez-la sous forme d'un document numérique accompagné des fichiers sources (logos en vectoriel, palettes, polices).</p>`,
          },
        ],
        quiz: [
          sc("Quel système de couleurs est destiné à l'impression ?", ["CMJN", "RVB", "Hexadécimal", "Pixel"], 0),
          sc(
            "Que précise la zone de protection d'un logo ?",
            ["L'espace libre à conserver autour du logo", "La couleur du fond", "Le prix du logo", "Le nombre de versions"],
            0,
          ),
          vf("Une police gratuite est toujours libre d'utilisation commerciale.", false, "Il faut vérifier la licence de chaque police."),
        ],
      },
      {
        title: "Voix, déploiement et cohérence",
        description: "Faire vivre la marque dans ses mots, ses points de contact et sur la durée.",
        minutes: 100,
        lessons: [
          {
            title: "Ton de voix et storytelling de marque",
            html: `<h3>La marque qui parle</h3>
<p>Le ton de voix est la manière dont la marque s'exprime : choix des mots, longueur des phrases, humour, niveau de langue. C'est l'équivalent verbal de l'identité visuelle.</p>
<h3>Définir le ton</h3>
<ol>
<li>Partez de la personnalité de marque : par exemple chaleureuse, experte, directe.</li>
<li>Transformez chaque trait en règles concrètes : « Nous tutoyons nos clients », « Nous évitons le jargon », « Nous expliquons avant de vendre ».</li>
<li>Donnez des exemples de ce qu'il faut dire et de ce qu'il ne faut pas dire.</li>
<li>Adaptez l'intensité à la situation : on plaisante moins dans un message d'excuse que dans une annonce de promotion.</li>
</ol>
<h3>Le récit de marque</h3>
<p>Une marque forte raconte une histoire cohérente : l'origine, le problème qui a motivé sa création, ce en quoi elle croit, ce qu'elle apporte aux gens.</p>
<ul>
<li>Restez sincère : ne racontez que ce qui est vrai.</li>
<li>Montrez des faits et des personnes plutôt que des slogans.</li>
<li>Utilisez le même récit sur le site, les réseaux et les supports de vente.</li>
</ul>`,
          },
          {
            title: "Cohérence, déploiement et mesure",
            html: `<h3>Être reconnu partout</h3>
<p>Une marque se vit à chaque contact : site, emballage, réponse téléphonique, facture, service après-vente. Une incohérence entre deux points de contact affaiblit la confiance.</p>
<h3>Cartographier les points de contact</h3>
<ol>
<li>Listez tous les endroits où le client rencontre la marque.</li>
<li>Évaluez pour chacun la cohérence visuelle, verbale et d'expérience.</li>
<li>Priorisez les corrections selon leur visibilité et leur impact.</li>
</ol>
<h3>Déployer avec méthode</h3>
<ul>
<li>Informez d'abord les équipes internes : ce sont les premiers ambassadeurs.</li>
<li>Fournissez des modèles prêts à l'emploi (présentations, documents, publications).</li>
<li>Désignez un responsable de la marque qui répond aux questions.</li>
</ul>
<h3>Mesurer</h3>
<p>Suivez la notoriété (les gens connaissent-ils la marque ?), la perception (que disent-ils d'elle ?), la préférence et la fidélité. Des enquêtes, les avis clients et les retours des équipes complètent les indicateurs chiffrés.</p>
<p>Une identité de marque évolue : révisez la charte et la stratégie tous les deux à trois ans ou lors d'un changement important.</p>`,
          },
        ],
        quiz: [
          sc("Qu'est-ce que le ton de voix d'une marque ?", ["La manière dont la marque s'exprime", "Le volume d'une publicité radio", "La couleur du logo", "Le prix de vente"], 0),
          mc(
            "Quels sont des points de contact d'une marque ?",
            ["Le site web", "L'emballage", "Le service après-vente", "Un dossier privé jamais vu du public"],
            [0, 1, 2],
          ),
          vf("Informer d'abord les équipes internes facilite le déploiement d'une nouvelle identité.", true),
        ],
      },
    ],
    exam: [
      sc("Pourquoi définir la stratégie avant de dessiner le logo ?", ["Parce que chaque choix visuel doit découler de la plateforme de marque", "Parce que le logo est inutile", "Pour réduire le coût des couleurs", "Parce que c'est une obligation légale"], 0),
      sc(
        "Quelle formule correspond à un énoncé de positionnement ?",
        ["Pour [cible], [marque] est la [catégorie] qui [bénéfice distinctif] parce que [preuve]", "Nous sommes les meilleurs", "Notre logo est bleu", "Nos prix sont bas"],
        0,
      ),
      sc(
        "Quelle qualité est attendue d'un bon logo ?",
        ["Simple, mémorable et lisible à toutes les tailles", "Très détaillé et complexe", "Impossible à reproduire en noir et blanc", "Changeant à chaque support"],
        0,
      ),
      mc(
        "Quelles références de couleur une charte peut-elle préciser ?",
        ["RVB et hexadécimal pour l'écran", "CMJN pour l'impression", "Pantone pour les teintes spéciales", "Le poids en kilos"],
        [0, 1, 2],
      ),
      vf("Les associations de couleurs sont identiques dans toutes les cultures.", false, "Elles varient selon les cultures et doivent être vérifiées auprès de la cible."),
      sc(
        "Que contient typiquement une charte graphique ?",
        ["Versions du logo, palette, typographies et exemples d'usage", "Uniquement le budget", "Le code source du site", "Les salaires de l'équipe"],
        0,
      ),
      sc(
        "Quelle règle est un exemple de ton de voix concret ?",
        ["Nous tutoyons nos clients et évitons le jargon", "Nous sommes sympathiques", "Nous parlons bien", "Nous aimons les mots"],
        0,
      ),
      vf("Une incohérence entre deux points de contact peut affaiblir la confiance dans la marque.", true),
    ],
  },
];
