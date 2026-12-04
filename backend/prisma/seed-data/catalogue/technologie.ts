import { vf, type SeedCourse, type SeedQuestion } from "../types";

/** Question à choix unique : `correct` est l'indice de la bonne réponse. */
const q = (statement: string, options: string[], correct: number, explanation?: string): SeedQuestion => ({
  statement,
  options: options.map((label, i) => (i === correct ? { label, correct: true } : { label })),
  explanation,
});

/** Question à choix unique dont la bonne réponse (donnée en premier) est replacée à une position variable. */
const qa = (statement: string, options: string[], _first: number, explanation?: string): SeedQuestion => {
  const [good, ...rest] = options;
  const pos = (statement.length % (rest.length + 1) || 2) % options.length;
  const ordered = [...rest];
  ordered.splice(pos, 0, good as string);
  return q(statement, ordered, pos, explanation);
};

/** Question à choix multiples : `correct` liste les indices des bonnes réponses. */
const mq = (statement: string, options: string[], correct: number[], explanation?: string): SeedQuestion => ({
  kind: "MULTIPLE_CHOICE",
  statement,
  options: options.map((label, i) => (correct.includes(i) ? { label, correct: true } : { label })),
  explanation,
});

export const TECHNOLOGIE_COURSES: SeedCourse[] = [
  {
    title: "HTML et CSS pour débutants : créer sa première page web",
    subtitle: "Structurer, mettre en forme et publier une page web propre, sans aucun prérequis",
    description:
      "Découvrez comment fonctionne une page web et construisez la vôtre pas à pas : structure HTML, textes, liens, images, listes, tableaux, formulaires, puis mise en forme avec CSS et mise en page flexible. Une formation très concrète, avec des exemples que vous pouvez recopier et modifier.",
    category: "Développement web",
    level: "beginner",
    minutes: 240,
    price: 0,
    objectives: [
      "Structurer une page avec les balises HTML essentielles",
      "Insérer des titres, liens, images, listes et tableaux",
      "Construire un formulaire accessible avec des étiquettes",
      "Appliquer des styles avec les sélecteurs et propriétés CSS",
      "Comprendre le modèle de boîte pour maîtriser les espaces",
      "Aligner des éléments avec Flexbox",
    ],
    requirements: ["Savoir utiliser un ordinateur et un navigateur", "Un éditeur de texte (le Bloc-notes suffit)"],
    modules: [
      {
        title: "Les bases du HTML",
        description: "Comprendre la structure d'un document HTML et ses balises de contenu.",
        minutes: 80,
        lessons: [
          {
            title: "Structure d'une page HTML",
            html: `<h3>Un document en deux parties</h3>
<p>HTML (HyperText Markup Language) est le langage qui décrit le <strong>contenu et la structure</strong> d'une page web. Il utilise des <strong>balises</strong> : une balise ouvrante, un contenu, une balise fermante.</p>
<h3>Le squelette minimal</h3>
<ol>
<li>La déclaration <strong>&lt;!DOCTYPE html&gt;</strong> indique au navigateur qu'il s'agit de HTML5.</li>
<li>L'élément <strong>&lt;html lang="fr"&gt;</strong> englobe toute la page et précise la langue.</li>
<li>L'élément <strong>&lt;head&gt;</strong> contient les informations non affichées : titre de l'onglet (&lt;title&gt;), encodage (&lt;meta charset="utf-8"&gt;), liens vers les feuilles de style.</li>
<li>L'élément <strong>&lt;body&gt;</strong> contient tout ce que l'utilisateur voit.</li>
</ol>
<p>Enregistrez le fichier avec l'extension <strong>.html</strong> (par exemple index.html) puis ouvrez-le dans votre navigateur : la page s'affiche.</p>
<blockquote>Astuce : indentez votre code pour qu'il reste lisible, le navigateur, lui, ignore les espaces en trop.</blockquote>`,
          },
          {
            title: "Titres, paragraphes, liens et images",
            html: `<h3>Structurer le texte</h3>
<p>Les titres vont de <strong>h1</strong> (le plus important) à <strong>h6</strong>. Une page ne devrait contenir qu'un seul h1, qui résume son sujet. Les paragraphes s'écrivent avec la balise <strong>p</strong>. Pour mettre en valeur, utilisez <strong>strong</strong> (importance forte) et <strong>em</strong> (emphase).</p>
<h3>Les liens</h3>
<p>La balise <strong>a</strong> crée un lien grâce à l'attribut <strong>href</strong> : &lt;a href="contact.html"&gt;Nous contacter&lt;/a&gt;. Le texte du lien doit être explicite : évitez « cliquez ici ».</p>
<h3>Les images</h3>
<p>La balise <strong>img</strong> n'a pas de balise fermante. Elle exige deux attributs : <strong>src</strong> (le chemin du fichier) et <strong>alt</strong> (un texte alternatif décrivant l'image).</p>
<ul>
<li>L'attribut alt aide les personnes qui utilisent un lecteur d'écran.</li>
<li>Il s'affiche aussi si l'image ne charge pas.</li>
<li>Il aide le référencement dans les moteurs de recherche.</li>
</ul>`,
          },
        ],
        quiz: [
          {
            statement: "Quelle balise contient tout ce que l'utilisateur voit à l'écran ?",
            options: [
              { label: "head" },
              { label: "body", correct: true },
              { label: "title" },
              { label: "meta" },
            ],
            explanation: "Le contenu visible est placé dans body ; head contient les informations techniques.",
          },
          {
            kind: "MULTIPLE_CHOICE",
            statement: "Quels attributs sont indispensables pour une image bien construite ? (plusieurs réponses)",
            options: [
              { label: "src", correct: true },
              { label: "href" },
              { label: "alt", correct: true },
              { label: "lang" },
            ],
          },
          vf("Une page devrait idéalement contenir un seul titre de niveau h1.", true),
        ],
      },
      {
        title: "Listes, tableaux et formulaires",
        description: "Présenter des données et recueillir des informations auprès des visiteurs.",
        minutes: 80,
        lessons: [
          {
            title: "Listes et tableaux",
            html: `<h3>Les listes</h3>
<p>Une liste <strong>non ordonnée</strong> (ul) affiche des puces ; une liste <strong>ordonnée</strong> (ol) numérote les éléments, ce qui convient aux étapes d'une procédure. Chaque élément est écrit avec la balise <strong>li</strong>.</p>
<h3>Les tableaux</h3>
<p>Un tableau sert à présenter des <strong>données</strong>, pas à organiser la mise en page. Ses balises principales :</p>
<ul>
<li><strong>table</strong> : le tableau entier ;</li>
<li><strong>tr</strong> : une ligne ;</li>
<li><strong>th</strong> : une cellule d'en-tête ;</li>
<li><strong>td</strong> : une cellule de données ;</li>
<li><strong>thead</strong>, <strong>tbody</strong>, <strong>tfoot</strong> : les zones d'en-tête, de corps et de pied.</li>
</ul>
<p>Les cellules d'en-tête th sont importantes pour l'accessibilité : elles permettent aux lecteurs d'écran d'annoncer à quelle colonne appartient chaque valeur. L'attribut <strong>colspan</strong> fusionne des cellules horizontalement, <strong>rowspan</strong> verticalement.</p>`,
          },
          {
            title: "Les formulaires",
            html: `<h3>Collecter des informations</h3>
<p>La balise <strong>form</strong> regroupe des champs. Son attribut <strong>action</strong> indique l'adresse qui reçoit les données, et <strong>method</strong> la manière de les envoyer (GET ou POST).</p>
<h3>Les champs courants</h3>
<ul>
<li><strong>input type="text"</strong> pour un texte court, <strong>type="email"</strong>, <strong>type="password"</strong>, <strong>type="number"</strong>, <strong>type="checkbox"</strong>, <strong>type="radio"</strong>.</li>
<li><strong>textarea</strong> pour un texte long.</li>
<li><strong>select</strong> avec des <strong>option</strong> pour une liste déroulante.</li>
<li><strong>button type="submit"</strong> pour envoyer le formulaire.</li>
</ul>
<h3>Étiquettes et validation</h3>
<p>Chaque champ doit avoir une balise <strong>label</strong> liée par l'attribut <strong>for</strong>, égal à l'<strong>id</strong> du champ : cliquer sur le texte active alors le champ. L'attribut <strong>required</strong> rend un champ obligatoire, et l'attribut <strong>name</strong> donne le nom sous lequel la valeur est transmise.</p>`,
          },
        ],
        quiz: [
          {
            statement: "Quelle balise crée une liste numérotée ?",
            options: [
              { label: "ul" },
              { label: "li" },
              { label: "dl" },
              { label: "ol", correct: true },
            ],
          },
          vf(
            "Les tableaux HTML sont faits pour organiser la mise en page générale du site.",
            false,
            "Ils servent à présenter des données ; la mise en page relève du CSS.",
          ),
          {
            statement: "Comment relier une étiquette label à son champ de formulaire ?",
            options: [
              { label: "L'attribut for du label égal à l'id du champ", correct: true },
              { label: "L'attribut name du label égal au href du champ" },
              { label: "En les plaçant sur la même ligne uniquement" },
              { label: "L'attribut alt du label" },
            ],
          },
        ],
      },
      {
        title: "Mettre en forme avec CSS",
        description: "Utiliser les sélecteurs, le modèle de boîte et Flexbox pour la présentation.",
        minutes: 80,
        lessons: [
          {
            title: "Sélecteurs et propriétés",
            html: `<h3>Séparer le fond et la forme</h3>
<p>CSS (Cascading Style Sheets) décrit l'<strong>apparence</strong> d'une page. On l'écrit de préférence dans un fichier séparé, relié avec &lt;link rel="stylesheet" href="style.css"&gt; dans le head.</p>
<h3>Anatomie d'une règle</h3>
<p>Une règle associe un <strong>sélecteur</strong> à des <strong>déclarations</strong> : <strong>p { color: navy; font-size: 18px; }</strong>. Chaque déclaration associe une propriété à une valeur, terminée par un point-virgule.</p>
<h3>Les principaux sélecteurs</h3>
<ul>
<li>Sélecteur d'élément : <strong>h1</strong> cible toutes les balises h1.</li>
<li>Sélecteur de classe : <strong>.alerte</strong> cible les éléments portant class="alerte" ; réutilisable à volonté.</li>
<li>Sélecteur d'identifiant : <strong>#entete</strong> cible l'élément unique d'id "entete".</li>
</ul>
<p>La <strong>cascade</strong> décide quelle règle s'applique en cas de conflit : une règle plus spécifique l'emporte sur une règle plus générale, et, à spécificité égale, la dernière écrite gagne.</p>`,
          },
          {
            title: "Modèle de boîte et Flexbox",
            html: `<h3>Chaque élément est une boîte</h3>
<p>Le <strong>modèle de boîte</strong> décrit quatre couches, de l'intérieur vers l'extérieur :</p>
<ol>
<li>le <strong>contenu</strong> ;</li>
<li>le <strong>padding</strong> (marge intérieure, entre contenu et bordure) ;</li>
<li>la <strong>border</strong> (bordure) ;</li>
<li>la <strong>margin</strong> (marge extérieure, qui sépare de l'élément voisin).</li>
</ol>
<p>Avec <strong>box-sizing: border-box</strong>, la largeur déclarée inclut le padding et la bordure, ce qui simplifie les calculs.</p>
<h3>Aligner avec Flexbox</h3>
<p>Pour disposer des éléments en ligne ou en colonne, appliquez <strong>display: flex</strong> au conteneur parent. Les enfants deviennent des éléments flexibles.</p>
<ul>
<li><strong>flex-direction</strong> : row (ligne) ou column (colonne).</li>
<li><strong>justify-content</strong> : répartition sur l'axe principal (center, space-between).</li>
<li><strong>align-items</strong> : alignement sur l'axe transversal.</li>
<li><strong>gap</strong> : espace entre les éléments.</li>
</ul>`,
          },
        ],
        quiz: [
          {
            statement: "Quel sélecteur cible les éléments dont l'attribut class vaut « alerte » ?",
            options: [
              { label: "#alerte" },
              { label: "alerte" },
              { label: ".alerte", correct: true },
              { label: "*alerte" },
            ],
          },
          {
            kind: "MULTIPLE_CHOICE",
            statement: "Quelles couches font partie du modèle de boîte ? (plusieurs réponses)",
            options: [
              { label: "Le padding", correct: true },
              { label: "La bordure", correct: true },
              { label: "Le favicon" },
              { label: "La marge extérieure", correct: true },
            ],
          },
          vf("Pour utiliser Flexbox, on applique display: flex au conteneur parent.", true),
        ],
      },
    ],
    exam: [
      {
        statement: "Où place-t-on le titre qui s'affiche dans l'onglet du navigateur ?",
        options: [
          { label: "Dans la balise title, à l'intérieur de head", correct: true },
          { label: "Dans la balise h1, à l'intérieur de body" },
          { label: "Dans l'attribut alt" },
          { label: "Dans la balise footer" },
        ],
      },
      {
        statement: "Quel attribut de la balise a indique la destination du lien ?",
        options: [
          { label: "src" },
          { label: "href", correct: true },
          { label: "link" },
          { label: "target-url" },
        ],
      },
      vf(
        "La balise img doit toujours comporter un attribut alt décrivant l'image.",
        true,
        "Il est indispensable à l'accessibilité et utile au référencement.",
      ),
      {
        kind: "MULTIPLE_CHOICE",
        statement: "Quelles balises servent à construire un tableau ? (plusieurs réponses)",
        options: [
          { label: "tr", correct: true },
          { label: "td", correct: true },
          { label: "li" },
          { label: "th", correct: true },
        ],
      },
      {
        statement: "Quel champ de formulaire convient le mieux à un texte long comme un message ?",
        options: [
          { label: "input type=\"number\"" },
          { label: "textarea", correct: true },
          { label: "input type=\"checkbox\"" },
          { label: "select" },
        ],
      },
      {
        statement: "Dans la règle « p { color: navy; } », que représente « p » ?",
        options: [
          { label: "La valeur" },
          { label: "La propriété" },
          { label: "Le sélecteur", correct: true },
          { label: "Le commentaire" },
        ],
      },
      {
        statement: "Quelle couche du modèle de boîte se trouve entre le contenu et la bordure ?",
        options: [
          { label: "La marge extérieure" },
          { label: "Le padding", correct: true },
          { label: "L'outline" },
          { label: "Le gap" },
        ],
      },
      vf(
        "La propriété justify-content de Flexbox sert à répartir les éléments sur l'axe principal.",
        true,
      ),
    ],
  },
  {
    title: "JavaScript essentiel : rendre ses pages dynamiques",
    subtitle: "Variables, fonctions, tableaux, objets et manipulation du DOM pour donner vie au web",
    description:
      "Apprenez les fondamentaux du langage JavaScript moderne : variables, types, conditions, boucles, fonctions, tableaux et objets. Vous terminez en manipulant la page web (DOM) et en réagissant aux actions de l'utilisateur. Chaque notion est illustrée par de courts exemples à tester dans la console du navigateur.",
    category: "Développement web",
    level: "intermediate",
    minutes: 300,
    price: 15000,
    compareAtPrice: 25000,
    objectives: [
      "Déclarer des variables avec let et const et reconnaître les types",
      "Écrire des conditions et des boucles pour contrôler le flux",
      "Créer des fonctions, y compris des fonctions fléchées",
      "Manipuler tableaux et objets avec map, filter et reduce",
      "Sélectionner et modifier des éléments de la page via le DOM",
      "Réagir aux clics et saisies grâce aux événements",
    ],
    requirements: ["Connaître les bases du HTML et du CSS", "Un navigateur récent avec ses outils de développement"],
    modules: [
      {
        title: "Les fondamentaux du langage",
        description: "Variables, types, opérateurs, conditions et boucles.",
        minutes: 100,
        lessons: [
          {
            title: "Variables et types de données",
            html: `<h3>Stocker des valeurs</h3>
<p>Une variable est un nom associé à une valeur. En JavaScript moderne, on en déclare avec <strong>const</strong> (valeur non réassignable) ou <strong>let</strong> (valeur modifiable). Le mot-clé <strong>var</strong>, plus ancien, est à éviter car sa portée prête à confusion.</p>
<ul>
<li>const prix = 1500;</li>
<li>let compteur = 0; puis compteur = compteur + 1;</li>
</ul>
<h3>Les types principaux</h3>
<ul>
<li><strong>string</strong> : du texte, entre guillemets ;</li>
<li><strong>number</strong> : entiers et décimaux ;</li>
<li><strong>boolean</strong> : true ou false ;</li>
<li><strong>undefined</strong> : variable déclarée sans valeur ;</li>
<li><strong>null</strong> : absence volontaire de valeur ;</li>
<li><strong>object</strong> : tableaux et objets.</li>
</ul>
<p>L'opérateur <strong>typeof</strong> renseigne sur le type. Préférez la comparaison stricte <strong>===</strong>, qui compare valeur et type, à <strong>==</strong>, qui convertit les types et peut surprendre : 0 == "0" est vrai, 0 === "0" est faux.</p>`,
          },
          {
            title: "Conditions et boucles",
            html: `<h3>Prendre des décisions</h3>
<p>L'instruction <strong>if ... else if ... else</strong> exécute un bloc selon une condition. Les opérateurs logiques <strong>&amp;&amp;</strong> (et), <strong>||</strong> (ou) et <strong>!</strong> (non) combinent les conditions. Pour choisir parmi de nombreuses valeurs, <strong>switch</strong> peut être plus lisible.</p>
<h3>Répéter des actions</h3>
<ol>
<li><strong>for</strong> : quand on connaît le nombre de tours. for (let i = 0; i &lt; 5; i++) { ... } affiche cinq fois.</li>
<li><strong>while</strong> : tant qu'une condition reste vraie. Attention à ne pas créer de boucle infinie en oubliant de modifier la condition.</li>
<li><strong>for...of</strong> : parcourt les éléments d'un tableau directement.</li>
</ol>
<h3>Valeurs « falsy »</h3>
<p>Dans une condition, certaines valeurs sont considérées comme fausses : <strong>false, 0, "" (chaîne vide), null, undefined et NaN</strong>. Toutes les autres sont considérées comme vraies, y compris la chaîne "0" et un tableau vide.</p>`,
          },
        ],
        quiz: [
          {
            statement: "Quel mot-clé déclare une variable dont la valeur ne peut pas être réassignée ?",
            options: [
              { label: "let" },
              { label: "var" },
              { label: "const", correct: true },
              { label: "static" },
            ],
          },
          vf("En JavaScript, l'expression 0 === \"0\" est évaluée à false.", true, "L'opérateur === compare aussi le type : nombre et chaîne diffèrent."),
          {
            kind: "MULTIPLE_CHOICE",
            statement: "Lesquelles de ces valeurs sont considérées comme fausses dans une condition ? (plusieurs réponses)",
            options: [
              { label: "0", correct: true },
              { label: "La chaîne \"0\"" },
              { label: "La chaîne vide", correct: true },
              { label: "null", correct: true },
            ],
          },
        ],
      },
      {
        title: "Fonctions, tableaux et objets",
        description: "Structurer le code et manipuler des collections de données.",
        minutes: 100,
        lessons: [
          {
            title: "Les fonctions",
            html: `<h3>Réutiliser du code</h3>
<p>Une fonction regroupe des instructions sous un nom. Elle reçoit des <strong>paramètres</strong> et peut renvoyer un résultat avec <strong>return</strong>. Sans return, elle renvoie undefined.</p>
<ul>
<li>Déclaration : function additionner(a, b) { return a + b; }</li>
<li>Fonction fléchée : const additionner = (a, b) =&gt; a + b;</li>
</ul>
<h3>Portée des variables</h3>
<p>Une variable déclarée avec let ou const dans un bloc (entre accolades) n'existe que dans ce bloc. Une variable déclarée dans une fonction n'est pas visible à l'extérieur.</p>
<h3>Bonnes pratiques</h3>
<ol>
<li>Donner à chaque fonction une seule responsabilité.</li>
<li>Choisir un nom verbal explicite : calculerTotal, validerEmail.</li>
<li>Éviter de modifier des variables extérieures à la fonction.</li>
<li>Prévoir des valeurs par défaut : function saluer(nom = "ami") { ... }.</li>
</ol>
<p>Les fonctions sont des valeurs comme les autres : on peut les passer en argument à une autre fonction, ce qui est la base de la programmation événementielle.</p>`,
          },
          {
            title: "Tableaux et objets",
            html: `<h3>Les tableaux</h3>
<p>Un tableau est une liste ordonnée, indexée à partir de <strong>0</strong> : const fruits = ["mangue", "papaye"]; fruits[0] vaut "mangue". La propriété <strong>length</strong> donne la taille, <strong>push</strong> ajoute à la fin.</p>
<h3>Trois méthodes incontournables</h3>
<ul>
<li><strong>map</strong> transforme chaque élément et renvoie un nouveau tableau de même taille.</li>
<li><strong>filter</strong> garde uniquement les éléments qui satisfont une condition.</li>
<li><strong>reduce</strong> combine tous les éléments en une seule valeur, par exemple une somme.</li>
</ul>
<p>Exemple : [1, 2, 3].map(n =&gt; n * 2) renvoie [2, 4, 6].</p>
<h3>Les objets</h3>
<p>Un objet regroupe des paires clé-valeur : const eleve = { nom: "Awa", age: 17 }; On lit une propriété avec eleve.nom ou eleve["nom"]. Le format <strong>JSON</strong>, très utilisé pour échanger des données entre serveurs et navigateurs, reprend cette syntaxe, mais impose des clés entre guillemets doubles.</p>`,
          },
        ],
        quiz: [
          {
            statement: "Que renvoie [1, 2, 3].map(n => n * 2) ?",
            options: [
              { label: "6" },
              { label: "[2, 4, 6]", correct: true },
              { label: "[1, 2, 3]" },
              { label: "[2, 4]" },
            ],
          },
          {
            statement: "Quelle méthode combine tous les éléments d'un tableau en une seule valeur ?",
            options: [
              { label: "filter" },
              { label: "push" },
              { label: "map" },
              { label: "reduce", correct: true },
            ],
          },
          vf("Le premier élément d'un tableau JavaScript se trouve à l'indice 1.", false, "L'indexation commence à 0."),
        ],
      },
      {
        title: "Manipuler la page avec le DOM",
        description: "Sélectionner des éléments, les modifier et réagir aux événements.",
        minutes: 100,
        lessons: [
          {
            title: "Sélectionner et modifier des éléments",
            html: `<h3>Le DOM</h3>
<p>Quand le navigateur charge une page, il construit le <strong>DOM</strong> (Document Object Model) : un arbre d'objets représentant chaque balise. JavaScript peut lire et modifier cet arbre à travers l'objet <strong>document</strong>.</p>
<h3>Sélectionner</h3>
<ul>
<li><strong>document.querySelector("#titre")</strong> renvoie le premier élément correspondant au sélecteur CSS.</li>
<li><strong>document.querySelectorAll(".carte")</strong> renvoie tous les éléments correspondants.</li>
<li><strong>document.getElementById("titre")</strong> cible un identifiant.</li>
</ul>
<h3>Modifier</h3>
<ol>
<li><strong>textContent</strong> change le texte d'un élément, sans interpréter le HTML : c'est le choix le plus sûr.</li>
<li><strong>classList.add</strong>, <strong>classList.remove</strong> et <strong>classList.toggle</strong> gèrent les classes CSS.</li>
<li><strong>setAttribute</strong> modifie un attribut.</li>
<li><strong>createElement</strong> et <strong>append</strong> ajoutent de nouveaux éléments.</li>
</ol>
<p>Prudence avec <strong>innerHTML</strong> : insérer du texte saisi par un utilisateur permet des attaques XSS, c'est-à-dire l'injection de scripts malveillants dans la page. Réservez-le à du contenu que vous maîtrisez entièrement.</p>`,
          },
          {
            title: "Les événements",
            html: `<h3>Réagir aux actions de l'utilisateur</h3>
<p>Un événement est un signal émis par le navigateur : clic, frappe au clavier, envoi de formulaire, chargement terminé. On l'écoute avec <strong>addEventListener</strong>, qui reçoit le type d'événement et une fonction à exécuter.</p>
<p>Exemple : bouton.addEventListener("click", () =&gt; { compteur++; affichage.textContent = compteur; });</p>
<h3>L'objet événement</h3>
<p>La fonction reçoit un objet décrivant l'événement. Deux usages courants :</p>
<ul>
<li><strong>event.target</strong> désigne l'élément à l'origine de l'événement.</li>
<li><strong>event.preventDefault()</strong> bloque le comportement par défaut, par exemple l'envoi et le rechargement de la page à la soumission d'un formulaire.</li>
</ul>
<h3>Pour un champ de saisie</h3>
<p>L'événement <strong>input</strong> se déclenche à chaque modification, et la propriété <strong>value</strong> donne le texte saisi. Pensez à valider cette valeur avant de l'utiliser : une saisie est toujours une chaîne de caractères, même si elle représente un nombre.</p>`,
          },
        ],
        quiz: [
          {
            statement: "Quelle méthode renvoie le premier élément correspondant à un sélecteur CSS ?",
            options: [
              { label: "document.querySelector" , correct: true },
              { label: "document.write" },
              { label: "document.createElement" },
              { label: "document.alert" },
            ],
          },
          {
            statement: "À quoi sert event.preventDefault() lors de la soumission d'un formulaire ?",
            options: [
              { label: "À supprimer le formulaire du DOM" },
              { label: "À empêcher l'envoi et le rechargement par défaut", correct: true },
              { label: "À envoyer le formulaire deux fois" },
              { label: "À rendre les champs obligatoires" },
            ],
          },
          {
            kind: "MULTIPLE_CHOICE",
            statement: "Quelles méthodes permettent de gérer les classes CSS d'un élément ? (plusieurs réponses)",
            options: [
              { label: "classList.add", correct: true },
              { label: "classList.toggle", correct: true },
              { label: "classList.print" },
              { label: "classList.remove", correct: true },
            ],
          },
        ],
      },
    ],
    exam: [
      {
        statement: "Quel mot-clé est recommandé pour une variable dont la valeur changera ?",
        options: [
          { label: "const" },
          { label: "let", correct: true },
          { label: "fixed" },
          { label: "define" },
        ],
      },
      vf("L'opérateur === compare à la fois la valeur et le type.", true),
      {
        statement: "Quelle valeur n'est PAS « falsy » en JavaScript ?",
        options: [
          { label: "undefined" },
          { label: "NaN" },
          { label: "Un tableau vide []", correct: true },
          { label: "null" },
        ],
        explanation: "Un tableau vide est un objet, donc considéré comme vrai dans une condition.",
      },
      {
        statement: "Que renvoie une fonction qui n'exécute pas return ?",
        options: [
          { label: "null" },
          { label: "0" },
          { label: "undefined", correct: true },
          { label: "Une erreur" },
        ],
      },
      {
        kind: "MULTIPLE_CHOICE",
        statement: "Quelles méthodes de tableau renvoient un nouveau tableau ? (plusieurs réponses)",
        options: [
          { label: "map", correct: true },
          { label: "filter", correct: true },
          { label: "reduce" },
          { label: "push" },
        ],
        explanation: "reduce renvoie une valeur unique, et push modifie le tableau d'origine en renvoyant sa nouvelle taille.",
      },
      {
        statement: "Quelle propriété modifie le texte d'un élément sans interpréter de HTML ?",
        options: [
          { label: "innerHTML" },
          { label: "outerHTML" },
          { label: "textContent", correct: true },
          { label: "tagName" },
        ],
      },
      vf("Écrire une saisie utilisateur directement dans innerHTML est sans danger.", false, "Cela expose à des attaques XSS ; préférez textContent."),
      {
        statement: "Quelle méthode attache une fonction à un événement comme le clic ?",
        options: [
          { label: "addEventListener", correct: true },
          { label: "appendChild" },
          { label: "setTimeout" },
          { label: "querySelectorAll" },
        ],
      },
    ],
  },
  {
    title: "Python pour l'analyse de données",
    subtitle: "Charger, nettoyer, analyser et visualiser des données avec pandas et matplotlib",
    description:
      "Passez des tableurs à Python : apprenez les bases du langage utiles à l'analyse, manipulez des tableaux de données avec pandas, nettoyez des données imparfaites, calculez des statistiques par groupe et produisez des graphiques lisibles. Une formation orientée cas pratiques, avec des jeux de données de type ventes et enquêtes.",
    category: "Data et IA",
    level: "intermediate",
    minutes: 330,
    price: 25000,
    objectives: [
      "Utiliser listes, dictionnaires et boucles pour traiter des données",
      "Charger un fichier CSV dans un DataFrame pandas",
      "Filtrer, trier et sélectionner lignes et colonnes",
      "Nettoyer les valeurs manquantes et les doublons",
      "Calculer des agrégations avec groupby",
      "Tracer des graphiques clairs avec matplotlib",
    ],
    requirements: ["Avoir déjà utilisé un tableur comme Excel", "Python 3 installé, ou un compte sur un notebook en ligne"],
    modules: [
      {
        title: "Les bases de Python pour les données",
        description: "Types, structures de données, boucles et fonctions indispensables.",
        minutes: 110,
        lessons: [
          {
            title: "Variables, listes et dictionnaires",
            html: `<h3>Un langage lisible</h3>
<p>Python se distingue par une syntaxe claire : les blocs sont délimités par l'<strong>indentation</strong> (quatre espaces) et non par des accolades. Les variables n'ont pas besoin d'être déclarées : ventes = 1250 suffit.</p>
<h3>Les types courants</h3>
<ul>
<li><strong>int</strong> et <strong>float</strong> : nombres entiers et décimaux ;</li>
<li><strong>str</strong> : texte ;</li>
<li><strong>bool</strong> : True ou False.</li>
</ul>
<h3>Les structures de données</h3>
<ol>
<li>La <strong>liste</strong> : collection ordonnée et modifiable, notée avec des crochets, indexée dès 0. Exemple : prix = [500, 750, 1200].</li>
<li>Le <strong>dictionnaire</strong> : paires clé-valeur, noté avec des accolades. Exemple : produit = {"nom": "Riz", "prix": 500}.</li>
<li>Le <strong>tuple</strong> : comme une liste, mais non modifiable.</li>
</ol>
<p>La fonction <strong>len()</strong> donne la taille, <strong>sum()</strong> additionne, <strong>sorted()</strong> trie. Pour accéder aux derniers éléments, l'indice négatif fonctionne : prix[-1] renvoie 1200.</p>`,
          },
          {
            title: "Boucles, conditions et fonctions",
            html: `<h3>Parcourir des données</h3>
<p>La boucle <strong>for</strong> parcourt une collection : for p in prix: print(p). Avec <strong>range(5)</strong>, elle répète cinq fois, pour les valeurs 0 à 4. La boucle <strong>while</strong> continue tant qu'une condition est vraie.</p>
<h3>Conditions</h3>
<p>On utilise <strong>if</strong>, <strong>elif</strong> et <strong>else</strong>, suivis de deux-points et d'un bloc indenté. Les opérateurs logiques s'écrivent en toutes lettres : <strong>and</strong>, <strong>or</strong>, <strong>not</strong>.</p>
<h3>Fonctions et compréhensions</h3>
<ul>
<li>On définit une fonction avec <strong>def</strong> : def ttc(prix, taux=0.18): return prix * (1 + taux).</li>
<li>Une <strong>compréhension de liste</strong> construit une liste en une ligne : [p * 2 for p in prix if p &gt; 600].</li>
</ul>
<h3>Importer des bibliothèques</h3>
<p>Le mot-clé <strong>import</strong> charge des modules. Par convention : import pandas as pd et import matplotlib.pyplot as plt. Ces bibliothèques s'installent avec <strong>pip install pandas matplotlib</strong>.</p>`,
          },
        ],
        quiz: [
          {
            statement: "Comment Python délimite-t-il les blocs de code ?",
            options: [
              { label: "Par des accolades" },
              { label: "Par l'indentation", correct: true },
              { label: "Par des points-virgules" },
              { label: "Par des balises" },
            ],
          },
          {
            statement: "Quelle structure associe une clé à une valeur ?",
            options: [
              { label: "La liste" },
              { label: "Le tuple" },
              { label: "Le dictionnaire", correct: true },
              { label: "La chaîne" },
            ],
          },
          {
            kind: "MULTIPLE_CHOICE",
            statement: "Lesquels de ces opérateurs logiques existent en Python ? (plusieurs réponses)",
            options: [
              { label: "and", correct: true },
              { label: "&&" },
              { label: "or", correct: true },
              { label: "not", correct: true },
            ],
          },
        ],
      },
      {
        title: "Manipuler les données avec pandas",
        description: "Charger, explorer, filtrer et nettoyer un jeu de données.",
        minutes: 110,
        lessons: [
          {
            title: "Charger et explorer un DataFrame",
            html: `<h3>Le DataFrame</h3>
<p>La bibliothèque <strong>pandas</strong> propose le <strong>DataFrame</strong> : un tableau à deux dimensions avec des lignes et des colonnes nommées, proche d'une feuille Excel. Une colonne isolée est une <strong>Series</strong>.</p>
<h3>Charger un fichier</h3>
<p>df = pd.read_csv("ventes.csv") lit un fichier CSV. Pour un classeur Excel, on utilise pd.read_excel.</p>
<h3>Premiers réflexes d'exploration</h3>
<ol>
<li><strong>df.head()</strong> affiche les cinq premières lignes.</li>
<li><strong>df.shape</strong> donne (nombre de lignes, nombre de colonnes).</li>
<li><strong>df.info()</strong> liste les colonnes, leurs types et les valeurs non nulles.</li>
<li><strong>df.describe()</strong> résume les colonnes numériques : moyenne, écart type, minimum, quartiles, maximum.</li>
<li><strong>df["prix"].value_counts()</strong> compte les occurrences de chaque valeur.</li>
</ol>
<p>Prenez toujours le temps d'explorer avant d'analyser : types inattendus, valeurs aberrantes et colonnes vides se repèrent ici.</p>`,
          },
          {
            title: "Filtrer, trier et nettoyer",
            html: `<h3>Sélectionner</h3>
<ul>
<li>df["prix"] renvoie une colonne ; df[["nom", "prix"]] en renvoie plusieurs.</li>
<li>Pour filtrer, on passe une condition : <strong>df[df["prix"] &gt; 1000]</strong> garde les lignes dont le prix dépasse 1000.</li>
<li>Pour combiner des conditions, on utilise <strong>&amp;</strong> et <strong>|</strong>, chacune entre parenthèses.</li>
<li><strong>df.sort_values("prix", ascending=False)</strong> trie du plus grand au plus petit.</li>
</ul>
<h3>Nettoyer</h3>
<ol>
<li><strong>df.isna().sum()</strong> compte les valeurs manquantes par colonne.</li>
<li><strong>df.dropna()</strong> supprime les lignes incomplètes ; <strong>df.fillna(0)</strong> les remplace par une valeur.</li>
<li><strong>df.drop_duplicates()</strong> retire les lignes en double.</li>
<li><strong>df["date"] = pd.to_datetime(df["date"])</strong> convertit une colonne en dates.</li>
<li><strong>df.rename(columns={...})</strong> renomme des colonnes.</li>
</ol>
<p>Documentez chaque décision de nettoyage : supprimer ou remplacer une valeur manquante influence les résultats. Remplacer par zéro n'a pas le même sens que remplacer par la moyenne, et supprimer trop de lignes peut biaiser l'échantillon. Conservez toujours le fichier d'origine intact.</p>`,
          },
        ],
        quiz: [
          {
            statement: "Quelle instruction affiche les premières lignes d'un DataFrame ?",
            options: [
              { label: "df.head()", correct: true },
              { label: "df.top()" },
              { label: "df.first_rows" },
              { label: "df.print()" },
            ],
          },
          {
            statement: "Quelle expression garde les lignes dont la colonne prix est supérieure à 1000 ?",
            options: [
              { label: "df.keep(prix > 1000)" },
              { label: "df.drop(prix < 1000)" },
              { label: "df[df[\"prix\"] > 1000]", correct: true },
              { label: "df.where(1000)" },
            ],
          },
          vf("df.dropna() supprime les lignes contenant au moins une valeur manquante.", true),
        ],
      },
      {
        title: "Analyser et visualiser",
        description: "Agréger par groupe et représenter les résultats par des graphiques.",
        minutes: 110,
        lessons: [
          {
            title: "Agréger avec groupby",
            html: `<h3>Résumer par catégorie</h3>
<p>Souvent, la question porte sur un groupe : ventes par région, note moyenne par produit. La méthode <strong>groupby</strong> découpe les données en groupes puis applique un calcul à chacun.</p>
<p>Exemple : <strong>df.groupby("region")["montant"].sum()</strong> renvoie le total des ventes pour chaque région.</p>
<h3>Plusieurs calculs à la fois</h3>
<ul>
<li><strong>mean()</strong> : moyenne ;</li>
<li><strong>median()</strong> : médiane, moins sensible aux valeurs extrêmes ;</li>
<li><strong>count()</strong> : nombre de valeurs ;</li>
<li><strong>agg(["sum", "mean"])</strong> : plusieurs agrégations en une fois.</li>
</ul>
<h3>Créer de nouvelles colonnes</h3>
<p>Une colonne se calcule à partir d'autres : df["total"] = df["quantite"] * df["prix"]. L'opération s'applique ligne par ligne, sans boucle.</p>
<h3>Croiser deux variables</h3>
<p><strong>pd.pivot_table(df, index="region", columns="mois", values="montant", aggfunc="sum")</strong> reproduit un tableau croisé dynamique, comme dans Excel.</p>`,
          },
          {
            title: "Créer des graphiques avec matplotlib",
            html: `<h3>Choisir le bon graphique</h3>
<ul>
<li><strong>Courbe</strong> : évolution dans le temps.</li>
<li><strong>Barres</strong> : comparaison entre catégories.</li>
<li><strong>Histogramme</strong> : distribution d'une variable numérique.</li>
<li><strong>Nuage de points</strong> : relation entre deux variables.</li>
</ul>
<h3>Un premier graphique</h3>
<ol>
<li>import matplotlib.pyplot as plt</li>
<li>plt.bar(totaux.index, totaux.values) dessine des barres.</li>
<li>plt.title("Ventes par région"), plt.xlabel(...) et plt.ylabel(...) ajoutent titre et légendes d'axes.</li>
<li>plt.show() affiche le graphique, plt.savefig("ventes.png") l'enregistre.</li>
</ol>
<h3>Règles de lisibilité</h3>
<p>Donnez toujours un titre et des axes nommés avec leurs unités. Évitez les couleurs inutiles et ne tronquez pas l'axe vertical d'un graphique en barres : cela exagère les écarts. Un bon graphique transmet un message en quelques secondes. Triez les barres par valeur, limitez le nombre de catégories affichées et ajoutez une légende seulement lorsque plusieurs séries sont représentées.</p>`,
          },
        ],
        quiz: [
          {
            statement: "Quelle méthode calcule le total des ventes pour chaque région ?",
            options: [
              { label: "df.sum(\"region\")" },
              { label: "df.groupby(\"region\")[\"montant\"].sum()", correct: true },
              { label: "df.region.total" },
              { label: "df.sort(\"region\")" },
            ],
          },
          {
            statement: "Quel graphique convient le mieux pour montrer une évolution dans le temps ?",
            options: [
              { label: "Un diagramme circulaire" },
              { label: "Un histogramme" },
              { label: "Une courbe", correct: true },
              { label: "Un tableau de bord vide" },
            ],
          },
          vf(
            "La médiane est moins sensible aux valeurs extrêmes que la moyenne.",
            true,
            "Un salaire exceptionnel fait monter la moyenne, mais déplace très peu la médiane.",
          ),
        ],
      },
    ],
    exam: [
      {
        statement: "Quelle commande installe la bibliothèque pandas ?",
        options: [
          { label: "pip install pandas", correct: true },
          { label: "python get pandas" },
          { label: "import install pandas" },
          { label: "npm install pandas" },
        ],
      },
      {
        statement: "Quel indice renvoie le dernier élément d'une liste ?",
        options: [
          { label: "0" },
          { label: "last" },
          { label: "-1", correct: true },
          { label: "len" },
        ],
      },
      vf("Un tuple Python peut être modifié après sa création.", false, "Contrairement à la liste, le tuple n'est pas modifiable."),
      {
        statement: "Quelle instruction donne le nombre de lignes et de colonnes d'un DataFrame ?",
        options: [
          { label: "df.size()" },
          { label: "df.shape", correct: true },
          { label: "df.length" },
          { label: "df.count_all" },
        ],
      },
      {
        kind: "MULTIPLE_CHOICE",
        statement: "Quelles opérations font partie du nettoyage de données ? (plusieurs réponses)",
        options: [
          { label: "Supprimer les doublons", correct: true },
          { label: "Traiter les valeurs manquantes", correct: true },
          { label: "Changer la couleur du graphique" },
          { label: "Convertir une colonne en dates", correct: true },
        ],
      },
      {
        statement: "Pour combiner deux conditions de filtre sur un DataFrame, on utilise :",
        options: [
          { label: "and et or, sans parenthèses" },
          { label: "& et |, chaque condition entre parenthèses", correct: true },
          { label: "&& et ||" },
          { label: "Une boucle for obligatoire" },
        ],
      },
      {
        statement: "Quelle fonction pandas reproduit un tableau croisé dynamique ?",
        options: [
          { label: "pd.pivot_table", correct: true },
          { label: "pd.cross_excel" },
          { label: "pd.merge_sheet" },
          { label: "pd.rotate" },
        ],
      },
      vf(
        "Pour un graphique en barres, tronquer l'axe vertical peut exagérer visuellement les écarts.",
        true,
      ),
    ],
  },
  {
    title: "SQL et bases de données relationnelles",
    subtitle: "Modéliser des données, les interroger avec SQL et les modifier en toute sécurité",
    description:
      "Comprenez comment sont organisées les bases de données relationnelles puis maîtrisez le langage SQL : sélection et filtrage, tri, agrégations, jointures entre tables, insertion et modification des données. Les exemples s'appuient sur une petite base de boutique (clients, produits, commandes).",
    category: "Data et IA",
    level: "beginner",
    minutes: 270,
    price: 12500,
    objectives: [
      "Expliquer les notions de table, clé primaire et clé étrangère",
      "Écrire des requêtes SELECT avec WHERE et ORDER BY",
      "Calculer des totaux et moyennes avec GROUP BY et HAVING",
      "Relier plusieurs tables grâce aux jointures",
      "Insérer, modifier et supprimer des données avec prudence",
    ],
    requirements: ["Être à l'aise avec l'informatique de base", "Aucune connaissance préalable en programmation"],
    modules: [
      {
        title: "Comprendre les bases de données relationnelles",
        description: "Tables, clés, relations et principes de conception.",
        minutes: 90,
        lessons: [
          {
            title: "Tables, lignes et clés",
            html: `<h3>Organiser l'information</h3>
<p>Une base de données <strong>relationnelle</strong> range les données dans des <strong>tables</strong>. Chaque table décrit un type d'objet : clients, produits, commandes. Une <strong>colonne</strong> est un attribut (nom, prix) avec un type de données précis ; une <strong>ligne</strong> est un enregistrement.</p>
<h3>Les clés</h3>
<ul>
<li>La <strong>clé primaire</strong> identifie chaque ligne de façon unique (par exemple id_client). Elle ne peut être ni vide ni dupliquée.</li>
<li>La <strong>clé étrangère</strong> est une colonne qui référence la clé primaire d'une autre table : id_client dans la table commandes pointe vers la table clients.</li>
</ul>
<h3>Pourquoi séparer en plusieurs tables ?</h3>
<p>Si l'adresse d'un client était répétée dans chacune de ses commandes, une correction devrait être faite partout et des incohérences apparaîtraient. En séparant, l'information n'est stockée qu'<strong>une seule fois</strong>.</p>
<p>Des systèmes comme MySQL, PostgreSQL, SQLite ou SQL Server gèrent ces bases et utilisent tous le langage SQL.</p>`,
          },
          {
            title: "Relations et conception simple",
            html: `<h3>Les types de relations</h3>
<ol>
<li><strong>Un-à-plusieurs</strong> : un client passe plusieurs commandes, mais une commande appartient à un seul client. La clé étrangère se place du côté « plusieurs ».</li>
<li><strong>Plusieurs-à-plusieurs</strong> : une commande contient plusieurs produits, et un produit figure dans plusieurs commandes. On crée une <strong>table d'association</strong> (lignes_commande) contenant deux clés étrangères.</li>
<li><strong>Un-à-un</strong> : plus rare, par exemple un utilisateur et son profil détaillé.</li>
</ol>
<h3>La normalisation</h3>
<p>Normaliser consiste à structurer les tables pour éviter la redondance. Règles pratiques :</p>
<ul>
<li>une valeur par cellule (pas de liste « rouge, bleu » dans une colonne) ;</li>
<li>chaque table traite un seul sujet ;</li>
<li>chaque information dépend de la clé de sa table.</li>
</ul>
<p>Les <strong>contraintes</strong> (NOT NULL, UNIQUE, FOREIGN KEY) font respecter ces règles par la base elle-même : une commande ne peut pas référencer un client inexistant.</p>`,
          },
        ],
        quiz: [
          q(
            "Qu'est-ce qu'une clé primaire ?",
            [
              "Une colonne qui identifie chaque ligne de façon unique",
              "Un mot de passe de la base",
              "Une colonne qui accepte les doublons",
              "Une copie de sauvegarde de la table",
            ],
            0,
          ),
          mq(
            "Quelles propriétés s'appliquent à la clé primaire d'une table ? (plusieurs réponses)",
            ["Elle est unique", "Elle peut rester vide", "Elle identifie une ligne", "Elle est obligatoire (non nulle)"],
            [0, 2, 3],
          ),
          vf(
            "Une relation plusieurs-à-plusieurs se représente à l'aide d'une table d'association.",
            true,
          ),
        ],
      },
      {
        title: "Interroger les données avec SELECT",
        description: "Sélectionner, filtrer, trier et agréger des données.",
        minutes: 90,
        lessons: [
          {
            title: "SELECT, WHERE et ORDER BY",
            html: `<h3>La requête de base</h3>
<p>L'instruction <strong>SELECT</strong> lit des données. Sa forme minimale : <strong>SELECT nom, prix FROM produits;</strong>. L'étoile (SELECT *) renvoie toutes les colonnes, mais il vaut mieux nommer celles dont on a besoin.</p>
<h3>Filtrer avec WHERE</h3>
<ul>
<li>Comparaisons : =, &lt;&gt; (différent), &lt;, &gt;, &lt;=, &gt;=.</li>
<li>Combinaisons : <strong>AND</strong>, <strong>OR</strong>, <strong>NOT</strong>.</li>
<li><strong>BETWEEN</strong> pour une plage, <strong>IN</strong> pour une liste de valeurs, <strong>LIKE</strong> pour un motif (nom LIKE 'A%').</li>
<li>Pour tester l'absence de valeur : <strong>IS NULL</strong>, car NULL n'est égal à rien, pas même à lui-même.</li>
</ul>
<h3>Trier et limiter</h3>
<p><strong>ORDER BY prix DESC</strong> trie du plus grand au plus petit (ASC, par défaut, du plus petit au plus grand). <strong>LIMIT 10</strong> garde les dix premières lignes (syntaxe de MySQL, PostgreSQL et SQLite).</p>
<p>Exemple : SELECT nom FROM produits WHERE prix &gt; 1000 ORDER BY nom;</p>`,
          },
          {
            title: "Agrégations avec GROUP BY",
            html: `<h3>Les fonctions d'agrégation</h3>
<p>Elles résument plusieurs lignes en une valeur : <strong>COUNT</strong> (nombre de lignes), <strong>SUM</strong> (total), <strong>AVG</strong> (moyenne), <strong>MIN</strong> et <strong>MAX</strong>.</p>
<p>SELECT COUNT(*) FROM commandes; renvoie le nombre total de commandes.</p>
<h3>Regrouper avec GROUP BY</h3>
<p>Pour obtenir un résultat par catégorie, on regroupe : <strong>SELECT categorie, AVG(prix) FROM produits GROUP BY categorie;</strong> donne le prix moyen de chaque catégorie. Toute colonne non agrégée du SELECT doit apparaître dans le GROUP BY.</p>
<h3>Filtrer des groupes avec HAVING</h3>
<ol>
<li><strong>WHERE</strong> filtre les lignes <em>avant</em> le regroupement.</li>
<li><strong>HAVING</strong> filtre les groupes <em>après</em> le calcul des agrégats.</li>
</ol>
<p>Exemple : SELECT id_client, COUNT(*) FROM commandes GROUP BY id_client HAVING COUNT(*) &gt; 3; liste les clients ayant passé plus de trois commandes.</p>
<p>L'ordre d'écriture à retenir : SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.</p>`,
          },
        ],
        quiz: [
          q(
            "Quelle clause trie les résultats du plus grand au plus petit prix ?",
            ["SORT prix DOWN", "ORDER BY prix DESC", "GROUP BY prix", "WHERE prix MAX"],
            1,
          ),
          q(
            "Comment tester correctement qu'une colonne ne contient pas de valeur ?",
            ["colonne = NULL", "colonne = ''", "colonne IS NULL", "colonne == NULL"],
            2,
            "NULL n'est égal à rien : la comparaison avec = ne renvoie jamais vrai.",
          ),
          q(
            "Quelle clause filtre les groupes après le calcul d'un agrégat ?",
            ["WHERE", "HAVING", "LIMIT", "FROM"],
            1,
          ),
        ],
      },
      {
        title: "Jointures et modification des données",
        description: "Relier des tables, puis insérer, modifier et supprimer des lignes.",
        minutes: 90,
        lessons: [
          {
            title: "Les jointures",
            html: `<h3>Recomposer l'information</h3>
<p>Comme les données sont réparties entre plusieurs tables, une <strong>jointure</strong> les rassemble en s'appuyant sur les clés.</p>
<p>SELECT c.nom, o.date_commande FROM clients c INNER JOIN commandes o ON o.id_client = c.id_client;</p>
<h3>Les jointures principales</h3>
<ul>
<li><strong>INNER JOIN</strong> : ne garde que les lignes ayant une correspondance dans les deux tables (clients ayant au moins une commande).</li>
<li><strong>LEFT JOIN</strong> : garde toutes les lignes de la table de gauche, avec NULL quand il n'y a pas de correspondance (tous les clients, même sans commande).</li>
<li><strong>RIGHT JOIN</strong> : l'inverse du LEFT JOIN.</li>
</ul>
<h3>Trouver les absents</h3>
<p>Pour lister les clients sans aucune commande : <strong>LEFT JOIN</strong> puis filtre <strong>WHERE o.id_client IS NULL</strong>.</p>
<h3>Bonnes pratiques</h3>
<ol>
<li>Donnez des alias courts aux tables (c, o).</li>
<li>Préfixez les colonnes par l'alias pour lever toute ambiguïté.</li>
<li>N'oubliez jamais la condition ON : sans elle, on obtient un produit cartésien démesuré.</li>
</ol>`,
          },
          {
            title: "INSERT, UPDATE et DELETE",
            html: `<h3>Écrire dans la base</h3>
<ul>
<li><strong>INSERT INTO clients (nom, ville) VALUES ('Awa', 'Lomé');</strong> ajoute une ligne.</li>
<li><strong>UPDATE produits SET prix = 1500 WHERE id_produit = 7;</strong> modifie des lignes.</li>
<li><strong>DELETE FROM commandes WHERE id_commande = 42;</strong> supprime des lignes.</li>
</ul>
<h3>Le danger de l'oubli du WHERE</h3>
<p>UPDATE et DELETE sans clause WHERE s'appliquent à <strong>toutes les lignes</strong> de la table. Avant toute modification, testez la condition avec un SELECT qui utilise le même WHERE, et vérifiez le nombre de lignes concernées.</p>
<h3>Les transactions</h3>
<p>Une <strong>transaction</strong> regroupe plusieurs opérations qui réussissent ensemble ou échouent ensemble : <strong>BEGIN</strong>, puis <strong>COMMIT</strong> pour valider ou <strong>ROLLBACK</strong> pour annuler. C'est indispensable pour un virement bancaire : le débit d'un compte et le crédit de l'autre ne doivent jamais être séparés.</p>
<h3>Sécurité</h3>
<p>N'assemblez jamais une requête en collant du texte saisi par l'utilisateur : utilisez des <strong>requêtes préparées</strong> pour éviter l'injection SQL.</p>`,
          },
        ],
        quiz: [
          q(
            "Quelle jointure garde tous les clients, y compris ceux qui n'ont aucune commande ?",
            ["INNER JOIN", "LEFT JOIN depuis la table clients", "CROSS DELETE", "UNION ALL"],
            1,
          ),
          vf(
            "Une instruction DELETE sans clause WHERE supprime toutes les lignes de la table.",
            true,
          ),
          mq(
            "Quelles instructions SQL permettent de modifier les données ? (plusieurs réponses)",
            ["INSERT", "SELECT", "UPDATE", "DELETE"],
            [0, 2, 3],
          ),
        ],
      },
    ],
    exam: [
      qa(
        "Quelle colonne référence la clé primaire d'une autre table ?",
        ["La clé étrangère", "L'alias", "L'index de tri", "Le champ calculé"],
        0,
      ),
      vf(
        "Répéter l'adresse d'un client dans chacune de ses commandes est une bonne pratique de conception.",
        false,
        "Cela crée de la redondance et des risques d'incohérence : on sépare en deux tables.",
      ),
      qa(
        "Quelle requête renvoie les produits dont le prix dépasse 1000 ?",
        [
          "SELECT * FROM produits WHERE prix > 1000;",
          "SELECT prix > 1000 FROM produits;",
          "GET produits WHERE prix 1000;",
          "FILTER produits BY prix > 1000;",
        ],
        0,
      ),
      mq(
        "Quelles fonctions sont des fonctions d'agrégation ? (plusieurs réponses)",
        ["COUNT", "ORDER", "AVG", "SUM"],
        [0, 2, 3],
      ),
      qa(
        "Quelle requête donne le nombre de commandes par client ?",
        [
          "SELECT id_client, COUNT(*) FROM commandes GROUP BY id_client;",
          "SELECT COUNT(id_client) FROM commandes ORDER BY id_client;",
          "SELECT id_client FROM commandes HAVING COUNT;",
          "COUNT commandes BY id_client;",
        ],
        0,
      ),
      qa(
        "Dans quel ordre s'écrivent les clauses d'une requête complète ?",
        [
          "SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY",
          "FROM, SELECT, ORDER BY, WHERE, GROUP BY",
          "WHERE, SELECT, FROM, HAVING",
          "SELECT, WHERE, FROM, ORDER BY, GROUP BY",
        ],
        0,
      ),
      vf(
        "Une transaction annulée par ROLLBACK laisse les données dans leur état d'avant la transaction.",
        true,
      ),
      qa(
        "Quelle technique protège contre l'injection SQL ?",
        [
          "Les requêtes préparées",
          "Mettre les noms de tables en majuscules",
          "Utiliser SELECT * partout",
          "Ajouter plus de jointures",
        ],
        0,
      ),
    ],
  },
  {
    title: "Introduction à l'intelligence artificielle",
    subtitle: "Comprendre ce que l'IA sait faire, comment elle apprend et comment l'utiliser à bon escient",
    description:
      "Sans prérequis techniques, découvrez les notions clés de l'intelligence artificielle : apprentissage automatique, réseaux de neurones, IA générative et grands modèles de langage. Vous apprenez aussi à rédiger de bonnes consignes, à repérer les limites et les biais, et à utiliser l'IA de manière responsable dans votre travail.",
    category: "Data et IA",
    level: "beginner",
    minutes: 150,
    price: 0,
    objectives: [
      "Distinguer intelligence artificielle, apprentissage automatique et apprentissage profond",
      "Expliquer comment un modèle apprend à partir d'exemples",
      "Décrire le fonctionnement général d'une IA générative",
      "Rédiger une consigne claire et précise pour un assistant IA",
      "Repérer les erreurs, les biais et les risques liés aux données",
    ],
    requirements: ["Aucun : la formation est accessible sans notion de programmation"],
    modules: [
      {
        title: "Qu'est-ce que l'intelligence artificielle ?",
        description: "Définitions, grandes familles et exemples du quotidien.",
        minutes: 50,
        lessons: [
          {
            title: "IA, apprentissage automatique et apprentissage profond",
            html: `<h3>Des notions emboîtées</h3>
<p>L'<strong>intelligence artificielle</strong> (IA) désigne les techniques qui permettent à une machine d'accomplir des tâches associées à l'intelligence humaine : reconnaître une image, comprendre un texte, recommander un contenu, jouer aux échecs.</p>
<ul>
<li>L'<strong>apprentissage automatique</strong> (machine learning) est une branche de l'IA : au lieu de programmer des règles à la main, on laisse l'algorithme en déduire à partir d'exemples.</li>
<li>L'<strong>apprentissage profond</strong> (deep learning) est une branche de l'apprentissage automatique qui utilise des réseaux de neurones à nombreuses couches.</li>
</ul>
<h3>Une IA n'est pas une conscience</h3>
<p>Les systèmes actuels excellent sur des tâches précises à partir de régularités statistiques, mais ils ne « comprennent » pas le monde comme un humain et n'ont ni intentions ni conscience. On parle d'IA <strong>étroite</strong>, spécialisée, par opposition à une hypothétique IA générale.</p>
<p>Elle est déjà présente : filtre antispam, correcteur de texte, traduction automatique, reconnaissance vocale, détection de fraude bancaire.</p>`,
          },
          {
            title: "Des exemples dans la vie quotidienne",
            html: `<h3>L'IA autour de nous</h3>
<p>Beaucoup de services courants reposent sur l'apprentissage automatique :</p>
<ul>
<li><strong>Recommandation</strong> : suggestions de vidéos, de musiques ou de produits d'après les goûts d'utilisateurs semblables.</li>
<li><strong>Vision par ordinateur</strong> : déverrouillage du téléphone par le visage, lecture de plaques, aide au dépistage sur des images médicales.</li>
<li><strong>Traitement du langage</strong> : traduction, résumé, assistants conversationnels.</li>
<li><strong>Prévision</strong> : estimation de la demande, météo, maintenance prédictive des machines.</li>
<li><strong>Détection d'anomalies</strong> : repérer une opération bancaire inhabituelle.</li>
</ul>
<h3>Trois grands types d'apprentissage</h3>
<ol>
<li><strong>Supervisé</strong> : on fournit des exemples avec la bonne réponse (e-mails étiquetés « spam » ou « non spam »).</li>
<li><strong>Non supervisé</strong> : l'algorithme cherche seul des structures, par exemple des groupes de clients au comportement proche.</li>
<li><strong>Par renforcement</strong> : l'agent apprend par essais et récompenses, comme pour un robot ou un jeu vidéo.</li>
</ol>`,
          },
        ],
        quiz: [
          q(
            "Quelle notion est la plus large ?",
            ["L'apprentissage profond", "L'intelligence artificielle", "Les réseaux de neurones", "L'apprentissage automatique"],
            1,
          ),
          q(
            "Dans l'apprentissage supervisé, que fournit-on à l'algorithme ?",
            [
              "Des données sans aucune information",
              "Uniquement des récompenses",
              "Des exemples accompagnés de la bonne réponse",
              "Un manuel de règles écrites à la main",
            ],
            2,
          ),
          vf("Une IA actuelle possède une conscience et des intentions propres.", false, "Elle repère des régularités statistiques, sans conscience."),
        ],
      },
      {
        title: "Comment une IA apprend et génère",
        description: "Données, modèles, entraînement et grands modèles de langage.",
        minutes: 50,
        lessons: [
          {
            title: "Données, modèle et entraînement",
            html: `<h3>La recette de l'apprentissage</h3>
<p>Un système d'apprentissage automatique repose sur trois ingrédients : des <strong>données</strong>, un <strong>modèle</strong> (une fonction mathématique dont les paramètres sont ajustables) et un procédé d'<strong>entraînement</strong>.</p>
<h3>L'entraînement en bref</h3>
<ol>
<li>Le modèle reçoit un exemple et produit une prédiction.</li>
<li>On mesure l'<strong>erreur</strong> par rapport à la réponse attendue.</li>
<li>On ajuste légèrement les paramètres pour réduire cette erreur.</li>
<li>On répète des millions de fois.</li>
</ol>
<h3>Évaluer honnêtement</h3>
<p>On sépare les données : une partie sert à l'entraînement, une autre, jamais vue par le modèle, sert au <strong>test</strong>. Un modèle qui réussit à l'entraînement mais échoue au test souffre de <strong>surapprentissage</strong> : il a mémorisé au lieu de généraliser.</p>
<p>La qualité des données est déterminante : « garbage in, garbage out ». Des données insuffisantes, erronées ou non représentatives donnent un modèle peu fiable.</p>`,
          },
          {
            title: "IA générative et grands modèles de langage",
            html: `<h3>Produire du contenu nouveau</h3>
<p>L'IA <strong>générative</strong> crée du texte, des images, du son ou du code. Les <strong>grands modèles de langage</strong> (LLM) sont entraînés sur d'immenses quantités de texte pour une tâche simple en apparence : <strong>prédire le mot suivant</strong> (plus exactement, le « jeton » suivant) d'après le contexte.</p>
<h3>Conséquences à connaître</h3>
<ul>
<li>Le modèle produit un texte <strong>plausible</strong>, pas nécessairement <strong>vrai</strong>.</li>
<li>Il peut commettre des <strong>hallucinations</strong> : affirmer avec aplomb un fait ou une référence inventés.</li>
<li>Ses connaissances s'arrêtent à la date de son entraînement, sauf s'il est relié à des sources externes.</li>
<li>Il ne se souvient que du contexte de la conversation en cours.</li>
</ul>
<h3>Bon réflexe</h3>
<p>Traitez la réponse comme un <strong>brouillon à vérifier</strong>, surtout pour les chiffres, les dates, les citations, les textes juridiques ou médicaux. Plus l'enjeu est important, plus la relecture humaine est indispensable.</p>`,
          },
        ],
        quiz: [
          q(
            "À quoi sert le jeu de données de test ?",
            [
              "À entraîner le modèle plus longtemps",
              "À évaluer le modèle sur des exemples qu'il n'a jamais vus",
              "À corriger les erreurs d'orthographe",
              "À stocker les paramètres",
            ],
            1,
          ),
          mq(
            "Quelles affirmations sur les grands modèles de langage sont exactes ? (plusieurs réponses)",
            [
              "Ils prédisent la suite d'un texte d'après le contexte",
              "Ils garantissent que chaque réponse est exacte",
              "Ils peuvent produire des hallucinations",
              "Leurs connaissances ont une date limite d'entraînement",
            ],
            [0, 2, 3],
          ),
          vf("Un modèle qui réussit à l'entraînement mais échoue au test souffre de surapprentissage.", true),
        ],
      },
      {
        title: "Utiliser l'IA de façon efficace et responsable",
        description: "Rédiger de bonnes consignes, repérer les biais et protéger ses données.",
        minutes: 50,
        lessons: [
          {
            title: "Rédiger de bonnes consignes",
            html: `<h3>Une consigne précise donne une réponse utile</h3>
<p>La qualité du résultat dépend beaucoup de la formulation de la demande, appelée <strong>prompt</strong>. Une bonne consigne comporte quatre éléments :</p>
<ol>
<li><strong>Le rôle</strong> : « Tu es conseiller en recrutement. »</li>
<li><strong>Le contexte</strong> : public visé, situation, contraintes.</li>
<li><strong>La tâche</strong> : verbe d'action clair (rédiger, comparer, résumer).</li>
<li><strong>Le format attendu</strong> : longueur, ton, structure (tableau, liste de cinq points).</li>
</ol>
<h3>Techniques simples</h3>
<ul>
<li>Donner un <strong>exemple</strong> du résultat souhaité.</li>
<li>Demander de procéder <strong>par étapes</strong> pour les tâches complexes.</li>
<li>Itérer : corriger et préciser plutôt que tout recommencer.</li>
<li>Demander à l'IA de signaler ce qu'elle ignore ou suppose.</li>
</ul>
<p>Comparez : « Écris un e-mail » donne un résultat générique ; « Rédige un e-mail de relance poli, de 80 mots, pour un client dont la facture a 15 jours de retard » donne un texte immédiatement exploitable.</p>`,
          },
          {
            title: "Biais, confidentialité et usage responsable",
            html: `<h3>Les biais</h3>
<p>Un modèle apprend à partir de données produites par des humains : il en reproduit les <strong>biais</strong>. Un outil de tri de CV entraîné sur d'anciens recrutements peut ainsi défavoriser des profils sous-représentés. Les biais viennent des données, mais aussi des choix de conception.</p>
<h3>Protéger les informations</h3>
<ul>
<li>Ne saisissez pas de données personnelles, confidentielles ou stratégiques dans un outil public sans connaître sa politique de conservation.</li>
<li>Anonymisez les noms et chiffres sensibles.</li>
<li>Respectez les règles de votre organisation et la réglementation locale sur les données personnelles.</li>
</ul>
<h3>Principes d'un usage responsable</h3>
<ol>
<li><strong>Vérifier</strong> les informations avant de les diffuser.</li>
<li><strong>Rester responsable</strong> : l'humain qui publie ou décide répond du résultat.</li>
<li><strong>Être transparent</strong> quand un contenu a été produit avec l'IA, si le contexte l'exige.</li>
<li><strong>Respecter</strong> les droits d'auteur et les personnes (pas de contenu trompeur ni d'imitation de voix sans accord).</li>
</ol>`,
          },
        ],
        quiz: [
          mq(
            "Quels éléments améliorent une consigne donnée à un assistant IA ? (plusieurs réponses)",
            ["Préciser le format attendu", "Rester le plus vague possible", "Donner le contexte", "Indiquer la tâche avec un verbe clair"],
            [0, 2, 3],
          ),
          q(
            "D'où viennent principalement les biais d'un modèle ?",
            [
              "Des couleurs de l'interface",
              "De la vitesse de l'ordinateur",
              "Des données d'entraînement et des choix de conception",
              "De la météo",
            ],
            2,
          ),
          vf(
            "Il est prudent de saisir des données confidentielles de clients dans n'importe quel outil d'IA public.",
            false,
          ),
        ],
      },
    ],
    exam: [
      q(
        "L'apprentissage profond est :",
        [
          "Une branche de l'apprentissage automatique utilisant des réseaux de neurones à nombreuses couches",
          "Un synonyme de base de données",
          "Une méthode sans aucune donnée",
          "Un langage de programmation",
        ],
        0,
      ),
      q(
        "Regrouper des clients aux comportements proches sans étiquettes relève de :",
        ["L'apprentissage supervisé", "L'apprentissage non supervisé", "L'apprentissage par renforcement", "La saisie manuelle"],
        1,
      ),
      vf("L'IA actuelle est dite étroite car elle est spécialisée sur des tâches précises.", true),
      q(
        "Que signifie le surapprentissage ?",
        [
          "Le modèle apprend trop vite",
          "Le modèle a mémorisé l'entraînement et généralise mal",
          "Le modèle manque de mémoire vive",
          "Le modèle refuse de répondre",
        ],
        1,
      ),
      q(
        "Quelle tâche de base effectue un grand modèle de langage ?",
        ["Vérifier chaque fait sur Internet", "Calculer exactement toute opération", "Prédire le jeton suivant d'après le contexte", "Stocker toutes les pages web"],
        2,
      ),
      mq(
        "Quels réflexes permettent de limiter les risques liés aux hallucinations ? (plusieurs réponses)",
        [
          "Vérifier chiffres, dates et citations",
          "Publier directement la réponse",
          "Relire avec un regard humain pour les enjeux importants",
          "Demander à l'outil de signaler ce qu'il suppose",
        ],
        [0, 2, 3],
      ),
      q(
        "Quelle consigne est la plus efficace ?",
        [
          "« Écris un texte. »",
          "« Rédige une annonce de 60 mots, ton chaleureux, pour une formation en comptabilité destinée aux jeunes diplômés. »",
          "« Aide-moi. »",
          "« Fais mieux. »",
        ],
        1,
      ),
      vf(
        "Un outil de tri de CV entraîné sur d'anciens recrutements peut reproduire les biais de ces recrutements.",
        true,
      ),
    ],
  },
  {
    title: "Cybersécurité au quotidien",
    subtitle: "Mots de passe, hameçonnage, mobile et sauvegardes : les bons réflexes pour se protéger",
    description:
      "Les attaques visent d'abord les personnes, pas les machines. Cette formation vous donne les réflexes essentiels pour protéger vos comptes, reconnaître les messages frauduleux, sécuriser votre téléphone et vos réseaux, sauvegarder vos données et réagir calmement en cas d'incident. Pratique, sans jargon, utile au travail comme à la maison.",
    category: "Cloud et sécurité",
    level: "beginner",
    minutes: 120,
    price: 0,
    objectives: [
      "Créer et gérer des mots de passe robustes avec un gestionnaire",
      "Activer l'authentification à deux facteurs sur ses comptes",
      "Reconnaître un message d'hameçonnage et réagir correctement",
      "Sécuriser son téléphone, son ordinateur et son Wi-Fi",
      "Appliquer la règle de sauvegarde 3-2-1",
      "Savoir quoi faire en cas de compromission de compte",
    ],
    requirements: ["Utiliser régulièrement un téléphone ou un ordinateur"],
    modules: [
      {
        title: "Protéger ses comptes",
        description: "Mots de passe solides, double authentification et gestionnaire de mots de passe.",
        minutes: 40,
        lessons: [
          {
            title: "Des mots de passe robustes",
            html: `<h3>Ce qui fait la force d'un mot de passe</h3>
<p>La <strong>longueur</strong> compte plus que la complexité apparente. Un mot de passe de 14 caractères ou plus est bien plus difficile à deviner qu'un mot court mêlant symboles et chiffres. Une <strong>phrase de passe</strong> composée de plusieurs mots sans lien, par exemple « mangue-horizon-tableau-pirogue », est à la fois solide et mémorisable.</p>
<h3>Les erreurs fréquentes</h3>
<ul>
<li>Utiliser une date de naissance, un prénom ou « 123456 ».</li>
<li><strong>Réutiliser</strong> le même mot de passe sur plusieurs services : si l'un est piraté, tous les comptes tombent (attaque par « bourrage d'identifiants »).</li>
<li>Noter ses mots de passe sur un papier visible ou dans un fichier non protégé.</li>
</ul>
<h3>Règle d'or</h3>
<p>Un mot de passe <strong>unique par compte</strong>. Cela devient possible grâce à un gestionnaire de mots de passe, qui génère, stocke et remplit automatiquement des mots de passe longs et aléatoires. Vous n'avez alors à retenir qu'une seule phrase de passe maîtresse, très solide.</p>`,
          },
          {
            title: "Double authentification et gestionnaires",
            html: `<h3>Un second verrou</h3>
<p>L'<strong>authentification à deux facteurs</strong> (2FA, ou double authentification) exige une seconde preuve en plus du mot de passe. Un pirate qui connaît le mot de passe ne peut alors pas entrer sans ce second facteur.</p>
<h3>Les formes de second facteur, de la plus fiable à la moins fiable</h3>
<ol>
<li>La <strong>clé de sécurité physique</strong> (USB ou NFC) : très résistante à l'hameçonnage.</li>
<li>L'<strong>application d'authentification</strong> qui génère un code temporaire.</li>
<li>Le <strong>SMS</strong> : mieux que rien, mais vulnérable au détournement de carte SIM.</li>
</ol>
<h3>Où l'activer en priorité</h3>
<ul>
<li>La messagerie principale, car elle permet de réinitialiser tous les autres mots de passe.</li>
<li>Les comptes bancaires et de paiement mobile.</li>
<li>Les réseaux sociaux et le stockage en ligne.</li>
</ul>
<p>Ne communiquez jamais un code reçu par SMS ou affiché dans l'application, même à une personne se présentant comme le support technique : aucun service sérieux ne le demande.</p>`,
          },
        ],
        quiz: [
          q(
            "Quel critère améliore le plus la solidité d'un mot de passe ?",
            ["Commencer par une majuscule", "Sa longueur", "Y inclure son prénom", "Le changer chaque jour"],
            1,
          ),
          vf(
            "Réutiliser le même mot de passe sur plusieurs comptes est sans risque si le mot de passe est compliqué.",
            false,
            "Si un seul service est piraté, tous les comptes utilisant ce mot de passe sont exposés.",
          ),
          mq(
            "Quels éléments peuvent servir de second facteur d'authentification ? (plusieurs réponses)",
            ["Un code d'une application d'authentification", "Le nom de jeune fille de sa mère affiché publiquement", "Une clé de sécurité physique", "Un code reçu par SMS"],
            [0, 2, 3],
          ),
        ],
      },
      {
        title: "Se défendre contre l'hameçonnage et sécuriser ses appareils",
        description: "Repérer les arnaques, mettre à jour, verrouiller, sécuriser le Wi-Fi.",
        minutes: 40,
        lessons: [
          {
            title: "Reconnaître l'hameçonnage",
            html: `<h3>Une attaque qui exploite la confiance</h3>
<p>L'<strong>hameçonnage</strong> (phishing) consiste à se faire passer pour une banque, un opérateur, un employeur ou un collègue afin d'obtenir des identifiants, des codes ou de l'argent. Il passe par e-mail, SMS, appel ou messagerie instantanée.</p>
<h3>Les signaux d'alerte</h3>
<ul>
<li>Un <strong>sentiment d'urgence</strong> ou une menace : « votre compte sera fermé sous 24 heures ».</li>
<li>Un expéditeur dont l'adresse ressemble à la vraie, mais comporte une faute ou un domaine différent.</li>
<li>Un lien dont l'adresse réelle (visible en survolant) diffère du texte affiché.</li>
<li>Une pièce jointe inattendue, surtout un fichier compressé ou exécutable.</li>
<li>Une demande de mot de passe, de code ou de virement inhabituel.</li>
</ul>
<h3>Que faire ?</h3>
<ol>
<li>Ne cliquez pas et ne répondez pas.</li>
<li>Vérifiez par un autre canal : appelez l'organisme avec un numéro que vous connaissez déjà.</li>
<li>Signalez le message à votre service informatique ou à la plateforme concernée, puis supprimez-le.</li>
</ol>`,
          },
          {
            title: "Appareils, mises à jour et Wi-Fi",
            html: `<h3>Les bases de l'hygiène numérique</h3>
<ul>
<li><strong>Mises à jour</strong> : elles corrigent des failles que les attaquants exploitent. Activez les mises à jour automatiques du système et des applications.</li>
<li><strong>Verrouillage de l'écran</strong> par code, empreinte ou visage, avec verrouillage automatique rapide.</li>
<li><strong>Applications</strong> : installez-les uniquement depuis les boutiques officielles et vérifiez les autorisations demandées (une lampe torche n'a pas besoin de vos contacts).</li>
<li><strong>Antivirus</strong> reconnu sur ordinateur, sans en cumuler plusieurs.</li>
<li><strong>Chiffrement</strong> du disque ou du téléphone en cas de perte ou de vol.</li>
</ul>
<h3>Le réseau Wi-Fi</h3>
<ol>
<li>Sur votre box ou routeur, changez le mot de passe d'administration d'origine.</li>
<li>Utilisez le chiffrement <strong>WPA2 ou WPA3</strong> avec une phrase de passe longue.</li>
<li>Sur un Wi-Fi public, évitez les opérations sensibles (banque) ou utilisez un VPN de confiance.</li>
</ol>
<p>Un <strong>VPN</strong> chiffre votre connexion entre votre appareil et le serveur du VPN ; il ne vous rend pas anonyme pour autant.</p>`,
          },
        ],
        quiz: [
          q(
            "Vous recevez un SMS d'une prétendue banque exigeant une action sous 2 heures. Quelle est la meilleure réaction ?",
            [
              "Cliquer vite sur le lien",
              "Répondre au SMS pour demander des détails",
              "Contacter la banque avec un numéro officiel que vous connaissez",
              "Transférer le SMS à vos amis",
            ],
            2,
          ),
          mq(
            "Quels indices peuvent trahir un message d'hameçonnage ? (plusieurs réponses)",
            ["Un ton d'urgence ou de menace", "Un lien dont l'adresse réelle diffère du texte", "Une adresse d'expéditeur légèrement fausse", "Un message qui vous appelle par votre nom et vous remercie"],
            [0, 1, 2],
          ),
          vf("Les mises à jour automatiques corrigent des failles de sécurité connues.", true),
        ],
      },
      {
        title: "Sauvegarder et réagir en cas d'incident",
        description: "Règle 3-2-1, protection contre les rançongiciels et conduite à tenir.",
        minutes: 40,
        lessons: [
          {
            title: "Sauvegarder ses données",
            html: `<h3>Perdre ses données peut arriver à tout le monde</h3>
<p>Panne de disque, vol, incendie, erreur de manipulation ou <strong>rançongiciel</strong> (programme qui chiffre vos fichiers et exige une rançon) : une sauvegarde est la meilleure assurance.</p>
<h3>La règle 3-2-1</h3>
<ol>
<li><strong>3</strong> copies de vos données (l'original et deux sauvegardes) ;</li>
<li>sur <strong>2</strong> types de supports différents (disque externe, stockage en ligne) ;</li>
<li>dont <strong>1</strong> copie conservée hors site, loin de l'original.</li>
</ol>
<h3>Bonnes pratiques</h3>
<ul>
<li><strong>Automatiser</strong> : une sauvegarde manuelle finit par être oubliée.</li>
<li>Déconnecter le disque de sauvegarde après usage, sinon un rançongiciel peut aussi le chiffrer.</li>
<li><strong>Tester la restauration</strong> de temps en temps : une sauvegarde jamais testée est une sauvegarde incertaine.</li>
<li>Chiffrer les sauvegardes contenant des données sensibles.</li>
</ul>
<p>Synchroniser un dossier avec un service en ligne n'est pas une sauvegarde à elle seule : une suppression ou un chiffrement malveillant se répercute sur la copie.</p>`,
          },
          {
            title: "Que faire en cas de compromission ?",
            html: `<h3>Réagir vite et calmement</h3>
<p>Signes possibles : connexions inconnues, messages envoyés à votre insu, mot de passe qui ne fonctionne plus, ordinateur anormalement lent ou fenêtres suspectes.</p>
<h3>Les premières mesures</h3>
<ol>
<li><strong>Isoler</strong> : déconnectez l'appareil du réseau (Wi-Fi, câble) s'il est infecté.</li>
<li><strong>Changer</strong> le mot de passe du compte touché, depuis un appareil sain, ainsi que celui des comptes qui le partageaient.</li>
<li><strong>Activer ou vérifier</strong> la double authentification et déconnecter les sessions inconnues.</li>
<li><strong>Prévenir</strong> vos contacts si votre compte a envoyé des messages frauduleux.</li>
<li><strong>Contacter</strong> votre banque en cas de données bancaires exposées, pour bloquer la carte ou le service.</li>
</ol>
<h3>Au travail</h3>
<p>Signalez immédiatement l'incident à votre service informatique, même si vous craignez d'avoir fait une erreur : plus l'alerte est rapide, plus les dégâts sont limités. Ne payez pas de rançon sans conseil spécialisé : rien ne garantit la récupération des fichiers.</p>`,
          },
        ],
        quiz: [
          q(
            "Que signifie la règle de sauvegarde 3-2-1 ?",
            [
              "3 mots de passe, 2 appareils, 1 antivirus",
              "3 copies, 2 types de supports, 1 copie hors site",
              "3 sauvegardes par jour, 2 par semaine, 1 par mois",
              "3 utilisateurs, 2 administrateurs, 1 invité",
            ],
            1,
          ),
          vf(
            "Synchroniser un dossier avec un service en ligne suffit toujours comme sauvegarde.",
            false,
            "Une suppression ou un chiffrement malveillant se répercute aussi sur la copie synchronisée.",
          ),
          q(
            "Votre ordinateur est probablement infecté par un logiciel malveillant. Que faire en premier ?",
            ["Le déconnecter du réseau", "Continuer à travailler normalement", "Envoyer vos fichiers à un collègue", "Payer immédiatement la rançon demandée"],
            0,
          ),
        ],
      },
    ],
    exam: [
      q(
        "Quelle pratique est la plus recommandée pour gérer de nombreux mots de passe ?",
        ["Utiliser le même partout", "Les écrire sur un papier posé sur le bureau", "Utiliser un gestionnaire de mots de passe", "Utiliser sa date de naissance"],
        2,
      ),
      vf("Une phrase de passe de plusieurs mots sans lien entre eux peut être à la fois solide et mémorisable.", true),
      q(
        "Quel second facteur est le plus résistant à l'hameçonnage ?",
        ["Un code reçu par SMS", "Une clé de sécurité physique", "Une question secrète", "Le prénom de son animal"],
        1,
      ),
      mq(
        "Que faire face à un message suspect ? (plusieurs réponses)",
        ["Ne pas cliquer sur les liens", "Vérifier par un autre canal officiel", "Le signaler puis le supprimer", "Répondre pour confirmer son identité"],
        [0, 1, 2],
      ),
      q(
        "Pourquoi installer rapidement les mises à jour ?",
        ["Pour changer l'apparence de l'appareil", "Pour corriger des failles exploitées par les attaquants", "Pour libérer de la mémoire uniquement", "Pour avoir un meilleur signal Wi-Fi"],
        1,
      ),
      q(
        "Quel chiffrement Wi-Fi est à privilégier à la maison ?",
        ["Aucun, réseau ouvert", "WEP", "WPA2 ou WPA3", "Un simple mot de passe de 4 chiffres"],
        2,
      ),
      vf("Un VPN rend l'utilisateur totalement anonyme sur Internet.", false, "Il chiffre la connexion jusqu'au serveur du VPN, mais n'assure pas l'anonymat complet."),
      q(
        "Après la compromission d'un compte de messagerie, quelle mesure fait partie des priorités ?",
        ["Changer le mot de passe depuis un appareil sain et vérifier la double authentification", "Attendre quelques semaines", "Créer un mot de passe plus court", "Supprimer son antivirus"],
        0,
      ),
    ],
  },
  {
    title: "Git et travail collaboratif avec GitHub",
    subtitle: "Versionner son code, travailler en branches et collaborer par pull requests",
    description:
      "Git est l'outil de référence pour suivre l'historique d'un projet et travailler à plusieurs sans s'écraser mutuellement. Vous apprenez les commandes essentielles, la création de branches, la fusion et la résolution de conflits, puis le flux de travail collaboratif avec dépôt distant, pull requests et revue de code.",
    category: "Cloud et sécurité",
    level: "intermediate",
    minutes: 180,
    price: 10000,
    objectives: [
      "Initialiser un dépôt et enregistrer des modifications avec des commits clairs",
      "Consulter l'historique et annuler des changements en sécurité",
      "Créer, fusionner et supprimer des branches",
      "Résoudre un conflit de fusion",
      "Synchroniser un dépôt local avec un dépôt distant",
      "Contribuer via une pull request et une revue de code",
    ],
    requirements: ["Savoir utiliser un terminal pour les commandes de base", "Avoir déjà écrit du code ou des fichiers texte"],
    modules: [
      {
        title: "Les bases de Git",
        description: "Dépôt, zone d'index, commits et historique.",
        minutes: 60,
        lessons: [
          {
            title: "Dépôt, index et commits",
            html: `<h3>Pourquoi versionner ?</h3>
<p>Un système de gestion de versions conserve l'historique de chaque modification : qui a changé quoi, quand, et pourquoi. Git est <strong>distribué</strong> : chaque copie du projet contient tout l'historique.</p>
<h3>Les trois zones</h3>
<ol>
<li>Le <strong>répertoire de travail</strong> : vos fichiers tels que vous les éditez.</li>
<li>L'<strong>index</strong> (staging area) : ce que vous préparez pour le prochain commit.</li>
<li>Le <strong>dépôt</strong> : l'historique des commits enregistrés.</li>
</ol>
<h3>Les commandes de base</h3>
<ul>
<li><strong>git init</strong> crée un dépôt dans le dossier courant.</li>
<li><strong>git status</strong> montre l'état des fichiers.</li>
<li><strong>git add fichier</strong> place des modifications dans l'index.</li>
<li><strong>git commit -m "message"</strong> enregistre l'index dans l'historique.</li>
</ul>
<p>Un bon commit est <strong>petit et cohérent</strong>, avec un message qui explique l'intention : « Corrige le calcul de la remise » est plus utile que « modifs ». Le fichier <strong>.gitignore</strong> liste ce qu'il ne faut pas suivre (dépendances, mots de passe, fichiers générés).</p>`,
          },
          {
            title: "Consulter l'historique et annuler",
            html: `<h3>Explorer le passé</h3>
<ul>
<li><strong>git log --oneline</strong> affiche l'historique sur une ligne par commit.</li>
<li><strong>git diff</strong> montre les modifications non encore ajoutées à l'index ; <strong>git diff --staged</strong> celles de l'index.</li>
<li><strong>git show &lt;commit&gt;</strong> détaille un commit précis.</li>
</ul>
<h3>Annuler en sécurité</h3>
<ol>
<li><strong>git restore fichier</strong> abandonne les modifications locales d'un fichier (action irréversible pour ces modifications).</li>
<li><strong>git restore --staged fichier</strong> retire un fichier de l'index sans toucher à son contenu.</li>
<li><strong>git revert &lt;commit&gt;</strong> crée un <em>nouveau</em> commit qui annule un commit précédent : l'historique reste intact, ce qui convient aux commits déjà partagés.</li>
<li><strong>git commit --amend</strong> corrige le dernier commit, à n'utiliser que s'il n'a pas encore été publié.</li>
</ol>
<blockquote>Règle : ne réécrivez jamais l'historique déjà partagé avec d'autres, sous peine de leur causer des conflits difficiles à démêler.</blockquote>`,
          },
        ],
        quiz: [
          q(
            "Quelle commande enregistre dans l'historique ce qui se trouve dans l'index ?",
            ["git add", "git status", "git commit", "git init"],
            2,
          ),
          q(
            "Quelle commande annule un commit en créant un nouveau commit, sans réécrire l'historique ?",
            ["git revert", "git init", "git diff", "git log"],
            0,
          ),
          vf("Git est distribué : chaque copie du dépôt contient l'historique complet.", true),
        ],
      },
      {
        title: "Branches et fusions",
        description: "Travailler en parallèle, fusionner et résoudre les conflits.",
        minutes: 60,
        lessons: [
          {
            title: "Créer et fusionner des branches",
            html: `<h3>Isoler son travail</h3>
<p>Une <strong>branche</strong> est une ligne de développement indépendante. Elle permet de développer une fonctionnalité ou de corriger un bogue sans perturber la version stable, généralement située sur la branche <strong>main</strong>.</p>
<h3>Les commandes</h3>
<ul>
<li><strong>git branch</strong> liste les branches.</li>
<li><strong>git switch -c ma-fonction</strong> crée une branche et s'y place (ancienne forme : git checkout -b).</li>
<li><strong>git switch main</strong> revient sur la branche principale.</li>
<li><strong>git merge ma-fonction</strong> intègre la branche dans celle où l'on se trouve.</li>
<li><strong>git branch -d ma-fonction</strong> supprime une branche déjà fusionnée.</li>
</ul>
<h3>Bonnes pratiques</h3>
<ol>
<li>Une branche par tâche, de courte durée.</li>
<li>Des noms parlants : <strong>feature/panier</strong>, <strong>fix/calcul-remise</strong>.</li>
<li>Se mettre à jour depuis main régulièrement pour limiter les écarts.</li>
</ol>
<p>Une fusion <strong>fast-forward</strong> se produit quand main n'a pas avancé : Git déplace simplement le pointeur, sans commit de fusion.</p>`,
          },
          {
            title: "Résoudre un conflit",
            html: `<h3>Quand Git ne sait pas choisir</h3>
<p>Un <strong>conflit</strong> survient lorsque deux branches modifient les mêmes lignes d'un fichier, ou lorsqu'une branche modifie un fichier que l'autre a supprimé. Git interrompt la fusion et marque les zones concernées dans le fichier.</p>
<h3>Les marqueurs</h3>
<p>Le fichier contient des repères : <strong>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</strong> (votre version), <strong>=======</strong> (séparateur) et <strong>&gt;&gt;&gt;&gt;&gt;&gt;&gt; nom-de-branche</strong> (l'autre version).</p>
<h3>La marche à suivre</h3>
<ol>
<li>Exécutez <strong>git status</strong> pour lister les fichiers en conflit.</li>
<li>Ouvrez chaque fichier, décidez du contenu final (l'une, l'autre ou un mélange) et supprimez les marqueurs.</li>
<li>Testez que le projet fonctionne toujours.</li>
<li><strong>git add</strong> le fichier résolu, puis <strong>git commit</strong> pour terminer la fusion.</li>
</ol>
<p>Pour abandonner : <strong>git merge --abort</strong> restaure l'état d'avant la fusion. Pour limiter les conflits, faites de petites modifications, fusionnez souvent et communiquez avec l'équipe sur les fichiers sensibles.</p>`,
          },
        ],
        quiz: [
          q(
            "Quelle commande crée une nouvelle branche et s'y place ?",
            ["git branch -d", "git merge", "git switch -c", "git log"],
            2,
          ),
          mq(
            "Dans quels cas un conflit de fusion peut-il se produire ? (plusieurs réponses)",
            [
              "Deux branches modifient les mêmes lignes",
              "Une branche modifie un fichier supprimé par l'autre",
              "Deux branches modifient des fichiers différents",
              "Une branche est créée sans aucun commit",
            ],
            [0, 1],
          ),
          vf("Après avoir résolu un conflit dans un fichier, il faut l'ajouter avec git add puis valider avec git commit.", true),
        ],
      },
      {
        title: "Collaborer avec un dépôt distant",
        description: "Pousser, récupérer, proposer des changements par pull request.",
        minutes: 60,
        lessons: [
          {
            title: "Dépôts distants : clone, push, pull",
            html: `<h3>Partager le travail</h3>
<p>Un <strong>dépôt distant</strong> est une copie du projet hébergée sur un serveur (GitHub, GitLab, Bitbucket). Il sert de point de rencontre pour l'équipe. Par convention, il s'appelle <strong>origin</strong>.</p>
<h3>Les commandes essentielles</h3>
<ul>
<li><strong>git clone &lt;url&gt;</strong> copie un dépôt distant sur votre machine, avec son historique.</li>
<li><strong>git remote -v</strong> affiche les dépôts distants configurés.</li>
<li><strong>git push origin ma-branche</strong> envoie vos commits vers le dépôt distant.</li>
<li><strong>git fetch</strong> récupère les nouveautés sans modifier votre travail.</li>
<li><strong>git pull</strong> récupère puis intègre les nouveautés (fetch suivi d'une fusion).</li>
</ul>
<h3>Réflexes d'équipe</h3>
<ol>
<li>Faites un <strong>pull</strong> avant de commencer à travailler.</li>
<li>Poussez régulièrement, pour sauvegarder et partager.</li>
<li>Si un push est refusé, c'est que le distant contient des commits que vous n'avez pas : récupérez-les d'abord.</li>
<li>Ne poussez jamais de secrets (mots de passe, clés d'API) : même supprimés ensuite, ils restent dans l'historique.</li>
</ol>`,
          },
          {
            title: "Pull requests et revue de code",
            html: `<h3>Proposer plutôt qu'imposer</h3>
<p>Une <strong>pull request</strong> (ou merge request) est une demande d'intégration d'une branche dans une autre, généralement main. Elle ouvre un espace de discussion avant la fusion.</p>
<h3>Le flux de travail classique</h3>
<ol>
<li>Créer une branche depuis main à jour.</li>
<li>Commiter par petites étapes et pousser la branche.</li>
<li>Ouvrir la pull request avec un titre clair et une description : quoi, pourquoi, comment tester.</li>
<li>Les relecteurs commentent, demandent des modifications ou approuvent.</li>
<li>Après approbation et vérifications automatiques réussies (tests, analyse de code), fusionner puis supprimer la branche.</li>
</ol>
<h3>Réussir une revue</h3>
<ul>
<li>Garder les pull requests <strong>courtes</strong> : au-delà de quelques centaines de lignes, la relecture devient superficielle.</li>
<li>Commenter le code, jamais la personne, avec des remarques précises et bienveillantes.</li>
<li>Protéger la branche main : interdire les envois directs et exiger au moins une approbation.</li>
</ul>
<p>Un fork permet de contribuer à un projet dont vous n'êtes pas membre : on copie le dépôt sur son compte, on modifie, puis on propose une pull request vers l'original.</p>`,
          },
        ],
        quiz: [
          q(
            "Quelle commande copie un dépôt distant sur votre machine ?",
            ["git clone", "git push", "git merge", "git remote -v"],
            0,
          ),
          q(
            "Que fait git pull ?",
            [
              "Il envoie vos commits vers le serveur",
              "Il supprime la branche courante",
              "Il récupère les nouveautés distantes et les intègre",
              "Il annule le dernier commit",
            ],
            2,
          ),
          vf("Une pull request ouvre un espace de revue avant l'intégration d'une branche.", true),
        ],
      },
    ],
    exam: [
      q(
        "Dans quel ordre travaille-t-on pour enregistrer une modification ?",
        [
          "git commit, puis git add",
          "git add, puis git commit",
          "git push, puis git init",
          "git merge, puis git add",
        ],
        1,
      ),
      vf("Le fichier .gitignore permet d'exclure du suivi certains fichiers, comme ceux contenant des secrets.", true),
      q(
        "Quel est le meilleur message de commit ?",
        ["« modifs »", "« Corrige le calcul de la remise sur les commandes de gros »", "« aaa »", "« version finale final 2 »"],
        1,
      ),
      q(
        "Quelle commande sert à voir l'historique sur une ligne par commit ?",
        ["git status", "git show --all", "git log --oneline", "git switch"],
        2,
      ),
      mq(
        "Quelles bonnes pratiques concernent les branches ? (plusieurs réponses)",
        ["Une branche par tâche", "Des noms de branche parlants", "Une seule branche pour tout le projet pendant des mois", "Se mettre à jour régulièrement depuis main"],
        [0, 1, 3],
      ),
      q(
        "Comment abandonner une fusion en conflit et revenir à l'état précédent ?",
        ["git merge --abort", "git push --force", "git init", "git clone"],
        0,
      ),
      vf(
        "Si un mot de passe a été poussé par erreur puis supprimé dans un commit suivant, il n'est plus accessible dans l'historique.",
        false,
        "Il reste présent dans l'historique : il faut le révoquer et le remplacer.",
      ),
      q(
        "Pourquoi garder les pull requests courtes ?",
        [
          "Pour que Git fonctionne plus vite",
          "Parce que GitHub limite à une ligne",
          "Pour faciliter une relecture approfondie et fiable",
          "Pour éviter d'utiliser des branches",
        ],
        2,
      ),
    ],
  },
  {
    title: "Excel avancé : formules, tableaux croisés et automatisation",
    subtitle: "Gagner des heures avec les bonnes fonctions, les tableaux croisés dynamiques et les macros",
    description:
      "Passez du niveau utilisateur au niveau expert : fonctions logiques et de recherche, références absolues, fonctions conditionnelles, tableaux structurés, tableaux croisés dynamiques, validation des données, mises en forme conditionnelles et premières macros. Des cas concrets de gestion commerciale et administrative servent de fil conducteur.",
    category: "Bureautique",
    level: "intermediate",
    minutes: 300,
    price: 20000,
    compareAtPrice: 30000,
    objectives: [
      "Maîtriser les références relatives, absolues et mixtes",
      "Utiliser SI, ET, OU, SOMME.SI.ENS et NB.SI.ENS",
      "Rechercher des données avec RECHERCHEV et RECHERCHEX",
      "Transformer des plages en tableaux structurés",
      "Analyser des données avec les tableaux croisés dynamiques",
      "Automatiser une tâche répétitive avec l'enregistreur de macros",
    ],
    requirements: ["Savoir créer un tableau et écrire une formule simple dans Excel", "Excel 2019, Microsoft 365 ou équivalent"],
    modules: [
      {
        title: "Formules et fonctions avancées",
        description: "Références, logique, fonctions conditionnelles et recherche.",
        minutes: 110,
        lessons: [
          {
            title: "Références et fonctions logiques",
            html: `<h3>Relatif, absolu, mixte</h3>
<p>Quand on recopie une formule, Excel ajuste les références. Pour figer une cellule, on utilise le signe <strong>$</strong> (touche F4) :</p>
<ul>
<li><strong>A1</strong> : relative, change dans les deux sens ;</li>
<li><strong>$A$1</strong> : absolue, ne change jamais (utile pour un taux de TVA stocké dans une cellule) ;</li>
<li><strong>$A1</strong> ou <strong>A$1</strong> : mixtes, une seule dimension est figée.</li>
</ul>
<h3>Les fonctions logiques</h3>
<p><strong>=SI(test ; valeur_si_vrai ; valeur_si_faux)</strong> renvoie un résultat selon une condition : =SI(B2&gt;=10;"Admis";"Ajourné"). Elle se combine avec :</p>
<ol>
<li><strong>ET</strong> : vrai si toutes les conditions sont vraies ;</li>
<li><strong>OU</strong> : vrai si au moins une condition est vraie ;</li>
<li><strong>SIERREUR(formule ; valeur)</strong> : remplace une erreur (#DIV/0!, #N/A) par une valeur lisible.</li>
</ol>
<p>Dans Microsoft 365, la fonction <strong>SI.CONDITIONS</strong> évite d'imbriquer de nombreux SI. Le séparateur des arguments est le point-virgule dans la version française d'Excel.</p>`,
          },
          {
            title: "Fonctions conditionnelles et de recherche",
            html: `<h3>Calculer selon des critères</h3>
<ul>
<li><strong>SOMME.SI.ENS(plage_somme ; plage_critère1 ; critère1 ; ...)</strong> additionne les valeurs répondant à plusieurs critères : ventes d'une région pour un mois donné.</li>
<li><strong>NB.SI.ENS</strong> compte les lignes répondant aux critères.</li>
<li><strong>MOYENNE.SI.ENS</strong> calcule une moyenne sous conditions.</li>
</ul>
<h3>Rechercher une information</h3>
<ol>
<li><strong>RECHERCHEV(valeur ; table ; n°_colonne ; FAUX)</strong> cherche une valeur dans la première colonne d'une table et renvoie la valeur d'une colonne à droite. Le dernier argument FAUX impose une correspondance exacte.</li>
<li><strong>RECHERCHEX</strong> (Microsoft 365) est plus souple : elle cherche dans n'importe quelle colonne, vers la gauche comme vers la droite, et gère l'absence de résultat.</li>
<li><strong>INDEX</strong> et <strong>EQUIV</strong> combinées offrent une alternative robuste, compatible avec toutes les versions.</li>
</ol>
<p>Pour éviter les erreurs, assurez-vous que les codes recherchés sont du même type (texte ou nombre) dans les deux tables et sans espaces superflus (fonction SUPPRESPACE).</p>`,
          },
        ],
        quiz: [
          q(
            "Quelle référence reste figée quelle que soit la cellule où l'on recopie la formule ?",
            ["A1", "$A$1", "A$1 uniquement vers le bas", "$A1 uniquement vers la droite"],
            1,
          ),
          q(
            "Quel argument impose une correspondance exacte dans RECHERCHEV ?",
            ["VRAI", "0 ou FAUX", "Le numéro de ligne", "Le nom de la feuille"],
            1,
          ),
          vf("SOMME.SI.ENS permet de sommer des valeurs selon plusieurs critères à la fois.", true),
        ],
      },
      {
        title: "Analyser avec les tableaux et les tableaux croisés dynamiques",
        description: "Structurer les données, les contrôler et les synthétiser.",
        minutes: 100,
        lessons: [
          {
            title: "Tableaux structurés et validation des données",
            html: `<h3>Convertir une plage en tableau</h3>
<p>En sélectionnant vos données puis <strong>Insertion &gt; Tableau</strong> (Ctrl+T), vous obtenez un tableau structuré. Avantages :</p>
<ul>
<li>les formules et la mise en forme s'étendent automatiquement aux nouvelles lignes ;</li>
<li>on peut nommer les colonnes dans les formules : =[@Quantité]*[@Prix] ;</li>
<li>filtres et tris sont intégrés, et une ligne de total est disponible ;</li>
<li>les graphiques et tableaux croisés liés se mettent à jour plus facilement.</li>
</ul>
<h3>Valider les saisies</h3>
<p>Dans <strong>Données &gt; Validation des données</strong>, vous limitez ce qu'un utilisateur peut saisir :</p>
<ol>
<li><strong>Liste déroulante</strong> pour imposer un choix parmi des valeurs prédéfinies (régions, statuts).</li>
<li><strong>Nombre entier ou décimal</strong> compris entre deux bornes.</li>
<li><strong>Date</strong> dans une période donnée.</li>
</ol>
<p>Un message d'erreur personnalisé explique la règle. Des données propres à la saisie évitent des heures de nettoyage ensuite.</p>`,
          },
          {
            title: "Tableaux croisés dynamiques et mises en forme conditionnelles",
            html: `<h3>Résumer en quelques clics</h3>
<p>Un <strong>tableau croisé dynamique</strong> (TCD) synthétise de grands volumes de données sans formule. Placez le curseur dans le tableau source puis <strong>Insertion &gt; Tableau croisé dynamique</strong>.</p>
<h3>Les quatre zones</h3>
<ul>
<li><strong>Lignes</strong> et <strong>Colonnes</strong> : les catégories d'analyse (produit, mois).</li>
<li><strong>Valeurs</strong> : le calcul (somme, nombre, moyenne).</li>
<li><strong>Filtres</strong> : pour restreindre l'analyse (région, année).</li>
</ul>
<h3>Aller plus loin</h3>
<ol>
<li>Actualisez le TCD (Alt+F5) quand les données sources changent : il ne se met pas à jour tout seul.</li>
<li>Insérez des <strong>segments</strong> pour filtrer visuellement.</li>
<li>Regroupez les dates par mois, trimestre ou année.</li>
<li>Créez un <strong>graphique croisé dynamique</strong> relié.</li>
</ol>
<h3>Mises en forme conditionnelles</h3>
<p>Elles colorent automatiquement les cellules selon leur valeur : barres de données, jeux d'icônes, échelles de couleurs, ou règle personnalisée par formule (par exemple, mettre en rouge les échéances dépassées).</p>`,
          },
        ],
        quiz: [
          q(
            "Quel raccourci convertit une plage de données en tableau structuré ?",
            ["Ctrl+T", "Ctrl+Z", "Alt+F4", "Ctrl+P"],
            0,
          ),
          mq(
            "Quelles zones composent un tableau croisé dynamique ? (plusieurs réponses)",
            ["Lignes", "Valeurs", "Macros", "Filtres"],
            [0, 1, 3],
          ),
          vf(
            "Un tableau croisé dynamique se met à jour automatiquement dès qu'on modifie les données sources.",
            false,
            "Il faut l'actualiser (clic droit puis Actualiser, ou Alt+F5).",
          ),
        ],
      },
      {
        title: "Automatiser son travail",
        description: "Macros, protection des classeurs et bonnes pratiques.",
        minutes: 90,
        lessons: [
          {
            title: "Enregistrer et utiliser une macro",
            html: `<h3>Automatiser une tâche répétitive</h3>
<p>Une <strong>macro</strong> est une suite d'actions enregistrées que l'on rejoue en un clic. Elle est écrite en <strong>VBA</strong> (Visual Basic pour Applications), mais l'enregistreur permet d'en créer sans programmer.</p>
<h3>Créer une macro</h3>
<ol>
<li>Affichez l'onglet <strong>Développeur</strong> (Fichier &gt; Options &gt; Personnaliser le ruban).</li>
<li>Cliquez sur <strong>Enregistrer une macro</strong>, donnez-lui un nom sans espace et éventuellement un raccourci clavier.</li>
<li>Effectuez les actions à automatiser (mise en forme, tri, impression).</li>
<li>Cliquez sur <strong>Arrêter l'enregistrement</strong>.</li>
<li>Enregistrez le fichier au format <strong>.xlsm</strong> : le format .xlsx ne conserve pas les macros.</li>
</ol>
<h3>Précautions</h3>
<ul>
<li>Utilisez des références relatives si la macro doit s'appliquer à différentes cellules.</li>
<li>N'activez que les macros de sources fiables : elles peuvent contenir du code malveillant.</li>
<li>Testez sur une copie du classeur, car l'annulation (Ctrl+Z) ne fonctionne pas après l'exécution d'une macro.</li>
</ul>`,
          },
          {
            title: "Protéger et fiabiliser ses classeurs",
            html: `<h3>Éviter les erreurs coûteuses</h3>
<p>Un tableur est utilisé pour décider : ses erreurs ont des conséquences. Quelques pratiques de fiabilité :</p>
<ul>
<li><strong>Séparer</strong> les données, les calculs et les résultats dans des feuilles distinctes.</li>
<li>Stocker les paramètres (taux, seuils) dans des <strong>cellules dédiées</strong> et les nommer, plutôt que de les écrire en dur dans les formules.</li>
<li>Utiliser des <strong>noms de plages</strong> explicites (TauxTVA) pour des formules lisibles.</li>
<li>Vérifier les totaux par un second calcul de contrôle.</li>
</ul>
<h3>Protéger</h3>
<ol>
<li><strong>Verrouiller</strong> les cellules à ne pas modifier puis protéger la feuille (Révision &gt; Protéger la feuille), en laissant déverrouillées les cellules de saisie.</li>
<li><strong>Protéger la structure</strong> du classeur pour empêcher la suppression de feuilles.</li>
<li>Chiffrer par mot de passe les fichiers sensibles (Fichier &gt; Informations &gt; Protéger le classeur).</li>
</ol>
<p>Pour trouver l'origine d'une erreur, utilisez <strong>Formules &gt; Audit de formules</strong> : repérer les antécédents et les dépendants d'une cellule, évaluer la formule pas à pas.</p>`,
          },
        ],
        quiz: [
          q(
            "Dans quel format faut-il enregistrer un classeur pour conserver ses macros ?",
            [".xlsx", ".xlsm", ".csv", ".txt"],
            1,
          ),
          q(
            "Pourquoi tester une macro sur une copie du classeur ?",
            [
              "Parce que Ctrl+Z ne permet pas d'annuler l'exécution d'une macro",
              "Parce que les macros ne fonctionnent que sur les copies",
              "Parce qu'elles effacent l'onglet Développeur",
              "Parce qu'elles changent le format de page",
            ],
            0,
          ),
          vf("Placer les taux et paramètres dans des cellules dédiées rend un modèle plus fiable et plus facile à mettre à jour.", true),
        ],
      },
    ],
    exam: [
      q(
        "Quelle formule renvoie « Admis » si B2 vaut au moins 10 ?",
        [
          "=SI(B2>=10;\"Admis\";\"Ajourné\")",
          "=SI(B2<10;\"Admis\")",
          "=ADMIS(B2;10)",
          "=B2>=10:\"Admis\"",
        ],
        0,
      ),
      q(
        "À quoi sert SIERREUR ?",
        ["À trier une colonne", "À remplacer une erreur de calcul par une valeur lisible", "À protéger une feuille", "À créer un graphique"],
        1,
      ),
      vf("La référence $A$1 est absolue : elle ne change pas lors d'une recopie.", true),
      q(
        "Quelle fonction additionne des valeurs selon plusieurs critères ?",
        ["SOMME", "NB.VIDE", "SOMME.SI.ENS", "ARRONDI"],
        2,
      ),
      mq(
        "Quelles fonctions permettent de rechercher une valeur dans une table ? (plusieurs réponses)",
        ["RECHERCHEV", "RECHERCHEX", "ARRONDI", "INDEX avec EQUIV"],
        [0, 1, 3],
      ),
      q(
        "Quel avantage offre un tableau structuré (Ctrl+T) ?",
        [
          "Il supprime le besoin de données",
          "Il rend les formules incorrectes",
          "Les formules et formats s'étendent automatiquement aux nouvelles lignes",
          "Il interdit tout filtre",
        ],
        2,
      ),
      vf("Un tableau croisé dynamique doit être actualisé après modification des données sources.", true),
      q(
        "Quelle règle de bonne pratique est correcte ?",
        [
          "Écrire les taux en dur dans chaque formule",
          "Stocker les paramètres dans des cellules dédiées et nommées",
          "Mélanger données et résultats sur la même zone",
          "Désactiver toutes les vérifications",
        ],
        1,
      ),
    ],
  },
  {
    title: "Power BI : concevoir des tableaux de bord décisionnels",
    subtitle: "Importer, modéliser et visualiser vos données pour piloter l'activité avec clarté",
    description:
      "Apprenez à construire un rapport Power BI complet : connexion aux sources, transformation avec Power Query, modèle en étoile, mesures DAX de base, visuels adaptés et publication. Vous appliquez les principes de conception d'un bon tableau de bord, lisible et orienté vers la décision, sur un cas de suivi des ventes.",
    category: "Bureautique",
    level: "advanced",
    minutes: 330,
    price: 35000,
    compareAtPrice: 45000,
    objectives: [
      "Importer et nettoyer des données avec Power Query",
      "Construire un modèle en étoile avec des relations correctes",
      "Écrire des mesures DAX avec SUM, CALCULATE et DIVIDE",
      "Choisir le visuel adapté à chaque question analytique",
      "Concevoir un tableau de bord lisible avec filtres et segments",
      "Publier et partager un rapport dans le service Power BI",
    ],
    requirements: ["Maîtriser les formules et tableaux croisés d'Excel", "Power BI Desktop installé (gratuit, sous Windows)"],
    modules: [
      {
        title: "Préparer les données avec Power Query",
        description: "Se connecter aux sources et transformer les données avant analyse.",
        minutes: 110,
        lessons: [
          {
            title: "Se connecter et comprendre l'environnement",
            html: `<h3>Les trois composantes</h3>
<ul>
<li><strong>Power BI Desktop</strong> : application gratuite pour créer des rapports.</li>
<li><strong>Service Power BI</strong> (en ligne) : publication, partage, actualisation programmée.</li>
<li><strong>Application mobile</strong> : consultation des rapports en déplacement.</li>
</ul>
<h3>Sources de données</h3>
<p>Power BI se connecte à des classeurs Excel, fichiers CSV, bases de données (SQL Server, MySQL, PostgreSQL), services en ligne et dossiers entiers. Deux modes principaux :</p>
<ol>
<li><strong>Importer</strong> : les données sont copiées dans le rapport, compressées, et les calculs sont très rapides. C'est le mode par défaut.</li>
<li><strong>DirectQuery</strong> : les requêtes sont envoyées à la source à chaque interaction, utile pour des volumes énormes ou des données en temps réel, mais plus lent.</li>
</ol>
<h3>Les trois vues de Desktop</h3>
<p>La vue <strong>Rapport</strong> sert à dessiner les pages, la vue <strong>Données</strong> à inspecter les tables, la vue <strong>Modèle</strong> à gérer les relations. Dès le départ, nommez vos fichiers et tables de façon claire.</p>`,
          },
          {
            title: "Transformer avec Power Query",
            html: `<h3>Nettoyer avant de visualiser</h3>
<p>L'éditeur <strong>Power Query</strong> (Transformer les données) enregistre chaque étape de nettoyage dans un journal d'« étapes appliquées », rejouées à chaque actualisation. Aucune donnée source n'est modifiée.</p>
<h3>Transformations courantes</h3>
<ul>
<li>Promouvoir la première ligne en en-têtes.</li>
<li>Définir le <strong>type de données</strong> de chaque colonne (texte, nombre, date) : une étape cruciale.</li>
<li>Supprimer des colonnes inutiles, des lignes vides, des doublons.</li>
<li>Fractionner une colonne, remplacer des valeurs, extraire une partie d'une date.</li>
<li><strong>Dépivoter</strong> des colonnes : transformer des mois en colonnes (Janv, Févr, ...) en deux colonnes Mois et Valeur, format adapté à l'analyse.</li>
<li><strong>Fusionner</strong> des requêtes (jointure) ou <strong>Ajouter</strong> des requêtes (empiler des tables de même structure).</li>
</ul>
<h3>Principe d'efficacité</h3>
<p>Filtrez et nettoyez le plus tôt possible, en amont du modèle : un modèle léger fonctionne plus vite et reste plus simple à maintenir.</p>`,
          },
        ],
        quiz: [
          q(
            "Dans quel mode les données sont-elles copiées dans le rapport pour des calculs très rapides ?",
            ["DirectQuery", "Importer", "Publier", "Dépivoter"],
            1,
          ),
          q(
            "Que permet l'opération « dépivoter » dans Power Query ?",
            [
              "Supprimer un rapport",
              "Transformer des colonnes en paires attribut-valeur sur des lignes",
              "Créer un graphique",
              "Chiffrer le fichier",
            ],
            1,
          ),
          vf("Power Query modifie les fichiers sources lors de la transformation des données.", false, "Les étapes sont rejouées sur une copie importée ; la source n'est pas altérée."),
        ],
      },
      {
        title: "Modéliser et calculer avec DAX",
        description: "Modèle en étoile, relations et premières mesures.",
        minutes: 110,
        lessons: [
          {
            title: "Le modèle en étoile",
            html: `<h3>Séparer faits et dimensions</h3>
<p>Un bon modèle Power BI suit le <strong>schéma en étoile</strong> :</p>
<ul>
<li>La <strong>table de faits</strong> au centre contient les événements mesurables : lignes de ventes avec quantité, montant, clés vers les dimensions.</li>
<li>Les <strong>tables de dimensions</strong> autour décrivent le contexte : produits, clients, régions, calendrier.</li>
</ul>
<h3>Les relations</h3>
<ol>
<li>La relation la plus courante est de type <strong>un-à-plusieurs</strong> : une ligne de dimension correspond à plusieurs lignes de faits.</li>
<li>Le filtre se propage de la dimension (côté « un ») vers la table de faits (côté « plusieurs »).</li>
<li>Évitez les relations plusieurs-à-plusieurs et les filtres bidirectionnels, sources d'ambiguïté et de lenteur.</li>
</ol>
<h3>La table Calendrier</h3>
<p>Créez une table de dates continue, reliée à la date des faits, et marquez-la comme <strong>table de dates</strong>. Elle permet les analyses par année, trimestre et mois, ainsi que les comparaisons avec la période précédente.</p>
<p>Masquez les colonnes techniques (clés) aux utilisateurs du rapport pour ne laisser que les champs utiles.</p>`,
          },
          {
            title: "Mesures DAX de base",
            html: `<h3>Colonne calculée ou mesure ?</h3>
<p>DAX (Data Analysis Expressions) est le langage de formules de Power BI.</p>
<ul>
<li>Une <strong>colonne calculée</strong> est évaluée ligne par ligne à l'actualisation et stockée dans le modèle.</li>
<li>Une <strong>mesure</strong> est évaluée à la volée, selon le contexte de filtre du visuel (la région, le mois sélectionnés). Pour les totaux et ratios, préférez toujours les mesures.</li>
</ul>
<h3>Premières mesures</h3>
<ol>
<li><strong>Chiffre d'affaires = SUM(Ventes[Montant])</strong></li>
<li><strong>Nb commandes = DISTINCTCOUNT(Ventes[IdCommande])</strong></li>
<li><strong>Panier moyen = DIVIDE([Chiffre d'affaires]; [Nb commandes])</strong> : DIVIDE gère proprement la division par zéro.</li>
<li><strong>CA Afrique = CALCULATE([Chiffre d'affaires]; Régions[Zone] = "Afrique")</strong> : CALCULATE modifie le contexte de filtre.</li>
</ol>
<h3>Comparer dans le temps</h3>
<p>Avec une table de dates, <strong>SAMEPERIODLASTYEAR</strong> renvoie la même période de l'année précédente : CA N-1 = CALCULATE([Chiffre d'affaires]; SAMEPERIODLASTYEAR(Calendrier[Date])).</p>
<p>Donnez aux mesures des noms métier clairs et regroupez-les dans une table dédiée.</p>`,
          },
        ],
        quiz: [
          q(
            "Dans un schéma en étoile, que contient la table de faits ?",
            [
              "Les descriptions des produits uniquement",
              "Les événements mesurables comme les lignes de ventes",
              "Les couleurs du rapport",
              "Les mots de passe",
            ],
            1,
          ),
          q(
            "Quelle fonction DAX gère proprement une division par zéro ?",
            ["SUM", "DIVIDE", "CALCULATE", "RELATED"],
            1,
          ),
          mq(
            "Quelles affirmations sur les mesures DAX sont exactes ? (plusieurs réponses)",
            [
              "Elles sont évaluées selon le contexte de filtre du visuel",
              "Elles sont stockées ligne par ligne comme des colonnes",
              "CALCULATE peut modifier le contexte de filtre",
              "Elles sont adaptées aux totaux et aux ratios",
            ],
            [0, 2, 3],
          ),
        ],
      },
      {
        title: "Visualiser et partager",
        description: "Choisir les visuels, concevoir la page et publier le rapport.",
        minutes: 110,
        lessons: [
          {
            title: "Choisir les bons visuels",
            html: `<h3>Une question, un visuel</h3>
<ul>
<li><strong>Carte</strong> ou <strong>indicateur</strong> : un chiffre clé (chiffre d'affaires, taux de marge).</li>
<li><strong>Histogramme / barres</strong> : comparer des catégories (ventes par produit). Triez par valeur.</li>
<li><strong>Courbe</strong> : évolution dans le temps.</li>
<li><strong>Jauge ou KPI</strong> : valeur par rapport à un objectif.</li>
<li><strong>Carte géographique</strong> : répartition par pays ou ville.</li>
<li><strong>Matrice</strong> ou <strong>tableau</strong> : détail précis, à réserver aux utilisateurs qui en ont besoin.</li>
<li><strong>Nuage de points</strong> : relation entre deux mesures.</li>
</ul>
<h3>À éviter</h3>
<ol>
<li>Le diagramme circulaire avec plus de quatre ou cinq parts : il devient illisible.</li>
<li>Les effets 3D et les couleurs décoratives qui ne portent aucune information.</li>
<li>Les axes tronqués qui trompent sur l'ampleur des écarts.</li>
</ol>
<p>Les <strong>segments</strong> (slicers) permettent à l'utilisateur de filtrer lui-même par période, région ou produit. L'interaction entre visuels (filtrage croisé) fait la force de Power BI.</p>`,
          },
          {
            title: "Concevoir la page et publier",
            html: `<h3>Principes de conception</h3>
<ol>
<li><strong>Commencer par la décision</strong> : qui lit ce tableau de bord, et quelle action doit-il permettre ?</li>
<li><strong>Hiérarchiser</strong> : les indicateurs clés en haut à gauche, les détails en dessous.</li>
<li><strong>Limiter</strong> le nombre de visuels (environ six à huit par page) et aligner les éléments sur une grille.</li>
<li><strong>Rester cohérent</strong> : même palette, mêmes formats de nombres, titres explicites avec l'unité.</li>
<li>Utiliser la couleur avec parcimonie pour attirer l'œil sur l'essentiel (écart négatif, alerte).</li>
</ol>
<h3>Publier et partager</h3>
<ul>
<li><strong>Publier</strong> depuis Desktop vers un espace de travail du service Power BI (compte professionnel nécessaire).</li>
<li>Configurer l'<strong>actualisation programmée</strong>, via une passerelle pour les sources locales.</li>
<li>Partager un rapport ou le regrouper dans une <strong>application</strong> destinée à un public large.</li>
<li>Appliquer la <strong>sécurité au niveau des lignes</strong> (RLS) pour que chaque responsable ne voie que ses données.</li>
</ul>
<p>Testez le rapport avec de vrais utilisateurs : un tableau de bord qui nécessite une explication a besoin d'être simplifié.</p>`,
          },
        ],
        quiz: [
          q(
            "Quel visuel est le plus adapté pour montrer l'évolution du chiffre d'affaires mois après mois ?",
            ["Une courbe", "Un diagramme circulaire de 15 parts", "Une carte géographique", "Une jauge"],
            0,
          ),
          vf(
            "La sécurité au niveau des lignes (RLS) permet de limiter les données visibles selon l'utilisateur.",
            true,
          ),
          mq(
            "Quelles pratiques améliorent la lisibilité d'un tableau de bord ? (plusieurs réponses)",
            [
              "Placer les indicateurs clés en haut",
              "Multiplier les effets 3D",
              "Rester cohérent dans les couleurs et formats",
              "Limiter le nombre de visuels par page",
            ],
            [0, 2, 3],
          ),
        ],
      },
    ],
    exam: [
      q(
        "Quelle application permet de créer des rapports Power BI sur son ordinateur ?",
        ["Power BI Mobile", "Power BI Desktop", "Power Automate", "Power Query Online uniquement"],
        1,
      ),
      q(
        "Quelle étape de Power Query est particulièrement importante après le chargement ?",
        ["Définir le type de données de chaque colonne", "Changer l'icône du rapport", "Supprimer la source", "Imprimer le tableau"],
        0,
      ),
      vf("Dans un schéma en étoile, les tables de dimensions décrivent le contexte des faits.", true),
      q(
        "Dans une relation un-à-plusieurs, le filtre se propage généralement :",
        ["De la table de faits vers la dimension", "De la dimension vers la table de faits", "Dans aucun sens", "Uniquement vers les tables masquées"],
        1,
      ),
      q(
        "Quelle mesure calcule un panier moyen de façon sûre ?",
        [
          "=Montant / Commandes",
          "Panier moyen = DIVIDE([Chiffre d'affaires]; [Nb commandes])",
          "Panier moyen = SUM(Commandes)",
          "Panier moyen = IF(1;2)",
        ],
        1,
      ),
      mq(
        "Quels éléments sont des bonnes pratiques de modélisation ? (plusieurs réponses)",
        [
          "Créer une table Calendrier continue",
          "Éviter les relations plusieurs-à-plusieurs inutiles",
          "Multiplier les filtres bidirectionnels partout",
          "Masquer les colonnes techniques",
        ],
        [0, 1, 3],
      ),
      vf(
        "Un diagramme circulaire de quinze parts est le meilleur choix pour comparer quinze produits.",
        false,
        "Au-delà de quatre ou cinq parts, un histogramme trié est bien plus lisible.",
      ),
      q(
        "À quoi sert une passerelle (gateway) dans le service Power BI ?",
        [
          "À dessiner les visuels",
          "À actualiser des données situées sur un réseau local",
          "À traduire le rapport",
          "À créer des mesures DAX",
        ],
        1,
      ),
    ],
  },
  {
    title: "Introduction au cloud computing",
    subtitle: "Comprendre IaaS, PaaS et SaaS, les avantages du cloud, ses coûts et sa sécurité",
    description:
      "Le cloud change la façon dont les entreprises hébergent et utilisent leurs applications. Cette formation explique les modèles de service et de déploiement, les grands services d'un fournisseur (calcul, stockage, réseau, bases de données), la gestion des coûts et le partage des responsabilités de sécurité. Elle aide à décider quand et comment migrer.",
    category: "Cloud et sécurité",
    level: "beginner",
    minutes: 150,
    price: 7500,
    objectives: [
      "Définir le cloud computing et ses caractéristiques essentielles",
      "Distinguer IaaS, PaaS et SaaS ainsi que cloud public, privé et hybride",
      "Décrire les services de base : calcul, stockage, réseau, bases de données",
      "Expliquer le modèle de responsabilité partagée en sécurité",
      "Estimer et maîtriser les coûts d'une solution cloud",
    ],
    requirements: ["Connaissances générales en informatique (serveur, réseau, application)"],
    modules: [
      {
        title: "Les fondamentaux du cloud",
        description: "Définition, caractéristiques et modèles de service ou de déploiement.",
        minutes: 50,
        lessons: [
          {
            title: "Qu'est-ce que le cloud ?",
            html: `<h3>Des ressources informatiques à la demande</h3>
<p>Le <strong>cloud computing</strong> consiste à utiliser, via Internet, des ressources informatiques (serveurs, stockage, bases de données, logiciels) fournies par un prestataire, plutôt que de les acheter et de les héberger soi-même. On les paie en fonction de l'usage.</p>
<h3>Les cinq caractéristiques essentielles (définition du NIST)</h3>
<ol>
<li><strong>Libre-service à la demande</strong> : on crée des ressources soi-même, sans attendre un technicien.</li>
<li><strong>Accès réseau étendu</strong> : on y accède depuis n'importe quel appareil connecté.</li>
<li><strong>Mutualisation des ressources</strong> : plusieurs clients partagent une infrastructure commune de façon isolée.</li>
<li><strong>Élasticité rapide</strong> : on augmente ou réduit les capacités en quelques minutes.</li>
<li><strong>Service mesuré</strong> : l'usage est mesuré et facturé.</li>
</ol>
<h3>Ce que le cloud change</h3>
<p>Avant, une entreprise investissait dans des serveurs dimensionnés pour le pic de charge, souvent inutilisés le reste du temps (dépense d'investissement, ou CAPEX). Avec le cloud, elle paie ce qu'elle consomme (dépense d'exploitation, ou OPEX).</p>`,
          },
          {
            title: "Modèles de service et de déploiement",
            html: `<h3>Trois modèles de service</h3>
<ul>
<li><strong>IaaS</strong> (Infrastructure as a Service) : on loue des machines virtuelles, du stockage et du réseau, et l'on gère le système et les applications. Exemple : machine virtuelle AWS EC2 ou Azure VM.</li>
<li><strong>PaaS</strong> (Platform as a Service) : le fournisseur gère l'infrastructure et l'environnement d'exécution ; on déploie uniquement son code. Exemple : Heroku, Google App Engine.</li>
<li><strong>SaaS</strong> (Software as a Service) : on utilise un logiciel prêt à l'emploi dans un navigateur. Exemple : Gmail, Microsoft 365, Zoom.</li>
</ul>
<p>Plus on monte de IaaS vers SaaS, moins on gère de composants, mais moins on contrôle.</p>
<h3>Modèles de déploiement</h3>
<ol>
<li><strong>Cloud public</strong> : infrastructure d'un fournisseur partagée entre de nombreux clients (AWS, Azure, Google Cloud).</li>
<li><strong>Cloud privé</strong> : infrastructure dédiée à une seule organisation, hébergée chez elle ou chez un tiers.</li>
<li><strong>Cloud hybride</strong> : combinaison d'un cloud privé et d'un cloud public, reliés entre eux.</li>
</ol>
<p>Le <strong>multi-cloud</strong> consiste à employer plusieurs fournisseurs, pour limiter la dépendance à l'un d'eux.</p>`,
          },
        ],
        quiz: [
          q(
            "Quel modèle de service fournit un logiciel prêt à l'emploi accessible via un navigateur ?",
            ["IaaS", "PaaS", "SaaS", "DaaS interne uniquement"],
            2,
          ),
          mq(
            "Lesquelles de ces caractéristiques définissent le cloud selon le NIST ? (plusieurs réponses)",
            ["Libre-service à la demande", "Élasticité rapide", "Achat obligatoire de serveurs physiques", "Service mesuré"],
            [0, 1, 3],
          ),
          vf("Un cloud hybride combine un cloud privé et un cloud public.", true),
        ],
      },
      {
        title: "Services et architecture",
        description: "Calcul, stockage, réseau, bases de données, régions et haute disponibilité.",
        minutes: 50,
        lessons: [
          {
            title: "Les services de base",
            html: `<h3>Les briques d'une infrastructure cloud</h3>
<ul>
<li><strong>Calcul</strong> : machines virtuelles, conteneurs et fonctions sans serveur (serverless), qui n'exécutent du code que lorsqu'un événement survient.</li>
<li><strong>Stockage</strong> : trois familles. Le stockage <strong>objet</strong> (fichiers, images, sauvegardes, très économique et extensible), le stockage <strong>bloc</strong> (disques attachés à une machine) et le stockage <strong>fichiers</strong> (partages réseau).</li>
<li><strong>Réseau</strong> : réseaux virtuels privés, pare-feu, répartiteurs de charge qui distribuent le trafic entre plusieurs serveurs.</li>
<li><strong>Bases de données gérées</strong> : le fournisseur s'occupe des sauvegardes, des mises à jour et de la réplication.</li>
<li><strong>Identité et accès</strong> : comptes, rôles et permissions.</li>
</ul>
<h3>Mise à l'échelle</h3>
<ol>
<li>La <strong>mise à l'échelle verticale</strong> ajoute de la puissance à une machine (plus de mémoire, plus de processeur).</li>
<li>La <strong>mise à l'échelle horizontale</strong> ajoute des machines supplémentaires, ce qui est plus souple et résiste mieux aux pannes.</li>
</ol>
<p>La mise à l'échelle automatique adapte le nombre de machines à la charge réelle.</p>`,
          },
          {
            title: "Régions, zones et disponibilité",
            html: `<h3>La géographie du cloud</h3>
<p>Les fournisseurs organisent leurs centres de données en <strong>régions</strong> (zones géographiques, comme Paris ou Johannesburg) subdivisées en <strong>zones de disponibilité</strong> : un ou plusieurs centres de données physiquement séparés au sein d'une même région, avec leur propre alimentation et leur propre réseau.</p>
<h3>Haute disponibilité</h3>
<ul>
<li>Répartir une application sur <strong>plusieurs zones</strong> permet de continuer à fonctionner si un centre de données tombe en panne.</li>
<li>La <strong>réplication</strong> des données vers une autre région protège contre un sinistre majeur.</li>
<li>Le <strong>SLA</strong> (accord de niveau de service) est l'engagement de disponibilité du fournisseur, par exemple 99,9 %. Ce chiffre correspond à environ 8 heures 45 minutes d'indisponibilité possibles par an.</li>
</ul>
<h3>Critères de choix d'une région</h3>
<ol>
<li>La <strong>latence</strong> : la proximité des utilisateurs accélère les réponses.</li>
<li>La <strong>réglementation</strong> : certaines données personnelles doivent rester dans un pays ou une zone.</li>
<li>Les <strong>services disponibles</strong> et les <strong>prix</strong>, qui varient selon les régions.</li>
</ol>`,
          },
        ],
        quiz: [
          q(
            "Quel type de stockage convient le mieux aux images et sauvegardes très volumineuses ?",
            ["Stockage objet", "Registre du processeur", "Mémoire cache du navigateur", "Disque d'un seul serveur sans copie"],
            0,
          ),
          q(
            "Qu'est-ce que la mise à l'échelle horizontale ?",
            [
              "Ajouter de la mémoire à une unique machine",
              "Réduire la taille d'un écran",
              "Remplacer une machine par une autre",
              "Ajouter des machines supplémentaires pour répartir la charge",
            ],
            3,
          ),
          vf("Répartir une application sur plusieurs zones de disponibilité améliore sa résistance aux pannes.", true),
        ],
      },
      {
        title: "Sécurité, coûts et migration",
        description: "Responsabilité partagée, maîtrise des dépenses et démarche de migration.",
        minutes: 50,
        lessons: [
          {
            title: "Responsabilité partagée et bonnes pratiques de sécurité",
            html: `<h3>Qui protège quoi ?</h3>
<p>Dans le cloud, la sécurité est une <strong>responsabilité partagée</strong>.</p>
<ul>
<li>Le <strong>fournisseur</strong> protège <em>le cloud lui-même</em> : bâtiments, matériel, réseau de base, couche de virtualisation.</li>
<li>Le <strong>client</strong> protège <em>ce qu'il met dans le cloud</em> : ses données, ses comptes et accès, la configuration de ses services, et, en IaaS, le système et les applications.</li>
</ul>
<p>Plus on va vers le SaaS, plus la part du fournisseur est grande, mais les données et les accès restent toujours à la charge du client.</p>
<h3>Les erreurs les plus courantes</h3>
<ol>
<li>Un espace de stockage laissé <strong>public par erreur</strong>, exposant des fichiers sensibles.</li>
<li>Des comptes administrateurs <strong>sans double authentification</strong>.</li>
<li>Des permissions trop larges.</li>
</ol>
<h3>Bonnes pratiques</h3>
<ul>
<li>Principe du <strong>moindre privilège</strong> : donner uniquement les droits nécessaires.</li>
<li><strong>Chiffrer</strong> les données au repos et en transit.</li>
<li>Activer les journaux d'audit et les alertes.</li>
<li>Sauvegarder et tester la restauration.</li>
</ul>`,
          },
          {
            title: "Maîtriser les coûts et préparer la migration",
            html: `<h3>Comprendre la facturation</h3>
<p>Le cloud facture à l'usage : temps de calcul, volume de stockage, quantité de données sortantes, nombre de requêtes. Des ressources oubliées continuent de coûter.</p>
<h3>Maîtriser les dépenses</h3>
<ol>
<li><strong>Dimensionner juste</strong> : choisir la taille de machine correspondant au besoin réel.</li>
<li><strong>Éteindre</strong> les environnements de test en dehors des heures de travail.</li>
<li>Utiliser des <strong>engagements</strong> (instances réservées) pour les charges stables, avec une réduction significative.</li>
<li>Étiqueter les ressources par projet pour attribuer les coûts.</li>
<li>Définir des <strong>budgets et alertes</strong> pour être prévenu avant un dépassement.</li>
</ol>
<h3>Migrer par étapes</h3>
<ul>
<li><strong>Évaluer</strong> : inventorier les applications, leurs dépendances et leur criticité.</li>
<li>Choisir une stratégie : déplacer à l'identique (<em>lift and shift</em>), adapter légèrement, ou repenser l'application pour le cloud.</li>
<li>Commencer par une application peu critique comme pilote.</li>
<li><strong>Former</strong> les équipes et mesurer les résultats avant de généraliser.</li>
</ul>`,
          },
        ],
        quiz: [
          mq(
            "Qu'est-ce qui reste toujours sous la responsabilité du client dans le cloud ? (plusieurs réponses)",
            ["Ses données", "Les bâtiments du centre de données", "La gestion de ses accès", "La configuration de ses services"],
            [0, 2, 3],
          ),
          q(
            "Quel principe consiste à ne donner que les droits strictement nécessaires ?",
            ["Le moindre privilège", "La mise à l'échelle", "Le multi-cloud", "Le lift and shift"],
            0,
          ),
          vf("Des ressources cloud inutilisées mais non supprimées peuvent continuer à générer des coûts.", true),
        ],
      },
    ],
    exam: [
      q(
        "Quelle formule décrit le mieux le cloud computing ?",
        [
          "L'achat de serveurs physiques pour chaque projet",
          "La fourniture de ressources informatiques à la demande via Internet, facturées à l'usage",
          "Un logiciel de bureautique hors ligne",
          "Un type de câble réseau",
        ],
        1,
      ),
      q(
        "Où se situe la responsabilité du client le plus importante : IaaS ou SaaS ?",
        ["En SaaS, car le client gère le matériel", "En IaaS, car le client gère aussi le système et les applications", "Elle est identique pour tous les modèles", "Elle n'existe pas en IaaS"],
        1,
      ),
      vf("Le PaaS permet de déployer son code sans gérer l'infrastructure sous-jacente.", true),
      q(
        "Quel modèle de déploiement associe cloud privé et cloud public ?",
        ["Public", "Privé", "Hybride", "Local"],
        2,
      ),
      mq(
        "Quelles actions aident à maîtriser les coûts cloud ? (plusieurs réponses)",
        ["Éteindre les environnements de test inutilisés", "Définir des budgets et alertes", "Surdimensionner toutes les machines par précaution", "Étiqueter les ressources par projet"],
        [0, 1, 3],
      ),
      q(
        "Pourquoi répartir une application sur plusieurs zones de disponibilité ?",
        ["Pour réduire le prix à zéro", "Pour continuer à fonctionner si un centre de données tombe en panne", "Pour éviter d'utiliser un réseau", "Pour supprimer les sauvegardes"],
        1,
      ),
      vf(
        "Un espace de stockage laissé public par erreur est une cause fréquente de fuite de données dans le cloud.",
        true,
      ),
      q(
        "Quel critère influence le choix d'une région cloud ?",
        ["La couleur de l'interface", "La latence, la réglementation et le prix", "Le nom du fournisseur uniquement", "Le nombre de touches du clavier"],
        1,
      ),
    ],
  },
];
