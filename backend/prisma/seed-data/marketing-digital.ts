import { vf, type SeedCourse } from "./types";

export const MARKETING_DIGITAL: SeedCourse = {
  title: "Marketing digital : les bases",
  subtitle:
    "Cibler, attirer et convertir vos clients en ligne, puis mesurer et optimiser vos actions",
  description:
    "Une formation d'initiation pour toute personne qui doit promouvoir une activité sur internet. Vous apprendrez à définir votre cible et votre proposition de valeur, à choisir les bons canaux (réseaux sociaux, e-mailing, SEO, publicité en ligne), à créer du contenu utile, puis à suivre vos indicateurs pour améliorer vos résultats.",
  category: "Marketing",
  level: "beginner",
  minutes: 240,
  modules: [
    {
      title: "Comprendre sa cible et sa proposition de valeur",
      description:
        "Définir à qui l'on s'adresse, ce que l'on promet et comment le client avance vers l'achat.",
      minutes: 80,
      lessons: [
        {
          title: "Le persona : donner un visage à sa cible",
          html: `<h3>Pourquoi définir une cible</h3>
<p>Une entreprise qui s'adresse à tout le monde ne parle à personne. Le marketing digital permet de cibler finement, à condition de savoir qui l'on veut atteindre.</p>
<h3>Qu'est-ce qu'un persona ?</h3>
<p>Un persona est un portrait fictif mais réaliste du client type, construit à partir de données réelles : entretiens, enquêtes, statistiques du site, questions reçues par le service client.</p>
<h3>Les éléments à décrire</h3>
<ul>
<li><strong>Profil</strong> : âge, métier, lieu de vie, équipements utilisés.</li>
<li><strong>Objectifs</strong> : ce qu'il cherche à accomplir.</li>
<li><strong>Freins et problèmes</strong> : ce qui l'empêche d'acheter ou le frustre.</li>
<li><strong>Habitudes en ligne</strong> : réseaux fréquentés, moteurs de recherche, médias suivis.</li>
</ul>
<p>Une entreprise peut avoir deux ou trois personas, rarement plus. Donnez-leur un prénom pour qu'ils restent concrets dans l'équipe.</p>
<blockquote>Un persona se fonde sur des données, pas sur des intuitions ou des stéréotypes.</blockquote>`,
        },
        {
          title: "La proposition de valeur",
          html: `<h3>Ce qui vous rend choisissable</h3>
<p>La proposition de valeur est la promesse claire de ce que le client obtient en choisissant votre offre, et de la raison pour laquelle il vous préférerait à un concurrent.</p>
<h3>Une formule simple</h3>
<p>Pour <strong>[cible]</strong> qui a <strong>[problème]</strong>, notre <strong>[offre]</strong> permet de <strong>[bénéfice principal]</strong>, contrairement à <strong>[alternative]</strong>.</p>
<h3>Bénéfices et caractéristiques</h3>
<ul>
<li>Une <strong>caractéristique</strong> décrit le produit : « batterie de 5 000 mAh ».</li>
<li>Un <strong>bénéfice</strong> décrit ce que le client y gagne : « deux jours d'autonomie sans recharger ».</li>
</ul>
<p>Le client achète d'abord un bénéfice. Mettez-le en avant dans vos titres, vos publicités et vos pages de vente.</p>
<h3>Le test</h3>
<ol>
<li>Peut-on la comprendre en cinq secondes ?</li>
<li>Est-elle différente de celle des concurrents ?</li>
<li>Est-elle vérifiable et tenue en pratique ?</li>
</ol>`,
        },
        {
          title: "Le parcours client et l'entonnoir",
          html: `<h3>De l'inconnu au client fidèle</h3>
<p>Le parcours client décrit les étapes par lesquelles passe une personne avant et après l'achat. On le représente souvent par un entonnoir, car à chaque étape une partie des personnes disparaît.</p>
<h3>Les étapes classiques</h3>
<ol>
<li><strong>Découverte</strong> (notoriété) : la personne découvre votre marque.</li>
<li><strong>Considération</strong> : elle compare, se renseigne, lit des avis.</li>
<li><strong>Décision</strong> : elle achète ou s'inscrit.</li>
<li><strong>Fidélisation</strong> : elle rachète et recommande.</li>
</ol>
<h3>Adapter le message à l'étape</h3>
<ul>
<li>Découverte : contenus éducatifs, vidéos, articles.</li>
<li>Considération : comparatifs, études de cas, démonstrations.</li>
<li>Décision : offre claire, garanties, paiement simple.</li>
<li>Fidélisation : e-mails de suivi, programme de fidélité, assistance.</li>
</ul>
<p>Demander l'achat à quelqu'un qui découvre à peine votre marque fait fuir. Un message adapté à l'étape fait avancer.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Qu'est-ce qu'un persona ?",
          options: [
            { label: "Un client réel qui a signé un contrat" },
            {
              label: "Un portrait fictif du client type, fondé sur des données réelles",
              correct: true,
            },
            { label: "Un logiciel de publicité" },
            { label: "Un concurrent direct" },
          ],
        },
        {
          statement: "Laquelle de ces phrases exprime un bénéfice plutôt qu'une caractéristique ?",
          options: [
            { label: "Écran de 6,5 pouces" },
            { label: "Processeur à huit coeurs" },
            { label: "Vous gagnez une heure par jour sur vos démarches", correct: true },
            { label: "Disponible en trois couleurs" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Quels éléments décrit-on dans un persona ? (plusieurs réponses)",
          options: [
            { label: "Ses objectifs", correct: true },
            { label: "Ses freins et problèmes", correct: true },
            { label: "Ses habitudes en ligne", correct: true },
            { label: "Le chiffre d'affaires de l'entreprise" },
          ],
        },
        vf(
          "Dans un entonnoir de conversion, tout le monde passe de l'étape de découverte à l'achat.",
          false,
          "À chaque étape, une partie des personnes quitte le parcours.",
        ),
      ],
    },
    {
      title: "Canaux et création de contenu",
      description:
        "Choisir les canaux adaptés (réseaux sociaux, e-mailing, SEO, publicité) et produire du contenu utile.",
      minutes: 90,
      lessons: [
        {
          title: "Réseaux sociaux et e-mailing",
          html: `<h3>Les réseaux sociaux</h3>
<p>Chaque réseau a son public et ses usages. Choisissez-les selon votre persona, pas selon la mode : un service aux entreprises sera souvent plus pertinent sur LinkedIn, un produit visuel sur Instagram ou TikTok.</p>
<ul>
<li>Publiez régulièrement, mieux vaut peu de publications de qualité qu'un flux irrégulier.</li>
<li>Répondez aux commentaires et aux messages.</li>
<li>Alternez contenus utiles, coulisses, témoignages et offres.</li>
</ul>
<h3>L'e-mailing</h3>
<p>L'e-mail reste un canal très rentable, car vous parlez à des personnes qui vous ont donné leur adresse.</p>
<ol>
<li>Obtenez un <strong>consentement</strong> clair (règlement européen RGPD) et prévoyez un lien de désinscription.</li>
<li>Segmentez votre liste selon les intérêts ou le comportement.</li>
<li>Soignez l'objet, qui détermine l'ouverture.</li>
<li>Proposez une seule action principale par message.</li>
</ol>`,
        },
        {
          title: "Référencement SEO et publicité en ligne",
          html: `<h3>Le SEO, un trafic gratuit mais lent</h3>
<p>Le SEO (Search Engine Optimization) regroupe les actions qui améliorent la position de votre site dans les résultats naturels des moteurs de recherche. Il ne s'achète pas.</p>
<ul>
<li><strong>Contenu</strong> : répondre précisément à ce que les internautes recherchent (mots-clés, questions).</li>
<li><strong>Technique</strong> : site rapide, adapté au mobile, bien structuré.</li>
<li><strong>Popularité</strong> : des liens depuis d'autres sites de qualité.</li>
</ul>
<p>Les résultats demandent souvent plusieurs mois.</p>
<h3>La publicité en ligne</h3>
<p>Le SEA (Search Engine Advertising) place des annonces payantes dans les moteurs ; on paie généralement au clic (CPC). La publicité sociale (Facebook, Instagram, LinkedIn) cible selon l'âge, la zone ou les centres d'intérêt.</p>
<blockquote>Le SEO est un investissement qui s'accumule ; la publicité donne des résultats immédiats mais s'arrête quand le budget s'arrête.</blockquote>`,
        },
        {
          title: "Créer du contenu utile",
          html: `<h3>Le marketing de contenu</h3>
<p>Plutôt que d'interrompre les gens avec de la publicité, le marketing de contenu attire en apportant une aide : articles, vidéos, guides, newsletters, podcasts. La confiance se construit avant la vente.</p>
<h3>Une méthode en quatre temps</h3>
<ol>
<li><strong>Écouter</strong> : listez les questions fréquentes de vos clients et prospects.</li>
<li><strong>Planifier</strong> : un calendrier éditorial précise sujets, formats, dates et canaux.</li>
<li><strong>Produire</strong> : un titre clair, une promesse tenue, un appel à l'action final.</li>
<li><strong>Recycler</strong> : un article peut devenir un post, une vidéo courte et un e-mail.</li>
</ol>
<h3>Les critères d'un bon contenu</h3>
<ul>
<li>Utile pour le persona, pas seulement flatteur pour l'entreprise.</li>
<li>Exact et sourcé quand il avance des chiffres.</li>
<li>Terminé par une action : s'abonner, télécharger, demander un devis.</li>
</ul>`,
        },
      ],
      quiz: [
        {
          statement: "Que signifie SEO ?",
          options: [
            {
              label: "Search Engine Optimization : l'optimisation pour les moteurs de recherche",
              correct: true,
            },
            { label: "Social Email Offer" },
            { label: "Sales Entry Order" },
            { label: "Site Edition Online" },
          ],
        },
        {
          statement:
            "En publicité sur moteur de recherche (SEA), comment paie-t-on le plus souvent ?",
          options: [
            { label: "Au nombre d'employés de l'entreprise" },
            { label: "Une somme fixe annuelle, sans lien avec les résultats" },
            { label: "Au clic sur l'annonce", correct: true },
            { label: "Uniquement si le client rachète" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Quelles pratiques sont recommandées en e-mailing ? (plusieurs réponses)",
          options: [
            { label: "Obtenir le consentement des destinataires", correct: true },
            { label: "Prévoir un lien de désinscription", correct: true },
            { label: "Acheter des listes d'adresses sans l'accord des personnes" },
            { label: "Segmenter la liste selon les intérêts", correct: true },
          ],
        },
        vf(
          "Le SEO consiste à payer pour apparaître en tête des résultats de recherche.",
          false,
          "Le SEO concerne les résultats naturels ; payer des annonces relève du SEA.",
        ),
      ],
    },
    {
      title: "Mesurer la performance et optimiser",
      description:
        "Suivre les bons indicateurs, calculer conversion et coût d'acquisition, puis améliorer par les tests.",
      minutes: 70,
      lessons: [
        {
          title: "Choisir ses KPI",
          html: `<h3>Mesurer pour décider</h3>
<p>Un KPI (indicateur clé de performance) est une mesure liée à un objectif. Sans objectif, un chiffre n'est qu'une information. Commencez par l'objectif (par exemple obtenir 100 demandes de devis par mois), puis choisissez les indicateurs qui le suivent.</p>
<h3>Exemples de KPI selon l'étape</h3>
<ul>
<li><strong>Audience</strong> : visiteurs, impressions, abonnés.</li>
<li><strong>Engagement</strong> : taux d'ouverture et taux de clics d'un e-mail, durée de visite, partages.</li>
<li><strong>Conversion</strong> : inscriptions, demandes de devis, ventes.</li>
<li><strong>Rentabilité</strong> : coût d'acquisition, retour sur investissement.</li>
</ul>
<h3>Attention aux indicateurs de vanité</h3>
<p>Le nombre d'abonnés ou de mentions « j'aime » flatte, mais ne dit pas si l'entreprise gagne de l'argent. Privilégiez les indicateurs qui mènent à une décision.</p>
<p>Des outils comme Google Analytics permettent de suivre le trafic et les conversions d'un site.</p>`,
        },
        {
          title: "Taux de conversion et coût d'acquisition",
          html: `<h3>Le taux de conversion</h3>
<p>Il mesure la part des visiteurs qui réalisent l'action souhaitée.</p>
<blockquote>Taux de conversion = (nombre de conversions / nombre de visiteurs) x 100</blockquote>
<p>Exemple : 40 ventes pour 2 000 visiteurs donnent 40 / 2 000 x 100 = <strong>2 %</strong>.</p>
<h3>Le coût d'acquisition client (CAC)</h3>
<p>Il indique combien coûte l'obtention d'un nouveau client.</p>
<blockquote>CAC = dépenses marketing et commerciales / nombre de nouveaux clients</blockquote>
<p>Exemple : 1 500 euros dépensés pour 30 nouveaux clients donnent un CAC de <strong>50 euros</strong>.</p>
<h3>Les comparer à la valeur du client</h3>
<p>Un CAC de 50 euros est sain si un client rapporte 200 euros de marge, mais ruineux s'il n'en rapporte que 30. Le <strong>retour sur investissement</strong> se calcule ainsi : (gain - coût) / coût.</p>
<p>Un CAC et un taux de conversion se comparent canal par canal, pour déplacer le budget vers ce qui fonctionne.</p>`,
        },
        {
          title: "Optimiser par les tests",
          html: `<h3>Améliorer en continu</h3>
<p>Le marketing digital permet d'essayer, de mesurer et de corriger rapidement. La méthode la plus courante est le test A/B : on compare deux versions d'un élément en les montrant chacune à une partie de l'audience.</p>
<h3>Les règles d'un bon test</h3>
<ol>
<li><strong>Une seule variable à la fois</strong> : l'objet d'un e-mail, ou la couleur du bouton, mais pas les deux.</li>
<li><strong>Une hypothèse claire</strong> : « un titre avec un chiffre obtiendra plus de clics ».</li>
<li><strong>Un échantillon suffisant</strong> et une durée assez longue pour ne pas conclure sur un coup de chance.</li>
<li><strong>Un indicateur d'évaluation</strong> défini avant le test.</li>
</ol>
<h3>Que tester ?</h3>
<ul>
<li>Objets d'e-mails et titres d'annonces.</li>
<li>Appels à l'action et formulaires plus courts.</li>
<li>Pages d'atterrissage et visuels.</li>
</ul>
<p>Notez chaque test et son résultat : l'apprentissage s'accumule.</p>`,
        },
      ],
      quiz: [
        {
          statement:
            "40 ventes ont été réalisées pour 2 000 visiteurs. Quel est le taux de conversion ?",
          options: [
            { label: "0,2 %" },
            { label: "2 %", correct: true },
            { label: "20 %" },
            { label: "40 %" },
          ],
          explanation: "40 / 2 000 x 100 = 2 %.",
        },
        {
          statement: "Comment calcule-t-on le coût d'acquisition client (CAC) ?",
          options: [
            { label: "Chiffre d'affaires divisé par le nombre de visiteurs" },
            {
              label:
                "Dépenses marketing et commerciales divisées par le nombre de nouveaux clients",
              correct: true,
            },
            { label: "Nombre de clics multiplié par le prix de l'annonce" },
            { label: "Marge divisée par le nombre d'abonnés" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement:
            "Quels éléments sont des bonnes pratiques d'un test A/B ? (plusieurs réponses)",
          options: [
            { label: "Ne changer qu'une variable à la fois", correct: true },
            { label: "Définir l'indicateur d'évaluation avant le test", correct: true },
            { label: "Conclure après une dizaine de visites" },
            { label: "Formuler une hypothèse claire", correct: true },
          ],
        },
        vf(
          "Le nombre d'abonnés est toujours le meilleur indicateur de rentabilité.",
          false,
          "C'est souvent un indicateur de vanité : il ne dit pas si l'entreprise gagne de l'argent.",
        ),
      ],
    },
  ],
  exam: [
    {
      statement: "Quel est l'intérêt principal de définir un persona ?",
      options: [
        { label: "Remplacer toute étude de marché" },
        { label: "Adapter les messages et les canaux à la cible réelle", correct: true },
        { label: "Augmenter automatiquement le trafic" },
        { label: "Éviter de publier du contenu" },
      ],
    },
    {
      statement:
        "À quelle étape du parcours client propose-t-on de préférence des comparatifs et des études de cas ?",
      options: [
        { label: "La découverte" },
        { label: "La fidélisation" },
        { label: "La considération", correct: true },
        { label: "Aucune" },
      ],
    },
    vf(
      "Un bénéfice décrit ce que le client gagne, tandis qu'une caractéristique décrit le produit.",
      true,
    ),
    {
      statement:
        "Pour un service destiné aux entreprises, quel réseau social est souvent le plus pertinent ?",
      options: [
        { label: "LinkedIn", correct: true },
        { label: "Aucun réseau social n'est utile" },
        { label: "Toujours TikTok" },
        { label: "Uniquement les forums de jeux" },
      ],
    },
    {
      kind: "MULTIPLE_CHOICE",
      statement: "Quels leviers relèvent du SEO ? (plusieurs réponses)",
      options: [
        { label: "Un contenu qui répond aux recherches des internautes", correct: true },
        { label: "Un site rapide et adapté au mobile", correct: true },
        { label: "L'achat d'annonces payées au clic" },
        { label: "Des liens depuis d'autres sites de qualité", correct: true },
      ],
    },
    {
      statement: "Quelle phrase est exacte au sujet du SEO et de la publicité en ligne ?",
      options: [
        { label: "Les deux donnent des résultats instantanés et durables" },
        {
          label: "Le SEO s'accumule dans le temps, la publicité s'arrête avec le budget",
          correct: true,
        },
        { label: "La publicité en ligne ne peut pas être ciblée" },
        { label: "Le SEO s'achète directement aux moteurs de recherche" },
      ],
    },
    {
      statement:
        "Une campagne a coûté 1 500 euros et a permis d'obtenir 30 nouveaux clients. Quel est le CAC ?",
      options: [
        { label: "5 euros" },
        { label: "30 euros" },
        { label: "45 euros" },
        { label: "50 euros", correct: true },
      ],
      explanation: "1 500 / 30 = 50 euros.",
    },
    {
      statement: "Pourquoi ne faut-il tester qu'une seule variable à la fois dans un test A/B ?",
      options: [
        { label: "Pour savoir quel changement explique la différence de résultat", correct: true },
        { label: "Parce que les outils ne gèrent pas plus d'une variable" },
        { label: "Pour réduire le nombre de visiteurs" },
        { label: "Parce que cela coûte moins cher en publicité" },
      ],
    },
    vf(
      "Un e-mail commercial doit proposer un lien de désinscription et reposer sur un consentement clair.",
      true,
    ),
  ],
};
