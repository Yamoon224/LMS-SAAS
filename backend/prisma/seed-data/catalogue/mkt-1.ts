import { vf, type SeedCourse, type SeedQuestion } from "../types";

/** Compteur servant à faire tourner la position de la bonne réponse. */
let rotation = 0;

/** Question à choix unique : `correct` est l'indice de la bonne option (la position affichée est variée automatiquement). */
const sc = (
  statement: string,
  options: [string, string, string, string],
  correct: number,
  explanation?: string,
): SeedQuestion => {
  const shift = rotation++ % 4;
  const rotated = options.map((_, i) => ({
    label: options[(i + shift) % 4] as string,
    correct: (i + shift) % 4 === correct,
  }));
  return { statement, options: rotated, explanation };
};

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

const SEO_TECHNIQUE: SeedCourse = {
  title: "SEO technique avancé : crawl, vitesse et données structurées",
  subtitle: "Auditez et optimisez les fondations techniques qui décident de votre visibilité sur Google",
  description:
    "Une formation dédiée aux aspects techniques du référencement : exploration, indexation, performance et balisage sémantique. Vous apprendrez à diagnostiquer un site, à prioriser les corrections et à mesurer leur effet.",
  category: "Marketing",
  level: "advanced",
  minutes: 330,
  price: 32000,
  compareAtPrice: 40000,
  objectives: [
    "Contrôler l'exploration et l'indexation avec robots.txt, sitemaps et balises meta",
    "Choisir la bonne directive entre noindex, canonical et redirection",
    "Améliorer les Core Web Vitals (LCP, INP, CLS) d'une page",
    "Ajouter des données structurées schema.org au format JSON-LD",
    "Concevoir un maillage interne et une architecture lisibles",
    "Réaliser un audit technique priorisé",
  ],
  requirements: ["Connaître les bases du SEO", "Notions de HTML appréciées"],
  modules: [
    {
      title: "Exploration et indexation",
      description: "Aider les robots à découvrir et à retenir les bonnes pages.",
      minutes: 110,
      lessons: [
        {
          title: "Robots.txt, sitemaps et budget de crawl",
          html: `<h3>Guider les robots</h3>
<p>Le fichier <strong>robots.txt</strong>, placé à la racine du site, indique aux robots les zones qu'ils ne doivent pas explorer. Attention : il bloque l'exploration, pas forcément l'indexation. Une URL bloquée mais très liée peut tout de même apparaître dans les résultats, sans description.</p>
<h3>Le sitemap XML</h3>
<p>Le sitemap liste les URL que vous souhaitez voir indexées. Il ne doit contenir que des pages accessibles, en code 200, indexables et canoniques. Il se déclare dans la Search Console et peut être référencé dans robots.txt.</p>
<h3>Le budget de crawl</h3>
<p>Google alloue à chaque site un temps d'exploration limité. Sur un petit site, ce n'est pas un enjeu ; sur un gros catalogue, il faut éviter de le gaspiller :</p>
<ul>
<li>URL générées par des filtres et des paramètres à l'infini</li>
<li>Chaînes de redirections</li>
<li>Pages en doublon ou d'erreur</li>
</ul>
<p>Analysez les <em>journaux serveur</em> pour voir ce que les robots visitent réellement.</p>`,
        },
        {
          title: "Noindex, canonical et codes HTTP",
          html: `<h3>Choisir la bonne directive</h3>
<p>Chaque situation appelle une réponse précise :</p>
<ul>
<li><strong>noindex</strong> : la page reste accessible aux visiteurs mais ne doit pas figurer dans l'index (pages de remerciement, résultats de recherche interne).</li>
<li><strong>canonical</strong> : plusieurs URL présentent un contenu identique ou très proche ; on désigne la version à retenir.</li>
<li><strong>Redirection 301</strong> : une page a définitivement changé d'adresse ; on transmet les visiteurs et l'essentiel de la valeur SEO.</li>
<li><strong>Code 410 ou 404</strong> : la page n'existe plus et n'a pas de remplaçant.</li>
</ul>
<h3>Un piège fréquent</h3>
<p>Si vous bloquez une page dans robots.txt, Google ne peut pas lire sa balise <em>noindex</em> : elle risque de rester indexée. Pour désindexer, laissez la page explorable le temps que la directive soit prise en compte.</p>
<p>Évitez aussi les pages « erreur 404 douce » qui renvoient un code 200 alors que le contenu est vide.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel est le rôle principal du fichier robots.txt ?",
          ["Garantir la désindexation d'une page", "Indiquer aux robots les zones à ne pas explorer", "Accélérer le chargement du site", "Chiffrer les échanges avec le serveur"],
          1,
        ),
        sc(
          "Une page a définitivement changé d'adresse. Quelle réponse serveur est la plus adaptée ?",
          ["Une redirection 302", "Un code 200 avec noindex", "Une redirection 301", "Un blocage dans robots.txt"],
          2,
          "La 301 indique un déplacement permanent et transmet l'essentiel de la valeur SEO.",
        ),
        vf(
          "Bloquer une page dans robots.txt est le moyen le plus fiable de la retirer de l'index.",
          false,
          "Google ne peut alors pas lire la balise noindex ; la page peut rester indexée.",
        ),
      ],
    },
    {
      title: "Performance et Core Web Vitals",
      description: "Mesurer et améliorer l'expérience de chargement des pages.",
      minutes: 110,
      lessons: [
        {
          title: "Comprendre LCP, INP et CLS",
          html: `<h3>Les trois indicateurs</h3>
<p>Les <strong>Core Web Vitals</strong> mesurent l'expérience réelle des visiteurs :</p>
<ul>
<li><strong>LCP</strong> (Largest Contentful Paint) : le temps d'affichage du plus grand élément visible. Objectif : 2,5 secondes ou moins.</li>
<li><strong>INP</strong> (Interaction to Next Paint) : la réactivité de la page aux clics et aux saisies. Objectif : 200 millisecondes ou moins.</li>
<li><strong>CLS</strong> (Cumulative Layout Shift) : la stabilité visuelle, c'est-à-dire les décalages inattendus du contenu. Objectif : 0,1 ou moins.</li>
</ul>
<h3>Données de laboratoire et de terrain</h3>
<p>Les outils de test comme Lighthouse simulent un chargement : ce sont des données de <em>laboratoire</em>. Le rapport d'expérience utilisateur Chrome (CrUX) agrège des mesures de vrais visiteurs : ce sont des données de <em>terrain</em>. Ce sont ces dernières qui comptent pour Google.</p>
<p>Un bon score est un facteur léger parmi d'autres : il ne remplace pas la pertinence du contenu.</p>`,
        },
        {
          title: "Optimiser images, scripts et affichage",
          html: `<h3>Réduire le LCP</h3>
<ol>
<li>Compressez les images et servez-les dans un format moderne comme WebP ou AVIF.</li>
<li>Adaptez les dimensions à l'écran grâce aux attributs <em>srcset</em> et <em>sizes</em>.</li>
<li>Ne chargez pas en différé l'image principale visible dès l'ouverture ; réservez le chargement différé aux images situées plus bas.</li>
<li>Réduisez le temps de réponse du serveur avec un cache et un réseau de diffusion (CDN).</li>
</ol>
<h3>Améliorer l'INP</h3>
<p>Limitez le JavaScript exécuté au chargement : supprimez les scripts tiers inutiles, découpez les tâches longues et différez ce qui n'est pas indispensable.</p>
<h3>Corriger le CLS</h3>
<ul>
<li>Indiquez la largeur et la hauteur des images et des vidéos.</li>
<li>Réservez l'espace des bannières publicitaires.</li>
<li>Évitez d'insérer du contenu au-dessus d'éléments déjà affichés.</li>
</ul>
<p>Mesurez avant et après chaque changement pour confirmer le gain.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que mesure le CLS ?",
          ["La vitesse du serveur", "La stabilité visuelle de la page", "Le nombre de liens entrants", "La taille du fichier HTML"],
          1,
        ),
        sc(
          "Quel seuil est considéré comme bon pour le LCP ?",
          ["4 secondes ou moins", "1 seconde exactement", "2,5 secondes ou moins", "10 secondes ou moins"],
          2,
        ),
        mc(
          "Quelles actions peuvent réduire le CLS ?",
          ["Indiquer les dimensions des images", "Réserver l'espace des bannières", "Charger plus de scripts tiers", "Insérer des blocs au-dessus du contenu déjà affiché"],
          [0, 1],
          "Les décalages viennent d'éléments dont la taille n'est pas connue à l'avance.",
        ),
      ],
    },
    {
      title: "Données structurées et architecture",
      description: "Rendre le contenu compréhensible par les moteurs et organiser le site.",
      minutes: 110,
      lessons: [
        {
          title: "Données structurées schema.org en JSON-LD",
          html: `<h3>Décrire le contenu pour les machines</h3>
<p>Les <strong>données structurées</strong> utilisent le vocabulaire schema.org pour indiquer précisément la nature d'une page : produit, article, événement, recette, question-réponse, organisation. Le format recommandé par Google est le <strong>JSON-LD</strong>, inséré dans une balise script de type application/ld+json.</p>
<h3>Ce que cela permet</h3>
<p>Les données structurées peuvent rendre une page éligible aux <em>résultats enrichis</em> : étoiles d'avis, prix, disponibilité, fil d'Ariane. Elles ne garantissent ni l'affichage ni un meilleur classement, mais elles améliorent la compréhension et le taux de clic.</p>
<h3>Bonnes pratiques</h3>
<ul>
<li>Balisez uniquement ce qui est visible par l'utilisateur sur la page.</li>
<li>Renseignez les propriétés obligatoires du type choisi.</li>
<li>Ne fabriquez pas d'avis ni de notes : c'est une infraction aux consignes.</li>
<li>Validez avec le test des résultats enrichis et surveillez les rapports de la Search Console.</li>
</ul>`,
        },
        {
          title: "Maillage interne, architecture et audit",
          html: `<h3>Une architecture à plat</h3>
<p>Une bonne architecture permet d'atteindre toute page importante en trois ou quatre clics depuis l'accueil. Les pages stratégiques reçoivent plus de liens internes, car ces liens répartissent l'autorité et guident les robots.</p>
<h3>Soigner le maillage</h3>
<ul>
<li>Utilisez des ancres descriptives plutôt que « cliquez ici ».</li>
<li>Reliez les contenus thématiquement proches.</li>
<li>Repérez les <strong>pages orphelines</strong>, qui n'ont aucun lien entrant.</li>
<li>Corrigez les liens cassés et les chaînes de redirections.</li>
</ul>
<h3>Mener un audit</h3>
<ol>
<li>Explorez le site avec un crawler et croisez avec la Search Console.</li>
<li>Classez les problèmes par impact et par effort de correction.</li>
<li>Traitez d'abord ce qui bloque l'indexation des pages rentables.</li>
<li>Planifiez un nouveau contrôle après les corrections.</li>
</ol>
<p>Pour un site multilingue, la balise <em>hreflang</em> relie les versions linguistiques entre elles.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel format de données structurées Google recommande-t-il ?",
          ["JSON-LD", "CSV", "PDF", "RTF"],
          0,
        ),
        sc(
          "Qu'est-ce qu'une page orpheline ?",
          ["Une page sans titre", "Une page sans aucun lien interne entrant", "Une page protégée par mot de passe", "Une page de plus de 10 000 mots"],
          1,
        ),
        vf(
          "Les données structurées garantissent l'affichage de résultats enrichis.",
          false,
          "Elles rendent la page éligible, sans garantie d'affichage.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quelle étape précède logiquement la correction lors d'un audit technique ?",
      ["La rédaction de nouveaux articles", "L'exploration du site et le croisement avec la Search Console", "L'achat de liens", "La refonte du logo"],
      1,
    ),
    sc(
      "Plusieurs URL affichent le même contenu. Quelle directive permet de désigner la version préférée ?",
      ["canonical", "noindex", "nofollow", "hreflang"],
      0,
    ),
    sc(
      "Que contient idéalement un sitemap XML ?",
      ["Toutes les URL, y compris les erreurs", "Uniquement des URL indexables, en code 200 et canoniques", "Des pages bloquées dans robots.txt", "Des adresses e-mail"],
      1,
    ),
    mc(
      "Parmi ces indicateurs, lesquels sont des Core Web Vitals ?",
      ["LCP", "CLS", "TTL", "INP"],
      [0, 1, 3],
      "TTL n'est pas un Core Web Vital.",
    ),
    vf(
      "Les données de terrain (CrUX) reflètent l'expérience de vrais visiteurs.",
      true,
    ),
    sc(
      "Quelle pratique aggrave le LCP ?",
      ["Compresser les images", "Charger en différé l'image principale visible à l'ouverture", "Utiliser un CDN", "Mettre en cache les pages"],
      1,
    ),
    sc(
      "Pourquoi une page bloquée dans robots.txt peut-elle rester indexée malgré un noindex ?",
      ["Le noindex n'existe plus", "Google ne peut pas lire la balise car il n'explore pas la page", "Le robots.txt force l'indexation", "Le sitemap prime toujours"],
      1,
    ),
    sc(
      "Quel est l'intérêt principal d'un maillage interne soigné ?",
      ["Remplacer le sitemap", "Répartir l'autorité et guider les robots vers les pages clés", "Supprimer les redirections", "Éviter d'utiliser HTTPS"],
      1,
    ),
  ],
};

const GOOGLE_ADS: SeedCourse = {
  title: "Google Ads : lancer et optimiser des campagnes Search",
  subtitle: "Du choix des mots clés au suivi des conversions, maîtrisez la publicité sur le moteur de recherche",
  description:
    "Cette formation vous guide dans la création de campagnes Google Ads sur le réseau de recherche. Vous apprendrez à structurer un compte, rédiger des annonces performantes, piloter les enchères et mesurer le retour sur investissement.",
  category: "Marketing",
  level: "intermediate",
  minutes: 270,
  price: 25000,
  objectives: [
    "Structurer un compte en campagnes et groupes d'annonces cohérents",
    "Choisir les types de correspondance et les mots clés négatifs",
    "Rédiger des annonces responsives pertinentes",
    "Expliquer le fonctionnement du Niveau de qualité et du Quality Score",
    "Configurer le suivi des conversions et lire le ROAS",
    "Optimiser les enchères selon les objectifs",
  ],
  requirements: ["Avoir un site ou une page de destination à promouvoir", "Savoir utiliser un navigateur et une adresse Google"],
  modules: [
    {
      title: "Fondations d'une campagne Search",
      description: "Comprendre les enchères, la structure du compte et les mots clés.",
      minutes: 90,
      lessons: [
        {
          title: "Comment fonctionne la publicité Search",
          html: `<h3>Une enchère à chaque recherche</h3>
<p>Lorsqu'un internaute lance une requête, Google organise une enchère entre les annonceurs concernés. Le classement ne dépend pas uniquement du prix : il repose sur le <strong>Ad Rank</strong>, qui combine l'enchère maximale, la qualité de l'annonce et de la page de destination, l'impact attendu des extensions et le contexte de la recherche.</p>
<h3>Le paiement au clic</h3>
<p>Sur le réseau de recherche, on paie généralement au <strong>clic</strong> (CPC). Le coût réel est souvent inférieur à l'enchère maximale : il suffit de dépasser légèrement le concurrent placé derrière soi.</p>
<h3>Structure du compte</h3>
<ul>
<li><strong>Compte</strong> : facturation et paramètres généraux.</li>
<li><strong>Campagne</strong> : budget, zone géographique, langue et stratégie d'enchères.</li>
<li><strong>Groupe d'annonces</strong> : un thème précis de mots clés.</li>
<li><strong>Annonces et mots clés</strong> : le niveau le plus fin.</li>
</ul>
<p>Plus un groupe est resserré sur une intention, plus l'annonce peut être pertinente.</p>`,
        },
        {
          title: "Mots clés, correspondances et négatifs",
          html: `<h3>Trois types de correspondance</h3>
<ul>
<li><strong>Exacte</strong> : l'annonce peut s'afficher pour les requêtes ayant le même sens que le mot clé, notation entre crochets.</li>
<li><strong>Expression</strong> : la requête doit contenir le sens de l'expression, notation entre guillemets.</li>
<li><strong>Large</strong> : la portée la plus étendue, qui s'appuie sur le contexte et le comportement de l'internaute.</li>
</ul>
<p>Pour démarrer avec un budget limité, privilégiez exacte et expression, puis élargissez quand les données le justifient.</p>
<h3>Les mots clés négatifs</h3>
<p>Ils empêchent l'affichage sur des requêtes sans valeur. Un vendeur de chaussures neuves ajoutera par exemple « gratuit », « occasion » ou « emploi ».</p>
<h3>Lire le rapport des termes de recherche</h3>
<ol>
<li>Repérez les requêtes qui convertissent et ajoutez-les comme mots clés.</li>
<li>Repérez celles qui coûtent sans convertir et excluez-les.</li>
<li>Répétez l'analyse chaque semaine au début.</li>
</ol>
<p>Pensez à l'<em>intention</em> : « acheter » signale un besoin proche de l'achat, « comment » plutôt une recherche d'information.</p>`,
        },
      ],
      quiz: [
        sc(
          "Sur quoi repose le classement d'une annonce dans l'enchère ?",
          ["Uniquement sur le budget quotidien", "Sur l'enchère, la qualité et le contexte (Ad Rank)", "Sur l'ancienneté du compte", "Sur le nombre de campagnes"],
          1,
        ),
        sc(
          "À quoi servent les mots clés négatifs ?",
          ["À augmenter l'enchère", "À écarter des requêtes sans valeur", "À traduire les annonces", "À créer des audiences"],
          1,
        ),
        vf(
          "Le coût réel d'un clic est toujours égal à l'enchère maximale définie.",
          false,
          "Il est souvent inférieur, car on paie juste ce qu'il faut pour devancer le concurrent suivant.",
        ),
      ],
    },
    {
      title: "Annonces et pages de destination",
      description: "Rédiger des annonces qui attirent le bon clic et convertissent.",
      minutes: 90,
      lessons: [
        {
          title: "Rédiger des annonces responsives",
          html: `<h3>Le principe</h3>
<p>Une <strong>annonce responsive</strong> reçoit plusieurs titres (jusqu'à 15) et plusieurs descriptions (jusqu'à 4). Google teste les combinaisons et affiche celles qui paraissent les plus pertinentes pour chaque recherche.</p>
<h3>Des titres variés</h3>
<ul>
<li>Un titre contenant le mot clé principal.</li>
<li>Un titre sur le bénéfice : livraison, garantie, rapidité.</li>
<li>Un titre avec un appel à l'action : « Demandez un devis ».</li>
<li>Un titre de preuve : chiffre, avis, ancienneté.</li>
</ul>
<h3>Les extensions</h3>
<p>Les ressources complémentaires (liens annexes, accroches, appel, lieu, prix) occupent plus d'espace et augmentent le taux de clic. Ajoutez-en toujours plusieurs.</p>
<h3>Respecter les règles</h3>
<p>Les titres sont limités à 30 caractères et les descriptions à 90. Évitez les superlatifs non prouvés et les majuscules abusives : les annonces peuvent être refusées.</p>
<p>Le meilleur test reste la comparaison : conservez ce qui obtient le meilleur taux de clic <em>et</em> le meilleur taux de conversion.</p>`,
        },
        {
          title: "Niveau de qualité et page de destination",
          html: `<h3>Le Niveau de qualité</h3>
<p>Google attribue à chaque mot clé une note de 1 à 10 fondée sur trois composantes :</p>
<ol>
<li>Le <strong>taux de clic attendu</strong>.</li>
<li>La <strong>pertinence de l'annonce</strong> par rapport à la requête.</li>
<li>L'<strong>expérience sur la page de destination</strong>.</li>
</ol>
<p>Un niveau élevé fait baisser le coût par clic à position égale et améliore le classement.</p>
<h3>Une page qui prolonge la promesse</h3>
<ul>
<li>Le titre de la page reprend la promesse de l'annonce.</li>
<li>Le chargement est rapide, surtout sur mobile.</li>
<li>Un seul objectif clair : appel, formulaire ou achat.</li>
<li>Le bouton d'action est visible sans défilement.</li>
<li>Les éléments de réassurance sont présents : avis, garanties, coordonnées.</li>
</ul>
<p>Envoyer toutes les annonces vers la page d'accueil est une erreur courante : l'internaute doit retrouver tout de suite ce qu'il a cherché.</p>`,
        },
      ],
      quiz: [
        sc(
          "Combien de titres une annonce responsive peut-elle comporter au maximum ?",
          ["3", "5", "10", "15"],
          3,
        ),
        mc(
          "Quelles sont les composantes du Niveau de qualité ?",
          ["Le taux de clic attendu", "La pertinence de l'annonce", "L'expérience sur la page de destination", "Le nombre d'employés de l'annonceur"],
          [0, 1, 2],
        ),
        sc(
          "Quelle est la meilleure destination d'une annonce sur un produit précis ?",
          ["La page d'accueil du site", "La page de ce produit", "La page de mentions légales", "La page de contact générale"],
          1,
        ),
      ],
    },
    {
      title: "Mesure et optimisation",
      description: "Suivre les conversions et ajuster les enchères.",
      minutes: 90,
      lessons: [
        {
          title: "Suivi des conversions et indicateurs clés",
          html: `<h3>Définir ce qui compte</h3>
<p>Une <strong>conversion</strong> est une action de valeur : achat, demande de devis, appel, inscription. Sans suivi, on optimise à l'aveugle. Configurez les conversions dans Google Ads, par l'import depuis Google Analytics ou avec la balise Google.</p>
<h3>Les indicateurs à connaître</h3>
<ul>
<li><strong>CTR</strong> : clics divisés par impressions.</li>
<li><strong>CPC</strong> : coût moyen par clic.</li>
<li><strong>Taux de conversion</strong> : conversions divisées par clics.</li>
<li><strong>CPA</strong> : coût par acquisition, soit le coût divisé par le nombre de conversions.</li>
<li><strong>ROAS</strong> : valeur des conversions divisée par le coût.</li>
</ul>
<h3>Un exemple chiffré</h3>
<p>Une campagne dépense 50 000 XOF et génère 200 000 XOF de ventes : le ROAS est de 4, soit 400 %. Si elle compte 10 ventes, le CPA est de 5 000 XOF.</p>
<p>Comparez toujours le CPA à la marge : il faut gagner plus qu'on ne dépense.</p>`,
        },
        {
          title: "Stratégies d'enchères et optimisation continue",
          html: `<h3>Choisir une stratégie</h3>
<ul>
<li><strong>Maximiser les clics</strong> : utile pour lancer et générer du trafic.</li>
<li><strong>Maximiser les conversions</strong> : Google ajuste l'enchère pour obtenir le plus de conversions dans le budget.</li>
<li><strong>CPA cible</strong> : on vise un coût par acquisition défini.</li>
<li><strong>ROAS cible</strong> : adapté au commerce en ligne avec des valeurs de vente variables.</li>
</ul>
<p>Les stratégies automatiques ont besoin de données : en général, quelques dizaines de conversions sur les 30 derniers jours.</p>
<h3>La routine d'optimisation</h3>
<ol>
<li>Examinez les termes de recherche et ajoutez des négatifs.</li>
<li>Mettez en pause les mots clés coûteux sans conversion.</li>
<li>Testez de nouveaux titres d'annonces.</li>
<li>Ajustez les budgets vers les campagnes les plus rentables.</li>
<li>Analysez par appareil, horaire et zone géographique.</li>
</ol>
<p>Évitez de modifier une campagne chaque jour : laissez les systèmes apprendre quelques jours entre deux changements importants.</p>`,
        },
      ],
      quiz: [
        sc(
          "Comment calcule-t-on le ROAS ?",
          ["Coût divisé par clics", "Valeur des conversions divisée par le coût", "Clics divisés par impressions", "Budget divisé par 30"],
          1,
        ),
        sc(
          "Une campagne dépense 40 000 XOF pour 8 conversions. Quel est le CPA ?",
          ["320 000 XOF", "8 000 XOF", "5 000 XOF", "50 000 XOF"],
          2,
          "40 000 divisé par 8 donne 5 000 XOF.",
        ),
        vf(
          "Il est recommandé de modifier fortement une campagne chaque jour pour accélérer l'optimisation.",
          false,
          "Des changements trop fréquents empêchent les stratégies automatiques d'apprendre.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Que représente le CTR ?",
      ["Le coût total de la campagne", "Le rapport entre clics et impressions", "Le nombre de conversions", "La valeur du panier moyen"],
      1,
    ),
    sc(
      "Quelle notation désigne la correspondance exacte ?",
      ["Guillemets", "Crochets", "Astérisque", "Aucune notation"],
      1,
    ),
    mc(
      "Lesquels de ces éléments influencent l'Ad Rank ?",
      ["L'enchère maximale", "La qualité de la page de destination", "La couleur du logo", "Le contexte de la recherche"],
      [0, 1, 3],
    ),
    sc(
      "Pour un lancement visant d'abord du trafic, quelle stratégie est la plus simple ?",
      ["ROAS cible", "Maximiser les clics", "CPA cible très bas", "Aucune enchère"],
      1,
    ),
    sc(
      "Quelle action est la plus pertinente après lecture du rapport des termes de recherche ?",
      ["Supprimer le budget", "Ajouter des mots clés négatifs pour les requêtes sans valeur", "Désactiver le suivi", "Changer de nom de campagne"],
      1,
    ),
    vf(
      "Un niveau de qualité élevé peut réduire le coût par clic à position égale.",
      true,
    ),
    sc(
      "Un ROAS de 3 signifie que...",
      ["Chaque XOF dépensé rapporte 3 XOF de valeur", "La campagne a 3 clics", "Le CPA vaut 3 XOF", "Le CTR est de 3 %"],
      0,
    ),
    sc(
      "Combien de caractères au maximum comporte un titre d'annonce responsive ?",
      ["15", "30", "90", "150"],
      1,
    ),
  ],
};

const META_ADS: SeedCourse = {
  title: "Facebook et Instagram Ads : de l'audience au budget",
  subtitle: "Créez des campagnes Meta rentables en ciblant les bonnes personnes avec le bon message",
  description:
    "Apprenez à utiliser le Gestionnaire de publicités Meta pour promouvoir une activité sur Facebook et Instagram. La formation couvre les objectifs, le ciblage, les créations publicitaires, le pixel et l'analyse des résultats.",
  category: "Marketing",
  level: "intermediate",
  minutes: 240,
  price: 22500,
  compareAtPrice: 30000,
  objectives: [
    "Choisir l'objectif de campagne adapté à votre but commercial",
    "Construire des audiences enregistrées, personnalisées et similaires",
    "Concevoir des visuels et des textes publicitaires efficaces",
    "Installer le pixel Meta et suivre les événements de conversion",
    "Interpréter le CPM, le CTR, le CPA et la fréquence",
    "Tester plusieurs créations de façon méthodique",
  ],
  requirements: ["Une page professionnelle Facebook ou un compte Instagram", "Un moyen de paiement en ligne pour la facturation"],
  modules: [
    {
      title: "Structure de campagne et ciblage",
      description: "Organiser un compte publicitaire et choisir à qui s'adresser.",
      minutes: 80,
      lessons: [
        {
          title: "Objectifs, ensembles de publicités et budgets",
          html: `<h3>Trois niveaux</h3>
<p>Le Gestionnaire de publicités Meta s'organise en trois niveaux :</p>
<ul>
<li><strong>Campagne</strong> : on y choisit l'objectif (notoriété, trafic, interactions, prospects, ventes).</li>
<li><strong>Ensemble de publicités</strong> : audience, emplacements, budget et calendrier.</li>
<li><strong>Publicité</strong> : le visuel, le texte et le bouton d'action.</li>
</ul>
<h3>Choisir l'objectif</h3>
<p>Meta optimise la diffusion pour l'objectif choisi. Si vous voulez des ventes, ne choisissez pas « trafic » : vous obtiendrez des clics, pas forcément des acheteurs. Pour une entreprise locale qui souhaite être contactée, l'objectif « prospects » ou « messages » est adapté.</p>
<h3>Le budget</h3>
<p>Le budget peut être quotidien ou global sur la durée. Laissez à chaque ensemble de publicités quelques jours de diffusion : la <em>phase d'apprentissage</em> nécessite environ 50 événements d'optimisation par semaine pour se stabiliser.</p>
<p>Commencez petit, comparez, puis augmentez progressivement de 20 % environ à la fois.</p>`,
        },
        {
          title: "Audiences enregistrées, personnalisées et similaires",
          html: `<h3>Trois familles d'audiences</h3>
<ol>
<li><strong>Enregistrée</strong> : définie par la zone géographique, l'âge, les centres d'intérêt et les comportements.</li>
<li><strong>Personnalisée</strong> : constituée à partir de vos données, comme une liste de clients, les visiteurs du site ou ceux qui ont interagi avec votre page.</li>
<li><strong>Similaire</strong> : Meta recherche des profils proches d'une audience source, par exemple vos meilleurs clients.</li>
</ol>
<h3>Froid, tiède, chaud</h3>
<ul>
<li><strong>Audience froide</strong> : ne vous connaît pas encore ; on vise la découverte.</li>
<li><strong>Audience tiède</strong> : a visité le site ou interagi avec vos contenus.</li>
<li><strong>Audience chaude</strong> : a ajouté au panier ou demandé un devis ; on la relance.</li>
</ul>
<h3>Conseils</h3>
<p>Ne ciblez pas trop étroitement : une audience de plusieurs centaines de milliers de personnes laisse l'algorithme travailler. Excluez toujours vos clients existants des campagnes d'acquisition.</p>
<p>Respectez la confidentialité : n'importez que des contacts qui ont consenti à être sollicités.</p>`,
        },
      ],
      quiz: [
        sc(
          "À quel niveau choisit-on l'objectif de la campagne ?",
          ["Au niveau de la publicité", "Au niveau de l'ensemble de publicités", "Au niveau de la campagne", "Au niveau de la page"],
          2,
        ),
        sc(
          "Qu'est-ce qu'une audience similaire ?",
          ["Une audience composée de vos abonnés uniquement", "Des profils proches d'une audience source", "Une audience achetée à un tiers", "Les visiteurs d'hier"],
          1,
        ),
        vf(
          "Pour obtenir des ventes, l'objectif « trafic » est systématiquement le plus adapté.",
          false,
          "L'objectif détermine ce que Meta optimise ; pour des ventes, il faut un objectif de ventes.",
        ),
      ],
    },
    {
      title: "Créations et suivi des conversions",
      description: "Concevoir des publicités qui retiennent l'attention et mesurer ce qu'elles produisent.",
      minutes: 80,
      lessons: [
        {
          title: "Visuels, textes et formats",
          html: `<h3>Capter l'attention en deux secondes</h3>
<p>Sur un fil d'actualité, le visuel doit arrêter le défilement. Privilégiez un message unique, des couleurs nettes et un produit en situation d'usage. Pour les vidéos, placez l'accroche dans les trois premières secondes et sous-titrez : beaucoup de personnes regardent sans le son.</p>
<h3>Les formats principaux</h3>
<ul>
<li><strong>Image unique</strong> : simple et rapide à tester.</li>
<li><strong>Vidéo courte</strong> : très efficace en format vertical 9:16 pour les Stories et les Reels.</li>
<li><strong>Carrousel</strong> : plusieurs produits ou étapes à faire défiler.</li>
</ul>
<h3>Structure d'un texte</h3>
<ol>
<li>Une accroche qui nomme le problème ou le bénéfice.</li>
<li>Une preuve : témoignage, chiffre, démonstration.</li>
<li>Une offre claire, avec une échéance si elle existe réellement.</li>
<li>Un appel à l'action précis.</li>
</ol>
<p>Respectez les règles publicitaires de Meta : pas de promesses irréalistes, pas d'allusions à des caractéristiques personnelles de l'utilisateur.</p>`,
        },
        {
          title: "Pixel Meta, événements et lecture des résultats",
          html: `<h3>Le pixel et l'API de conversions</h3>
<p>Le <strong>pixel Meta</strong> est un code installé sur le site qui remonte les actions des visiteurs : vue de page, ajout au panier, achat. L'<strong>API de conversions</strong> envoie les mêmes informations depuis le serveur, ce qui limite les pertes liées aux bloqueurs et aux restrictions de suivi.</p>
<h3>Les indicateurs</h3>
<ul>
<li><strong>CPM</strong> : coût pour mille impressions.</li>
<li><strong>CTR</strong> : proportion de personnes qui cliquent après avoir vu la publicité.</li>
<li><strong>CPA</strong> : coût par résultat obtenu.</li>
<li><strong>Fréquence</strong> : nombre moyen d'affichages par personne.</li>
</ul>
<h3>Interpréter</h3>
<p>Une fréquence qui monte et un CTR qui chute signalent une <em>fatigue publicitaire</em> : renouvelez les créations. Un CTR correct mais peu de ventes pointe plutôt un problème de page ou d'offre.</p>
<p>Testez une seule variable à la fois (visuel, texte ou audience) pour savoir ce qui explique l'écart.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que mesure la fréquence ?",
          ["Le coût par clic", "Le nombre moyen d'affichages par personne", "Le nombre d'abonnés", "La durée de la vidéo"],
          1,
        ),
        sc(
          "Quel format vidéo est le mieux adapté aux Stories et aux Reels ?",
          ["Horizontal 16:9", "Carré 1:1", "Vertical 9:16", "Panoramique 3:1"],
          2,
        ),
        mc(
          "Quels sont des signes possibles de fatigue publicitaire ?",
          ["Une fréquence qui augmente", "Un CTR qui diminue", "Un CPM identique pendant un an", "Un coût par résultat qui monte"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Tester et optimiser",
      description: "Mettre en place une démarche de test et d'amélioration continue.",
      minutes: 80,
      lessons: [
        {
          title: "Méthode de test créatif",
          html: `<h3>Pourquoi tester</h3>
<p>Deux publicités peuvent donner des résultats très différents avec la même audience. Le test permet de décider avec des données plutôt qu'avec des impressions.</p>
<h3>Règles d'un bon test</h3>
<ol>
<li>Formulez une hypothèse : « une vidéo témoignage convertit mieux qu'une image produit ».</li>
<li>Modifiez <strong>une seule variable</strong> à la fois.</li>
<li>Répartissez le budget de façon égale.</li>
<li>Attendez assez de volume avant de conclure, au minimum plusieurs jours.</li>
<li>Jugez sur l'indicateur qui compte vraiment : le coût par achat ou par prospect, pas seulement le CTR.</li>
</ol>
<h3>Ce qu'on peut tester</h3>
<ul>
<li>L'accroche des trois premières secondes.</li>
<li>Le visuel principal.</li>
<li>L'offre et son habillage.</li>
<li>L'audience ou l'emplacement.</li>
</ul>
<p>Documentez chaque test dans un tableau : date, hypothèse, résultat, décision. C'est la mémoire de votre compte publicitaire.</p>`,
        },
        {
          title: "Budget, rentabilité et mise à l'échelle",
          html: `<h3>Calculer le seuil de rentabilité</h3>
<p>Avant de lancer une campagne, déterminez le coût d'acquisition maximal acceptable. Si un produit se vend 20 000 XOF avec 8 000 XOF de marge, vous ne devez pas payer plus de 8 000 XOF pour obtenir un client, sauf si les achats répétés compensent.</p>
<h3>La valeur vie client</h3>
<p>Un client qui rachète plusieurs fois justifie de payer davantage son acquisition. Comparez le <strong>coût d'acquisition</strong> à la <strong>valeur vie client</strong>, pas seulement à la première commande.</p>
<h3>Passer à l'échelle</h3>
<ul>
<li>Augmentez le budget par paliers d'environ 20 % tous les deux ou trois jours.</li>
<li>Dupliquez les ensembles qui fonctionnent vers de nouvelles audiences.</li>
<li>Renouvelez les créations avant la fatigue.</li>
<li>Coupez ce qui dépasse durablement le coût cible.</li>
</ul>
<p>Une hausse brutale du budget peut relancer la phase d'apprentissage et dégrader les résultats provisoirement.</p>`,
        },
      ],
      quiz: [
        sc(
          "Combien de variables faut-il modifier à la fois dans un test créatif ?",
          ["Autant que possible", "Une seule", "Dix", "Aucune"],
          1,
        ),
        sc(
          "Un produit rapporte 8 000 XOF de marge. Quel coût d'acquisition maximum évite de perdre de l'argent sur la première vente ?",
          ["20 000 XOF", "12 000 XOF", "8 000 XOF", "2 000 XOF"],
          2,
        ),
        vf(
          "Doubler brutalement le budget peut relancer la phase d'apprentissage.",
          true,
          "Les changements importants perturbent l'optimisation de la diffusion.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Où définit-on le budget et l'audience dans le Gestionnaire de publicités ?",
      ["Au niveau de la publicité", "Au niveau de l'ensemble de publicités", "Dans le profil personnel", "Dans le pixel"],
      1,
    ),
    sc(
      "Quelle audience regroupe des personnes ayant ajouté un produit au panier ?",
      ["Audience froide", "Audience chaude", "Audience similaire large", "Audience par pays"],
      1,
    ),
    sc(
      "À quoi sert principalement l'API de conversions ?",
      ["Créer des visuels", "Envoyer des événements depuis le serveur pour limiter les pertes de suivi", "Acheter des abonnés", "Changer l'objectif de campagne"],
      1,
    ),
    mc(
      "Quels éléments composent un bon texte publicitaire ?",
      ["Une accroche claire", "Une preuve", "Un appel à l'action précis", "Un paragraphe de 2 000 mots"],
      [0, 1, 2],
    ),
    vf(
      "Exclure les clients existants d'une campagne d'acquisition évite de dépenser pour des personnes déjà acquises.",
      true,
    ),
    sc(
      "Le CPM correspond au...",
      ["Coût pour mille impressions", "Coût par message", "Clics par minute", "Contenu par média"],
      0,
    ),
    sc(
      "Un CTR correct mais peu de ventes suggère d'abord...",
      ["Un problème de page ou d'offre", "Un pixel absent de Facebook", "Un trop grand nombre d'abonnés", "Une vidéo trop courte"],
      0,
    ),
    sc(
      "Quelle hausse de budget est généralement recommandée à chaque palier ?",
      ["Environ 20 %", "1 000 %", "Aucune hausse jamais", "Doubler chaque heure"],
      0,
    ),
  ],
};

const TIKTOK: SeedCourse = {
  title: "TikTok pour les marques et les entrepreneurs",
  subtitle: "Comprendre l'algorithme, créer des vidéos courtes qui accrochent et développer une communauté",
  description:
    "Une initiation pratique à TikTok pour promouvoir une activité. Vous découvrirez comment fonctionne la recommandation, comment construire une ligne éditoriale en vidéo courte et comment mesurer et prolonger votre audience.",
  category: "Marketing",
  level: "beginner",
  minutes: 150,
  price: 0,
  objectives: [
    "Expliquer comment TikTok recommande les vidéos sur la page Pour toi",
    "Définir une ligne éditoriale adaptée à votre activité",
    "Écrire un scénario de vidéo courte avec une accroche forte",
    "Utiliser les sons, les hashtags et les sous-titres à bon escient",
    "Lire les statistiques de TikTok pour améliorer vos contenus",
  ],
  requirements: ["Un smartphone avec un compte TikTok"],
  modules: [
    {
      title: "Comprendre la plateforme",
      description: "L'algorithme, les formats et la ligne éditoriale.",
      minutes: 50,
      lessons: [
        {
          title: "La page Pour toi et la logique de recommandation",
          html: `<h3>Une plateforme de découverte</h3>
<p>Contrairement à d'autres réseaux, TikTok montre d'abord des vidéos de comptes que l'on ne suit pas encore. La page <strong>Pour toi</strong> sélectionne les contenus selon les goûts supposés de chaque utilisateur. Un petit compte peut donc être vu massivement si sa vidéo plaît.</p>
<h3>Les signaux observés</h3>
<ul>
<li>Le <strong>temps de visionnage</strong> et le taux de vidéos regardées jusqu'au bout.</li>
<li>Les <strong>revisionnages</strong>.</li>
<li>Les interactions : j'aime, commentaires, partages, enregistrements.</li>
<li>Les informations de la vidéo : sons, hashtags, légende, langue.</li>
</ul>
<h3>Le principe des vagues</h3>
<p>Une vidéo est d'abord présentée à un petit échantillon. Si la réaction est bonne, elle est montrée à un public plus large, par étapes successives.</p>
<p>La conséquence est simple : la qualité des <em>premières secondes</em> et la capacité à retenir l'attention comptent plus que le nombre d'abonnés.</p>`,
        },
        {
          title: "Définir sa ligne éditoriale",
          html: `<h3>Trouver ses piliers de contenu</h3>
<p>Une ligne éditoriale évite de publier au hasard. Choisissez deux ou trois <strong>piliers</strong> qui servent votre activité. Une boutique de cosmétiques peut alterner :</p>
<ul>
<li><strong>Éducatif</strong> : conseils d'utilisation, erreurs courantes.</li>
<li><strong>Coulisses</strong> : fabrication, préparation des commandes.</li>
<li><strong>Preuve</strong> : avant et après, avis de clients.</li>
<li><strong>Divertissement</strong> : tendances reprises avec votre univers.</li>
</ul>
<h3>Cibler une audience précise</h3>
<p>Décrivez votre client idéal : âge, problème principal, langage utilisé. Parlez-lui directement, avec ses mots et son humour.</p>
<h3>Un rythme tenable</h3>
<p>Mieux vaut trois vidéos par semaine pendant six mois que dix vidéos puis l'abandon. Regroupez le tournage : filmez plusieurs vidéos en une session, puis publiez-les au fil de la semaine.</p>
<p>Gardez un ton authentique : le style spontané fonctionne souvent mieux qu'une production très léchée.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle page de TikTok recommande des vidéos selon les goûts supposés de l'utilisateur ?",
          ["Pour toi", "Abonnements", "Paramètres", "Messages"],
          0,
        ),
        vf(
          "Un compte avec peu d'abonnés ne peut jamais être vu par un large public sur TikTok.",
          false,
          "La recommandation repose sur la réaction à chaque vidéo, pas sur le nombre d'abonnés.",
        ),
        mc(
          "Quels sont des signaux utilisés pour recommander une vidéo ?",
          ["Le temps de visionnage", "Les revisionnages", "La couleur du fond d'écran de l'utilisateur", "Les partages"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Créer des vidéos qui accrochent",
      description: "Scénario, accroche, montage et éléments d'optimisation.",
      minutes: 50,
      lessons: [
        {
          title: "Accroche, scénario et montage",
          html: `<h3>Les trois premières secondes</h3>
<p>Le spectateur décide très vite de rester ou de faire défiler. Commencez par l'élément le plus fort : une question, un résultat surprenant, une promesse. Évitez les introductions du type « Bonjour à tous, aujourd'hui... ».</p>
<h3>Un scénario en quatre temps</h3>
<ol>
<li><strong>Accroche</strong> : donner envie de voir la suite.</li>
<li><strong>Développement</strong> : livrer l'astuce ou l'histoire, sans détour.</li>
<li><strong>Chute ou résultat</strong> : récompenser l'attention.</li>
<li><strong>Appel à l'action</strong> : commenter, s'abonner, visiter le lien du profil.</li>
</ol>
<h3>Rythme et lisibilité</h3>
<ul>
<li>Filmez en vertical 9:16, en bonne lumière.</li>
<li>Coupez les silences et changez de plan régulièrement.</li>
<li>Ajoutez des <strong>sous-titres</strong> : ils améliorent la compréhension et l'accessibilité.</li>
</ul>
<p>Les vidéos courtes, de 15 à 45 secondes, sont plus faciles à regarder jusqu'au bout. Un visionnage complet envoie un signal fort.</p>`,
        },
        {
          title: "Sons, hashtags, publication et statistiques",
          html: `<h3>Sons et tendances</h3>
<p>Un son tendance peut aider à toucher un public déjà intéressé, mais il doit rester cohérent avec votre message. Pour un usage commercial, utilisez la bibliothèque de sons commerciaux : tous les titres populaires ne sont pas autorisés aux comptes professionnels.</p>
<h3>Hashtags et légende</h3>
<p>Utilisez quelques hashtags précis, qui décrivent le sujet et la niche, plutôt qu'une longue liste générique. Une légende courte avec le mot clé du sujet aide la recherche interne.</p>
<h3>Analyser</h3>
<p>Un compte professionnel donne accès aux statistiques :</p>
<ul>
<li><strong>Temps moyen de visionnage</strong> et pourcentage de vidéo regardée.</li>
<li><strong>Sources de trafic</strong> : Pour toi, abonnés, recherche, profil.</li>
<li><strong>Données de l'audience</strong> : pays, âge, horaires d'activité.</li>
</ul>
<p>Repérez vos trois meilleures vidéos du mois, cherchez ce qu'elles ont en commun (accroche, sujet, format) et reproduisez ces éléments en variant l'angle.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle durée est généralement plus facile à regarder jusqu'au bout ?",
          ["Moins de 5 minutes", "15 à 45 secondes", "Plus de 20 minutes", "Toujours 3 heures"],
          1,
        ),
        sc(
          "Quel format de tournage est recommandé ?",
          ["Vertical 9:16", "Horizontal très large", "Carré minuscule", "Aucun format"],
          0,
        ),
        sc(
          "Pour un usage commercial, quel type de sons faut-il privilégier ?",
          ["N'importe quel titre populaire", "La bibliothèque de sons commerciaux", "Des enregistrements piratés", "Aucun son jamais"],
          1,
        ),
      ],
    },
    {
      title: "Faire grandir sa communauté",
      description: "Interagir, convertir l'audience et envisager la publicité.",
      minutes: 50,
      lessons: [
        {
          title: "Interaction et conversion de l'audience",
          html: `<h3>Animer la communauté</h3>
<p>Répondez aux commentaires, y compris par des vidéos de réponse : c'est un excellent moyen de produire de nouveaux contenus à partir des questions réelles de votre audience. Les interactions entretiennent aussi la relation et encouragent d'autres commentaires.</p>
<h3>Transformer l'attention en clients</h3>
<ol>
<li>Soignez la <strong>bio</strong> : une phrase claire sur ce que vous proposez.</li>
<li>Placez un <strong>lien</strong> vers votre boutique, votre WhatsApp ou votre formulaire.</li>
<li>Invitez à l'action dans les vidéos : « lien dans la bio ».</li>
<li>Épinglez les vidéos qui présentent votre offre et vos meilleurs avis.</li>
</ol>
<h3>Collaborer</h3>
<p>Les duos, les réponses et les collaborations avec des créateurs proches de votre niche élargissent la portée.</p>
<h3>La publicité</h3>
<p>Avec TikTok Ads, on peut promouvoir une vidéo qui fonctionne déjà. Testez d'abord en organique : une publicité amplifie un bon contenu, elle ne répare pas un mauvais.</p>`,
        },
        {
          title: "Règles, réputation et bonnes pratiques",
          html: `<h3>Respecter les règles de la plateforme</h3>
<p>TikTok impose des règles communautaires : pas de contenus trompeurs, haineux ou dangereux, protection des mineurs, respect des droits d'auteur. Une vidéo contraire aux règles peut être supprimée et le compte limité.</p>
<h3>Transparence publicitaire</h3>
<p>Si une vidéo est sponsorisée ou fait la promotion d'un produit contre rémunération ou avantage, il faut l'indiquer clairement, avec l'option de divulgation de contenu de la plateforme et une mention visible.</p>
<h3>Gérer les commentaires négatifs</h3>
<ul>
<li>Répondez calmement et factuellement.</li>
<li>Proposez de poursuivre en message privé quand c'est un cas client.</li>
<li>Masquez ou signalez les propos injurieux.</li>
</ul>
<h3>Protéger son compte</h3>
<p>Activez la vérification en deux étapes, limitez les accès partagés et ne diffusez jamais de données personnelles de clients dans vos vidéos sans leur accord.</p>
<p>Votre réputation se construit par la régularité, la sincérité et l'utilité de vos contenus.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel élément du profil sert à orienter vers la boutique ou WhatsApp ?",
          ["Le lien du profil", "Le nombre de j'aime", "La date de création", "La photo de couverture uniquement"],
          0,
        ),
        vf(
          "Une vidéo sponsorisée doit être clairement signalée comme telle.",
          true,
        ),
        sc(
          "Que faire en priorité avant de promouvoir une vidéo en publicité ?",
          ["Vérifier qu'elle fonctionne déjà en organique", "La supprimer", "Désactiver les commentaires", "Changer de pays"],
          0,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Pourquoi les premières secondes d'une vidéo sont-elles si importantes ?",
      ["Elles sont facturées plus cher", "Elles influencent la décision de rester et donc le temps de visionnage", "Elles servent à l'authentification", "Elles fixent la langue du compte"],
      1,
    ),
    sc(
      "Quel est l'intérêt de définir des piliers de contenu ?",
      ["Éviter de publier au hasard et rester cohérent", "Interdire les commentaires", "Augmenter la durée de la vidéo", "Supprimer les hashtags"],
      0,
    ),
    mc(
      "Quels éléments améliorent la lisibilité d'une vidéo ?",
      ["Des sous-titres", "Une bonne lumière", "Un son sans rapport avec le sujet", "Des changements de plan réguliers"],
      [0, 1, 3],
    ),
    vf(
      "Le nombre d'abonnés est le seul critère de diffusion d'une vidéo sur la page Pour toi.",
      false,
      "La réaction des spectateurs à chaque vidéo pèse fortement dans la recommandation.",
    ),
    sc(
      "Quelle structure de scénario est recommandée pour une vidéo courte ?",
      ["Chute, accroche, développement, silence", "Accroche, développement, résultat, appel à l'action", "Générique de 20 secondes, puis contenu", "Appel à l'action seul"],
      1,
    ),
    sc(
      "Que révèle la source de trafic « Pour toi » dans les statistiques ?",
      ["La part des vues venant de la recommandation", "Le prix des produits", "Le nombre de commandes", "L'âge du compte"],
      0,
    ),
    sc(
      "Comment réagir à un commentaire négatif concernant une commande ?",
      ["Répondre calmement et proposer un échange en privé", "Insulter l'auteur", "Supprimer toute la vidéo", "L'ignorer systématiquement"],
      0,
    ),
    sc(
      "Pourquoi tourner plusieurs vidéos en une seule session ?",
      ["Pour gagner du temps et tenir un rythme régulier", "Pour contourner les règles", "Pour augmenter le prix", "Pour supprimer les sous-titres"],
      0,
    ),
  ],
};

const EMAILING: SeedCourse = {
  title: "E-mailing et newsletters : bâtir une base et convertir",
  subtitle: "Collectez des abonnés, rédigez des messages lus et suivez les bons indicateurs",
  description:
    "Cette formation montre comment construire une liste d'abonnés de qualité et envoyer des campagnes qui arrivent en boîte de réception, sont ouvertes et déclenchent une action. Elle aborde aussi le cadre légal et la délivrabilité.",
  category: "Marketing",
  level: "beginner",
  minutes: 180,
  price: 12000,
  objectives: [
    "Constituer une base d'abonnés avec un consentement clair",
    "Rédiger des objets et des contenus qui donnent envie de lire",
    "Segmenter une liste selon les intérêts et le comportement",
    "Expliquer les notions de SPF, DKIM et de réputation d'expéditeur",
    "Calculer et interpréter le taux d'ouverture, de clic et de désabonnement",
  ],
  requirements: ["Aucun prérequis technique", "Une adresse e-mail professionnelle est utile"],
  modules: [
    {
      title: "Construire sa liste d'abonnés",
      description: "Collecte, consentement et segmentation.",
      minutes: 60,
      lessons: [
        {
          title: "Collecte et consentement",
          html: `<h3>Une base qui vous appartient</h3>
<p>Une liste d'e-mails est un actif que vous maîtrisez, contrairement à l'audience d'un réseau social qui dépend d'un algorithme. Sa valeur tient à sa <strong>qualité</strong> : mille abonnés intéressés valent plus que dix mille adresses achetées.</p>
<h3>Collecter intelligemment</h3>
<ul>
<li>Un <strong>aimant à prospects</strong> : guide PDF, modèle, code de réduction offert en échange de l'adresse.</li>
<li>Un formulaire visible sur le site, en pied d'article ou en fenêtre contextuelle sobre.</li>
<li>Un champ à l'encaissement ou à l'inscription, avec case de consentement.</li>
</ul>
<h3>Consentement et confiance</h3>
<p>Le consentement doit être libre, explicite et éclairé. La case ne doit pas être précochée, et la finalité doit être indiquée. Le <strong>double opt-in</strong> (confirmation par un lien reçu par e-mail) valide que l'adresse est correcte et que la personne est d'accord.</p>
<p>N'achetez jamais de listes : les destinataires ne vous connaissent pas, signalent vos messages comme indésirables et abîment votre réputation.</p>`,
        },
        {
          title: "Segmentation et personnalisation",
          html: `<h3>Ne pas écrire à tout le monde de la même façon</h3>
<p>La <strong>segmentation</strong> consiste à diviser la liste en groupes qui reçoivent des messages adaptés. Les campagnes segmentées obtiennent en général de meilleurs taux d'ouverture et de clic que les envois massifs.</p>
<h3>Critères courants</h3>
<ul>
<li><strong>Source d'inscription</strong> : quel formulaire ou quel aimant.</li>
<li><strong>Centres d'intérêt</strong> déclarés ou déduits des clics.</li>
<li><strong>Comportement d'achat</strong> : nouveau client, client fidèle, panier abandonné.</li>
<li><strong>Engagement</strong> : actifs, endormis.</li>
</ul>
<h3>Personnaliser</h3>
<p>Le prénom n'est qu'un début. Adaptez les produits recommandés, l'offre et le moment de l'envoi à chaque segment.</p>
<h3>Nettoyer la liste</h3>
<p>Proposez une campagne de réactivation aux abonnés inactifs depuis plusieurs mois. Ceux qui ne réagissent pas doivent être retirés : une petite liste engagée vaut mieux qu'une grande liste silencieuse.</p>`,
        },
      ],
      quiz: [
        sc(
          "Qu'est-ce que le double opt-in ?",
          ["L'envoi de deux e-mails identiques", "La confirmation de l'inscription par un lien reçu par e-mail", "Un abonnement payant", "Un format de newsletter"],
          1,
        ),
        sc(
          "Quel est le risque principal d'acheter une liste d'adresses ?",
          ["Aucun", "Des destinataires qui ne vous connaissent pas et qui signalent vos messages", "Une réduction d'impôts", "Un meilleur taux d'ouverture"],
          1,
        ),
        vf(
          "Une case de consentement précochée respecte une collecte de consentement explicite.",
          false,
          "Le consentement doit résulter d'une action volontaire de la personne.",
        ),
      ],
    },
    {
      title: "Concevoir des campagnes efficaces",
      description: "Objets, contenu, appels à l'action et automatisations simples.",
      minutes: 60,
      lessons: [
        {
          title: "Objets, contenus et appels à l'action",
          html: `<h3>L'objet décide de l'ouverture</h3>
<p>L'objet et le texte d'aperçu sont vus avant tout le reste. Un bon objet est clair, court (environ 40 à 60 caractères), évoque un bénéfice et reste honnête. Évitez les majuscules et les points d'exclamation en excès, qui ressemblent à du courrier indésirable.</p>
<h3>Structurer le message</h3>
<ol>
<li>Une accroche qui rappelle pourquoi la personne reçoit ce message.</li>
<li>Un corps de texte aéré : phrases courtes, un seul sujet principal.</li>
<li>Un <strong>appel à l'action</strong> unique et visible, sous forme de bouton.</li>
<li>Un pied de page avec identité de l'expéditeur et lien de désabonnement.</li>
</ol>
<h3>Mobile d'abord</h3>
<p>Une grande partie des ouvertures se fait sur téléphone. Utilisez une seule colonne, une police lisible et des boutons assez grands pour être touchés du doigt.</p>
<p>Testez deux versions d'objet sur un petit échantillon (test A/B), puis envoyez la gagnante au reste de la liste.</p>`,
        },
        {
          title: "Séquences automatiques simples",
          html: `<h3>Des messages envoyés au bon moment</h3>
<p>Une automatisation envoie un e-mail déclenché par une action : inscription, achat, abandon de panier. Elle travaille en continu sans effort répété.</p>
<h3>Trois séquences à mettre en place</h3>
<ul>
<li><strong>Bienvenue</strong> : un à trois messages qui présentent votre histoire, livrent le cadeau promis et orientent vers vos contenus les plus utiles.</li>
<li><strong>Panier abandonné</strong> : un rappel quelques heures après, puis un second avec un argument de réassurance.</li>
<li><strong>Après-achat</strong> : confirmation, conseils d'usage, demande d'avis, recommandation complémentaire.</li>
</ul>
<h3>Règles d'or</h3>
<ol>
<li>Une séquence doit avoir un objectif unique et mesurable.</li>
<li>Espacez les messages de façon raisonnable.</li>
<li>Arrêtez la séquence dès que l'objectif est atteint : inutile de relancer un client qui a déjà acheté.</li>
</ol>
<p>Les e-mails transactionnels (confirmation de commande, reçu) ont des taux d'ouverture très élevés : profitez-en pour afficher une information utile.</p>`,
        },
      ],
      quiz: [
        sc(
          "Combien d'appels à l'action principaux un e-mail devrait-il idéalement comporter ?",
          ["Dix", "Un seul visible", "Aucun", "Autant que de paragraphes"],
          1,
        ),
        sc(
          "Quel déclencheur correspond à une séquence de panier abandonné ?",
          ["Un panier rempli puis quitté sans achat", "Un anniversaire", "Un désabonnement", "Un changement de logo"],
          0,
        ),
        mc(
          "Quels éléments améliorent la lecture sur mobile ?",
          ["Une seule colonne", "Des boutons assez grands", "Des polices minuscules", "Des phrases courtes"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Délivrabilité et mesure",
      description: "Arriver en boîte de réception et suivre les résultats.",
      minutes: 60,
      lessons: [
        {
          title: "Délivrabilité : SPF, DKIM et réputation",
          html: `<h3>Être reçu ne va pas de soi</h3>
<p>La <strong>délivrabilité</strong> désigne la capacité d'un message à atteindre la boîte de réception plutôt que le dossier de courrier indésirable. Elle dépend de l'authentification technique, de la réputation de l'expéditeur et du comportement des destinataires.</p>
<h3>L'authentification</h3>
<ul>
<li><strong>SPF</strong> : liste les serveurs autorisés à envoyer des messages pour votre domaine.</li>
<li><strong>DKIM</strong> : ajoute une signature cryptographique qui prouve que le message n'a pas été modifié et provient bien du domaine.</li>
<li><strong>DMARC</strong> : indique quoi faire si SPF ou DKIM échouent et fournit des rapports.</li>
</ul>
<p>Ces enregistrements se configurent dans la zone DNS du domaine, en suivant les consignes de votre outil d'envoi.</p>
<h3>Protéger sa réputation</h3>
<ol>
<li>N'envoyez qu'à des abonnés consentants.</li>
<li>Retirez les adresses invalides et les inactifs.</li>
<li>Réchauffez progressivement un nouveau domaine : volumes faibles au début.</li>
<li>Maintenez un taux de plaintes très bas.</li>
</ol>`,
        },
        {
          title: "Indicateurs et amélioration continue",
          html: `<h3>Les indicateurs de base</h3>
<ul>
<li><strong>Taux d'ouverture</strong> : ouvertures divisées par messages délivrés. Il est devenu moins fiable, car certaines messageries préchargent les images.</li>
<li><strong>Taux de clic</strong> : clics divisés par messages délivrés. Il reflète mieux l'intérêt réel.</li>
<li><strong>Taux de désabonnement</strong> : désinscriptions divisées par messages délivrés.</li>
<li><strong>Taux de rebond</strong> : adresses qui n'ont pas reçu le message.</li>
<li><strong>Revenus par envoi</strong> : l'indicateur final pour une boutique.</li>
</ul>
<h3>Un exemple</h3>
<p>Vous envoyez 2 000 messages, 1 960 sont délivrés et 98 personnes cliquent : le taux de clic est de 5 %.</p>
<h3>Améliorer</h3>
<ol>
<li>Testez un seul élément à la fois : objet, bouton, heure d'envoi.</li>
<li>Comparez par segment, pas seulement en moyenne globale.</li>
<li>Suivez les conversions grâce à des liens avec paramètres UTM.</li>
</ol>
<p>Un désabonnement n'est pas un échec : il nettoie votre liste.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que fait la signature DKIM ?",
          ["Elle supprime les images", "Elle prouve que le message provient du domaine et n'a pas été altéré", "Elle réduit la taille du fichier", "Elle traduit l'objet"],
          1,
        ),
        sc(
          "1 960 messages sont délivrés et 98 clics sont enregistrés. Quel est le taux de clic ?",
          ["2 %", "5 %", "10 %", "98 %"],
          1,
          "98 divisé par 1 960 donne 5 %.",
        ),
        vf(
          "Un nouveau domaine d'envoi doit être réchauffé avec des volumes progressifs.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Pourquoi le taux d'ouverture est-il moins fiable qu'auparavant ?",
      ["Il a été interdit", "Certaines messageries préchargent les images et faussent la mesure", "Les e-mails n'ont plus d'objet", "Les taux de clic ont disparu"],
      1,
    ),
    sc(
      "Quel est le meilleur moyen de savoir si un objet fonctionne mieux qu'un autre ?",
      ["Un test A/B sur un échantillon", "Tirer au sort", "Écrire en majuscules", "Attendre un an"],
      0,
    ),
    mc(
      "Parmi ces protocoles, lesquels servent à authentifier l'expéditeur ?",
      ["SPF", "DKIM", "DMARC", "HTML"],
      [0, 1, 2],
    ),
    sc(
      "Quelle séquence présente votre histoire et livre le cadeau promis ?",
      ["Panier abandonné", "Bienvenue", "Réactivation", "Après-achat"],
      1,
    ),
    vf(
      "Un lien de désabonnement clair doit figurer dans les e-mails marketing.",
      true,
    ),
    sc(
      "Quelle est la meilleure façon de traiter les abonnés inactifs depuis longtemps ?",
      ["Les bombarder de messages", "Tenter une réactivation puis retirer ceux qui ne réagissent pas", "Les ignorer pour toujours dans la liste", "Changer leur adresse"],
      1,
    ),
    sc(
      "Pourquoi segmenter une liste ?",
      ["Pour envoyer des messages mieux adaptés à chaque groupe", "Pour supprimer le consentement", "Pour éviter d'utiliser un outil", "Pour augmenter les rebonds"],
      0,
    ),
    sc(
      "Que permettent les paramètres UTM ajoutés aux liens ?",
      ["De chiffrer le message", "D'identifier dans l'analytique la campagne d'origine d'une visite", "De supprimer le spam", "De raccourcir l'objet"],
      1,
    ),
  ],
};

const INFLUENCE: SeedCourse = {
  title: "Marketing d'influence : choisir, négocier et mesurer",
  subtitle: "Collaborez avec des créateurs de contenu pour toucher des communautés engagées",
  description:
    "Une formation pour concevoir une campagne d'influence de A à Z : sélectionner les bons créateurs, négocier une collaboration équitable, encadrer le contrat et évaluer les résultats avec des indicateurs fiables.",
  category: "Marketing",
  level: "intermediate",
  minutes: 180,
  price: 0,
  objectives: [
    "Distinguer nano, micro, macro influenceurs et célébrités",
    "Évaluer l'engagement et l'authenticité d'une audience",
    "Rédiger un brief de campagne clair et un cahier des charges",
    "Négocier une rémunération en cachets, produits ou commission",
    "Respecter les obligations de transparence publicitaire",
    "Mesurer les résultats avec des liens et codes de suivi",
  ],
  requirements: ["Disposer d'une marque, d'un produit ou d'un service à promouvoir"],
  modules: [
    {
      title: "Identifier les bons créateurs",
      description: "Typologie des influenceurs, critères de choix et vérification.",
      minutes: 60,
      lessons: [
        {
          title: "Typologie et objectifs d'une campagne",
          html: `<h3>Les catégories selon la taille d'audience</h3>
<p>On répartit généralement les créateurs en quatre grandes familles, dont les seuils varient selon les sources :</p>
<ul>
<li><strong>Nano</strong> : quelques milliers d'abonnés, communauté très proche.</li>
<li><strong>Micro</strong> : de 10 000 à 100 000 abonnés environ, souvent spécialisés.</li>
<li><strong>Macro</strong> : de 100 000 à 1 million d'abonnés.</li>
<li><strong>Méga ou célébrités</strong> : plus d'un million, forte notoriété.</li>
</ul>
<p>Les petits comptes ont souvent un meilleur taux d'engagement et une relation de confiance plus forte ; les grands comptes offrent une portée massive.</p>
<h3>Partir de l'objectif</h3>
<ol>
<li><strong>Notoriété</strong> : faire connaître la marque, privilégier la portée.</li>
<li><strong>Considération</strong> : démontrer l'usage, privilégier les contenus pédagogiques.</li>
<li><strong>Conversion</strong> : générer des ventes avec un code ou un lien dédié.</li>
</ol>
<p>L'objectif détermine le choix du créateur, le format et les indicateurs de réussite.</p>`,
        },
        {
          title: "Évaluer l'engagement et l'authenticité",
          html: `<h3>Au-delà du nombre d'abonnés</h3>
<p>Un compte de 200 000 abonnés qui obtient 200 j'aime n'a pas d'influence réelle. Calculez le <strong>taux d'engagement</strong> : interactions (j'aime, commentaires, partages) divisées par le nombre d'abonnés ou par la portée, selon la méthode retenue.</p>
<h3>Repérer les faux comptes</h3>
<ul>
<li>Pics d'abonnés soudains et inexpliqués.</li>
<li>Commentaires génériques ou répétitifs, sans rapport avec le contenu.</li>
<li>Audience située dans des pays sans lien avec votre marché.</li>
<li>Écart énorme entre abonnés et vues habituelles.</li>
</ul>
<h3>Vérifier l'adéquation</h3>
<ol>
<li>Les valeurs et le ton du créateur correspondent-ils à votre marque ?</li>
<li>Son audience est-elle votre cible (âge, pays, centres d'intérêt) ?</li>
<li>A-t-il déjà promu des concurrents directs ?</li>
<li>Ses collaborations passées paraissent-elles crédibles ?</li>
</ol>
<p>Demandez les statistiques réelles du compte (capture d'écran des données d'audience) avant toute décision.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que mesure le taux d'engagement ?",
          ["Le nombre de publications par jour", "Les interactions rapportées à l'audience", "Le prix des produits", "Le nombre de pays"],
          1,
        ),
        sc(
          "Quel objectif de campagne privilégie la portée ?",
          ["Notoriété", "Conversion", "Fidélisation uniquement", "Recrutement"],
          0,
        ),
        mc(
          "Quels éléments peuvent révéler un compte aux abonnés artificiels ?",
          ["Un pic d'abonnés soudain", "Des commentaires génériques répétitifs", "Une audience cohérente avec la cible", "Un écart énorme entre abonnés et vues"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Contractualiser et encadrer",
      description: "Brief, négociation, contrat et cadre légal.",
      minutes: 60,
      lessons: [
        {
          title: "Brief, rémunération et contrat",
          html: `<h3>Un brief qui libère la créativité</h3>
<p>Le brief présente la marque, l'objectif, la cible, le message clé, les obligations (mentions, liens) et les interdits. Laissez de la marge au créateur : il connaît sa communauté et un contenu trop contraint paraît artificiel.</p>
<h3>Modes de rémunération</h3>
<ul>
<li><strong>Cachet fixe</strong> par publication ou par campagne.</li>
<li><strong>Produits offerts</strong> : adapté aux petits créateurs, à formaliser par écrit.</li>
<li><strong>Commission</strong> : pourcentage des ventes générées par un code ou un lien d'affiliation.</li>
<li><strong>Formules mixtes</strong> : cachet réduit plus commission.</li>
</ul>
<h3>Le contrat</h3>
<ol>
<li>Livrables : nombre, format, plateformes, calendrier.</li>
<li>Validation des contenus avant publication.</li>
<li>Durée de mise en ligne et droits d'utilisation, notamment pour une réutilisation en publicité.</li>
<li>Exclusivité éventuelle et durée.</li>
<li>Rémunération, modalités et délais de paiement.</li>
</ol>
<p>Un écrit protège les deux parties et évite les malentendus.</p>`,
        },
        {
          title: "Transparence et bonnes pratiques",
          html: `<h3>L'obligation de transparence</h3>
<p>Une publication faite en échange d'une rémunération, de produits ou de tout autre avantage est de la publicité : elle doit être clairement identifiable. Utilisez les outils de la plateforme (mention de partenariat payant) et une formule claire telle que « Publicité » ou « Partenariat ». Les règles précises dépendent de chaque pays, mais le principe est le même : le public ne doit pas être trompé.</p>
<h3>Éviter les pratiques à risque</h3>
<ul>
<li>Ne faites pas dire au créateur des affirmations que vous ne pouvez pas prouver.</li>
<li>Soyez particulièrement prudents avec les allégations de santé, de finance et de résultats.</li>
<li>Ne pas simuler de faux avis ni de faux témoignages.</li>
</ul>
<h3>Entretenir la relation</h3>
<p>Payez dans les délais, répondez vite, remerciez publiquement et proposez des collaborations durables. Un créateur qui utilise réellement votre produit dans la durée est plus crédible que celui qui enchaîne des publications ponctuelles.</p>
<p>Gardez des preuves : captures d'écran, liens des publications et statistiques à la fin de la campagne.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel mode de rémunération repose sur un pourcentage des ventes générées ?",
          ["Le cachet fixe", "La commission", "Le prêt", "Le don"],
          1,
        ),
        vf(
          "Une publication faite en échange de produits gratuits doit être signalée comme partenariat.",
          true,
        ),
        sc(
          "Que doit contenir un contrat de collaboration ?",
          ["Seulement le nom du créateur", "Livrables, calendrier, droits d'utilisation et rémunération", "Uniquement un logo", "Rien, un accord oral suffit toujours"],
          1,
        ),
      ],
    },
    {
      title: "Mesurer et optimiser",
      description: "Indicateurs, suivi et rentabilité d'une campagne.",
      minutes: 60,
      lessons: [
        {
          title: "Liens, codes et indicateurs de suivi",
          html: `<h3>Rendre l'effet traçable</h3>
<p>L'influence agit parfois sur la mémoire de marque, mais on peut mesurer une grande partie des effets directs.</p>
<ul>
<li><strong>Lien avec paramètres UTM</strong> : permet de voir dans l'analytique les visites venant de chaque créateur.</li>
<li><strong>Code promotionnel unique</strong> : relie les ventes à un créateur précis.</li>
<li><strong>Lien d'affiliation</strong> : suit les ventes et calcule automatiquement les commissions.</li>
<li><strong>Question à l'achat</strong> : « Comment nous avez-vous connus ? ».</li>
</ul>
<h3>Indicateurs principaux</h3>
<ol>
<li><strong>Portée et impressions</strong> : combien de personnes ont vu le contenu.</li>
<li><strong>Engagement</strong> : réactions, commentaires, enregistrements.</li>
<li><strong>Trafic</strong> : clics et visites.</li>
<li><strong>Conversions et chiffre d'affaires</strong>.</li>
<li><strong>Coût par résultat</strong> : dépense divisée par ventes ou prospects.</li>
</ol>
<p>Un contenu peut produire des effets différés : regardez aussi les recherches de la marque après la publication.</p>`,
        },
        {
          title: "Bilan, ROI et réutilisation des contenus",
          html: `<h3>Calculer le retour sur investissement</h3>
<p>Le ROI se calcule ainsi : (gain moins coût) divisé par coût. Exemple : une campagne coûte 100 000 XOF et génère 250 000 XOF de marge, le gain net est de 150 000 XOF et le ROI de 150 %.</p>
<h3>Rédiger le bilan</h3>
<ul>
<li>Rappelez les objectifs et les résultats obtenus.</li>
<li>Comparez les créateurs entre eux : coût par clic, coût par vente, qualité des commentaires.</li>
<li>Identifiez les formats qui ont le mieux fonctionné.</li>
<li>Décidez qui garder, qui tester à nouveau, qui arrêter.</li>
</ul>
<h3>Faire vivre les contenus</h3>
<p>Avec l'accord écrit du créateur, vous pouvez réutiliser ses vidéos et photos sur votre site, vos réseaux ou en publicité payante. Un contenu authentique publié par un créateur est souvent plus efficace qu'une publicité de marque classique.</p>
<p>Les meilleurs résultats viennent rarement d'un coup isolé : construisez un petit réseau de créateurs fidèles et renouvelez-le progressivement.</p>`,
        },
      ],
      quiz: [
        sc(
          "Une campagne coûte 100 000 XOF et génère 250 000 XOF de marge. Quel est le ROI ?",
          ["50 %", "100 %", "150 %", "250 %"],
          2,
          "(250 000 moins 100 000) divisé par 100 000 donne 150 %.",
        ),
        sc(
          "Quel outil relie directement des ventes à un créateur ?",
          ["Un code promotionnel unique", "Le logo", "Un hashtag générique", "Le nombre d'abonnés"],
          0,
        ),
        vf(
          "Réutiliser le contenu d'un créateur en publicité nécessite son accord et des droits définis.",
          true,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quelle famille d'influenceurs a souvent le meilleur engagement relatif ?",
      ["Les célébrités", "Les nano et micro-influenceurs", "Les comptes inactifs", "Les comptes fantômes"],
      1,
    ),
    sc(
      "Que faire avant de choisir un créateur ?",
      ["Demander ses statistiques d'audience réelles", "Ne regarder que le nombre d'abonnés", "Choisir au hasard", "Exiger l'exclusivité à vie"],
      0,
    ),
    mc(
      "Quelles formes de rémunération existent couramment ?",
      ["Cachet fixe", "Commission", "Produits offerts", "Aucune forme n'est possible"],
      [0, 1, 2],
    ),
    vf(
      "Un brief doit imposer chaque mot que le créateur prononcera.",
      false,
      "Laisser de la marge créative rend le contenu plus authentique et plus efficace.",
    ),
    sc(
      "Quel outil permet de voir dans l'analytique d'où viennent les visites ?",
      ["Paramètres UTM", "Un filigrane", "Un abonnement payant", "Un fond musical"],
      0,
    ),
    sc(
      "Pourquoi signaler un partenariat ?",
      ["Pour ne pas tromper le public et respecter la transparence publicitaire", "Pour augmenter le prix", "Pour supprimer le contrat", "Pour masquer la marque"],
      0,
    ),
    sc(
      "Que décide-t-on à la fin d'une campagne ?",
      ["Rien, on oublie tout", "Quels créateurs et formats conserver ou arrêter", "De supprimer les statistiques", "De changer de pays"],
      1,
    ),
    sc(
      "Quelle formule calcule le ROI ?",
      ["Coût divisé par gain", "(Gain moins coût) divisé par coût", "Gain multiplié par coût", "Abonnés divisés par j'aime"],
      1,
    ),
  ],
};

const GA4: SeedCourse = {
  title: "Google Analytics 4 : mesurer et comprendre son audience",
  subtitle: "Installez GA4, définissez vos événements clés et transformez les données en décisions",
  description:
    "Cette formation présente le modèle de mesure par événements de Google Analytics 4. Vous apprendrez à configurer une propriété, suivre les conversions, lire les rapports d'acquisition et construire des analyses personnalisées.",
  category: "Marketing",
  level: "intermediate",
  minutes: 240,
  price: 27500,
  objectives: [
    "Créer une propriété GA4 et installer la balise sur un site",
    "Expliquer le modèle de données basé sur les événements et les paramètres",
    "Définir des événements clés (conversions) alignés sur les objectifs",
    "Lire les rapports d'acquisition, d'engagement et de rétention",
    "Utiliser les explorations pour répondre à une question métier",
    "Tagguer des campagnes avec des paramètres UTM",
  ],
  requirements: ["Disposer d'un site ou d'une application à mesurer", "Connaître les notions de trafic et de conversion"],
  modules: [
    {
      title: "Modèle de données et installation",
      description: "Comprendre les événements et mettre en place la mesure.",
      minutes: 80,
      lessons: [
        {
          title: "Événements, paramètres et propriétés",
          html: `<h3>Tout est événement</h3>
<p>Dans Google Analytics 4, chaque interaction est enregistrée comme un <strong>événement</strong> : affichage de page, clic, défilement, achat. Cette logique remplace le modèle des sessions et des pages vues d'Universal Analytics, qui a cessé de collecter des données en 2023.</p>
<h3>Paramètres et propriétés</h3>
<ul>
<li>Un <strong>paramètre</strong> précise l'événement : par exemple la valeur et la devise d'un achat.</li>
<li>Une <strong>propriété utilisateur</strong> décrit la personne : pays, type de client.</li>
</ul>
<h3>Quatre types d'événements</h3>
<ol>
<li><strong>Collectés automatiquement</strong> : première visite, début de session.</li>
<li><strong>Mesure améliorée</strong> : défilement, clics sortants, recherche interne, téléchargements.</li>
<li><strong>Recommandés</strong> : noms standardisés, comme purchase ou sign_up.</li>
<li><strong>Personnalisés</strong> : que vous définissez selon vos besoins.</li>
</ol>
<p>Utilisez les noms recommandés quand ils existent : ils alimentent automatiquement certains rapports.</p>`,
        },
        {
          title: "Créer la propriété et installer la balise",
          html: `<h3>Les étapes</h3>
<ol>
<li>Créez un compte Analytics, puis une <strong>propriété</strong> GA4.</li>
<li>Ajoutez un <strong>flux de données</strong> web ou application : il fournit un identifiant de mesure commençant par G-.</li>
<li>Installez la balise : directement dans le code, via Google Tag Manager ou grâce à un plugin de votre CMS.</li>
<li>Vérifiez avec le rapport en temps réel et le mode de débogage.</li>
</ol>
<h3>Réglages à ne pas oublier</h3>
<ul>
<li>Fuseau horaire et devise.</li>
<li>Durée de conservation des données : par défaut deux mois, vous pouvez la passer à quatorze mois.</li>
<li>Exclusion du trafic interne : filtrez les adresses IP de votre équipe.</li>
<li>Liaison avec Google Ads et la Search Console.</li>
</ul>
<h3>Confidentialité</h3>
<p>Informez les visiteurs et recueillez leur consentement lorsque la loi l'exige, par une bannière de consentement. N'envoyez jamais de données permettant d'identifier directement une personne, comme un e-mail ou un nom, dans les paramètres.</p>`,
        },
      ],
      quiz: [
        sc(
          "Sur quel modèle repose GA4 ?",
          ["Sur les événements", "Sur les seules pages vues", "Sur les cookies tiers uniquement", "Sur des fichiers papier"],
          0,
        ),
        sc(
          "Par quelle lettre commence l'identifiant de mesure d'un flux GA4 ?",
          ["UA", "G", "X", "Z"],
          1,
        ),
        vf(
          "Il est recommandé d'envoyer l'e-mail des visiteurs dans les paramètres d'événements.",
          false,
          "Les données personnelles identifiantes ne doivent pas être transmises à Analytics.",
        ),
      ],
    },
    {
      title: "Événements clés et rapports",
      description: "Définir les conversions et lire les rapports.",
      minutes: 80,
      lessons: [
        {
          title: "Définir les événements clés",
          html: `<h3>De l'objectif à l'événement</h3>
<p>Un <strong>événement clé</strong> (anciennement appelé conversion) est un événement que vous jugez essentiel à votre activité. Commencez par vos objectifs : vendre, obtenir des demandes de devis, inscrire à une newsletter.</p>
<h3>Exemples par type de site</h3>
<ul>
<li><strong>Boutique</strong> : purchase, add_to_cart, begin_checkout.</li>
<li><strong>Site de services</strong> : envoi du formulaire, clic sur le numéro de téléphone, clic sur WhatsApp.</li>
<li><strong>Média</strong> : inscription à la newsletter, lecture complète d'un article.</li>
</ul>
<h3>Créer un événement personnalisé</h3>
<ol>
<li>Dans Google Tag Manager, créez un déclencheur (par exemple l'envoi d'un formulaire).</li>
<li>Associez-le à une balise d'événement GA4 avec un nom clair.</li>
<li>Testez en mode aperçu.</li>
<li>Marquez l'événement comme événement clé dans Analytics.</li>
</ol>
<p>Limitez-vous à un petit nombre d'événements clés réellement liés à la valeur : trop de conversions brouillent la lecture.</p>`,
        },
        {
          title: "Lire les rapports d'acquisition et d'engagement",
          html: `<h3>Les familles de rapports</h3>
<ul>
<li><strong>Acquisition</strong> : d'où viennent les utilisateurs (recherche naturelle, payant, réseaux sociaux, e-mail, direct).</li>
<li><strong>Engagement</strong> : pages et écrans les plus consultés, événements, durée d'engagement.</li>
<li><strong>Monétisation</strong> : achats, revenus, produits.</li>
<li><strong>Rétention</strong> : retour des utilisateurs dans le temps.</li>
</ul>
<h3>Notions clés</h3>
<p>Une <strong>session engagée</strong> dure plus de dix secondes, comprend un événement clé ou au moins deux pages vues. Le <strong>taux d'engagement</strong> est la part de sessions engagées ; il remplace en grande partie le taux de rebond, qui est son complément.</p>
<h3>Taguer les campagnes</h3>
<p>Ajoutez des paramètres <em>utm_source</em>, <em>utm_medium</em> et <em>utm_campaign</em> aux liens de vos campagnes : GA4 pourra alors les distinguer. Gardez une convention de nommage cohérente en minuscules.</p>
<p>Comparez toujours deux périodes équivalentes et tenez compte de la saisonnalité avant de conclure.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel nom GA4 donne-t-il aujourd'hui aux conversions ?",
          ["Événements clés", "Pages d'atterrissage", "Sessions fantômes", "Audiences"],
          0,
        ),
        sc(
          "Quel paramètre UTM identifie le support (e-mail, cpc, social) ?",
          ["utm_medium", "utm_id", "utm_color", "utm_page"],
          0,
        ),
        mc(
          "Une session est dite engagée si elle...",
          ["Dure plus de dix secondes", "Comprend un événement clé", "Comprend au moins deux pages vues", "Commence un lundi"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Analyse approfondie et décisions",
      description: "Explorations, audiences et passage à l'action.",
      minutes: 80,
      lessons: [
        {
          title: "Explorations, entonnoirs et audiences",
          html: `<h3>Aller au-delà des rapports standards</h3>
<p>Le menu <strong>Explorer</strong> permet de construire des analyses libres. Trois techniques sont très utiles :</p>
<ul>
<li><strong>Exploration libre</strong> : croiser dimensions et métriques dans un tableau, par exemple les revenus par canal et par appareil.</li>
<li><strong>Exploration en entonnoir</strong> : visualiser les étapes d'un parcours (vue produit, panier, paiement, achat) et repérer où les visiteurs abandonnent.</li>
<li><strong>Exploration de chemin</strong> : observer les pages ou événements qui suivent un point de départ.</li>
</ul>
<h3>Audiences</h3>
<p>Une audience regroupe des utilisateurs selon des critères : « a ajouté au panier sans acheter » ou « a visité plus de trois fois ». On peut l'exporter vers Google Ads pour la remarketer.</p>
<h3>Segments</h3>
<p>Un segment isole une partie du trafic dans une exploration, sans modifier la collecte. Comparez, par exemple, le comportement des visiteurs mobiles et ordinateurs : un écart important peut révéler un problème d'ergonomie.</p>`,
        },
        {
          title: "Du chiffre à l'action",
          html: `<h3>Poser une question avant d'ouvrir l'outil</h3>
<p>Une analyse utile commence par une question : « Pourquoi la conversion baisse-t-elle sur mobile ? ». Sans question, on se perd dans les tableaux.</p>
<h3>Démarche en quatre temps</h3>
<ol>
<li><strong>Constater</strong> : mesurer l'écart (conversion, trafic, revenus).</li>
<li><strong>Segmenter</strong> : par canal, appareil, page ou pays pour localiser l'écart.</li>
<li><strong>Émettre une hypothèse</strong> : lenteur de la page, offre moins claire, campagne mal ciblée.</li>
<li><strong>Tester et vérifier</strong> : modifier un élément et comparer.</li>
</ol>
<h3>Attention aux biais</h3>
<ul>
<li>Corrélation n'est pas causalité.</li>
<li>Les échantillons trop faibles produisent des variations aléatoires.</li>
<li>Les bloqueurs et les refus de consentement réduisent les données collectées : elles ne sont jamais exhaustives.</li>
</ul>
<h3>Restituer</h3>
<p>Présentez peu d'indicateurs, avec un message clair et une recommandation. Un tableau de bord Looker Studio relié à GA4 peut automatiser le suivi.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle exploration est la plus adaptée pour repérer où les visiteurs abandonnent un parcours d'achat ?",
          ["L'exploration en entonnoir", "L'exploration de la durée de conservation", "Le rapport en temps réel uniquement", "Aucune"],
          0,
        ),
        vf(
          "Corrélation et causalité sont la même chose en analyse de données.",
          false,
          "Deux variables peuvent évoluer ensemble sans que l'une cause l'autre.",
        ),
        sc(
          "Par quoi commence une analyse utile ?",
          ["Par l'ouverture de tous les rapports", "Par une question précise", "Par la suppression des données", "Par la création de 100 événements"],
          1,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Que représente un paramètre d'événement ?",
      ["Une précision sur l'événement, comme la valeur d'un achat", "Un mot de passe", "Un nom de domaine", "Une adresse IP obligatoire"],
      0,
    ),
    sc(
      "Quel outil Google facilite l'ajout de balises sans modifier le code à chaque fois ?",
      ["Google Tag Manager", "Google Maps", "Google Earth", "Google Traduction"],
      0,
    ),
    mc(
      "Lesquels sont des exemples d'événements pertinents pour une boutique ?",
      ["purchase", "add_to_cart", "begin_checkout", "changement de couleur de l'écran"],
      [0, 1, 2],
    ),
    vf(
      "La durée de conservation des données peut être portée à quatorze mois dans les réglages.",
      true,
    ),
    sc(
      "À quoi sert principalement le paramètre utm_campaign ?",
      ["À nommer la campagne d'origine du lien", "À accélérer le site", "À chiffrer les données", "À mesurer la température"],
      0,
    ),
    sc(
      "Quelle étape vient juste après avoir localisé un écart par segmentation ?",
      ["Formuler une hypothèse", "Supprimer le rapport", "Ignorer l'écart", "Acheter des abonnés"],
      0,
    ),
    sc(
      "Que remplace en grande partie le taux d'engagement ?",
      ["Le taux de rebond", "Le CPC", "Le ROAS", "Le CTR"],
      0,
    ),
    sc(
      "Pourquoi les données GA4 ne sont-elles jamais exhaustives ?",
      ["Les bloqueurs et refus de consentement réduisent la collecte", "GA4 est interdit", "Il n'y a pas de rapports", "Les événements n'existent pas"],
      0,
    ),
  ],
};

const AUTOMATION: SeedCourse = {
  title: "Automatisation marketing et CRM : du lead au client fidèle",
  subtitle: "Concevez des parcours automatisés, scorez vos prospects et alignez marketing et ventes",
  description:
    "Une formation avancée pour structurer un dispositif d'automatisation marketing relié à un CRM. Vous apprendrez à cartographier un parcours client, qualifier les prospects, déclencher des scénarios pertinents et mesurer la contribution au chiffre d'affaires.",
  category: "Marketing",
  level: "advanced",
  minutes: 300,
  price: 35000,
  compareAtPrice: 45000,
  objectives: [
    "Cartographier le parcours d'achat et ses étapes (entonnoir)",
    "Distinguer MQL et SQL et définir un processus de transmission",
    "Mettre en place un système de scoring de prospects",
    "Construire des scénarios automatisés déclenchés par le comportement",
    "Centraliser les données client dans un CRM propre",
    "Piloter la performance avec des indicateurs de revenu",
  ],
  requirements: ["Expérience de base en marketing digital", "Avoir déjà utilisé un outil d'e-mailing ou un CRM est un plus"],
  modules: [
    {
      title: "Parcours client et qualification",
      description: "Cartographier le parcours et qualifier les prospects.",
      minutes: 100,
      lessons: [
        {
          title: "Entonnoir, parcours et personas",
          html: `<h3>Les étapes du parcours</h3>
<p>Un acheteur ne passe pas directement de l'inconnu au client. On décrit son chemin en trois grandes étapes :</p>
<ul>
<li><strong>Découverte</strong> : il prend conscience d'un besoin et cherche de l'information.</li>
<li><strong>Considération</strong> : il compare des solutions et des fournisseurs.</li>
<li><strong>Décision</strong> : il choisit, négocie et achète.</li>
</ul>
<p>Après l'achat s'ajoutent la fidélisation et la recommandation.</p>
<h3>Des personas pour cibler</h3>
<p>Un <strong>persona</strong> est un portrait semi-fictif de client idéal, bâti à partir d'entretiens et de données réelles : fonction, objectifs, freins, canaux utilisés, objections fréquentes.</p>
<h3>Associer contenus et étapes</h3>
<ol>
<li>Découverte : articles, vidéos pédagogiques, guides.</li>
<li>Considération : comparatifs, études de cas, webinaires.</li>
<li>Décision : démonstration, essai, devis, témoignages.</li>
</ol>
<p>L'automatisation sert à envoyer le bon contenu à la bonne étape, sans intervention manuelle.</p>`,
        },
        {
          title: "MQL, SQL et scoring de prospects",
          html: `<h3>Qualifier avant de transmettre</h3>
<p>Tous les contacts ne sont pas prêts à acheter. Deux statuts structurent la collaboration entre marketing et ventes :</p>
<ul>
<li><strong>MQL</strong> (Marketing Qualified Lead) : un contact jugé intéressant par le marketing, par exemple parce qu'il a téléchargé plusieurs contenus.</li>
<li><strong>SQL</strong> (Sales Qualified Lead) : un contact que les ventes ont validé comme opportunité réelle après un premier échange.</li>
</ul>
<h3>Le scoring</h3>
<p>Le <strong>scoring</strong> attribue des points selon deux familles de critères :</p>
<ol>
<li>Les critères <strong>démographiques</strong> : fonction, taille d'entreprise, secteur, pays. Ils mesurent l'adéquation avec la cible.</li>
<li>Les critères <strong>comportementaux</strong> : visite de la page de tarifs, ouverture de messages, demande de démonstration. Ils mesurent l'intérêt.</li>
</ol>
<p>On fixe un seuil, par exemple 60 points : au-delà, le contact devient MQL et une alerte est envoyée à l'équipe commerciale. Prévoyez aussi des points négatifs, pour l'inactivité ou les adresses personnelles quand vous ciblez des entreprises.</p>
<p>Révisez le scoring avec les ventes chaque trimestre.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que désigne un SQL ?",
          ["Un langage de base de données uniquement", "Un contact validé par les ventes comme opportunité", "Un visiteur anonyme", "Un abonné inactif"],
          1,
        ),
        sc(
          "Quel critère de scoring est comportemental ?",
          ["La taille de l'entreprise", "La visite de la page de tarifs", "Le pays", "Le secteur d'activité"],
          1,
        ),
        vf(
          "Un persona est un portrait semi-fictif construit à partir de données réelles sur les clients.",
          true,
        ),
      ],
    },
    {
      title: "Scénarios d'automatisation",
      description: "Concevoir des workflows efficaces et respectueux.",
      minutes: 100,
      lessons: [
        {
          title: "Anatomie d'un workflow",
          html: `<h3>Déclencheur, conditions, actions</h3>
<p>Un scénario d'automatisation repose sur trois briques :</p>
<ol>
<li>Le <strong>déclencheur</strong> : l'événement qui lance le scénario (formulaire rempli, page visitée, date anniversaire, changement de statut).</li>
<li>Les <strong>conditions</strong> : les règles qui orientent le contact (secteur, score, ouverture d'un message).</li>
<li>Les <strong>actions</strong> : envoi d'un e-mail ou d'un message, modification d'un champ, création d'une tâche pour un commercial, ajout à une liste.</li>
</ol>
<h3>Quelques scénarios utiles</h3>
<ul>
<li><strong>Nurturing</strong> : une série de contenus utiles pour faire mûrir un prospect.</li>
<li><strong>Réactivation</strong> : relance des contacts inactifs.</li>
<li><strong>Onboarding client</strong> : accompagnement des premières semaines.</li>
<li><strong>Alerte commerciale</strong> : notification quand un prospect chaud agit.</li>
</ul>
<h3>Dessiner avant de construire</h3>
<p>Schématisez le scénario sur papier avec ses branches, ses délais d'attente et ses sorties. Prévoyez toujours une condition de sortie : un contact qui a acheté doit quitter le nurturing.</p>`,
        },
        {
          title: "Personnalisation, fréquence et conformité",
          html: `<h3>Personnaliser sans être intrusif</h3>
<p>Utilisez les données dont vous disposez de façon pertinente : produit consulté, étape du parcours, secteur. Une recommandation utile est appréciée, une référence trop précise à la navigation peut paraître intrusive.</p>
<h3>Maîtriser la fréquence</h3>
<ul>
<li>Plafonnez le nombre de messages par contact et par semaine, tous scénarios confondus.</li>
<li>Donnez la priorité aux scénarios à plus forte valeur quand plusieurs se déclenchent.</li>
<li>Proposez un centre de préférences : le contact choisit les sujets et la fréquence.</li>
</ul>
<h3>Conformité et données</h3>
<ol>
<li>Recueillez un consentement explicite et conservez la preuve.</li>
<li>Collectez seulement les données nécessaires (minimisation).</li>
<li>Permettez l'accès, la rectification et la suppression des données.</li>
<li>Limitez la durée de conservation et les droits d'accès internes.</li>
</ol>
<p>Les lois de protection des données varient d'un pays à l'autre : renseignez-vous sur celles qui s'appliquent à vos clients, par exemple le RGPD pour des résidents européens.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelles sont les trois briques d'un workflow ?",
          ["Logo, couleur, police", "Déclencheur, conditions, actions", "Budget, ciblage, enchère", "Titre, image, hashtag"],
          1,
        ),
        sc(
          "Pourquoi prévoir une condition de sortie dans un scénario de nurturing ?",
          ["Pour retirer un contact qui a déjà acheté", "Pour augmenter le volume d'envoi", "Pour effacer le CRM", "Pour cacher le consentement"],
          0,
        ),
        mc(
          "Quels principes relèvent de la conformité des données ?",
          ["Consentement explicite", "Minimisation des données", "Conservation illimitée sans raison", "Droit de suppression"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "CRM et pilotage par le revenu",
      description: "Qualité des données, alignement et indicateurs de performance.",
      minutes: 100,
      lessons: [
        {
          title: "Un CRM propre et connecté",
          html: `<h3>Un seul référentiel client</h3>
<p>Un <strong>CRM</strong> centralise les contacts, les entreprises, les échanges et les opportunités. Il devient la source de vérité commune au marketing, aux ventes et au service client. Sans lui, chacun travaille avec ses propres fichiers et les doublons se multiplient.</p>
<h3>La qualité des données</h3>
<ul>
<li>Définissez des champs obligatoires et des listes de valeurs fermées.</li>
<li>Dédoublonnez régulièrement les contacts.</li>
<li>Standardisez les formats : pays, numéro de téléphone, civilité.</li>
<li>Archivez les contacts obsolètes.</li>
</ul>
<h3>Les connexions</h3>
<p>Connectez le CRM au site (formulaires), à l'outil d'e-mailing, aux réseaux publicitaires et à la facturation. Les passerelles d'intégration comme les API ou les outils d'automatisation sans code permettent de synchroniser les données.</p>
<p>Documentez le dictionnaire des champs et formez les équipes : la meilleure configuration échoue si personne ne saisit l'information correctement.</p>`,
        },
        {
          title: "Indicateurs de performance et attribution",
          html: `<h3>Mesurer la contribution au revenu</h3>
<ul>
<li><strong>Taux de conversion par étape</strong> : visiteur vers lead, lead vers MQL, MQL vers SQL, SQL vers client.</li>
<li><strong>Durée du cycle de vente</strong> : temps moyen entre le premier contact et l'achat.</li>
<li><strong>Coût d'acquisition client (CAC)</strong> : dépenses marketing et ventes divisées par le nombre de nouveaux clients.</li>
<li><strong>Valeur vie client (LTV)</strong> : revenu ou marge attendu sur toute la relation.</li>
</ul>
<h3>Un repère classique</h3>
<p>On compare la LTV au CAC. Beaucoup d'entreprises visent une LTV au moins trois fois supérieure au CAC, ce qui reste un repère et non une loi.</p>
<h3>L'attribution</h3>
<p>L'attribution répartit le crédit d'une vente entre les points de contact :</p>
<ol>
<li><strong>Premier contact</strong> : tout le crédit à la source initiale.</li>
<li><strong>Dernier contact</strong> : tout le crédit au dernier canal avant l'achat.</li>
<li><strong>Multi-touch</strong> : le crédit est partagé entre plusieurs contacts.</li>
</ol>
<p>Aucun modèle n'est parfait : choisissez-en un, soyez cohérent et croisez-le avec des retours clients.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que signifie CAC ?",
          ["Coût d'acquisition client", "Contenu automatisé complet", "Clic après campagne", "Centre d'appels commercial"],
          0,
        ),
        sc(
          "Dans l'attribution au dernier contact, à qui revient le crédit de la vente ?",
          ["À la source initiale", "Au dernier canal avant l'achat", "À tous également", "À personne"],
          1,
        ),
        vf(
          "Un CRM contenant des doublons et des champs libres non standardisés fournit des données fiables.",
          false,
          "La qualité des données exige des règles de saisie et un nettoyage régulier.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quelle étape du parcours correspond à la comparaison des solutions ?",
      ["Découverte", "Considération", "Décision", "Fidélisation"],
      1,
    ),
    sc(
      "Que mesurent les critères démographiques d'un scoring ?",
      ["L'adéquation avec la cible", "Le nombre de clics sur l'e-mail", "La vitesse du site", "La couleur du logo"],
      0,
    ),
    mc(
      "Quelles actions peut déclencher un workflow ?",
      ["Envoi d'un e-mail", "Création d'une tâche commerciale", "Modification d'un champ du contact", "Impression d'argent"],
      [0, 1, 2],
    ),
    sc(
      "Quel contenu convient le mieux à l'étape de découverte ?",
      ["Un devis détaillé", "Un guide pédagogique", "Un contrat de vente", "Une facture"],
      1,
    ),
    vf(
      "Un centre de préférences permet au contact de choisir les sujets et la fréquence des messages.",
      true,
    ),
    sc(
      "Quel ratio compare la valeur d'un client à son coût d'acquisition ?",
      ["LTV sur CAC", "CTR sur CPC", "ROAS sur CPM", "MQL sur SQL"],
      0,
    ),
    sc(
      "Qui valide un SQL ?",
      ["L'équipe commerciale", "Le moteur de recherche", "L'hébergeur", "Le visiteur seul"],
      0,
    ),
    sc(
      "Pourquoi dessiner un scénario avant de le construire ?",
      ["Pour visualiser branches, délais et sorties", "Pour augmenter le budget", "Pour supprimer le CRM", "Pour éviter tout test"],
      0,
    ),
  ],
};

const WHATSAPP: SeedCourse = {
  title: "WhatsApp Business pour vendre et fidéliser",
  subtitle: "Catalogue, réponses rapides, listes de diffusion et bonnes pratiques de relation client",
  description:
    "Une formation pratique pour utiliser WhatsApp Business comme véritable canal de vente. Vous apprendrez à configurer un profil professionnel, présenter vos produits, organiser vos conversations et respecter les règles qui protègent votre numéro.",
  category: "Marketing",
  level: "beginner",
  minutes: 120,
  price: 0,
  objectives: [
    "Créer et configurer un profil WhatsApp Business complet",
    "Publier un catalogue et partager des liens de produits",
    "Utiliser les messages automatiques, réponses rapides et étiquettes",
    "Organiser une diffusion respectueuse auprès de clients consentants",
    "Distinguer l'application Business de l'API pour les grandes entreprises",
  ],
  requirements: ["Un smartphone et un numéro de téléphone dédié à l'activité"],
  modules: [
    {
      title: "Configurer son profil professionnel",
      description: "Profil, catalogue et outils de base.",
      minutes: 40,
      lessons: [
        {
          title: "Profil, horaires et catalogue",
          html: `<h3>Une vitrine dans la messagerie</h3>
<p>WhatsApp Business est une application gratuite destinée aux petites entreprises. Elle se distingue de l'application classique par un <strong>profil professionnel</strong> consultable par les clients.</p>
<h3>Compléter le profil</h3>
<ul>
<li>Nom de l'entreprise et photo ou logo reconnaissable.</li>
<li>Description courte de l'activité.</li>
<li>Adresse, horaires d'ouverture, site web ou réseaux sociaux.</li>
<li>Catégorie d'activité.</li>
</ul>
<h3>Le catalogue</h3>
<p>Le <strong>catalogue</strong> présente jusqu'à plusieurs dizaines de produits ou services avec photo, nom, prix, description et lien. Un client peut le parcourir sans quitter la conversation et vous envoyer directement la liste de ce qu'il souhaite.</p>
<h3>Conseils</h3>
<ol>
<li>Utilisez des photos nettes sur fond neutre.</li>
<li>Indiquez le prix et l'unité de vente.</li>
<li>Mettez à jour la disponibilité.</li>
</ol>
<p>Utilisez un numéro dédié à l'activité : cela sépare vie privée et vie professionnelle.</p>`,
        },
        {
          title: "Messages automatiques, réponses rapides et étiquettes",
          html: `<h3>Gagner du temps sans perdre en qualité</h3>
<p>Trois outils de l'application facilitent le quotidien.</p>
<ul>
<li><strong>Message d'accueil</strong> : envoyé automatiquement à un nouveau client ou à une personne qui n'a pas écrit depuis 14 jours.</li>
<li><strong>Message d'absence</strong> : prévient les clients lorsque vous n'êtes pas disponible et indique les horaires de réponse.</li>
<li><strong>Réponses rapides</strong> : phrases enregistrées que l'on insère avec un raccourci, par exemple « /prix » ou « /livraison ».</li>
</ul>
<h3>Les étiquettes</h3>
<p>Les étiquettes colorées classent les conversations : nouveau client, commande en cours, paiement reçu, livré, à relancer. Elles permettent de retrouver instantanément qui attend quoi.</p>
<h3>Bien rédiger</h3>
<ol>
<li>Commencez par un salut chaleureux et le nom de l'entreprise.</li>
<li>Répondez à la question posée avant de proposer autre chose.</li>
<li>Terminez par une action claire : « Souhaitez-vous commander ? ».</li>
</ol>
<p>Une réponse rapide ne doit jamais ressembler à un robot : personnalisez avec le prénom du client.</p>`,
        },
      ],
      quiz: [
        sc(
          "À quoi sert le catalogue de WhatsApp Business ?",
          ["À présenter produits et services dans la conversation", "À chiffrer les appels", "À supprimer les messages", "À gérer la comptabilité"],
          0,
        ),
        sc(
          "Que permettent les étiquettes ?",
          ["Classer les conversations par statut", "Augmenter la taille des images", "Bloquer les appels", "Changer de numéro"],
          0,
        ),
        vf(
          "Il est recommandé d'utiliser un numéro dédié à l'activité plutôt que son numéro personnel.",
          true,
        ),
      ],
    },
    {
      title: "Vendre et fidéliser",
      description: "Conversations de vente, diffusion et paiement.",
      minutes: 40,
      lessons: [
        {
          title: "Conduire une conversation de vente",
          html: `<h3>Du premier message à la commande</h3>
<p>Une bonne conversation commerciale suit des étapes simples.</p>
<ol>
<li><strong>Accueillir</strong> : réponse rapide, ton aimable.</li>
<li><strong>Comprendre</strong> : poser une ou deux questions sur le besoin, le budget, le délai.</li>
<li><strong>Proposer</strong> : une ou deux options, avec photos et prix clairs.</li>
<li><strong>Lever les objections</strong> : livraison, garantie, retour.</li>
<li><strong>Conclure</strong> : récapituler la commande, le montant, l'adresse et le mode de paiement.</li>
<li><strong>Confirmer</strong> : message de remerciement et suivi de livraison.</li>
</ol>
<h3>Bonnes habitudes</h3>
<ul>
<li>Répondez dans un délai court pendant vos horaires affichés.</li>
<li>Utilisez les messages vocaux avec modération.</li>
<li>Gardez une trace écrite des accords de prix.</li>
<li>Ne demandez jamais un code de sécurité ni des informations bancaires complètes dans la discussion.</li>
</ul>
<p>Pour sécuriser le paiement, orientez vers un moyen reconnu, comme un paiement mobile ou un lien de paiement, plutôt que de recevoir des données sensibles par message.</p>`,
        },
        {
          title: "Listes de diffusion, statuts et fidélisation",
          html: `<h3>Les listes de diffusion</h3>
<p>Une <strong>liste de diffusion</strong> permet d'envoyer le même message à plusieurs contacts, qui le reçoivent comme un message individuel. Seuls les contacts qui ont enregistré votre numéro reçoivent le message, et chaque liste est limitée en nombre de destinataires.</p>
<h3>Le consentement avant tout</h3>
<p>N'ajoutez que des personnes qui ont accepté de recevoir vos informations. Les envois non sollicités entraînent des signalements et peuvent conduire au blocage du numéro par la plateforme.</p>
<h3>Statuts et chaînes</h3>
<ul>
<li>Le <strong>statut</strong> disparaît après 24 heures : idéal pour montrer les arrivages, promotions et coulisses.</li>
<li>Les <strong>chaînes</strong> permettent de diffuser des actualités à des abonnés de façon unidirectionnelle.</li>
</ul>
<h3>Fidéliser</h3>
<ol>
<li>Envoyez un message de remerciement après chaque achat.</li>
<li>Demandez un avis ou une photo du produit reçu.</li>
<li>Proposez des offres réservées aux clients de la liste.</li>
</ol>
<p>Limitez la fréquence : un ou deux messages utiles par semaine suffisent.</p>`,
        },
      ],
      quiz: [
        sc(
          "Combien de temps un statut WhatsApp reste-t-il visible ?",
          ["1 heure", "24 heures", "7 jours", "Indéfiniment"],
          1,
        ),
        mc(
          "Quelles bonnes pratiques s'appliquent aux listes de diffusion ?",
          ["Obtenir le consentement des contacts", "Limiter la fréquence des messages", "Ajouter des inconnus sans leur demander", "Proposer des contenus utiles"],
          [0, 1, 3],
        ),
        vf(
          "Il est conseillé de demander les informations bancaires complètes du client dans la discussion.",
          false,
          "Il faut utiliser un moyen de paiement sécurisé plutôt que des données sensibles par message.",
        ),
      ],
    },
    {
      title: "Passer à l'échelle en sécurité",
      description: "Sécurité, limites de l'application et API Business.",
      minutes: 40,
      lessons: [
        {
          title: "Sécuriser son compte et éviter les arnaques",
          html: `<h3>Protéger le compte</h3>
<ul>
<li>Activez la <strong>validation en deux étapes</strong> : un code à six chiffres que vous seul connaissez.</li>
<li>Ne communiquez jamais le code de vérification reçu par SMS : des escrocs l'utilisent pour prendre le contrôle d'un compte.</li>
<li>Vérifiez régulièrement les appareils connectés et déconnectez ceux que vous ne reconnaissez pas.</li>
<li>Faites des sauvegardes des conversations.</li>
</ul>
<h3>Reconnaître les arnaques</h3>
<p>Méfiez-vous des faux acheteurs qui envoient des liens douteux, des demandes de remboursement par un tiers ou des preuves de paiement falsifiées. Vérifiez toujours la réception effective de l'argent avant de livrer.</p>
<h3>Gérer plusieurs personnes</h3>
<p>L'application permet des appareils liés : plusieurs collaborateurs peuvent répondre depuis le même numéro. Définissez des règles de ton et de réponse, ainsi qu'un responsable des cas sensibles.</p>
<p>Informez vos clients que vous ne demanderez jamais de mot de passe ni de code de sécurité.</p>`,
        },
        {
          title: "Application Business ou API : que choisir ?",
          html: `<h3>L'application Business</h3>
<p>Adaptée aux petites équipes, elle est gratuite, simple et permet une relation personnalisée. Ses limites : peu d'automatisation avancée, volume restreint de diffusion et usage sur un nombre réduit d'appareils.</p>
<h3>La plateforme WhatsApp Business API</h3>
<p>Destinée aux entreprises qui traitent beaucoup de conversations, elle s'utilise par l'intermédiaire d'un prestataire agréé. Ses avantages :</p>
<ul>
<li>Intégration au CRM et aux outils de support.</li>
<li>Agents multiples et files d'attente.</li>
<li>Messages <strong>modèles</strong> approuvés pour initier des conversations.</li>
<li>Automatisations et assistants conversationnels.</li>
</ul>
<h3>Le principe de la fenêtre de conversation</h3>
<p>Sur l'API, une entreprise peut répondre librement dans un délai de 24 heures après le dernier message du client. En dehors de cette fenêtre, elle doit utiliser un message modèle préalablement validé. Certains types de conversation sont facturés selon la grille de Meta.</p>
<p>Choisissez l'API lorsque le volume et le besoin d'intégration justifient son coût.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que faut-il faire d'un code de vérification reçu par SMS ?",
          ["Le donner au client qui le demande", "Ne jamais le communiquer", "Le publier en statut", "L'envoyer à un ami"],
          1,
        ),
        sc(
          "Quelle fonction protège le compte avec un code à six chiffres connu de vous seul ?",
          ["La validation en deux étapes", "Le message d'accueil", "Les étiquettes", "Le catalogue"],
          0,
        ),
        sc(
          "Sur l'API, que faut-il utiliser pour écrire en dehors de la fenêtre de 24 heures ?",
          ["Un message modèle approuvé", "Un statut", "Une capture d'écran", "Aucun message possible"],
          0,
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quel outil envoie un message automatique à un nouveau client ?",
      ["Le message d'accueil", "Le statut", "La chaîne", "Le catalogue"],
      0,
    ),
    sc(
      "Pourquoi le consentement est-il essentiel pour une diffusion ?",
      ["Pour éviter signalements et blocages et respecter les personnes", "Pour augmenter le prix", "Pour supprimer le catalogue", "Il n'est jamais nécessaire"],
      0,
    ),
    mc(
      "Que peut-on trouver dans un profil professionnel ?",
      ["Horaires d'ouverture", "Adresse", "Site web", "Mot de passe de la banque"],
      [0, 1, 2],
    ),
    vf(
      "La diffusion WhatsApp atteint aussi les personnes qui n'ont pas enregistré votre numéro.",
      false,
      "Seuls les contacts qui ont enregistré le numéro de l'entreprise reçoivent le message.",
    ),
    sc(
      "Quelle étape de la conversation de vente consiste à récapituler le montant et l'adresse ?",
      ["Accueillir", "Conclure", "Comprendre", "Fidéliser"],
      1,
    ),
    sc(
      "Pour quelle entreprise l'API WhatsApp Business est-elle surtout adaptée ?",
      ["Une entreprise à fort volume de conversations", "Un particulier sans activité", "Aucune entreprise", "Un site sans clients"],
      0,
    ),
    sc(
      "Que faut-il vérifier avant de livrer une commande payée à distance ?",
      ["La réception effective du paiement", "La couleur du statut", "Le nombre de contacts", "Le fond d'écran"],
      0,
    ),
    sc(
      "Quelle fréquence d'envoi aux listes est raisonnable ?",
      ["Un ou deux messages utiles par semaine", "Vingt par jour", "Un toutes les minutes", "Jamais aucun"],
      0,
    ),
  ],
};

const REDACTION_SEO: SeedCourse = {
  title: "Rédaction web et stratégie de contenu orientée SEO",
  subtitle: "Planifiez, écrivez et optimisez des contenus qui répondent aux recherches de votre cible",
  description:
    "Une formation pour apprendre à produire des contenus utiles et bien référencés. Vous verrez comment étudier l'intention de recherche, structurer un article, rédiger pour être lu en ligne et suivre la performance d'un calendrier éditorial.",
  category: "Marketing",
  level: "beginner",
  minutes: 150,
  price: 8500,
  objectives: [
    "Identifier l'intention de recherche derrière une requête",
    "Construire une liste de sujets à partir de mots clés et de questions",
    "Structurer un article avec titres, introduction et conclusion efficaces",
    "Rédiger des phrases courtes et lisibles sur écran",
    "Optimiser balise title, méta-description et maillage interne",
  ],
  requirements: ["Aucun prérequis : avoir un sujet ou une activité à valoriser"],
  modules: [
    {
      title: "Recherche et planification de contenu",
      description: "Intentions de recherche, mots clés et calendrier éditorial.",
      minutes: 50,
      lessons: [
        {
          title: "Intention de recherche et mots clés",
          html: `<h3>Écrire pour répondre à une attente</h3>
<p>Chaque requête cache une <strong>intention</strong>. Un contenu qui ne correspond pas à cette intention sera rarement bien classé, même s'il est bien écrit. On distingue quatre intentions principales :</p>
<ul>
<li><strong>Informationnelle</strong> : comprendre ou apprendre (« comment fonctionne un compte épargne »).</li>
<li><strong>Navigationnelle</strong> : retrouver un site précis.</li>
<li><strong>Transactionnelle</strong> : acheter ou agir (« acheter un ordinateur portable »).</li>
<li><strong>Comparative</strong> : comparer avant de choisir (« meilleur logiciel de facturation »).</li>
</ul>
<h3>Trouver des mots clés</h3>
<ol>
<li>Listez les sujets qui concernent votre cible.</li>
<li>Utilisez les suggestions de la barre de recherche et les questions associées.</li>
<li>Ajoutez des outils d'estimation de volume.</li>
<li>Regardez les pages qui se classent déjà et leur format.</li>
</ol>
<p>Les expressions longues, plus précises et moins concurrentielles, sont souvent plus faciles à positionner pour un site débutant.</p>`,
        },
        {
          title: "Calendrier éditorial et clusters thématiques",
          html: `<h3>Organiser plutôt qu'improviser</h3>
<p>Un <strong>calendrier éditorial</strong> indique pour chaque contenu : sujet, mot clé, format, auteur, date de publication et objectif. Il aide à rester régulier et à répartir les efforts.</p>
<h3>Le principe de cluster</h3>
<p>Un cluster thématique rassemble :</p>
<ul>
<li>Une <strong>page pilier</strong> qui traite un grand sujet de façon complète.</li>
<li>Plusieurs <strong>articles satellites</strong> qui approfondissent des aspects précis.</li>
<li>Des <strong>liens internes</strong> qui relient les satellites au pilier et entre eux.</li>
</ul>
<p>Cette organisation montre aux moteurs que le site couvre un sujet en profondeur.</p>
<h3>Mélanger les formats</h3>
<ol>
<li>Guides complets pour la découverte.</li>
<li>Comparatifs pour la considération.</li>
<li>Pages produits et études de cas pour la décision.</li>
</ol>
<p>Mettez aussi à jour d'anciens contenus : actualiser un article performant est souvent plus rentable que d'en créer un nouveau.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle intention correspond à la requête « acheter un ordinateur portable » ?",
          ["Informationnelle", "Transactionnelle", "Navigationnelle", "Aucune"],
          1,
        ),
        sc(
          "Qu'est-ce qu'une page pilier ?",
          ["Une page qui traite un grand sujet de façon complète", "Une page de mentions légales", "Une page sans texte", "Une page d'erreur"],
          0,
        ),
        vf(
          "Les expressions longues sont souvent moins concurrentielles que les mots clés très généraux.",
          true,
        ),
      ],
    },
    {
      title: "Écrire pour être lu et trouvé",
      description: "Structure, style et optimisation des éléments clés.",
      minutes: 50,
      lessons: [
        {
          title: "Structurer et rédiger pour l'écran",
          html: `<h3>Les lecteurs parcourent avant de lire</h3>
<p>Sur le web, on balaie la page à la recherche de la réponse. Facilitez ce parcours :</p>
<ul>
<li>Une introduction de quelques lignes qui annonce clairement ce que le lecteur va obtenir.</li>
<li>Des <strong>intertitres</strong> descriptifs, hiérarchisés du plus général au plus précis.</li>
<li>Des paragraphes de trois ou quatre lignes.</li>
<li>Des listes pour les étapes ou les critères.</li>
</ul>
<h3>Le principe de la pyramide inversée</h3>
<p>Donnez d'abord l'information essentielle, puis les détails. Un lecteur pressé repart avec la réponse ; un lecteur curieux continue.</p>
<h3>Style</h3>
<ol>
<li>Phrases courtes, une idée par phrase.</li>
<li>Verbes actifs plutôt que tournures passives.</li>
<li>Vocabulaire de votre lecteur, sans jargon inutile.</li>
<li>Exemples concrets et chiffres vérifiables.</li>
</ol>
<p>Relisez à voix haute et supprimez tout ce qui n'apporte rien. Citez vos sources lorsque vous donnez des statistiques.</p>`,
        },
        {
          title: "Optimiser title, méta-description et liens",
          html: `<h3>Les éléments visibles dans les résultats</h3>
<ul>
<li>La <strong>balise title</strong> est le titre cliquable. Placez le mot clé principal au début quand c'est naturel et visez environ 50 à 60 caractères pour éviter la troncature.</li>
<li>La <strong>méta-description</strong> résume la page en 140 à 160 caractères environ. Elle n'est pas un facteur de classement direct, mais elle influence le taux de clic.</li>
<li>L'<strong>URL</strong> doit être courte, lisible et décrire le sujet.</li>
</ul>
<h3>Le corps de la page</h3>
<ol>
<li>Un seul titre H1 par page, cohérent avec le sujet.</li>
<li>Le mot clé et ses variantes apparaissent naturellement, sans répétition forcée.</li>
<li>Les images portent un texte alternatif descriptif.</li>
<li>Des liens internes avec ancres explicites orientent vers les pages liées.</li>
</ol>
<h3>À éviter</h3>
<p>Le bourrage de mots clés, le contenu dupliqué et les textes générés en masse sans valeur ajoutée dégradent l'expérience et peuvent être sanctionnés.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quelle longueur approximative est conseillée pour une balise title ?",
          ["10 caractères", "50 à 60 caractères", "250 caractères", "1 000 caractères"],
          1,
        ),
        sc(
          "Qu'est-ce que la pyramide inversée ?",
          ["Donner l'essentiel d'abord puis les détails", "Placer la conclusion en premier uniquement", "Écrire sans titre", "Cacher la réponse"],
          0,
        ),
        mc(
          "Quelles pratiques sont recommandées ?",
          ["Un seul H1 par page", "Un texte alternatif sur les images", "Répéter le mot clé à chaque ligne", "Des ancres de liens explicites"],
          [0, 1, 3],
        ),
      ],
    },
    {
      title: "Mesurer et améliorer",
      description: "Suivre les résultats et mettre à jour les contenus.",
      minutes: 50,
      lessons: [
        {
          title: "Suivre la performance d'un contenu",
          html: `<h3>Les outils</h3>
<p>La <strong>Google Search Console</strong> indique pour chaque page les impressions, les clics, le taux de clic et la position moyenne, ainsi que les requêtes qui amènent des visiteurs. Un outil d'analytique complète avec le comportement après le clic.</p>
<h3>Les indicateurs</h3>
<ul>
<li><strong>Impressions</strong> : combien de fois la page est apparue dans les résultats.</li>
<li><strong>Clics et CTR</strong> : l'attractivité du titre et de la description.</li>
<li><strong>Position moyenne</strong> : le rang moyen sur les requêtes.</li>
<li><strong>Conversions</strong> : inscriptions, demandes, ventes générées.</li>
</ul>
<h3>Diagnostiquer</h3>
<ol>
<li>Beaucoup d'impressions et peu de clics : retravaillez le titre et la méta-description.</li>
<li>Bonne position mais peu de conversions : améliorez l'appel à l'action ou l'offre.</li>
<li>Position faible : approfondissez le contenu, ajoutez des liens internes.</li>
</ol>
<p>Le référencement demande du temps : comptez plusieurs semaines, voire mois, avant de juger une nouvelle page.</p>`,
        },
        {
          title: "Actualiser et recycler ses contenus",
          html: `<h3>Un contenu n'est jamais fini</h3>
<p>Les informations vieillissent, les concurrents publient, les attentes évoluent. Une revue régulière du catalogue d'articles permet de relancer des pages qui plafonnent.</p>
<h3>Méthode d'actualisation</h3>
<ol>
<li>Repérez les pages dont le trafic baisse ou dont la position est entre 5 et 20.</li>
<li>Comparez-les aux premiers résultats : qu'apportent-ils de plus ?</li>
<li>Mettez à jour chiffres, exemples et captures d'écran.</li>
<li>Complétez avec une section de questions fréquentes.</li>
<li>Modifiez la date de mise à jour de façon honnête.</li>
</ol>
<h3>Recycler</h3>
<ul>
<li>Transformez un guide en série de publications pour les réseaux sociaux.</li>
<li>Faites d'un article une vidéo ou une infographie.</li>
<li>Rassemblez plusieurs articles proches en un guide complet.</li>
</ul>
<p>Ne supprimez pas une page sans réfléchir : redirigez-la vers un contenu équivalent pour conserver sa valeur.</p>`,
        },
      ],
      quiz: [
        sc(
          "Beaucoup d'impressions mais peu de clics suggèrent d'améliorer...",
          ["Le titre et la méta-description", "Le nom de domaine", "La couleur du logo", "Le serveur de messagerie"],
          0,
        ),
        sc(
          "Quel outil indique les requêtes qui amènent des clics depuis Google ?",
          ["La Search Console", "Un traitement de texte", "Un tableur sans données", "Une imprimante"],
          0,
        ),
        vf(
          "Un nouvel article se juge de façon fiable après deux jours.",
          false,
          "Le référencement demande souvent plusieurs semaines avant de produire des résultats stables.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Pourquoi l'intention de recherche est-elle essentielle ?",
      ["Un contenu non aligné avec l'attente est rarement bien classé", "Elle fixe le prix du contenu", "Elle remplace le titre", "Elle supprime la concurrence"],
      0,
    ),
    sc(
      "Quel est le rôle d'un article satellite ?",
      ["Approfondir un aspect précis lié à la page pilier", "Remplacer l'accueil", "Bloquer les robots", "Afficher des publicités"],
      0,
    ),
    mc(
      "Quels formats conviennent à l'étape de considération ?",
      ["Comparatifs", "Études de cas", "Pages d'erreur", "Webinaires"],
      [0, 1, 3],
    ),
    vf(
      "La méta-description est un facteur de classement direct majeur.",
      false,
      "Elle n'est pas un facteur direct, mais elle influence le taux de clic.",
    ),
    sc(
      "Quelle longueur approximative est conseillée pour une méta-description ?",
      ["20 caractères", "140 à 160 caractères", "500 caractères", "2 000 caractères"],
      1,
    ),
    sc(
      "Que faire d'une page très consultée dont les chiffres sont périmés ?",
      ["La mettre à jour", "La supprimer sans redirection", "La laisser sans contrôle", "La copier telle quelle"],
      0,
    ),
    sc(
      "Que désigne le bourrage de mots clés ?",
      ["La répétition excessive et artificielle de mots clés", "Un format de vidéo", "Un outil gratuit", "Un type de lien interne"],
      0,
    ),
    sc(
      "Si une page est en position 8 avec peu de clics, quelle action est prioritaire ?",
      ["Retravailler le titre et enrichir le contenu", "Acheter des abonnés", "Changer d'hébergeur chaque jour", "Supprimer la Search Console"],
      0,
    ),
  ],
};

const COMMUNITY: SeedCourse = {
  title: "Community management : animer et protéger une communauté",
  subtitle: "Planifiez vos contenus, dialoguez avec votre audience et gérez les situations délicates",
  description:
    "Une formation concrète pour devenir community manager ou gérer soi-même les réseaux sociaux d'une entreprise. Elle couvre la stratégie éditoriale, l'animation quotidienne, la modération, la gestion de crise et le reporting.",
  category: "Marketing",
  level: "beginner",
  minutes: 210,
  price: 15000,
  compareAtPrice: 20000,
  objectives: [
    "Définir des objectifs et choisir les réseaux adaptés à la cible",
    "Construire une ligne éditoriale et un calendrier de publication",
    "Animer une communauté et répondre aux messages de façon professionnelle",
    "Gérer les commentaires négatifs et les situations de crise",
    "Produire un reporting avec des indicateurs utiles",
  ],
  requirements: ["Utiliser régulièrement au moins un réseau social", "Aucune expérience professionnelle requise"],
  modules: [
    {
      title: "Stratégie et ligne éditoriale",
      description: "Objectifs, choix des réseaux et planification.",
      minutes: 70,
      lessons: [
        {
          title: "Objectifs, cibles et choix des réseaux",
          html: `<h3>Commencer par les objectifs</h3>
<p>Publier sans but ne mène nulle part. Fixez des objectifs précis, mesurables et limités dans le temps : « gagner 500 abonnés en trois mois » ou « générer 30 demandes de devis par mois ». On distingue notamment la notoriété, l'engagement, la génération de contacts et le service client.</p>
<h3>Connaître sa cible</h3>
<p>Où se trouve votre public et comment utilise-t-il les réseaux ? Un public professionnel se retrouve plutôt sur LinkedIn, un public jeune sur TikTok ou Instagram, une clientèle locale sur Facebook et WhatsApp.</p>
<h3>Choisir peu de réseaux</h3>
<ol>
<li>Sélectionnez deux ou trois plateformes que vous pouvez animer régulièrement.</li>
<li>Adaptez le contenu à chaque réseau plutôt que de copier-coller partout.</li>
<li>Réservez les comptes à votre nom de marque sur les autres, par précaution.</li>
</ol>
<p>Mieux vaut être excellent sur deux réseaux que moyen sur six.</p>`,
        },
        {
          title: "Ligne éditoriale et calendrier de publication",
          html: `<h3>La ligne éditoriale</h3>
<p>Elle définit les thèmes abordés, le ton, le style visuel et les formats. Elle garantit une image cohérente et reconnaissable.</p>
<h3>La règle des piliers</h3>
<ul>
<li><strong>Informer</strong> : conseils, actualités du secteur.</li>
<li><strong>Divertir</strong> : humour, coulisses, tendances.</li>
<li><strong>Engager</strong> : questions, sondages, jeux.</li>
<li><strong>Vendre</strong> : offres, nouveautés, témoignages.</li>
</ul>
<p>Une répartition courante consiste à ne pas dépasser environ un contenu commercial sur cinq, pour ne pas lasser l'audience.</p>
<h3>Planifier</h3>
<ol>
<li>Bâtissez un calendrier mensuel dans un tableur ou un outil dédié.</li>
<li>Prévoyez les temps forts : fêtes, soldes, lancements, journées thématiques.</li>
<li>Préparez les visuels à l'avance et programmez les publications.</li>
<li>Gardez de la place pour l'actualité et les réactions.</li>
</ol>
<p>Testez les jours et les heures de publication avec les statistiques de chaque plateforme.</p>`,
        },
      ],
      quiz: [
        sc(
          "Quel est un objectif correctement formulé ?",
          ["Être plus visible", "Gagner 500 abonnés en trois mois", "Faire du bruit", "Publier beaucoup"],
          1,
        ),
        sc(
          "Combien de réseaux est-il conseillé d'animer au départ ?",
          ["Tous", "Deux ou trois", "Aucun", "Vingt"],
          1,
        ),
        vf(
          "Copier-coller exactement le même contenu sur tous les réseaux est la meilleure pratique.",
          false,
          "Chaque plateforme a ses codes et ses formats ; il faut adapter les contenus.",
        ),
      ],
    },
    {
      title: "Animation et modération",
      description: "Dialoguer avec la communauté et appliquer des règles claires.",
      minutes: 70,
      lessons: [
        {
          title: "Animer et répondre à la communauté",
          html: `<h3>Une relation, pas un panneau d'affichage</h3>
<p>Un réseau social est un espace de conversation. Un community manager répond, relance, remercie et encourage les échanges.</p>
<h3>Bonnes pratiques de réponse</h3>
<ul>
<li>Répondez rapidement : dans les heures qui suivent, au maximum dans la journée.</li>
<li>Appelez la personne par son prénom et reformulez sa question.</li>
<li>Gardez un ton cohérent avec la marque : chaleureux, professionnel ou décalé.</li>
<li>Dirigez vers un message privé pour les informations personnelles.</li>
</ul>
<h3>Stimuler l'engagement</h3>
<ol>
<li>Posez des questions simples en fin de publication.</li>
<li>Organisez des sondages et des sessions de questions-réponses en direct.</li>
<li>Mettez en avant les contenus créés par les clients, avec leur autorisation.</li>
<li>Lancez des jeux concours conformes aux règles de la plateforme et à la loi.</li>
</ol>
<p>Créez une bibliothèque de réponses types, à personnaliser à chaque fois, pour gagner du temps sans perdre en humanité.</p>`,
        },
        {
          title: "Modération et charte d'utilisation",
          html: `<h3>Définir des règles claires</h3>
<p>Une <strong>charte de modération</strong> précise ce qui est accepté et ce qui ne l'est pas : insultes, propos discriminatoires, spam, publicité non sollicitée, données personnelles. Rendez-la accessible dans la description du groupe ou de la page.</p>
<h3>Que faire d'un commentaire ?</h3>
<ul>
<li><strong>Critique argumentée</strong> : on la garde et on répond avec respect.</li>
<li><strong>Question légitime</strong> : on répond ou on oriente vers le service concerné.</li>
<li><strong>Insulte, haine, spam</strong> : on masque ou on supprime, et on bloque si nécessaire.</li>
<li><strong>Information personnelle</strong> : on supprime immédiatement pour protéger la personne.</li>
</ul>
<h3>Ne pas tout supprimer</h3>
<p>Effacer systématiquement les critiques légitimes nuit à la crédibilité. Une réponse calme, publique et constructive montre que l'entreprise écoute.</p>
<h3>Protéger l'équipe</h3>
<p>Partagez la charge de modération, prévoyez des pauses et des procédures d'escalade pour les contenus choquants ou les menaces.</p>`,
        },
      ],
      quiz: [
        sc(
          "Que faire d'une critique argumentée et polie ?",
          ["La supprimer toujours", "La garder et y répondre avec respect", "Bloquer la page", "L'ignorer définitivement"],
          1,
        ),
        sc(
          "Que contient une charte de modération ?",
          ["Les règles de ce qui est accepté ou non", "Le prix des produits", "Le plan du site", "La liste des abonnés"],
          0,
        ),
        mc(
          "Quels contenus justifient en général une suppression ?",
          ["Les insultes", "Le spam", "Les données personnelles d'un tiers", "Une question légitime"],
          [0, 1, 2],
        ),
      ],
    },
    {
      title: "Crise, mesure et reporting",
      description: "Gérer une crise et rendre compte des résultats.",
      minutes: 70,
      lessons: [
        {
          title: "Gérer un bad buzz",
          html: `<h3>Reconnaître une crise</h3>
<p>Une crise survient lorsque des critiques massives, rapides et souvent émotionnelles se propagent : erreur de communication, défaut produit, comportement d'un employé. La rapidité de réaction compte.</p>
<h3>Procédure de base</h3>
<ol>
<li><strong>Observer</strong> : mesurer l'ampleur, identifier l'origine et les faits.</li>
<li><strong>Alerter</strong> la direction et réunir une cellule de décision.</li>
<li><strong>Suspendre</strong> les publications programmées qui pourraient être mal perçues.</li>
<li><strong>Répondre</strong> publiquement avec transparence : reconnaître le problème, présenter les mesures et un point de contact.</li>
<li><strong>Suivre</strong> les réactions et publier des mises à jour.</li>
<li><strong>Tirer les leçons</strong> après la crise.</li>
</ol>
<h3>Ce qu'il faut éviter</h3>
<ul>
<li>Nier des faits avérés.</li>
<li>Supprimer massivement les commentaires.</li>
<li>Répondre sur le ton de la polémique.</li>
<li>Se taire trop longtemps.</li>
</ul>
<p>Préparez des scénarios et des réponses types avant d'en avoir besoin.</p>`,
        },
        {
          title: "Indicateurs et reporting",
          html: `<h3>Mesurer ce qui compte</h3>
<p>Les indicateurs doivent correspondre aux objectifs :</p>
<ul>
<li><strong>Audience</strong> : nombre d'abonnés et croissance.</li>
<li><strong>Portée et impressions</strong> : combien de personnes voient les contenus.</li>
<li><strong>Engagement</strong> : j'aime, commentaires, partages, enregistrements, divisés par la portée ou les abonnés.</li>
<li><strong>Trafic</strong> : clics vers le site ou la boutique.</li>
<li><strong>Conversions</strong> : contacts, commandes, rendez-vous.</li>
<li><strong>Satisfaction</strong> : temps de réponse, sentiment des commentaires.</li>
</ul>
<h3>Indicateurs de vanité</h3>
<p>Le nombre d'abonnés seul ne prouve rien : il faut le lier à l'engagement et aux résultats commerciaux.</p>
<h3>Rédiger un rapport mensuel</h3>
<ol>
<li>Rappelez les objectifs.</li>
<li>Présentez cinq à huit indicateurs, avec l'évolution par rapport au mois précédent.</li>
<li>Mettez en avant les meilleures et les moins bonnes publications.</li>
<li>Expliquez les causes probables.</li>
<li>Proposez des actions pour le mois suivant.</li>
</ol>`,
        },
      ],
      quiz: [
        sc(
          "Quelle est la première étape face à une crise ?",
          ["Supprimer tous les commentaires", "Observer l'ampleur et les faits", "Nier les faits", "Ne rien faire"],
          1,
        ),
        sc(
          "Pourquoi le nombre d'abonnés seul est-il un indicateur insuffisant ?",
          ["Il ne dit rien de l'engagement ni des résultats commerciaux", "Il est illégal", "Il change chaque année", "Il est toujours faux"],
          0,
        ),
        vf(
          "Supprimer massivement les commentaires critiques est une bonne méthode de gestion de crise.",
          false,
          "Cela aggrave souvent la défiance ; mieux vaut répondre avec transparence.",
        ),
      ],
    },
  ],
  exam: [
    sc(
      "Quel est l'intérêt d'une ligne éditoriale ?",
      ["Assurer une image cohérente et reconnaissable", "Augmenter les prix", "Supprimer les commentaires", "Éviter tout calendrier"],
      0,
    ),
    sc(
      "Quelle proportion approximative de contenus commerciaux évite de lasser l'audience ?",
      ["Environ un contenu sur cinq", "Tous les contenus", "Aucun jamais", "Quatre sur cinq"],
      0,
    ),
    mc(
      "Quels éléments améliorent l'engagement ?",
      ["Poser des questions", "Faire des sondages", "Ignorer les commentaires", "Mettre en avant les contenus clients avec autorisation"],
      [0, 1, 3],
    ),
    vf(
      "Répondre rapidement aux messages contribue à une bonne image de marque.",
      true,
    ),
    sc(
      "Où rediriger la discussion lorsqu'il faut échanger des informations personnelles ?",
      ["En message privé", "Dans un commentaire public", "Sur un statut", "Dans la photo de profil"],
      0,
    ),
    sc(
      "Que faire d'une insulte dans les commentaires ?",
      ["La masquer ou la supprimer selon la charte", "La répéter", "L'épingler", "La partager"],
      0,
    ),
    sc(
      "Quel élément doit figurer dans un rapport mensuel ?",
      ["Les indicateurs et les actions proposées", "Les mots de passe", "Des données personnelles de clients", "Rien"],
      0,
    ),
    sc(
      "Comment mesurer l'engagement ?",
      ["Interactions divisées par la portée ou les abonnés", "Nombre de pages du site", "Prix moyen du panier uniquement", "Poids des images"],
      0,
    ),
  ],
};

export const MKT_1_COURSES: SeedCourse[] = [
  SEO_TECHNIQUE,
  GOOGLE_ADS,
  META_ADS,
  TIKTOK,
  EMAILING,
  INFLUENCE,
  GA4,
  AUTOMATION,
  WHATSAPP,
  REDACTION_SEO,
  COMMUNITY,
];
