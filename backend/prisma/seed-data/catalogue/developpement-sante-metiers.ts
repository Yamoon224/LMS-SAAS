import { vf, type SeedCourse, type SeedQuestion } from "../types";

/** Question à choix unique : `correct` = index de la bonne option. */
const s = (
  statement: string,
  opts: [string, string, string, string],
  correct: number,
  explanation?: string,
): SeedQuestion => {
  // Varie la position de la bonne réponse : si elle est écrite en premier, on la déplace
  // à une position déterministe (fonction de l'énoncé) pour ne pas toujours la placer en tête.
  const labels: string[] = [...opts];
  let right = correct;
  if (correct === 0) {
    right = statement.length % 4;
    const [good] = labels.splice(0, 1);
    labels.splice(right, 0, good as string);
  }
  return {
    statement,
    options: labels.map((label, i) => (i === right ? { label, correct: true } : { label })),
    explanation,
  };
};

/** Question à choix multiples : `correct` = indices des bonnes options. */
const m = (
  statement: string,
  opts: [string, string, string, string],
  correct: number[],
  explanation?: string,
): SeedQuestion => ({
  kind: "MULTIPLE_CHOICE",
  statement,
  options: opts.map((label, i) => (correct.includes(i) ? { label, correct: true } : { label })),
  explanation,
});

const NUTRITION: SeedCourse = {
  title: "Nutrition et équilibre alimentaire",
  subtitle: "Comprendre les nutriments, composer ses repas et lire les étiquettes pour mieux manger au quotidien",
  description:
    "Découvrez le rôle des glucides, des lipides, des protéines, des vitamines et de l'eau, apprenez à composer une assiette équilibrée et à faire des choix éclairés au marché comme au supermarché. Une formation pratique, sans régime miracle, fondée sur les recommandations de santé publique.",
  category: "Santé et bien-être",
  level: "beginner",
  minutes: 180,
  objectives: [
    "Distinguer les macronutriments et micronutriments et leurs rôles",
    "Composer une assiette équilibrée adaptée à son budget",
    "Repérer le sel, le sucre et les graisses cachés dans les produits",
    "Lire une étiquette nutritionnelle et une liste d'ingrédients",
    "Planifier une semaine de repas simples et variés",
  ],
  requirements: ["Aucun prérequis : la formation est ouverte à tous"],
  modules: [
    {
      title: "Les bases de la nutrition",
      description: "Les macronutriments, les micronutriments et le rôle de l'eau dans l'organisme.",
      minutes: 60,
      lessons: [
        {
          title: "Glucides, lipides et protéines",
          html: `<h3>Les trois macronutriments</h3>
<p>Les macronutriments fournissent l'énergie et les matériaux dont le corps a besoin. Chacun joue un rôle précis.</p>
<ul>
<li><strong>Les glucides</strong> : carburant principal du cerveau et des muscles (4 kcal par gramme). On les trouve dans le riz, le mil, le manioc, le pain, les fruits.</li>
<li><strong>Les lipides</strong> : réserve d'énergie (9 kcal par gramme), ils servent aussi à fabriquer les membranes des cellules et à absorber certaines vitamines.</li>
<li><strong>Les protéines</strong> : briques de construction des muscles, de la peau et des défenses (4 kcal par gramme). Poisson, œufs, viande, légumineuses et produits laitiers en apportent.</li>
</ul>
<h3>Qualité avant quantité</h3>
<p>Mieux vaut des glucides complexes (céréales complètes, légumineuses) que des sucres rapides, et des graisses insaturées (huile d'arachide, poissons gras, avocat) plutôt que des graisses de friture répétée.</p>
<p><strong>À retenir :</strong> aucun macronutriment n'est mauvais en soi ; c'est leur origine et leur proportion qui comptent.</p>`,
        },
        {
          title: "Vitamines, minéraux et fibres",
          html: `<h3>Des besoins en petites quantités</h3>
<p>Les vitamines et les minéraux sont des micronutriments : ils ne fournissent pas d'énergie mais sont indispensables au fonctionnement du corps.</p>
<ul>
<li><strong>Le fer</strong> prévient l'anémie. On le trouve dans les légumineuses, les légumes à feuilles vertes et les viandes. La vitamine C (citron, orange, goyave) améliore son absorption.</li>
<li><strong>Le calcium</strong> renforce les os : produits laitiers, poissons mangés avec les arêtes, certains légumes verts.</li>
<li><strong>La vitamine A</strong> protège la vue et la peau : patate douce à chair orange, carotte, mangue, huile de palme rouge.</li>
<li><strong>L'iode</strong> est nécessaire à la thyroïde : sel iodé, poissons.</li>
</ul>
<h3>Les fibres</h3>
<p>Présentes dans les légumes, les fruits, les céréales complètes et les légumineuses, elles favorisent le transit et donnent une sensation de satiété. L'objectif courant est d'environ 25 g par jour.</p>
<p>Variez les couleurs dans l'assiette : c'est le moyen le plus simple de couvrir ces besoins.</p>`,
        },
      ],
      quiz: [
        s("Quelle quantité d'énergie fournit 1 gramme de lipides ?", ["4 kcal", "7 kcal", "9 kcal", "0 kcal"], 2, "Les lipides sont les plus énergétiques des macronutriments."),
        m("Quelles sources sont riches en protéines ?", ["Les œufs", "Les légumineuses", "Le sucre blanc", "Le poisson"], [0, 1, 3]),
        vf("La vitamine C favorise l'absorption du fer d'origine végétale.", true, "Associer un fruit riche en vitamine C à un repas de légumineuses améliore l'absorption du fer."),
      ],
    },
    {
      title: "Composer des repas équilibrés",
      description: "Construire une assiette équilibrée, bien s'hydrater et organiser ses repas de la semaine.",
      minutes: 60,
      lessons: [
        {
          title: "L'assiette équilibrée",
          html: `<h3>Un repère visuel simple</h3>
<p>Plutôt que de compter les calories, imaginez votre assiette divisée en parties.</p>
<ol>
<li><strong>La moitié</strong> : légumes et, selon la saison, fruits (cuits ou crus, au moins cinq portions par jour au total, soit environ 400 g selon l'OMS).</li>
<li><strong>Un quart</strong> : féculents, de préférence peu raffinés (riz complet, mil, sorgho, igname, patate douce).</li>
<li><strong>Un quart</strong> : source de protéines (poisson, œufs, volaille, haricots, niébé, lentilles).</li>
</ol>
<h3>Adapter à son budget</h3>
<ul>
<li>Les légumineuses sont l'une des protéines les moins chères.</li>
<li>Les fruits et légumes de saison coûtent moins cher et sont plus savoureux.</li>
<li>Le poisson séché ou en conserve est une alternative pratique.</li>
</ul>
<p>Le petit-déjeuner n'est pas obligatoire pour tous, mais il doit être composé si on le prend : un féculent, un fruit et une source de protéines.</p>`,
        },
        {
          title: "Hydratation et organisation des repas",
          html: `<h3>Boire suffisamment</h3>
<p>L'eau représente environ 60 % du poids d'un adulte. Les besoins se situent autour de 1,5 litre de boisson par jour, davantage en cas de forte chaleur ou d'effort. L'eau reste la boisson de référence ; les boissons sucrées apportent des calories sans rassasier.</p>
<h3>Repérer la soif</h3>
<ul>
<li>Une urine foncée signale souvent un manque d'eau.</li>
<li>La soif est déjà un signal de déshydratation légère : buvez régulièrement.</li>
</ul>
<h3>Organiser sa semaine</h3>
<ol>
<li>Prévoir trois à cinq menus simples et les noter.</li>
<li>Faire la liste de courses correspondante et s'y tenir.</li>
<li>Cuisiner en plus grande quantité pour avoir des restes bien conservés.</li>
<li>Conserver les aliments cuits au frais et les consommer rapidement pour limiter les risques d'intoxication.</li>
</ol>
<p>Une bonne organisation évite les achats impulsifs et les repas déséquilibrés par manque de temps.</p>`,
        },
      ],
      quiz: [
        s("Quelle proportion de l'assiette les légumes et fruits doivent-ils occuper ?", ["Environ un dixième", "Environ la moitié", "Environ les trois quarts", "Aucune place particulière"], 1),
        s("Quelle est la boisson de référence pour s'hydrater ?", ["Les sodas", "Les jus industriels sucrés", "L'eau", "Les boissons énergisantes"], 2),
        vf("Les légumineuses sont une source de protéines économique.", true),
      ],
    },
    {
      title: "Bien choisir ses aliments",
      description: "Lire les étiquettes, limiter sel, sucre et graisses cachés, conserver ses aliments.",
      minutes: 60,
      lessons: [
        {
          title: "Lire une étiquette",
          html: `<h3>Deux zones à regarder</h3>
<p>Sur un produit emballé, deux informations sont essentielles : la <strong>liste des ingrédients</strong> et le <strong>tableau nutritionnel</strong>.</p>
<h3>La liste des ingrédients</h3>
<ul>
<li>Les ingrédients sont classés par <strong>ordre décroissant de poids</strong> : le premier est le plus présent.</li>
<li>Une liste courte avec des ingrédients que l'on reconnaît est généralement bon signe.</li>
<li>Le sucre peut apparaître sous d'autres noms : glucose, sirop de glucose-fructose, saccharose, dextrose.</li>
</ul>
<h3>Le tableau nutritionnel</h3>
<ol>
<li>Comparez toujours les produits pour <strong>100 g</strong>, pas par portion, car les portions varient.</li>
<li>Surveillez les sucres, les graisses saturées et le sel.</li>
<li>Privilégiez les produits plus riches en fibres et en protéines.</li>
</ol>
<p>Les allégations comme « naturel » ou « léger » ne garantissent pas à elles seules la qualité nutritionnelle.</p>`,
        },
        {
          title: "Sel, sucre et graisses cachés",
          html: `<h3>Des excès invisibles</h3>
<p>L'OMS recommande de consommer moins de 5 g de sel par jour (environ une petite cuillère à café) et de limiter les sucres libres à moins de 10 % de l'apport énergétique. Or une grande part de ces apports vient de produits transformés.</p>
<h3>Où se cachent-ils ?</h3>
<ul>
<li><strong>Sel</strong> : cubes de bouillon, conserves, charcuterie, fromages, sauces, pâtes instantanées.</li>
<li><strong>Sucre</strong> : sodas, jus, biscuits, céréales du matin, yaourts sucrés, sauces industrielles.</li>
<li><strong>Graisses</strong> : fritures, viennoiseries, plats préparés.</li>
</ul>
<h3>Des astuces concrètes</h3>
<ol>
<li>Assaisonner avec des herbes, de l'ail, du citron et des épices plutôt qu'avec des cubes.</li>
<li>Remplacer une boisson sucrée par de l'eau citronnée.</li>
<li>Préférer la cuisson à l'eau, à la vapeur ou au four à la friture.</li>
</ol>
<p>Réduire progressivement : le goût s'habitue en quelques semaines.</p>`,
        },
      ],
      quiz: [
        s("Dans une liste d'ingrédients, que signifie le fait qu'un ingrédient soit placé en premier ?", ["Il est le moins présent", "Il est le plus présent en poids", "Il est le plus cher", "Il est obligatoirement naturel"], 1),
        s("Pour comparer deux produits, il est préférable de comparer les valeurs :", ["Par portion indiquée", "Pour 100 g", "Selon la couleur de l'emballage", "Selon le prix"], 1),
        m("Quels aliments sont souvent riches en sel caché ?", ["Les cubes de bouillon", "Les conserves", "Les fruits frais", "La charcuterie"], [0, 1, 3]),
      ],
    },
  ],
  exam: [
    s("Quel macronutriment est le plus énergétique par gramme ?", ["Les glucides", "Les lipides", "Les protéines", "Les fibres"], 1),
    m("Quels sont des rôles des protéines ?", ["Construire et réparer les muscles", "Participer aux défenses de l'organisme", "Fournir de la vitamine C", "Fabriquer des enzymes"], [0, 1, 3]),
    s("Quel nutriment prévient l'anémie ?", ["Le fer", "L'iode", "Le potassium seul", "Le sucre"], 0),
    vf("Les fibres favorisent le transit et la satiété.", true),
    s("Combien de portions de fruits et légumes sont recommandées par jour ?", ["Une", "Deux", "Au moins cinq", "Aucune"], 2, "Environ 400 g par jour selon l'OMS."),
    s("Quelle limite de sel par jour recommande l'OMS pour un adulte ?", ["Moins de 5 g", "Moins de 25 g", "Moins de 50 g", "Aucune limite"], 0),
    vf("Les ingrédients d'une étiquette sont classés du moins présent au plus présent.", false, "Ils sont classés par ordre décroissant de poids."),
    m("Quelles habitudes aident à réduire le sel ?", ["Utiliser herbes et citron", "Limiter les cubes de bouillon", "Ajouter du sel avant de goûter", "Cuisiner davantage soi-même"], [0, 1, 3]),
  ],
};

const SOMMEIL: SeedCourse = {
  title: "Hygiène du sommeil",
  subtitle: "Comprendre le sommeil et adopter des habitudes simples pour des nuits plus réparatrices",
  description:
    "Comprenez comment fonctionne le sommeil, ce qui le perturbe et comment l'améliorer durablement grâce à des routines, un environnement adapté et une bonne gestion de la lumière, de la caféine et des écrans. Vous saurez aussi reconnaître quand consulter un professionnel de santé.",
  category: "Santé et bien-être",
  level: "beginner",
  minutes: 120,
  objectives: [
    "Décrire les cycles et les phases du sommeil",
    "Identifier les facteurs qui perturbent l'endormissement",
    "Aménager une chambre favorable au sommeil",
    "Construire une routine du soir régulière et apaisante",
    "Reconnaître les signes qui justifient une consultation médicale",
  ],
  requirements: ["Aucun prérequis"],
  modules: [
    {
      title: "Comprendre le sommeil",
      description: "Les cycles, les phases et les besoins de sommeil selon l'âge.",
      minutes: 40,
      lessons: [
        {
          title: "Les cycles et les phases du sommeil",
          html: `<h3>Une nuit, plusieurs cycles</h3>
<p>Le sommeil n'est pas un bloc uniforme : une nuit se compose de quatre à six cycles d'environ 90 minutes. Chaque cycle enchaîne plusieurs phases.</p>
<ul>
<li><strong>Le sommeil léger</strong> : transition entre éveil et sommeil, on se réveille facilement.</li>
<li><strong>Le sommeil profond</strong> : le plus réparateur, il est plus abondant en début de nuit. Le corps récupère, les défenses se renforcent.</li>
<li><strong>Le sommeil paradoxal</strong> : phase des rêves intenses, plus longue en fin de nuit, liée à la mémoire et à la régulation des émotions.</li>
</ul>
<h3>Pourquoi cela compte</h3>
<p>Se coucher très tard ou se réveiller trop tôt réduit surtout certaines phases. Un réveil entre deux cycles est généralement plus facile qu'au milieu du sommeil profond.</p>
<p><strong>À retenir :</strong> la qualité du sommeil dépend de l'enchaînement complet des cycles, pas seulement du nombre d'heures passées au lit.</p>`,
        },
        {
          title: "Combien d'heures dormir ?",
          html: `<h3>Des besoins variables</h3>
<p>Les besoins changent avec l'âge. À titre de repère :</p>
<ul>
<li>nouveau-nés : 14 à 17 heures ;</li>
<li>enfants d'âge scolaire : 9 à 11 heures ;</li>
<li>adolescents : 8 à 10 heures ;</li>
<li>adultes : 7 à 9 heures.</li>
</ul>
<h3>Dette de sommeil</h3>
<p>Dormir moins que son besoin plusieurs jours de suite crée une dette. Ses conséquences : baisse de la concentration, irritabilité, risque accru d'accidents, envie de grignotage, affaiblissement des défenses.</p>
<h3>Petit et gros dormeurs</h3>
<p>Certaines personnes ont besoin de 6 heures, d'autres de 9. Le bon indicateur est votre forme dans la journée : si vous vous réveillez reposé et restez alerte sans caféine excessive, votre durée est probablement adaptée.</p>
<p>Le rattrapage du week-end aide un peu, mais il décale l'horloge interne ; mieux vaut conserver des horaires proches toute la semaine.</p>`,
        },
      ],
      quiz: [
        s("Quelle est la durée approximative d'un cycle de sommeil ?", ["30 minutes", "90 minutes", "3 heures", "6 heures"], 1),
        s("Quelle phase est liée aux rêves intenses ?", ["Le sommeil léger", "Le sommeil profond", "Le sommeil paradoxal", "L'endormissement"], 2),
        vf("Un adulte a généralement besoin de 7 à 9 heures de sommeil par nuit.", true),
      ],
    },
    {
      title: "Ce qui perturbe le sommeil",
      description: "Lumière, écrans, caféine, alcool, stress : les principaux perturbateurs.",
      minutes: 40,
      lessons: [
        {
          title: "Lumière, écrans et horloge biologique",
          html: `<h3>L'horloge interne</h3>
<p>Notre rythme veille-sommeil suit une horloge d'environ 24 heures, calée surtout par la lumière. La nuit, le cerveau sécrète de la mélatonine, l'hormone qui prépare au sommeil.</p>
<h3>Le rôle de la lumière</h3>
<ul>
<li>La lumière du matin et du jour aide à caler l'horloge : sortez dehors dès le réveil si possible.</li>
<li>La lumière intense le soir, notamment celle des écrans riches en bleu, retarde la sécrétion de mélatonine.</li>
</ul>
<h3>Bonnes pratiques</h3>
<ol>
<li>Couper les écrans 30 à 60 minutes avant le coucher.</li>
<li>Baisser l'éclairage de la maison le soir.</li>
<li>Ne pas utiliser le téléphone au lit, y compris pour les réseaux sociaux : le contenu stimule aussi l'esprit.</li>
<li>Garder des horaires de lever réguliers, même après une mauvaise nuit.</li>
</ol>
<p>La régularité est le premier levier d'un bon sommeil.</p>`,
        },
        {
          title: "Caféine, alcool, repas et stress",
          html: `<h3>Les substances</h3>
<ul>
<li><strong>La caféine</strong> (café, thé, boissons à base de cola, boissons énergisantes) stimule l'éveil. Sa demi-vie est d'environ cinq à six heures : un café à 16 h agit encore le soir. Évitez-en en fin d'après-midi.</li>
<li><strong>L'alcool</strong> peut faire s'endormir plus vite mais fragmente la deuxième partie de la nuit et réduit le sommeil paradoxal.</li>
<li><strong>La nicotine</strong> est un stimulant qui perturbe l'endormissement.</li>
</ul>
<h3>Repas et activité physique</h3>
<p>Un dîner trop copieux ou très épicé gêne la digestion et l'endormissement. L'activité physique régulière améliore le sommeil, mais évitez l'effort intense dans l'heure qui précède le coucher.</p>
<h3>Le stress</h3>
<p>Les ruminations sont une cause fréquente d'insomnie. Notez vos préoccupations et les tâches du lendemain sur papier avant de vous coucher : cela libère l'esprit.</p>`,
        },
      ],
      quiz: [
        s("Quelle hormone prépare l'organisme au sommeil ?", ["L'adrénaline", "La mélatonine", "L'insuline", "Le cortisol uniquement"], 1),
        m("Quelles pratiques favorisent l'endormissement ?", ["Couper les écrans avant le coucher", "Boire un café à 20 h", "Garder des horaires réguliers", "Baisser la lumière le soir"], [0, 2, 3]),
        vf("L'alcool améliore la qualité globale du sommeil.", false, "Il peut endormir plus vite mais fragmente la fin de la nuit."),
      ],
    },
    {
      title: "Construire de bonnes habitudes",
      description: "Aménager la chambre, établir une routine et savoir quand consulter.",
      minutes: 40,
      lessons: [
        {
          title: "Une chambre propice au sommeil",
          html: `<h3>Un lieu associé au repos</h3>
<p>Le cerveau apprend par association : si le lit sert aussi au travail et aux séries, il cesse d'être associé au sommeil.</p>
<h3>Les conditions idéales</h3>
<ul>
<li><strong>L'obscurité</strong> : rideaux épais ou masque de nuit ; éteignez les petites diodes lumineuses.</li>
<li><strong>Le calme</strong> : bouchons d'oreille si l'environnement est bruyant.</li>
<li><strong>La température</strong> : une chambre fraîche, autour de 18 °C, facilite l'endormissement. Dans les régions chaudes, ventilez et utilisez des draps légers.</li>
<li><strong>La literie</strong> : un matelas confortable et une moustiquaire en zone à paludisme.</li>
</ul>
<h3>Règles simples</h3>
<ol>
<li>Utiliser le lit uniquement pour dormir (et l'intimité).</li>
<li>Si vous ne dormez pas après environ 20 minutes, levez-vous, faites une activité calme sous faible lumière et revenez quand la somnolence apparaît.</li>
<li>Évitez de fixer l'heure sur le réveil : cela augmente l'anxiété.</li>
</ol>`,
        },
        {
          title: "Routine du soir et quand consulter",
          html: `<h3>La routine du soir</h3>
<p>Une routine de 30 à 45 minutes, répétée chaque soir, signale au corps qu'il est temps de ralentir.</p>
<ol>
<li>Fixer une heure de coucher régulière.</li>
<li>Prendre une douche tiède, lire quelques pages, écouter une musique calme.</li>
<li>Pratiquer quelques respirations lentes ou un court exercice de relaxation.</li>
<li>Préparer le lendemain pour libérer l'esprit.</li>
</ol>
<h3>La sieste</h3>
<p>Une sieste courte, de 20 à 30 minutes avant 15 h, restaure la vigilance sans trop retarder le coucher.</p>
<h3>Quand consulter ?</h3>
<ul>
<li>Difficultés de sommeil au moins trois nuits par semaine depuis plus de trois mois (insomnie chronique).</li>
<li>Ronflements forts avec pauses respiratoires et fatigue diurne : possible apnée du sommeil.</li>
<li>Somnolence qui met en danger, par exemple au volant.</li>
</ul>
<p>Évitez l'automédication par somnifères sans avis médical.</p>`,
        },
      ],
      quiz: [
        s("Quelle température de chambre est généralement conseillée ?", ["Environ 18 °C", "Environ 28 °C", "Peu importe", "Environ 35 °C"], 0, "Une chambre fraîche facilite l'endormissement."),
        s("Quelle durée maximale est conseillée pour une sieste réparatrice ?", ["20 à 30 minutes", "3 heures", "Toute l'après-midi", "Elle est interdite"], 0),
        vf("Des ronflements forts avec pauses respiratoires peuvent justifier une consultation.", true),
      ],
    },
  ],
  exam: [
    s("Combien de cycles compte une nuit typique ?", ["Un seul", "Deux", "Quatre à six", "Une vingtaine"], 2),
    s("Quelle phase est la plus abondante en début de nuit ?", ["Le sommeil profond", "Le sommeil paradoxal", "L'éveil", "Aucune"], 0),
    vf("Se rattraper le week-end suffit à effacer toute dette de sommeil sans effet sur l'horloge interne.", false, "Le rattrapage décale l'horloge ; la régularité est préférable."),
    s("Pourquoi limiter les écrans avant le coucher ?", ["La lumière bleue retarde la mélatonine", "Ils fatiguent les yeux uniquement", "Ils chauffent la chambre", "Ils n'ont aucun effet"], 0),
    m("Quels éléments contiennent de la caféine ?", ["Le café", "Le thé", "Les boissons à base de cola", "L'eau plate"], [0, 1, 2]),
    s("Quelle règle s'applique si l'on ne s'endort pas après environ 20 minutes ?", ["Rester au lit à fixer l'heure", "Se lever pour une activité calme sous faible lumière", "Boire un café", "Allumer la télévision à plein volume"], 1),
    m("Quels signes justifient d'envisager une consultation ?", ["Insomnie au moins 3 nuits par semaine pendant plus de 3 mois", "Ronflements forts avec pauses respiratoires", "Un seul réveil nocturne exceptionnel", "Somnolence dangereuse au volant"], [0, 1, 3]),
    vf("Un coucher et un lever à heures régulières améliorent le sommeil.", true),
  ],
};

const MEDITATION: SeedCourse = {
  title: "Méditation et pleine conscience",
  subtitle: "Des pratiques simples de 5 à 20 minutes pour apaiser le mental et mieux vivre le présent",
  description:
    "Apprenez les fondamentaux de la pleine conscience : attention à la respiration, balayage corporel, cohérence cardiaque et méditation en marchant. Chaque leçon propose des exercices guidés, faciles à intégrer à une journée chargée, ainsi que des conseils pour installer une pratique régulière.",
  category: "Santé et bien-être",
  level: "beginner",
  minutes: 150,
  price: 8000,
  objectives: [
    "Expliquer ce qu'est la pleine conscience et ses origines",
    "Pratiquer la méditation sur la respiration pendant 10 minutes",
    "Réaliser un balayage corporel pour relâcher les tensions",
    "Appliquer la cohérence cardiaque face au stress",
    "Intégrer la pleine conscience aux gestes du quotidien",
  ],
  requirements: ["Un endroit calme et 10 minutes par jour"],
  modules: [
    {
      title: "Les fondements de la pleine conscience",
      description: "Définition, idées reçues et premiers repères pour pratiquer.",
      minutes: 50,
      lessons: [
        {
          title: "Qu'est-ce que la pleine conscience ?",
          html: `<h3>Une attention au présent</h3>
<p>La pleine conscience consiste à porter son attention, volontairement, sur l'expérience du moment présent, sans jugement. Elle a été popularisée en Occident par Jon Kabat-Zinn, qui a créé en 1979 le programme MBSR (réduction du stress basée sur la pleine conscience), d'une durée de huit semaines.</p>
<h3>Trois attitudes clés</h3>
<ul>
<li><strong>L'attention</strong> : observer ce qui se passe (respiration, sensations, pensées).</li>
<li><strong>L'ouverture</strong> : accueillir l'expérience telle qu'elle est, agréable ou non.</li>
<li><strong>La bienveillance</strong> : se traiter avec douceur lorsque l'esprit s'égare.</li>
</ul>
<h3>Ce que la pratique apporte</h3>
<p>Des études montrent des effets sur la gestion du stress, de l'anxiété et sur la qualité du sommeil. Elle ne remplace pas un traitement médical ou psychologique lorsqu'il est nécessaire.</p>
<p><strong>À retenir :</strong> méditer, c'est s'entraîner à remarquer où est son attention et à la ramener.</p>`,
        },
        {
          title: "Idées reçues et posture",
          html: `<h3>Ce que la méditation n'est pas</h3>
<ul>
<li><strong>Vider son esprit</strong> : c'est impossible. Les pensées continuent d'apparaître ; on apprend à ne plus les suivre automatiquement.</li>
<li><strong>Une pratique religieuse obligatoire</strong> : les exercices de pleine conscience sont laïques, même si leurs racines sont bouddhistes.</li>
<li><strong>Réservée aux personnes calmes</strong> : au contraire, elle s'adresse à tous, surtout à ceux qui s'agitent.</li>
</ul>
<h3>Adopter une posture</h3>
<ol>
<li>Asseyez-vous sur une chaise, les pieds au sol, ou en tailleur sur un coussin.</li>
<li>Gardez le dos droit sans raideur, les épaules relâchées, les mains posées sur les cuisses.</li>
<li>Fermez les yeux ou fixez un point au sol à 1 mètre environ.</li>
<li>Réglez un minuteur : 5 à 10 minutes suffisent au début.</li>
</ol>
<p>Une posture éveillée et confortable compte plus qu'une posture spectaculaire. Allongé, on risque de s'endormir, ce qui est utile le soir mais pas pour s'entraîner à l'attention.</p>`,
        },
      ],
      quiz: [
        s("Qui a créé le programme MBSR en 1979 ?", ["Sigmund Freud", "Jon Kabat-Zinn", "Carl Rogers", "Daniel Goleman"], 1),
        vf("Méditer consiste à parvenir à vider totalement son esprit.", false, "Les pensées apparaissent toujours ; on apprend à ne pas les suivre automatiquement."),
        m("Quelles attitudes caractérisent la pleine conscience ?", ["L'attention au moment présent", "L'absence de jugement", "La lutte contre toute pensée", "La bienveillance envers soi"], [0, 1, 3]),
      ],
    },
    {
      title: "Pratiques essentielles",
      description: "Respiration, balayage corporel et cohérence cardiaque.",
      minutes: 50,
      lessons: [
        {
          title: "Méditation sur la respiration",
          html: `<h3>L'ancre du souffle</h3>
<p>La respiration est toujours disponible : elle sert d'ancre pour revenir au présent.</p>
<h3>L'exercice de 10 minutes</h3>
<ol>
<li>Installez-vous confortablement et fermez les yeux.</li>
<li>Portez l'attention sur les sensations du souffle : l'air aux narines, le ventre qui se soulève.</li>
<li>Ne cherchez pas à modifier la respiration, observez-la simplement.</li>
<li>Lorsque vous remarquez que l'esprit est parti (planification, souvenir, inquiétude), constatez-le sans critique puis ramenez doucement l'attention au souffle.</li>
<li>Terminez en élargissant l'attention aux sons, au corps, puis ouvrez les yeux.</li>
</ol>
<h3>Le vrai exercice</h3>
<p>Le moment clé n'est pas de rester concentré en continu, mais de <strong>remarquer la distraction et de revenir</strong>. Chaque retour est une répétition, comme une flexion pour un muscle.</p>
<p>Conseil : pratiquez à heure fixe, par exemple après le réveil.</p>`,
        },
        {
          title: "Balayage corporel et cohérence cardiaque",
          html: `<h3>Le balayage corporel (body scan)</h3>
<p>Allongé ou assis, on déplace l'attention lentement des pieds vers la tête, en observant chaque zone : chaleur, picotements, tensions, ou absence de sensation. L'objectif n'est pas de se détendre à tout prix, mais de ressentir. Il aide à repérer les tensions liées au stress et à mieux dormir.</p>
<h3>La cohérence cardiaque</h3>
<p>Cette technique de respiration rythmée est souvent résumée par la règle « 365 » :</p>
<ul>
<li><strong>3</strong> fois par jour ;</li>
<li><strong>6</strong> respirations par minute (environ 5 secondes d'inspiration, 5 secondes d'expiration) ;</li>
<li><strong>5</strong> minutes à chaque séance.</li>
</ul>
<h3>Quand l'utiliser ?</h3>
<p>Avant une réunion, après une contrariété, au coucher. Elle apaise le rythme cardiaque et donne une sensation de calme en quelques minutes.</p>
<p>Si la respiration profonde provoque des vertiges ou un malaise, reprenez une respiration naturelle et demandez conseil.</p>`,
        },
      ],
      quiz: [
        s("Que faire lorsqu'on remarque que l'esprit s'est égaré pendant la méditation ?", ["Abandonner la séance", "Se critiquer", "Ramener doucement l'attention au souffle", "Retenir sa respiration"], 2),
        s("Que signifie la règle 365 de la cohérence cardiaque ?", ["3 fois par jour, 6 respirations par minute, 5 minutes", "3 minutes, 6 fois, 5 jours", "365 respirations par jour", "3 heures par semaine"], 0),
        vf("Le balayage corporel déplace l'attention progressivement sur les différentes parties du corps.", true),
      ],
    },
    {
      title: "La pleine conscience au quotidien",
      description: "Marche, alimentation consciente et installation d'une pratique durable.",
      minutes: 50,
      lessons: [
        {
          title: "Marche et alimentation en pleine conscience",
          html: `<h3>La marche méditative</h3>
<p>Marchez lentement sur un trajet de 10 à 15 pas, puis faites demi-tour. Observez le contact du pied avec le sol, le transfert du poids, le mouvement des jambes. Quand l'esprit s'égare, revenez aux sensations. On peut aussi pratiquer sur le chemin du travail, à rythme normal.</p>
<h3>Manger en pleine conscience</h3>
<ol>
<li>Observez l'aliment : couleur, forme, odeur.</li>
<li>Portez-le à la bouche lentement et mâchez en savourant les textures et les saveurs.</li>
<li>Posez les couverts entre deux bouchées.</li>
<li>Remarquez les signaux de faim et de satiété.</li>
</ol>
<h3>Bénéfices</h3>
<ul>
<li>On mange plus lentement et on est plus attentif à la satiété.</li>
<li>On apprécie davantage les aliments.</li>
</ul>
<p>Les gestes quotidiens (se laver les mains, boire un thé, attendre le bus) deviennent autant d'occasions de revenir au présent pendant quelques respirations.</p>`,
        },
        {
          title: "Installer une pratique régulière",
          html: `<h3>Mieux vaut peu mais souvent</h3>
<p>Dix minutes chaque jour valent mieux qu'une heure une fois par mois. Comme toute habitude, la méditation s'installe grâce à la régularité.</p>
<h3>Conseils pour tenir</h3>
<ul>
<li><strong>Choisir un moment fixe</strong> : au réveil ou avant le coucher.</li>
<li><strong>Associer</strong> la pratique à une habitude existante (après le café, après la douche).</li>
<li><strong>Commencer petit</strong> : cinq minutes sont suffisantes pour démarrer.</li>
<li><strong>Tenir un carnet</strong> : noter jours pratiqués et sensations.</li>
<li><strong>Pratiquer en groupe</strong> ou avec un enregistrement guidé.</li>
</ul>
<h3>Difficultés courantes</h3>
<ol>
<li>Somnolence : méditez assis, à un autre moment.</li>
<li>Agitation : raccourcissez la séance, essayez la marche.</li>
<li>Découragement : rappelez-vous que s'égarer fait partie de l'exercice.</li>
</ol>
<p>En cas de souffrance psychique importante, la méditation ne remplace pas l'avis d'un professionnel de santé.</p>`,
        },
      ],
      quiz: [
        s("Quelle durée est recommandée pour débuter une pratique régulière ?", ["Cinq à dix minutes par jour", "Trois heures par jour", "Une heure par mois", "Aucune durée"], 0),
        m("Que fait-on lors d'un repas en pleine conscience ?", ["Observer l'aliment", "Mâcher lentement", "Manger devant un écran", "Remarquer les signaux de satiété"], [0, 1, 3]),
        vf("Quand l'esprit s'égare en méditation, c'est la preuve qu'on a échoué.", false, "Remarquer l'égarement et revenir fait partie de l'entraînement."),
      ],
    },
  ],
  exam: [
    s("Que signifie pratiquer la pleine conscience ?", ["Porter son attention au présent sans jugement", "Supprimer toutes ses pensées", "Dormir profondément", "Réciter des prières"], 0),
    s("Sur quoi s'appuie la méditation de base de ce cours ?", ["La respiration", "La télévision", "Le calcul mental", "Un jeu"], 0),
    vf("Les pensées qui surgissent pendant la méditation signifient qu'on médite mal.", false),
    s("Quelle durée la séance de cohérence cardiaque dure-t-elle dans la règle 365 ?", ["5 minutes", "1 minute", "45 minutes", "2 heures"], 0),
    m("Quels exercices font partie de la pratique ?", ["Le balayage corporel", "La marche méditative", "La course de vitesse", "La respiration ancrée"], [0, 1, 3]),
    s("Quel est le moment clé de l'exercice sur la respiration ?", ["Remarquer la distraction et revenir", "Rester concentré sans interruption", "Compter jusqu'à mille", "Retenir son souffle"], 0),
    s("Pour installer une habitude, que recommande-t-on ?", ["Une pratique brève et régulière à heure fixe", "Une séance longue chaque mois", "Attendre l'envie", "Pratiquer uniquement en cas de crise"], 0),
    vf("La méditation remplace un traitement médical en cas de souffrance psychique importante.", false, "Elle peut compléter une prise en charge mais ne la remplace pas."),
  ],
};

const LEADERSHIP: SeedCourse = {
  title: "Leadership d'équipe : inspirer et faire progresser",
  subtitle: "Adapter son style, donner du feedback, déléguer et faire grandir une équipe performante",
  description:
    "Cette formation vous aide à passer du statut de chef d'équipe à celui de leader : choisir le style adapté à chaque collaborateur, donner un feedback utile, déléguer avec confiance et construire la cohésion d'une équipe. Chaque notion est illustrée par des situations concrètes de terrain.",
  category: "Développement personnel",
  level: "intermediate",
  minutes: 240,
  price: 25000,
  compareAtPrice: 35000,
  objectives: [
    "Différencier manager et leader et choisir son style de leadership",
    "Adapter son style au niveau d'autonomie de chaque collaborateur",
    "Donner un feedback constructif avec la méthode SBI",
    "Déléguer une mission en définissant résultats et marges de manœuvre",
    "Reconnaître les étapes de développement d'une équipe",
    "Instaurer la confiance et traiter les tensions au sein du groupe",
  ],
  requirements: ["Une première expérience d'encadrement ou de coordination est utile mais non obligatoire"],
  modules: [
    {
      title: "Les fondations du leadership",
      description: "Manager ou leader, styles de leadership et posture personnelle.",
      minutes: 80,
      lessons: [
        {
          title: "Manager et leader : quelle différence ?",
          html: `<h3>Deux rôles complémentaires</h3>
<p>Le management consiste à organiser les ressources pour atteindre des objectifs : planifier, coordonner, contrôler. Le leadership consiste à donner envie de suivre une direction : donner du sens, inspirer, faire grandir.</p>
<h3>Repères</h3>
<ul>
<li>Le manager gère la complexité ; le leader conduit le changement.</li>
<li>Le manager s'appuie souvent sur son poste ; le leader sur son influence et sa crédibilité.</li>
<li>Un bon responsable d'équipe combine les deux.</li>
</ul>
<h3>Les piliers de la crédibilité</h3>
<ol>
<li><strong>La compétence</strong> : maîtriser son métier ou savoir s'entourer.</li>
<li><strong>L'exemplarité</strong> : appliquer à soi-même les règles que l'on fixe.</li>
<li><strong>La cohérence</strong> : le discours et les actes concordent.</li>
<li><strong>L'écoute</strong> : comprendre avant de décider.</li>
</ol>
<p><strong>À retenir :</strong> on devient leader moins par son titre que par la confiance qu'on inspire.</p>`,
        },
        {
          title: "Le leadership situationnel",
          html: `<h3>Un seul style ne convient pas à tous</h3>
<p>Le modèle de Hersey et Blanchard propose d'adapter son style à la maturité du collaborateur pour la tâche : compétence (sait-il faire ?) et motivation (veut-il faire ?).</p>
<h3>Les quatre styles</h3>
<ol>
<li><strong>Directif</strong> : peu de compétence, forte motivation (débutant enthousiaste). Donner des consignes précises et superviser.</li>
<li><strong>Persuasif (ou coach)</strong> : compétence en progrès, motivation en baisse. Expliquer, encourager, écouter.</li>
<li><strong>Participatif</strong> : compétence solide, motivation variable. Décider ensemble, soutenir.</li>
<li><strong>Délégatif</strong> : compétence et motivation élevées. Confier la mission et laisser l'autonomie.</li>
</ol>
<h3>En pratique</h3>
<p>Un même collaborateur peut demander des styles différents selon la tâche : expert en vente mais débutant en reporting. Diagnostiquez d'abord, puis choisissez. Un style inadapté démotive : trop directif étouffe l'expérimenté, trop délégatif abandonne le débutant.</p>`,
        },
      ],
      quiz: [
        s("Quel style convient à un collaborateur débutant mais très motivé ?", ["Délégatif", "Directif", "Participatif", "Aucun"], 1),
        m("Quels éléments fondent la crédibilité d'un leader ?", ["L'exemplarité", "La cohérence", "L'intimidation", "L'écoute"], [0, 1, 3]),
        vf("Le leadership situationnel recommande un style unique pour toute l'équipe.", false, "Le style s'adapte à la maturité de chaque collaborateur pour chaque tâche."),
      ],
    },
    {
      title: "Motiver et développer ses collaborateurs",
      description: "Feedback, délégation et reconnaissance.",
      minutes: 80,
      lessons: [
        {
          title: "Donner un feedback efficace : la méthode SBI",
          html: `<h3>Pourquoi structurer son feedback ?</h3>
<p>Un retour flou (« tu n'es pas assez impliqué ») blesse sans aider. La méthode SBI le rend précis et factuel.</p>
<h3>Les trois temps</h3>
<ul>
<li><strong>Situation</strong> : quand et où cela s'est passé. « Lors de la réunion de lundi… »</li>
<li><strong>Comportement</strong> : ce qui a été observé, sans interprétation. « …tu as interrompu deux collègues… »</li>
<li><strong>Impact</strong> : l'effet produit. « …ce qui les a conduits à ne plus intervenir. »</li>
</ul>
<h3>Bonnes pratiques</h3>
<ol>
<li>Donner le feedback rapidement et en privé pour un point à améliorer.</li>
<li>Parler en « je » et sur des faits.</li>
<li>Laisser la personne réagir, puis s'accorder sur la suite.</li>
<li>Féliciter aussi : le feedback positif, précis et public renforce les bons comportements.</li>
</ol>
<p>Le but est de faire progresser, pas de sanctionner ou d'avoir raison.</p>`,
        },
        {
          title: "Déléguer avec confiance",
          html: `<h3>Déléguer, ce n'est pas se débarrasser</h3>
<p>Déléguer consiste à confier une responsabilité, pas seulement une tâche, tout en gardant la responsabilité finale du résultat. C'est un levier de gain de temps et de développement des compétences.</p>
<h3>Que déléguer ?</h3>
<ul>
<li>Les tâches répétitives ou techniques qu'un collaborateur peut réaliser.</li>
<li>Les missions qui permettent à quelqu'un de progresser.</li>
</ul>
<p>À conserver : la vision, la gestion des conflits, les décisions confidentielles, l'évaluation.</p>
<h3>Les étapes</h3>
<ol>
<li>Choisir la bonne personne selon sa compétence et sa motivation.</li>
<li>Expliquer le <strong>résultat attendu</strong>, l'échéance, les moyens et les limites d'autorité.</li>
<li>Vérifier la compréhension en faisant reformuler.</li>
<li>Prévoir des points d'étape sans contrôler à outrance.</li>
<li>Faire le bilan et reconnaître la réussite.</li>
</ol>
<p>Accepter que le résultat ne soit pas identique à ce qu'on aurait fait soi-même, tant qu'il répond à l'objectif.</p>`,
        },
      ],
      quiz: [
        s("Dans la méthode SBI, que décrit le « B » ?", ["Le bénéfice", "Le comportement observé", "Le blâme", "Le budget"], 1),
        s("Après avoir délégué une mission, qui garde la responsabilité finale ?", ["Le délégataire seul", "Personne", "Le manager", "Les clients"], 2),
        vf("Un feedback précis et factuel est plus utile qu'un reproche général.", true),
      ],
    },
    {
      title: "Construire et animer l'équipe",
      description: "Étapes de développement d'équipe, confiance et gestion des tensions.",
      minutes: 80,
      lessons: [
        {
          title: "Les étapes de développement d'une équipe",
          html: `<h3>Le modèle de Tuckman</h3>
<p>Une équipe évolue par phases successives, et le rôle du leader change à chaque étape.</p>
<ol>
<li><strong>Formation</strong> : les membres se découvrent, restent polis, attendent des directives. Le leader clarifie les objectifs et les rôles.</li>
<li><strong>Turbulence</strong> (storming) : les désaccords et rivalités apparaissent. Le leader facilite le dialogue et fixe des règles de fonctionnement.</li>
<li><strong>Normalisation</strong> : le groupe trouve ses règles et la confiance grandit. Le leader encourage l'initiative.</li>
<li><strong>Performance</strong> : l'équipe est autonome et efficace. Le leader délègue davantage.</li>
</ol>
<p>Tuckman a ensuite ajouté une cinquième phase, l'ajournement, quand le projet se termine.</p>
<h3>Ce qu'il faut retenir</h3>
<ul>
<li>La turbulence est normale et nécessaire : ne la fuyez pas.</li>
<li>Un changement de membres ou d'objectifs peut ramener l'équipe à une phase antérieure.</li>
</ul>`,
        },
        {
          title: "Confiance, conflits et cohésion",
          html: `<h3>La confiance, socle de l'équipe</h3>
<p>Patrick Lencioni décrit cinq dysfonctionnements en pyramide : l'absence de confiance, la peur du conflit, le manque d'engagement, l'évitement des responsabilités et l'inattention aux résultats. Tout commence par la confiance.</p>
<h3>Construire la confiance</h3>
<ul>
<li>Reconnaître ses erreurs en public.</li>
<li>Tenir ses engagements, même petits.</li>
<li>Prendre le temps de connaître chacun.</li>
</ul>
<h3>Traiter les tensions</h3>
<ol>
<li>Intervenir tôt, avant que la situation ne se dégrade.</li>
<li>Écouter chaque partie séparément, puis ensemble.</li>
<li>Se centrer sur les faits et les besoins, pas sur les personnes.</li>
<li>Chercher une solution acceptable pour tous et la formaliser.</li>
</ol>
<h3>Renforcer la cohésion</h3>
<p>Fixer un objectif commun, célébrer les réussites collectives, organiser des rituels courts (point hebdomadaire, partage des réussites).</p>`,
        },
      ],
      quiz: [
        s("Quelle est la deuxième phase du modèle de Tuckman ?", ["Formation", "Turbulence", "Performance", "Normalisation"], 1),
        s("Selon Lencioni, quel dysfonctionnement est à la base de la pyramide ?", ["L'inattention aux résultats", "Le manque d'engagement", "L'absence de confiance", "L'évitement des responsabilités"], 2),
        vf("La phase de turbulence est anormale et doit être évitée à tout prix.", false, "Elle est normale et peut devenir constructive si elle est bien accompagnée."),
      ],
    },
  ],
  exam: [
    s("Que fait principalement un leader par rapport à un manager ?", ["Il donne du sens et inspire", "Il remplit uniquement des rapports", "Il évite la décision", "Il contrôle chaque tâche"], 0),
    s("Quel style convient à un collaborateur très compétent et très motivé ?", ["Directif", "Délégatif", "Persuasif", "Aucun"], 1),
    m("Quels sont les éléments d'un feedback SBI ?", ["Situation", "Comportement", "Impact", "Sanction"], [0, 1, 2]),
    vf("Déléguer signifie renoncer à toute responsabilité sur le résultat.", false, "Le manager garde la responsabilité finale."),
    s("Quelle phase de Tuckman voit apparaître les désaccords ?", ["Formation", "Turbulence", "Performance", "Ajournement"], 1),
    m("Que peut-on déléguer utilement ?", ["Des tâches techniques répétitives", "Des missions de développement de compétences", "La gestion des conflits entre personnes", "L'évaluation individuelle confidentielle"], [0, 1]),
    s("Pourquoi faire reformuler une consigne ?", ["Pour vérifier la compréhension", "Pour humilier", "Pour gagner du temps de parole", "Pour éviter toute délégation"], 0),
    vf("Un leader crédible applique à lui-même les règles qu'il fixe.", true),
  ],
};

const COACHING: SeedCourse = {
  title: "Introduction au coaching",
  subtitle: "Écouter, questionner et accompagner une personne vers ses propres solutions",
  description:
    "Découvrez la posture, les outils et les principes éthiques du coaching : écoute active, questionnement ouvert, modèle GROW et construction d'un plan d'action. Idéal pour managers, formateurs, RH ou toute personne qui souhaite accompagner les autres sans leur dire quoi faire.",
  category: "Développement personnel",
  level: "intermediate",
  minutes: 270,
  price: 30000,
  objectives: [
    "Définir le coaching et le distinguer du conseil, du mentorat et de la thérapie",
    "Pratiquer l'écoute active et la reformulation",
    "Poser des questions ouvertes qui font avancer le coaché",
    "Conduire un entretien selon le modèle GROW",
    "Aider à transformer un objectif en plan d'action",
    "Respecter les règles éthiques de confidentialité et de limites",
  ],
  requirements: ["Aucun diplôme requis", "Goût pour l'écoute et l'accompagnement des autres"],
  modules: [
    {
      title: "Comprendre le coaching",
      description: "Définition, posture du coach et cadre éthique.",
      minutes: 90,
      lessons: [
        {
          title: "Qu'est-ce que le coaching ?",
          html: `<h3>Une démarche d'accompagnement</h3>
<p>Le coaching est un accompagnement structuré qui aide une personne à clarifier un objectif, à explorer ses ressources et à passer à l'action. Le principe : <strong>le coaché possède les réponses</strong> ; le coach l'aide à les trouver.</p>
<h3>Ce qu'il n'est pas</h3>
<ul>
<li><strong>Le conseil</strong> : le consultant propose une solution. Le coach questionne.</li>
<li><strong>Le mentorat</strong> : un expert transmet son expérience.</li>
<li><strong>La thérapie</strong> : elle traite des souffrances psychiques et du passé ; le coaching est orienté vers un objectif et l'avenir.</li>
<li><strong>La formation</strong> : on transmet des connaissances.</li>
</ul>
<h3>Domaines d'application</h3>
<p>Développement professionnel, prise de poste, gestion du changement, équilibre vie professionnelle et personnelle, préparation d'un projet.</p>
<p>Un coaching peut être individuel ou collectif ; le manager peut adopter une posture de coach au quotidien sans être coach professionnel.</p>`,
        },
        {
          title: "Posture, éthique et contrat",
          html: `<h3>La posture du coach</h3>
<ul>
<li><strong>Neutralité bienveillante</strong> : pas de jugement, pas d'enjeu personnel sur la décision du coaché.</li>
<li><strong>Non-directivité</strong> : on n'impose pas sa solution.</li>
<li><strong>Curiosité</strong> : on cherche à comprendre le point de vue de l'autre.</li>
<li><strong>Confiance</strong> dans le potentiel de la personne.</li>
</ul>
<h3>L'éthique</h3>
<p>Les associations professionnelles, comme l'International Coaching Federation (ICF), publient des codes de déontologie. Principes clés :</p>
<ol>
<li><strong>Confidentialité</strong> : ce qui est dit reste entre le coach et le coaché, sauf danger grave.</li>
<li><strong>Respect des limites</strong> : orienter vers un professionnel de santé si des troubles dépassent le cadre du coaching.</li>
<li><strong>Absence de conflit d'intérêts</strong>.</li>
</ol>
<h3>Le contrat</h3>
<p>Avant de commencer, clarifiez : objectif, nombre et durée des séances, modalités, confidentialité, rôle de chacun et, en entreprise, l'implication du commanditaire.</p>`,
        },
      ],
      quiz: [
        s("Quel principe fonde le coaching ?", ["Le coach détient la solution", "Le coaché possède les ressources pour trouver ses réponses", "Le coach donne des ordres", "Le passé doit être analysé"], 1),
        s("Quelle différence existe entre coaching et thérapie ?", ["Aucune", "Le coaching traite de pathologies", "Le coaching est orienté objectif et avenir", "La thérapie est toujours courte"], 2),
        vf("La confidentialité est un principe éthique central du coaching.", true),
      ],
    },
    {
      title: "Les outils du coach",
      description: "Écoute active, questions puissantes et reformulation.",
      minutes: 90,
      lessons: [
        {
          title: "L'écoute active",
          html: `<h3>Écouter pour comprendre</h3>
<p>Écouter activement, c'est accorder une attention totale à la personne : ses mots, son ton, son langage corporel, ses silences. On écoute pour comprendre, pas pour répondre.</p>
<h3>Les techniques</h3>
<ul>
<li><strong>Le silence</strong> : laisser un temps de réflexion avant de relancer.</li>
<li><strong>La reformulation</strong> : redire avec ses mots ce que l'on a compris. « Si je comprends bien, vous hésitez entre… »</li>
<li><strong>La validation</strong> : reconnaître l'émotion sans la juger.</li>
<li><strong>Les relances neutres</strong> : « Et ensuite ? », « Pouvez-vous m'en dire plus ? »</li>
</ul>
<h3>Les obstacles</h3>
<ol>
<li>Couper la parole.</li>
<li>Donner un conseil trop vite.</li>
<li>Raconter sa propre histoire.</li>
<li>Préparer sa réponse pendant que l'autre parle.</li>
</ol>
<p>Exercice : lors de votre prochaine conversation, reformulez deux fois avant de donner votre avis.</p>`,
        },
        {
          title: "Le questionnement puissant",
          html: `<h3>Questions ouvertes et fermées</h3>
<p>Une question fermée appelle oui ou non (« As-tu une solution ? »). Une question ouverte invite à explorer (« Quelles options vois-tu ? »). Le coach privilégie les questions ouvertes.</p>
<h3>Les bons mots</h3>
<ul>
<li><strong>Quoi, comment, qu'est-ce que</strong> : ouvrent la réflexion.</li>
<li><strong>Pourquoi</strong> : à manier avec prudence, car il peut sonner comme un reproche et pousse à se justifier. Préférer « Qu'est-ce qui a motivé ce choix ? ».</li>
</ul>
<h3>Exemples de questions puissantes</h3>
<ol>
<li>« Qu'est-ce qui est important pour vous dans cette situation ? »</li>
<li>« Que se passerait-il si vous ne faisiez rien ? »</li>
<li>« Quelle serait la première petite étape ? »</li>
<li>« Sur une échelle de 1 à 10, quelle est votre motivation, et que faudrait-il pour gagner un point ? »</li>
</ol>
<h3>À éviter</h3>
<p>Les questions suggestives (« Ne crois-tu pas que tu devrais… ? ») qui masquent un conseil.</p>`,
        },
      ],
      quiz: [
        s("Quelle technique consiste à redire avec ses mots ce que l'on a compris ?", ["La reformulation", "Le conseil", "L'interruption", "La critique"], 0),
        s("Quelle question est ouverte ?", ["As-tu une solution ?", "Est-ce urgent ?", "Quelles options envisages-tu ?", "Es-tu d'accord ?"], 2),
        m("Quels comportements nuisent à l'écoute active ?", ["Couper la parole", "Donner un conseil trop vite", "Respecter les silences", "Préparer sa réponse pendant que l'autre parle"], [0, 1, 3]),
      ],
    },
    {
      title: "Conduire un entretien de coaching",
      description: "Le modèle GROW et le plan d'action.",
      minutes: 90,
      lessons: [
        {
          title: "Le modèle GROW",
          html: `<h3>Une structure simple en quatre étapes</h3>
<p>Le modèle GROW, popularisé par John Whitmore, organise l'entretien.</p>
<ol>
<li><strong>G : Goal (objectif)</strong>. « Que souhaitez-vous obtenir ? Comment saurez-vous que c'est atteint ? »</li>
<li><strong>R : Reality (réalité)</strong>. « Où en êtes-vous aujourd'hui ? Qu'avez-vous déjà essayé ? Quels obstacles ? »</li>
<li><strong>O : Options</strong>. « Quelles sont les possibilités ? Que feriez-vous si tout était possible ? Quels avantages et limites pour chacune ? »</li>
<li><strong>W : Will (volonté / plan d'action)</strong>. « Que choisissez-vous de faire, quand, et avec quel soutien ? »</li>
</ol>
<h3>Conseils d'utilisation</h3>
<ul>
<li>Le modèle n'est pas rigide : on peut revenir à l'objectif si celui-ci évolue.</li>
<li>Passer trop vite aux options sans explorer la réalité conduit à des solutions superficielles.</li>
<li>Terminer en vérifiant l'engagement : « Sur 10, quelle est la probabilité que vous le fassiez ? »</li>
</ul>`,
        },
        {
          title: "Du projet au plan d'action",
          html: `<h3>Formuler un bon objectif</h3>
<p>Un objectif de coaching est positif, précis, mesurable, sous le contrôle du coaché, et limité dans le temps. « Être moins stressé » devient « Terminer ma journée à 18 h au moins trois fois par semaine d'ici un mois ».</p>
<h3>Lever les freins</h3>
<p>Les croyances limitantes (« je ne suis pas capable », « c'est trop tard ») freinent l'action. Le coach les repère et les interroge : « Qu'est-ce qui vous permet d'affirmer cela ? Y a-t-il eu des exceptions ? »</p>
<h3>Le plan d'action</h3>
<ol>
<li>Définir des actions concrètes et petites.</li>
<li>Fixer des dates.</li>
<li>Identifier les ressources et les soutiens.</li>
<li>Prévoir les obstacles et des solutions de repli.</li>
<li>Planifier un point de suivi.</li>
</ol>
<h3>Mesurer les progrès</h3>
<p>Revenez à l'objectif : qu'est-ce qui a changé ? Quels apprentissages ? Célébrer chaque avancée entretient la motivation.</p>`,
        },
      ],
      quiz: [
        s("Que signifie le « W » dans GROW ?", ["Why", "Will (volonté, plan d'action)", "Work", "Wait"], 1),
        s("Quelle étape explore la situation actuelle du coaché ?", ["Goal", "Reality", "Options", "Will"], 1),
        vf("Un bon objectif de coaching est précis, mesurable et limité dans le temps.", true),
      ],
    },
  ],
  exam: [
    s("Quel est le rôle principal du coach ?", ["Donner des solutions toutes faites", "Aider la personne à trouver ses propres solutions", "Poser un diagnostic médical", "Décider à sa place"], 1),
    m("Qu'est-ce qui distingue le coaching du conseil ?", ["Le coach questionne plutôt que d'imposer une solution", "Le coaché reste décideur", "Le coach prescrit les actions", "L'accent est mis sur l'objectif du coaché"], [0, 1, 3]),
    vf("Un coach doit orienter vers un professionnel de santé si les difficultés dépassent le cadre du coaching.", true),
    s("Quel mot de question est à manier avec prudence car il peut sonner comme un reproche ?", ["Quoi", "Comment", "Pourquoi", "Quand"], 2),
    s("Dans GROW, quelle étape vient en deuxième position ?", ["Goal", "Reality", "Options", "Will"], 1),
    m("Quels éléments doit clarifier un contrat de coaching ?", ["L'objectif", "La confidentialité", "Le nombre et la durée des séances", "La couleur du bureau"], [0, 1, 2]),
    s("Que fait le coach face à une croyance limitante ?", ["Il l'interroge avec des questions", "Il la confirme", "Il l'ignore toujours", "Il la ridiculise"], 0),
    vf("Un plan d'action de coaching gagne à prévoir un point de suivi.", true),
  ],
};

const QHSE: SeedCourse = {
  title: "QHSE : qualité, hygiène, sécurité et environnement",
  subtitle: "Prévenir les risques et améliorer en continu avec les démarches ISO 9001, 14001 et 45001",
  description:
    "Cette formation présente les principes du système QHSE : amélioration continue, évaluation des risques professionnels, prévention des accidents, gestion des non-conformités et maîtrise des impacts environnementaux. Elle s'adresse aux futurs responsables QHSE, chefs d'équipe et employés d'industrie, de chantier ou de services.",
  category: "Métiers et secteurs",
  level: "intermediate",
  minutes: 300,
  price: 35000,
  compareAtPrice: 45000,
  objectives: [
    "Expliquer les enjeux de la qualité, de la santé-sécurité et de l'environnement",
    "Distinguer danger, risque, accident et incident",
    "Évaluer un risque par sa gravité et sa probabilité",
    "Appliquer la hiérarchie des mesures de prévention",
    "Traiter une non-conformité avec une action corrective",
    "Mettre en place des gestes de réduction des déchets et des pollutions",
  ],
  requirements: ["Aucun prérequis technique", "Expérience en entreprise utile"],
  modules: [
    {
      title: "Les systèmes de management QHSE",
      description: "Normes ISO, cycle PDCA et rôle de chacun.",
      minutes: 100,
      lessons: [
        {
          title: "Les référentiels ISO",
          html: `<h3>Trois normes de référence</h3>
<p>L'Organisation internationale de normalisation (ISO) publie des normes de management volontaires.</p>
<ul>
<li><strong>ISO 9001</strong> : management de la qualité. Objectif : satisfaire durablement les clients.</li>
<li><strong>ISO 14001</strong> : management environnemental. Objectif : maîtriser les impacts de l'activité sur l'environnement.</li>
<li><strong>ISO 45001</strong> : santé et sécurité au travail. Objectif : prévenir les accidents et maladies professionnels.</li>
</ul>
<h3>Une logique commune</h3>
<p>Ces normes partagent une structure : contexte de l'organisation, engagement de la direction, politique, planification, support, réalisation, évaluation des performances, amélioration. Cela permet de les intégrer dans un système unique.</p>
<h3>Certification</h3>
<p>Une entreprise peut demander à un organisme indépendant de l'auditer pour obtenir une certification, valable généralement trois ans avec audits de suivi. Elle rassure clients et partenaires, mais la démarche vaut surtout par ses résultats concrets.</p>`,
        },
        {
          title: "L'amélioration continue : le cycle PDCA",
          html: `<h3>La roue de Deming</h3>
<p>Le PDCA (Plan, Do, Check, Act) est le moteur de l'amélioration continue.</p>
<ol>
<li><strong>Plan (planifier)</strong> : définir objectifs, risques et moyens.</li>
<li><strong>Do (faire)</strong> : mettre en œuvre les actions prévues.</li>
<li><strong>Check (vérifier)</strong> : mesurer, contrôler, auditer, comparer aux objectifs.</li>
<li><strong>Act (agir)</strong> : corriger, standardiser ce qui marche, relancer un nouveau cycle.</li>
</ol>
<h3>Exemple</h3>
<p>Un atelier constate trop de coupures aux mains. Plan : objectif de réduire de moitié en six mois. Do : formation et nouveaux gants. Check : suivi mensuel du nombre d'incidents. Act : généraliser les gants aux autres ateliers et revoir la procédure.</p>
<h3>Les indicateurs</h3>
<ul>
<li>Taux de satisfaction client (qualité).</li>
<li>Nombre d'accidents et jours d'arrêt (sécurité).</li>
<li>Quantité de déchets ou consommation d'eau (environnement).</li>
</ul>
<p>Sans mesure, pas d'amélioration vérifiable.</p>`,
        },
      ],
      quiz: [
        s("Quelle norme concerne la santé et la sécurité au travail ?", ["ISO 9001", "ISO 14001", "ISO 45001", "ISO 8601"], 2),
        s("Que signifie le « C » de PDCA ?", ["Corriger", "Check (vérifier)", "Créer", "Contrôler la direction"], 1),
        vf("ISO 14001 concerne le management environnemental.", true),
      ],
    },
    {
      title: "Santé et sécurité au travail",
      description: "Danger, risque, évaluation et prévention.",
      minutes: 100,
      lessons: [
        {
          title: "Danger, risque et évaluation",
          html: `<h3>Les mots justes</h3>
<ul>
<li><strong>Danger</strong> : ce qui peut causer un dommage (un produit corrosif, une machine, la hauteur).</li>
<li><strong>Risque</strong> : la possibilité qu'un danger cause un dommage, avec une certaine gravité et une certaine probabilité.</li>
<li><strong>Accident</strong> : événement imprévu ayant causé une atteinte à la santé.</li>
<li><strong>Presque-accident (ou incident)</strong> : événement sans dommage mais qui aurait pu en causer ; c'est une alerte précieuse.</li>
</ul>
<h3>Évaluer un risque</h3>
<p>On estime souvent le niveau de risque ainsi : <strong>risque = gravité × probabilité</strong>. On construit une grille (par exemple de 1 à 4 pour chaque critère) pour classer les risques et traiter d'abord les plus élevés.</p>
<h3>La démarche</h3>
<ol>
<li>Repérer les dangers par unité de travail.</li>
<li>Estimer les risques.</li>
<li>Hiérarchiser.</li>
<li>Définir et suivre un plan d'actions.</li>
<li>Mettre à jour régulièrement et après chaque accident ou changement.</li>
</ol>
<p>Dans de nombreux pays, ce travail est formalisé dans un document d'évaluation des risques.</p>`,
        },
        {
          title: "La hiérarchie des mesures de prévention",
          html: `<h3>Du plus efficace au moins efficace</h3>
<p>Face à un risque, on cherche d'abord à supprimer la cause plutôt qu'à protéger la personne.</p>
<ol>
<li><strong>Éliminer</strong> le danger (supprimer un produit toxique).</li>
<li><strong>Substituer</strong> par moins dangereux (remplacer un solvant par un produit à base d'eau).</li>
<li><strong>Protéger collectivement</strong> : garde-corps, ventilation, capot de machine.</li>
<li><strong>Organiser</strong> : formation, consignes, signalisation, rotation des postes.</li>
<li><strong>Protéger individuellement</strong> avec les équipements de protection individuelle (casque, gants, chaussures de sécurité, lunettes).</li>
</ol>
<h3>Pourquoi les EPI en dernier ?</h3>
<p>Ils ne suppriment pas le danger, ils dépendent du port correct par chaque personne, et peuvent gêner. Ils restent indispensables en complément.</p>
<h3>Les produits chimiques</h3>
<p>La fiche de données de sécurité (FDS) décrit les dangers, les précautions et les premiers secours. Les pictogrammes sur les étiquettes (flamme, tête de mort, corrosion) en donnent une lecture rapide.</p>`,
        },
      ],
      quiz: [
        s("Comment calcule-t-on classiquement un niveau de risque ?", ["Gravité × probabilité", "Gravité + coût", "Danger − protection", "Nombre d'employés × heures"], 0),
        s("Quelle mesure est prioritaire dans la hiérarchie de prévention ?", ["Les EPI", "Éliminer le danger", "La formation seule", "L'assurance"], 1),
        vf("Un presque-accident ne mérite pas d'être signalé puisqu'il n'a causé aucun dommage.", false, "C'est un signal précieux pour prévenir un futur accident."),
      ],
    },
    {
      title: "Qualité et environnement",
      description: "Non-conformités, causes racines et gestion des impacts environnementaux.",
      minutes: 100,
      lessons: [
        {
          title: "Non-conformités et actions correctives",
          html: `<h3>Une non-conformité est une opportunité</h3>
<p>Une non-conformité est le non-respect d'une exigence (client, procédure, réglementation). L'enregistrer et la traiter permet d'éviter qu'elle se reproduise.</p>
<h3>Correction ou action corrective ?</h3>
<ul>
<li><strong>Correction</strong> : traiter le problème immédiat (retoucher le produit défectueux).</li>
<li><strong>Action corrective</strong> : supprimer la cause pour éviter la répétition.</li>
<li><strong>Action préventive</strong> : agir avant qu'un problème n'apparaisse.</li>
</ul>
<h3>Trouver la cause racine</h3>
<ol>
<li><strong>Les 5 pourquoi</strong> : demander « pourquoi ? » plusieurs fois de suite jusqu'à la cause profonde.</li>
<li><strong>Le diagramme d'Ishikawa</strong> : classer les causes selon les 5M (main-d'œuvre, matériel, méthode, matière, milieu).</li>
</ol>
<h3>Vérifier l'efficacité</h3>
<p>Après l'action corrective, contrôler dans le temps que le problème ne réapparaît pas. L'audit interne vérifie que le système fonctionne et alimente le cycle d'amélioration.</p>`,
        },
        {
          title: "Maîtriser les impacts environnementaux",
          html: `<h3>Identifier les aspects environnementaux</h3>
<p>Chaque activité consomme des ressources (eau, énergie, matières) et génère des rejets (déchets, effluents, émissions, bruit). On les recense et on évalue leur importance.</p>
<h3>La hiérarchie des déchets</h3>
<ol>
<li><strong>Réduire</strong> à la source.</li>
<li><strong>Réutiliser</strong>.</li>
<li><strong>Recycler</strong>.</li>
<li><strong>Valoriser</strong> (énergie, compost).</li>
<li><strong>Éliminer</strong> en dernier recours, de façon sûre.</li>
</ol>
<h3>Gestes concrets</h3>
<ul>
<li>Trier les déchets à la source et stocker les produits dangereux sur rétention.</li>
<li>Réparer les fuites d'eau et éteindre les équipements inutilisés.</li>
<li>Ne jamais jeter huiles usagées ou solvants dans les canalisations ou le sol.</li>
<li>Se conformer à la réglementation locale et suivre les autorisations nécessaires.</li>
</ul>
<h3>Situations d'urgence</h3>
<p>Prévoir des consignes (déversement, incendie) et des exercices réguliers pour réagir vite.</p>`,
        },
      ],
      quiz: [
        s("Que vise une action corrective ?", ["Retoucher le produit", "Supprimer la cause pour éviter la répétition", "Punir l'opérateur", "Supprimer la procédure"], 1),
        m("Que représentent les 5M du diagramme d'Ishikawa ?", ["Main-d'œuvre", "Matériel", "Méthode", "Monnaie"], [0, 1, 2]),
        s("Quel est le premier niveau de la hiérarchie des déchets ?", ["Éliminer", "Recycler", "Réduire à la source", "Enfouir"], 2),
      ],
    },
  ],
  exam: [
    s("Quelle norme ISO concerne le management de la qualité ?", ["ISO 9001", "ISO 14001", "ISO 45001", "ISO 27001"], 0),
    vf("Le cycle PDCA est un outil d'amélioration continue.", true),
    s("Quelle est la différence entre danger et risque ?", ["Aucune", "Le danger est la source potentielle de dommage ; le risque combine gravité et probabilité", "Le risque est toujours nul", "Le danger est un indicateur financier"], 1),
    m("Quelles mesures relèvent de la protection collective ?", ["Garde-corps", "Ventilation", "Lunettes de protection individuelles", "Capot de protection sur une machine"], [0, 1, 3]),
    s("Pourquoi les EPI viennent-ils en dernier dans la hiérarchie ?", ["Ils ne suppriment pas le danger", "Ils sont interdits", "Ils sont trop chers dans tous les cas", "Ils sont inutiles"], 0),
    s("Quel outil consiste à demander « pourquoi ? » plusieurs fois ?", ["Les 5 pourquoi", "Le budget prévisionnel", "L'audit financier", "La grille salariale"], 0),
    vf("La fiche de données de sécurité décrit les dangers d'un produit chimique et les précautions à prendre.", true),
    m("Quels gestes réduisent l'impact environnemental ?", ["Trier les déchets", "Réparer les fuites d'eau", "Verser les huiles usagées dans le sol", "Éteindre les équipements inutilisés"], [0, 1, 3]),
  ],
};


const AGRICULTURE: SeedCourse = {
  title: "Agriculture durable et agroécologie",
  subtitle: "Cultiver en préservant le sol, l'eau et la biodiversité tout en sécurisant ses revenus",
  description:
    "Découvrez les pratiques de l'agroécologie : sol vivant, rotations et associations de cultures, gestion économe de l'eau, protection naturelle des cultures et agroforesterie. Une formation concrète, adaptée aux petites exploitations, qui relie performance agricole et respect de l'environnement.",
  category: "Métiers et secteurs",
  level: "beginner",
  minutes: 240,
  price: 15000,
  objectives: [
    "Expliquer les principes de l'agriculture durable",
    "Améliorer la fertilité du sol avec compost, couverture et rotations",
    "Associer des cultures complémentaires",
    "Économiser l'eau avec des techniques adaptées au climat",
    "Protéger les cultures par des méthodes préventives et naturelles",
  ],
  requirements: ["Aucun prérequis ; un accès à un jardin ou à un champ est un plus"],
  modules: [
    {
      title: "Un sol vivant, base de la production",
      description: "Fonctionnement du sol, matière organique et compostage.",
      minutes: 80,
      lessons: [
        {
          title: "Le sol, un être vivant",
          html: `<h3>Plus qu'un support</h3>
<p>Un sol fertile abrite des milliards d'organismes : bactéries, champignons, vers de terre, insectes. Ils décomposent les résidus végétaux, libèrent des éléments nutritifs et structurent la terre.</p>
<h3>La matière organique</h3>
<p>Elle joue un rôle central : elle nourrit la vie du sol, retient l'eau comme une éponge et améliore la structure. Un sol pauvre en matière organique se tasse, s'érode et se dessèche vite.</p>
<h3>Les ennemis du sol</h3>
<ul>
<li>Le sol laissé nu, exposé au soleil et à la pluie.</li>
<li>Le brûlis répété des résidus, qui détruit la matière organique.</li>
<li>Le labour excessif et le tassement.</li>
<li>L'usage excessif d'engrais minéraux et de pesticides.</li>
</ul>
<h3>Principes de protection</h3>
<ol>
<li>Couvrir le sol en permanence (paillage, cultures de couverture).</li>
<li>Apporter régulièrement de la matière organique.</li>
<li>Limiter les perturbations mécaniques.</li>
<li>Diversifier les plantes cultivées.</li>
</ol>`,
        },
        {
          title: "Compost et fertilisation organique",
          html: `<h3>Fabriquer son compost</h3>
<p>Le compost est le produit de la décomposition contrôlée de déchets organiques. Il fournit des éléments nutritifs et améliore le sol.</p>
<h3>La recette</h3>
<ul>
<li><strong>Matières brunes</strong> (riches en carbone) : paille, feuilles sèches, tiges.</li>
<li><strong>Matières vertes</strong> (riches en azote) : épluchures, herbes fraîches, fumier.</li>
<li>Proportion indicative : environ deux tiers de matières brunes pour un tiers de vertes.</li>
</ul>
<h3>La conduite du tas</h3>
<ol>
<li>Alterner les couches et les humidifier sans les détremper.</li>
<li>Retourner le tas toutes les deux à trois semaines pour l'aérer.</li>
<li>Le couvrir pour éviter le dessèchement et le lessivage.</li>
<li>Utiliser le compost mûr, brun foncé et à odeur de sous-bois, après deux à quatre mois environ selon le climat.</li>
</ol>
<h3>Autres apports</h3>
<p>Fumier bien décomposé, engrais verts, cendres en petite quantité. Évitez les matières malades et les mauvaises herbes montées en graines dans le tas.</p>`,
        },
      ],
      quiz: [
        s("Quel est le rôle principal de la matière organique dans le sol ?", ["Elle nourrit la vie du sol et retient l'eau", "Elle durcit la terre", "Elle supprime les racines", "Elle attire uniquement les ravageurs"], 0),
        m("Quels éléments sont des « matières brunes » pour le compost ?", ["Paille", "Feuilles sèches", "Herbes fraîches", "Tiges sèches"], [0, 1, 3]),
        vf("Laisser le sol nu toute l'année protège sa fertilité.", false, "Un sol nu s'érode et se dessèche ; il faut le couvrir."),
      ],
    },
    {
      title: "Diversifier les cultures",
      description: "Rotations, associations, légumineuses et agroforesterie.",
      minutes: 80,
      lessons: [
        {
          title: "Rotations et associations de cultures",
          html: `<h3>Ne pas cultiver la même chose au même endroit</h3>
<p>La rotation consiste à faire se succéder des cultures différentes sur une même parcelle. Elle rompt le cycle des maladies et des ravageurs et équilibre les prélèvements du sol.</p>
<h3>Un exemple de rotation</h3>
<ol>
<li>Une culture exigeante (maïs, légumes-feuilles).</li>
<li>Une légumineuse (arachide, niébé, soja).</li>
<li>Une culture peu exigeante (mil, sorgho) ou une jachère améliorée.</li>
</ol>
<h3>Les légumineuses</h3>
<p>Grâce à des bactéries vivant sur leurs racines, elles captent l'azote de l'air et enrichissent le sol, ce qui réduit le besoin d'engrais azoté.</p>
<h3>Les associations</h3>
<ul>
<li>Maïs, haricot et courge : le haricot fixe l'azote, la courge couvre le sol.</li>
<li>Céréale et niébé en lignes alternées.</li>
<li>Plantes aromatiques (basilic, oignon) près des légumes pour dérouter certains insectes.</li>
</ul>
<p>Observez vos parcelles et notez ce qui fonctionne.</p>`,
        },
        {
          title: "L'agroforesterie",
          html: `<h3>Associer arbres et cultures</h3>
<p>L'agroforesterie intègre des arbres dans les champs ou les pâturages. Les arbres apportent bien plus que du bois.</p>
<h3>Les bénéfices</h3>
<ul>
<li><strong>Le sol</strong> : les feuilles mortes enrichissent la terre, les racines profondes remontent des éléments nutritifs et limitent l'érosion.</li>
<li><strong>Le climat local</strong> : l'ombre et le brise-vent réduisent l'évaporation.</li>
<li><strong>Les revenus</strong> : fruits, fourrage, bois de chauffe, miel.</li>
<li><strong>La biodiversité</strong> : abri pour oiseaux et insectes auxiliaires.</li>
</ul>
<h3>Exemples</h3>
<ol>
<li>Faidherbia albida, arbre dont les feuilles tombent en saison des pluies et qui permet de cultiver en dessous dans les zones sèches d'Afrique de l'Ouest.</li>
<li>Cacaoyers ou caféiers sous couvert d'arbres d'ombrage.</li>
<li>Haies vives autour des parcelles.</li>
</ol>
<h3>Précautions</h3>
<p>Choisir des espèces adaptées au climat, planter à bonne distance pour limiter la concurrence avec les cultures et protéger les jeunes plants du bétail.</p>`,
        },
      ],
      quiz: [
        s("Quel est l'intérêt d'une légumineuse dans la rotation ?", ["Elle fixe l'azote de l'air", "Elle épuise totalement le sol", "Elle supprime la pluie", "Elle remplace l'eau"], 0),
        s("Quelle association est traditionnelle ?", ["Maïs, haricot et courge", "Maïs seul sur dix ans", "Riz et plastique", "Haricot et béton"], 0),
        vf("L'agroforesterie peut limiter l'érosion et produire des revenus complémentaires.", true),
      ],
    },
    {
      title: "Eau et protection des cultures",
      description: "Économiser l'eau et protéger les plantes sans excès de pesticides.",
      minutes: 80,
      lessons: [
        {
          title: "Gérer l'eau avec économie",
          html: `<h3>Chaque goutte compte</h3>
<p>Dans de nombreuses régions, l'eau est le facteur limitant. L'objectif : capter, infiltrer, conserver et utiliser l'eau efficacement.</p>
<h3>Capter et infiltrer</h3>
<ul>
<li><strong>Cordons pierreux</strong> et diguettes suivant les courbes de niveau pour ralentir le ruissellement.</li>
<li><strong>Zaï</strong> : technique du Sahel qui consiste à creuser de petites cuvettes remplies de compost pour concentrer l'eau et les éléments nutritifs.</li>
<li><strong>Demi-lunes</strong> pour récupérer l'eau de pluie.</li>
</ul>
<h3>Conserver</h3>
<ol>
<li>Pailler le sol pour réduire l'évaporation.</li>
<li>Augmenter la matière organique.</li>
<li>Semer à bonne date et choisir des variétés adaptées à la sécheresse.</li>
</ol>
<h3>Arroser efficacement</h3>
<p>Le goutte-à-goutte apporte l'eau directement aux racines et peut économiser une part importante de l'eau par rapport à l'arrosage par aspersion. Arrosez tôt le matin ou en fin de journée pour limiter les pertes.</p>`,
        },
        {
          title: "Protéger les cultures naturellement",
          html: `<h3>La lutte intégrée</h3>
<p>La protection intégrée combine plusieurs moyens pour limiter les dégâts en recourant aux pesticides seulement en dernier recours.</p>
<h3>Prévenir d'abord</h3>
<ol>
<li>Choisir des variétés résistantes et des semences saines.</li>
<li>Pratiquer la rotation et l'association de cultures.</li>
<li>Surveiller régulièrement les parcelles pour agir tôt.</li>
<li>Maintenir un sol et des plantes en bonne santé.</li>
</ol>
<h3>Favoriser les auxiliaires</h3>
<p>Coccinelles, syrphes et chrysopes mangent les pucerons ; certaines guêpes parasitent des chenilles. Haies, fleurs et zones sans traitement leur offrent un refuge.</p>
<h3>Solutions naturelles</h3>
<ul>
<li>Piégeage, filets anti-insectes.</li>
<li>Extraits de plantes (neem) à utiliser avec précaution et selon les indications.</li>
<li>Élimination des plants infectés.</li>
</ul>
<h3>Sécurité</h3>
<p>Lorsque des produits chimiques sont indispensables, lire l'étiquette, respecter les doses et les délais avant récolte, porter une protection et ne jamais réutiliser les emballages.</p>`,
        },
      ],
      quiz: [
        s("Qu'est-ce que le zaï ?", ["Une variété de riz", "Une technique de cuvettes de plantation avec compost au Sahel", "Un engrais chimique", "Un outil d'irrigation motorisé"], 1),
        m("Quels animaux sont des auxiliaires contre les pucerons ?", ["Les coccinelles", "Les syrphes", "Les chrysopes", "Les criquets"], [0, 1, 2]),
        vf("Le paillage réduit l'évaporation de l'eau du sol.", true),
      ],
    },
  ],
  exam: [
    s("Pourquoi couvrir le sol ?", ["Pour le protéger de l'érosion et de la dessiccation", "Pour empêcher toute vie", "Pour augmenter le tassement", "Pour supprimer la matière organique"], 0),
    vf("Un compost mûr a une odeur de sous-bois et une couleur brun foncé.", true),
    s("Quelle culture fixe l'azote de l'air ?", ["Le maïs", "Le niébé", "Le manioc", "Le coton"], 1),
    m("Quels bénéfices apporte l'agroforesterie ?", ["Limiter l'érosion", "Apporter de l'ombre et du fourrage", "Supprimer la biodiversité", "Fournir du bois et des fruits"], [0, 1, 3]),
    s("Quel principe guide la rotation des cultures ?", ["Cultiver toujours la même plante", "Alterner des cultures différentes sur une parcelle", "Laisser le sol nu", "Supprimer les légumineuses"], 1),
    s("Quelle technique apporte l'eau directement aux racines ?", ["L'aspersion à midi", "Le goutte-à-goutte", "L'inondation permanente", "Le brûlis"], 1),
    vf("En protection intégrée, on utilise les pesticides en premier recours.", false, "On privilégie la prévention et les méthodes naturelles ; les pesticides sont un dernier recours."),
    m("Quelles pratiques protègent la fertilité du sol ?", ["Apporter du compost", "Pailler", "Brûler systématiquement les résidus", "Diversifier les cultures"], [0, 1, 3]),
  ],
};

const PREMIERS_SECOURS: SeedCourse = {
  title: "Premiers secours : les gestes qui sauvent",
  subtitle: "Protéger, alerter, secourir : agir efficacement face aux urgences du quotidien",
  description:
    "Apprenez la conduite à tenir face à une victime : sécuriser les lieux, donner l'alerte, pratiquer la réanimation cardio-pulmonaire, stopper une hémorragie, dégager les voies respiratoires et prendre en charge brûlures et malaises. Une formation théorique de référence, à compléter par une pratique sur mannequin avec un formateur agréé.",
  category: "Santé et bien-être",
  level: "beginner",
  minutes: 180,
  price: 12000,
  compareAtPrice: 18000,
  objectives: [
    "Appliquer la séquence Protéger, Alerter, Secourir",
    "Reconnaître un arrêt cardiaque et débuter la réanimation",
    "Arrêter une hémorragie externe par compression",
    "Réagir face à un étouffement et à une victime inconsciente qui respire",
    "Traiter une brûlure simple et reconnaître les signes d'un AVC",
  ],
  requirements: ["Aucun prérequis", "Une session pratique avec un formateur agréé est recommandée"],
  modules: [
    {
      title: "Agir face à une urgence",
      description: "Protection des lieux, alerte et examen de la victime.",
      minutes: 60,
      lessons: [
        {
          title: "Protéger, alerter, secourir",
          html: `<h3>La séquence de base</h3>
<p>Face à un accident ou à un malaise, trois réflexes se suivent.</p>
<ol>
<li><strong>Protéger</strong> : vous, les témoins et la victime. Repérez le danger (circulation, fumée, fil électrique, effondrement) et supprimez-le ou balisez-le. Ne vous mettez pas en danger : un secouriste blessé n'aide plus personne.</li>
<li><strong>Alerter</strong> : appelez les secours d'urgence locaux (SAMU, pompiers, police) avec un téléphone, ou faites appeler par un témoin. Donnez l'adresse précise, ce qui s'est passé, le nombre de victimes, leur état et votre numéro. Ne raccrochez pas avant d'y être invité.</li>
<li><strong>Secourir</strong> : réalisez les gestes adaptés en suivant les conseils du régulateur.</li>
</ol>
<h3>Bon à savoir</h3>
<ul>
<li>Notez à l'avance les numéros d'urgence de votre pays.</li>
<li>Évitez de déplacer une victime, sauf danger vital immédiat, car on risque d'aggraver une lésion de la colonne.</li>
<li>Parlez à la victime et rassurez-la.</li>
</ul>`,
        },
        {
          title: "Évaluer l'état de la victime",
          html: `<h3>Trois questions rapides</h3>
<p>Après avoir sécurisé les lieux, vérifiez dans cet ordre.</p>
<ol>
<li><strong>Répond-elle ?</strong> Posez une question simple (« Vous m'entendez ? »), demandez de serrer votre main. Si elle ne répond pas, secouez doucement les épaules.</li>
<li><strong>Respire-t-elle ?</strong> Libérez les voies aériennes en basculant doucement la tête en arrière et en soulevant le menton. Regardez le ventre et la poitrine, écoutez et sentez le souffle pendant dix secondes au maximum.</li>
<li><strong>Saigne-t-elle ?</strong> Cherchez une hémorragie importante.</li>
</ol>
<h3>Conduite selon l'état</h3>
<ul>
<li>Victime qui répond : la mettre à l'aise, la surveiller, alerter si besoin.</li>
<li>Victime inconsciente qui respire : position latérale de sécurité (PLS).</li>
<li>Victime inconsciente qui ne respire pas ou respire anormalement (gasps) : alerter et débuter la réanimation.</li>
</ul>
<p>Soyez méthodique : un examen court et ordonné évite d'oublier un geste vital.</p>`,
        },
      ],
      quiz: [
        s("Quelles sont les trois étapes de base face à une urgence ?", ["Protéger, alerter, secourir", "Courir, crier, partir", "Filmer, publier, attendre", "Déplacer, laver, nourrir"], 0),
        s("Que fait-on pour une victime inconsciente qui respire ?", ["On la place en position latérale de sécurité", "On la fait boire", "On la fait marcher", "On la laisse sur le dos"], 0),
        vf("Il faut toujours déplacer une victime immédiatement, même sans danger.", false, "On ne déplace pas une victime sans danger vital immédiat."),
      ],
    },
    {
      title: "Les urgences vitales",
      description: "Arrêt cardiaque, hémorragie, étouffement.",
      minutes: 60,
      lessons: [
        {
          title: "Arrêt cardiaque et réanimation",
          html: `<h3>Reconnaître l'arrêt cardiaque</h3>
<p>Une victime inconsciente qui ne respire pas, ou dont la respiration est anormale (gasps lents et bruyants), est en arrêt cardiaque. Chaque minute sans massage réduit fortement les chances de survie.</p>
<h3>Les gestes</h3>
<ol>
<li>Faites alerter les secours et chercher un défibrillateur automatisé externe (DAE).</li>
<li>Placez la victime sur le dos sur un plan dur.</li>
<li>Placez le talon d'une main au centre de la poitrine, l'autre main par-dessus.</li>
<li>Comprimez fort et vite : environ 5 à 6 cm de profondeur chez l'adulte, à un rythme de 100 à 120 compressions par minute, en laissant la poitrine se relever complètement.</li>
<li>Si vous êtes formé, alternez 30 compressions et 2 insufflations ; sinon, continuez les compressions seules.</li>
</ol>
<h3>Le défibrillateur</h3>
<p>Dès qu'il arrive, mettez-le en marche et suivez ses instructions vocales : il analyse le rythme et indique s'il faut délivrer un choc. Ne vous arrêtez que si la victime reprend une respiration normale ou à l'arrivée des secours.</p>`,
        },
        {
          title: "Hémorragie et étouffement",
          html: `<h3>Arrêter une hémorragie externe</h3>
<ol>
<li>Appuyez directement sur la plaie avec la main protégée (gant, tissu propre).</li>
<li>Maintenez la pression sans relâcher jusqu'à l'arrivée des secours ; vous pouvez ensuite faire un pansement compressif.</li>
<li>Allongez la victime et alertez.</li>
<li>Le garrot n'est utilisé qu'en dernier recours, en cas de membre sectionné ou lorsque la compression est impossible, et seulement par une personne formée.</li>
</ol>
<h3>Étouffement chez l'adulte</h3>
<p>Si la victime ne peut ni parler, ni tousser, ni respirer :</p>
<ol>
<li>Donnez cinq claques vigoureuses dans le dos, entre les omoplates, la victime penchée en avant.</li>
<li>Si l'obstacle persiste, réalisez cinq compressions abdominales (manœuvre de Heimlich) : placez-vous derrière, poing au creux de l'estomac, tirez vers vous et vers le haut.</li>
<li>Alternez claques et compressions jusqu'à l'expulsion ou la perte de connaissance, puis débutez la réanimation.</li>
</ol>
<p>Si la victime tousse efficacement, encouragez-la à tousser sans intervenir.</p>`,
        },
      ],
      quiz: [
        s("Quelle est la fréquence recommandée des compressions thoraciques chez l'adulte ?", ["30 par minute", "60 par minute", "100 à 120 par minute", "200 par minute"], 2),
        s("Quel est le premier geste face à une hémorragie externe ?", ["Un garrot systématique", "Appuyer directement sur la plaie", "Donner à boire", "Retirer l'objet profond"], 1),
        vf("Un adulte qui s'étouffe et ne peut plus parler ni tousser nécessite d'abord cinq claques dans le dos.", true),
      ],
    },
    {
      title: "Autres situations courantes",
      description: "Brûlures, malaises, AVC et pharmacie.",
      minutes: 60,
      lessons: [
        {
          title: "Brûlures et plaies",
          html: `<h3>La brûlure simple</h3>
<ol>
<li>Refroidissez immédiatement la zone sous l'eau tempérée (environ 15 à 25 °C) en filet, pendant au moins dix minutes.</li>
<li>Retirez bijoux et vêtements non collés avant que la zone n'enfle.</li>
<li>Ne percez pas les cloques, n'appliquez ni beurre, ni dentifrice, ni huile.</li>
<li>Couvrez avec un linge propre non adhérent.</li>
</ol>
<h3>Quand demander de l'aide ?</h3>
<ul>
<li>Brûlure étendue (plus grande que la paume de la victime), profonde ou située sur le visage, les mains, les organes génitaux.</li>
<li>Brûlure chimique ou électrique.</li>
<li>Enfant ou personne âgée.</li>
</ul>
<h3>Les plaies simples</h3>
<p>Lavez-vous les mains, nettoyez la plaie à l'eau et au savon, désinfectez, protégez par un pansement. Vérifiez la vaccination antitétanique. Une plaie profonde, large, souillée ou à la poitrine ou au ventre nécessite un avis médical urgent.</p>`,
        },
        {
          title: "Malaises, AVC et trousse de secours",
          html: `<h3>Le malaise</h3>
<p>Allongez la personne, desserrez les vêtements, rassurez-la et surveillez-la. Si le malaise persiste ou s'accompagne de douleur à la poitrine, alertez.</p>
<h3>Reconnaître un AVC</h3>
<p>Un accident vasculaire cérébral est une urgence absolue : chaque minute compte. Cherchez :</p>
<ul>
<li>un <strong>visage</strong> qui s'affaisse d'un côté ;</li>
<li>un <strong>bras</strong> qui ne peut pas se lever ou retombe ;</li>
<li>une <strong>parole</strong> troublée ;</li>
<li>et notez l'<strong>heure</strong> du début des signes.</li>
</ul>
<p>Alertez immédiatement les secours et ne donnez ni à boire ni à manger.</p>
<h3>La trousse de secours</h3>
<ol>
<li>Savon ou solution antiseptique, compresses stériles, pansements.</li>
<li>Bandes, ciseaux, gants à usage unique.</li>
<li>Couverture de survie, thermomètre.</li>
<li>Liste des numéros d'urgence.</li>
</ol>
<p>Vérifiez les dates de péremption deux fois par an.</p>`,
        },
      ],
      quiz: [
        s("Combien de temps faut-il refroidir une brûlure simple sous l'eau tempérée ?", ["Une seconde", "Au moins dix minutes", "Une minute", "Une heure sous l'eau glacée"], 1),
        m("Quels signes évoquent un AVC ?", ["Visage qui s'affaisse", "Bras qui retombe", "Parole troublée", "Toux avec fièvre uniquement"], [0, 1, 2]),
        vf("On peut appliquer du beurre sur une brûlure.", false, "Cela favorise l'infection et retient la chaleur."),
      ],
    },
  ],
  exam: [
    s("Que signifie le « P » de la séquence PAS (Protéger, Alerter, Secourir) ?", ["Protéger", "Partir", "Prier", "Publier"], 0),
    s("Quelle information donner lors de l'appel aux secours ?", ["L'adresse précise et ce qui s'est passé", "Uniquement son nom", "Rien, attendre les questions de la victime", "Le nom du voisin"], 0),
    vf("Une respiration faite de gasps lents est une respiration normale.", false, "Elle évoque un arrêt cardiaque."),
    s("Quelle profondeur de compression chez l'adulte ?", ["1 cm", "2 cm", "5 à 6 cm", "15 cm"], 2),
    m("Que fait-on avec un défibrillateur automatisé ?", ["On le met en marche", "On suit ses instructions vocales", "On l'utilise en l'absence de personne formée", "On le range sans l'ouvrir"], [0, 1]),
    s("Face à une hémorragie externe, quel est le premier geste ?", ["Appuyer fortement sur la plaie", "Laver à grande eau pendant dix minutes", "Appliquer de l'alcool partout", "Attendre"], 0),
    m("Quels gestes s'appliquent à un étouffement complet chez l'adulte ?", ["Cinq claques dans le dos", "Cinq compressions abdominales", "Donner un verre d'eau", "Alterner les deux méthodes"], [0, 1, 3]),
    vf("Face à un AVC, il faut noter l'heure de début des signes.", true),
  ],
};

const PEDAGOGIE: SeedCourse = {
  title: "Pédagogie pour formateurs d'adultes",
  subtitle: "Concevoir et animer des séances de formation actives, motivantes et évaluées",
  description:
    "Cette formation donne aux formateurs occasionnels ou confirmés les bases pour concevoir un parcours : définir des objectifs pédagogiques, choisir des méthodes actives, animer un groupe d'adultes et évaluer l'efficacité de la formation. Chaque leçon propose des modèles et des exemples directement utilisables.",
  category: "Métiers et secteurs",
  level: "intermediate",
  minutes: 210,
  price: 18000,
  objectives: [
    "Expliquer comment les adultes apprennent",
    "Rédiger des objectifs pédagogiques mesurables",
    "Structurer une séquence de formation",
    "Animer avec des méthodes actives et gérer un groupe",
    "Évaluer les acquis et l'efficacité de la formation",
  ],
  requirements: ["Une expertise dans un domaine à transmettre"],
  modules: [
    {
      title: "Comprendre l'apprenant adulte",
      description: "Principes de l'andragogie et cycle d'apprentissage.",
      minutes: 70,
      lessons: [
        {
          title: "Les principes de l'andragogie",
          html: `<h3>Les adultes apprennent différemment</h3>
<p>L'andragogie, théorisée notamment par Malcolm Knowles, décrit les spécificités de l'apprentissage chez l'adulte.</p>
<ul>
<li><strong>Besoin de savoir pourquoi</strong> : l'adulte veut connaître l'utilité de ce qu'il apprend.</li>
<li><strong>Autonomie</strong> : il souhaite participer aux choix et être respecté.</li>
<li><strong>Expérience</strong> : il arrive avec des acquis, qu'il faut valoriser et parfois questionner.</li>
<li><strong>Orientation vers la résolution de problèmes</strong> : il apprend mieux avec des cas concrets.</li>
<li><strong>Motivation interne</strong> : évolution professionnelle, satisfaction, confiance en soi.</li>
</ul>
<h3>Conséquences pour le formateur</h3>
<ol>
<li>Annoncer les objectifs et leur utilité dès le début.</li>
<li>Recueillir les attentes et l'expérience du groupe.</li>
<li>Proposer des exercices liés au travail réel.</li>
<li>Créer un climat de respect où l'erreur est permise.</li>
</ol>
<p>Une formation qui ressemble à un cours magistral descendant fonctionne mal avec des adultes.</p>`,
        },
        {
          title: "Le cycle d'apprentissage de Kolb",
          html: `<h3>Apprendre par l'expérience</h3>
<p>David Kolb décrit l'apprentissage comme un cycle en quatre temps.</p>
<ol>
<li><strong>Expérience concrète</strong> : vivre une situation (jeu de rôle, étude de cas, essai pratique).</li>
<li><strong>Observation réfléchie</strong> : analyser ce qui s'est passé, partager les ressentis.</li>
<li><strong>Conceptualisation abstraite</strong> : tirer des principes, des règles, des modèles.</li>
<li><strong>Expérimentation active</strong> : tester dans de nouvelles situations.</li>
</ol>
<h3>Un exemple</h3>
<p>Pour apprendre à accueillir un client mécontent : faire jouer une situation, débriefer le vécu, présenter une méthode (écouter, reformuler, proposer), puis rejouer en appliquant la méthode.</p>
<h3>Pourquoi c'est utile</h3>
<ul>
<li>Il aide à alterner activités et apports théoriques.</li>
<li>Il répond aux préférences variées des participants : certains apprennent en faisant, d'autres en réfléchissant.</li>
</ul>
<p>Un bon rythme de séance fait parcourir plusieurs fois ce cycle.</p>`,
        },
      ],
      quiz: [
        s("Quel principe est propre à l'apprentissage de l'adulte ?", ["Il apprend sans objectif", "Il a besoin de savoir à quoi sert ce qu'il apprend", "Il n'a aucune expérience", "Il refuse tout exercice"], 1),
        s("Quel est le premier temps du cycle de Kolb ?", ["Expérience concrète", "Conceptualisation abstraite", "Évaluation finale", "Lecture"], 0),
        vf("L'expérience des participants est une ressource à valoriser.", true),
      ],
    },
    {
      title: "Concevoir une séquence",
      description: "Objectifs pédagogiques, plan de séance et méthodes actives.",
      minutes: 70,
      lessons: [
        {
          title: "Rédiger des objectifs pédagogiques",
          html: `<h3>Décrire ce que l'apprenant saura faire</h3>
<p>Un objectif pédagogique décrit un comportement observable à la fin de la formation, pas ce que le formateur va faire. Mauvais : « Présenter la gestion du stock ». Bon : « Calculer le stock de sécurité d'un article à partir des données fournies ».</p>
<h3>Utiliser des verbes d'action</h3>
<p>La taxonomie de Bloom classe les niveaux de compétence :</p>
<ol>
<li><strong>Mémoriser</strong> : citer, nommer.</li>
<li><strong>Comprendre</strong> : expliquer, reformuler.</li>
<li><strong>Appliquer</strong> : utiliser, calculer.</li>
<li><strong>Analyser</strong> : comparer, diagnostiquer.</li>
<li><strong>Évaluer</strong> : critiquer, justifier.</li>
<li><strong>Créer</strong> : concevoir, élaborer.</li>
</ol>
<h3>Évitez</h3>
<p>Les verbes non observables : « comprendre », « savoir », « connaître » sans précision.</p>
<h3>Formule type</h3>
<p>« À l'issue de la séance, le participant sera capable de [verbe d'action] [contenu] [condition ou critère de réussite]. »</p>`,
        },
        {
          title: "Structurer une séance et choisir ses méthodes",
          html: `<h3>Le plan d'une séquence</h3>
<ol>
<li><strong>Accueil et accroche</strong> : une question, une situation, une courte activité pour capter l'attention.</li>
<li><strong>Objectifs et programme</strong> : annoncés clairement.</li>
<li><strong>Développement</strong> : alternance d'apports courts et d'activités.</li>
<li><strong>Synthèse</strong> : le groupe ou le formateur résume les points clés.</li>
<li><strong>Évaluation et clôture</strong>.</li>
</ol>
<h3>Les méthodes pédagogiques</h3>
<ul>
<li><strong>Expositive</strong> : le formateur explique (courte, avec supports).</li>
<li><strong>Démonstrative</strong> : montrer un geste, puis le faire faire.</li>
<li><strong>Interrogative</strong> : questionner pour faire découvrir.</li>
<li><strong>Active</strong> : études de cas, jeux de rôle, ateliers, travaux de groupe, simulations.</li>
</ul>
<h3>Règles pratiques</h3>
<p>Limitez les exposés à environ 15 à 20 minutes avant une activité. Les adultes retiennent davantage ce qu'ils pratiquent. Prévoyez des pauses régulières et une marge de temps pour les imprévus.</p>`,
        },
      ],
      quiz: [
        s("Quel objectif pédagogique est correctement formulé ?", ["Présenter le budget", "Comprendre la comptabilité", "Calculer une marge commerciale à partir de données", "Savoir"], 2),
        m("Quels verbes sont observables ?", ["Calculer", "Comparer", "Savoir", "Concevoir"], [0, 1, 3]),
        vf("Un cours efficace alterne apports courts et activités.", true),
      ],
    },
    {
      title: "Animer et évaluer",
      description: "Animation du groupe, évaluation des acquis et des effets.",
      minutes: 70,
      lessons: [
        {
          title: "Animer un groupe d'adultes",
          html: `<h3>Créer un climat de confiance</h3>
<p>Accueillez chacun, faites participer dès le début (tour de table, question d'ouverture) et fixez des règles de fonctionnement : ponctualité, écoute, confidentialité, droit à l'erreur.</p>
<h3>Techniques d'animation</h3>
<ul>
<li><strong>Questionner</strong> avec des questions ouvertes, puis laisser un silence.</li>
<li><strong>Reformuler</strong> pour valoriser les contributions.</li>
<li><strong>Varier les modalités</strong> : individuel, binômes, petits groupes, plénière.</li>
<li><strong>Utiliser des supports visuels</strong> sobres : peu de texte, un message par support.</li>
</ul>
<h3>Situations difficiles</h3>
<ol>
<li><strong>Le bavard</strong> : remercier, puis donner la parole à d'autres.</li>
<li><strong>Le silencieux</strong> : inviter en binôme ou en petit groupe plutôt que d'interpeller devant tous.</li>
<li><strong>Le contestataire</strong> : écouter, reconnaître le point valide, revenir à l'objectif.</li>
<li><strong>Le retardataire</strong> : traiter en aparté sans interrompre le groupe.</li>
</ol>
<p>Gardez une attitude calme, respectueuse et ferme sur le cadre.</p>`,
        },
        {
          title: "Évaluer les acquis et l'efficacité",
          html: `<h3>Les types d'évaluation</h3>
<ul>
<li><strong>Diagnostique</strong> : avant la formation, pour connaître le niveau de départ.</li>
<li><strong>Formative</strong> : pendant, pour ajuster (quiz, observation, questions).</li>
<li><strong>Sommative</strong> : à la fin, pour valider les acquis.</li>
</ul>
<h3>Le modèle de Kirkpatrick</h3>
<p>Il propose quatre niveaux pour mesurer l'efficacité d'une formation.</p>
<ol>
<li><strong>Réaction</strong> : les participants ont-ils apprécié (questionnaire à chaud) ?</li>
<li><strong>Apprentissage</strong> : ont-ils acquis connaissances et compétences ?</li>
<li><strong>Comportement</strong> : appliquent-ils au travail (suivi à trois mois) ?</li>
<li><strong>Résultats</strong> : quels effets pour l'organisation (qualité, délais, ventes) ?</li>
</ol>
<h3>Bonnes pratiques</h3>
<p>Définissez les critères d'évaluation dès la conception. Donnez un retour individuel. Utilisez les résultats pour améliorer la formation. Un questionnaire de satisfaction seul ne prouve pas que l'on a appris.</p>`,
        },
      ],
      quiz: [
        s("Quelle évaluation se déroule avant la formation pour connaître le niveau de départ ?", ["Sommative", "Diagnostique", "Aucune", "Finale"], 1),
        s("Quel niveau de Kirkpatrick mesure l'application au travail ?", ["Réaction", "Apprentissage", "Comportement", "Prix"], 2),
        vf("Un questionnaire de satisfaction suffit à prouver que les participants ont appris.", false, "Il mesure la réaction, pas les acquis."),
      ],
    },
  ],
  exam: [
    s("Quel théoricien est associé à l'andragogie ?", ["Malcolm Knowles", "Henri Fayol", "Frederick Taylor", "Abraham Lincoln"], 0),
    m("Qu'est-ce qui caractérise l'apprenant adulte ?", ["Il a de l'expérience", "Il veut connaître l'utilité de la formation", "Il n'a besoin d'aucune autonomie", "Il préfère les cas concrets"], [0, 1, 3]),
    s("Quel est le dernier temps du cycle de Kolb ?", ["Expérimentation active", "Expérience concrète", "Observation réfléchie", "Inscription"], 0),
    vf("Un bon objectif pédagogique décrit ce que l'apprenant sera capable de faire.", true),
    s("Quel verbe est observable ?", ["Calculer", "Connaître", "Savoir", "Apprécier"], 0),
    m("Quelles méthodes sont actives ?", ["Étude de cas", "Jeu de rôle", "Lecture continue de diapositives", "Atelier de groupe"], [0, 1, 3]),
    s("Que faire avec un participant très bavard ?", ["Le remercier puis donner la parole à d'autres", "L'exclure", "L'humilier", "L'ignorer complètement"], 0),
    s("Quel niveau de Kirkpatrick concerne les résultats pour l'organisation ?", ["Niveau 1", "Niveau 2", "Niveau 3", "Niveau 4"], 3),
  ],
};

const ENTREPRENEURIAT_SOCIAL: SeedCourse = {
  title: "Entrepreneuriat social : créer de l'impact durable",
  subtitle: "Bâtir une entreprise rentable au service d'une cause sociale ou environnementale",
  description:
    "Découvrez comment concevoir une entreprise dont la mission principale est de répondre à un besoin social ou environnemental : analyse du problème, théorie du changement, modèle économique hybride, mesure d'impact et recherche de financements. Une introduction pratique, avec des exemples du monde entier et d'Afrique.",
  category: "Métiers et secteurs",
  level: "beginner",
  minutes: 210,
  objectives: [
    "Définir l'entrepreneuriat social et le distinguer d'autres formes d'entreprise",
    "Analyser un problème social et ses parties prenantes",
    "Construire une théorie du changement",
    "Concevoir un modèle économique qui finance la mission",
    "Choisir des indicateurs pour mesurer l'impact",
    "Identifier les sources de financement adaptées",
  ],
  requirements: ["Aucun prérequis", "Une idée de projet ou un problème qui vous tient à cœur est un plus"],
  modules: [
    {
      title: "Comprendre l'entrepreneuriat social",
      description: "Définition, exemples et différence avec l'association et l'entreprise classique.",
      minutes: 70,
      lessons: [
        {
          title: "Qu'est-ce qu'une entreprise sociale ?",
          html: `<h3>Une mission avant le profit</h3>
<p>Une entreprise sociale poursuit en priorité un objectif social ou environnemental (santé, éducation, emploi, accès à l'énergie, environnement) et utilise des revenus de son activité pour financer cette mission. Les bénéfices sont réinvestis ou limités dans leur distribution.</p>
<h3>Un exemple célèbre</h3>
<p>L'économiste bangladais Muhammad Yunus a fondé la Grameen Bank, qui accorde des microcrédits à des personnes pauvres, en majorité des femmes, sans garanties traditionnelles. Il a reçu le prix Nobel de la paix en 2006.</p>
<h3>Comparaison</h3>
<ul>
<li><strong>Entreprise classique</strong> : le profit des actionnaires est la finalité.</li>
<li><strong>Association traditionnelle</strong> : dépend souvent de dons et de subventions.</li>
<li><strong>Entreprise sociale</strong> : combine mission sociale et revenus marchands.</li>
</ul>
<p>Les formes juridiques varient selon les pays : association, coopérative, société commerciale à mission, mutuelle. L'essentiel est la primauté de la mission, inscrite dans les statuts et la gouvernance.</p>`,
        },
        {
          title: "Identifier un problème et ses parties prenantes",
          html: `<h3>Partir du terrain</h3>
<p>Tout projet social commence par un problème réel, documenté et vécu par des personnes précises. Évitez de partir de la solution.</p>
<h3>Analyser le problème</h3>
<ol>
<li>Observer et rencontrer les personnes concernées (entretiens, visites).</li>
<li>Chercher les causes profondes avec l'arbre à problèmes : problème central, causes en dessous, effets au-dessus.</li>
<li>Rassembler des données : statistiques locales, études, témoignages.</li>
<li>Examiner ce qui existe déjà : quelles solutions, quelles limites ?</li>
</ol>
<h3>Cartographier les parties prenantes</h3>
<ul>
<li><strong>Bénéficiaires</strong> : ceux qui vivent le problème.</li>
<li><strong>Clients payeurs</strong> : parfois différents des bénéficiaires (collectivités, entreprises, ONG).</li>
<li><strong>Partenaires</strong> : institutions, associations, fournisseurs.</li>
<li><strong>Financeurs et autorités</strong>.</li>
</ul>
<p>Impliquez les bénéficiaires dans la conception : une solution pensée pour eux sans eux échoue souvent.</p>`,
        },
      ],
      quiz: [
        s("Que caractérise une entreprise sociale ?", ["Le profit des actionnaires avant tout", "Une mission sociale ou environnementale prioritaire financée par une activité", "L'absence totale de revenus", "L'interdiction de vendre"], 1),
        s("Qui a fondé la Grameen Bank ?", ["Muhammad Yunus", "Warren Buffett", "Steve Jobs", "Nelson Mandela"], 0),
        vf("Il vaut mieux concevoir la solution avant de comprendre le problème.", false, "On part du problème et des personnes concernées."),
      ],
    },
    {
      title: "Concevoir son modèle",
      description: "Théorie du changement, modèle économique et proposition de valeur.",
      minutes: 70,
      lessons: [
        {
          title: "La théorie du changement",
          html: `<h3>Relier actions et impact</h3>
<p>La théorie du changement explique comment et pourquoi vos activités vont produire le changement souhaité. Elle se construit de la fin vers le début.</p>
<h3>Les maillons de la chaîne</h3>
<ol>
<li><strong>Impact à long terme</strong> : le changement social visé (par exemple, réduire la malnutrition infantile dans un district).</li>
<li><strong>Résultats (outcomes)</strong> : les changements chez les bénéficiaires (meilleures pratiques alimentaires).</li>
<li><strong>Réalisations (outputs)</strong> : ce que produit directement l'activité (nombre de mères formées).</li>
<li><strong>Activités</strong> : ateliers de cuisine, visites à domicile.</li>
<li><strong>Ressources</strong> : équipe, budget, partenaires.</li>
</ol>
<h3>Hypothèses</h3>
<p>Chaque passage repose sur des hypothèses (« les mères appliqueront ce qu'elles apprennent »). Listez-les et testez-les sur le terrain.</p>
<h3>Intérêt</h3>
<p>Elle clarifie la stratégie, aide à convaincre les partenaires et définit ce qu'il faudra mesurer.</p>`,
        },
        {
          title: "Un modèle économique hybride",
          html: `<h3>Qui paie quoi ?</h3>
<p>Le défi de l'entreprise sociale est de financer une mission auprès de personnes souvent peu solvables sans dépendre uniquement des dons. Plusieurs modèles existent.</p>
<ul>
<li><strong>Le client paie, le bénéficiaire profite</strong> : une entreprise paie pour un programme d'insertion.</li>
<li><strong>Subvention croisée</strong> : des clients aisés paient plus cher et financent un tarif réduit pour les plus modestes.</li>
<li><strong>Vente de produits à bas prix</strong> : énergie solaire en paiement fractionné, par exemple.</li>
<li><strong>Emploi des bénéficiaires</strong> : la structure embauche des personnes éloignées de l'emploi.</li>
</ul>
<h3>Les étapes de conception</h3>
<ol>
<li>Définir la proposition de valeur pour chaque segment de clientèle.</li>
<li>Estimer les coûts et les revenus (outil : Business Model Canvas).</li>
<li>Tester par un prototype avec de vrais utilisateurs.</li>
<li>Calculer le seuil de rentabilité.</li>
</ol>
<p>Attention à la dérive de mission : une recherche de croissance qui éloigne des bénéficiaires prioritaires.</p>`,
        },
      ],
      quiz: [
        s("Que décrit une théorie du changement ?", ["Comment les activités produisent le changement visé", "Le salaire du dirigeant", "La couleur du logo", "Le calendrier des vacances"], 0),
        s("Dans une chaîne de résultats, que sont les « outputs » ?", ["Les produits directs de l'activité", "L'impact à long terme", "Les dons reçus", "Les hypothèses uniquement"], 0),
        m("Quels modèles peuvent financer une mission sociale ?", ["Subvention croisée", "Vente à bas prix aux bénéficiaires", "Facturation à un client payeur", "Aucun revenu jamais"], [0, 1, 2]),
      ],
    },
    {
      title: "Mesurer, financer et grandir",
      description: "Mesure d'impact, sources de financement et passage à l'échelle.",
      minutes: 70,
      lessons: [
        {
          title: "Mesurer son impact social",
          html: `<h3>Ce qui se mesure s'améliore</h3>
<p>Les financeurs et les bénéficiaires veulent savoir si votre action fonctionne. La mesure d'impact distingue plusieurs niveaux.</p>
<h3>Quelques exemples d'indicateurs</h3>
<ul>
<li><strong>Réalisations</strong> : nombre de personnes formées, de ménages équipés.</li>
<li><strong>Résultats</strong> : pourcentage de personnes ayant trouvé un emploi après six mois.</li>
<li><strong>Impact</strong> : évolution durable d'un indicateur social dans la communauté, comparée à une situation sans le projet.</li>
</ul>
<h3>La démarche</h3>
<ol>
<li>Choisir peu d'indicateurs, simples et utiles.</li>
<li>Collecter les données dès le départ (point de référence initial).</li>
<li>Recueillir aussi des témoignages qualitatifs.</li>
<li>Analyser, partager honnêtement et ajuster.</li>
</ol>
<p>Prudence : un nombre de bénéficiaires touchés n'est pas la preuve d'un impact. Il faut montrer un changement, et si possible le comparer à un groupe de référence qui n'a pas bénéficié du programme.</p>`,
        },
        {
          title: "Financer et développer son projet",
          html: `<h3>Les sources de financement</h3>
<ul>
<li><strong>Ventes</strong> : la base d'un modèle durable.</li>
<li><strong>Subventions et appels à projets</strong> : institutions, fondations, coopération internationale.</li>
<li><strong>Prêts et microfinance</strong>, parfois à taux préférentiels.</li>
<li><strong>Investissement à impact</strong> : des investisseurs acceptent un rendement modéré en échange d'un impact mesurable.</li>
<li><strong>Financement participatif</strong> : campagnes auprès du public.</li>
</ul>
<h3>Préparer un dossier convaincant</h3>
<ol>
<li>Problème documenté et public cible.</li>
<li>Solution, théorie du changement et indicateurs.</li>
<li>Modèle économique et prévisions financières.</li>
<li>Équipe et gouvernance.</li>
<li>Pitch de trois minutes : problème, solution, preuve, demande.</li>
</ol>
<h3>Changer d'échelle</h3>
<p>Vous pouvez croître en ouvrant de nouveaux sites, en formant des partenaires locaux ou en partageant votre méthode. Veillez à préserver la qualité et la mission.</p>`,
        },
      ],
      quiz: [
        s("Quel indicateur mesure un résultat plutôt qu'une réalisation ?", ["Nombre de brochures distribuées", "Pourcentage de participants ayant trouvé un emploi", "Nombre d'ateliers organisés", "Nombre d'employés"], 1),
        s("Qu'est-ce que l'investissement à impact ?", ["Un don sans retour", "Un investissement visant impact social mesurable et rendement financier", "Une taxe", "Une loterie"], 1),
        vf("Annoncer le nombre de bénéficiaires touchés suffit à démontrer l'impact.", false, "Il faut démontrer un changement chez les bénéficiaires."),
      ],
    },
  ],
  exam: [
    s("Quelle est la finalité première d'une entreprise sociale ?", ["Sa mission sociale ou environnementale", "Le profit maximum", "La publicité", "Les loisirs des dirigeants"], 0),
    vf("Muhammad Yunus a reçu le prix Nobel de la paix en 2006.", true),
    m("Quelles étapes font partie de l'analyse d'un problème ?", ["Rencontrer les personnes concernées", "Construire un arbre à problèmes", "Ignorer les solutions existantes", "Rassembler des données"], [0, 1, 3]),
    s("Quelle partie prenante vit directement le problème ?", ["Les bénéficiaires", "Le banquier", "Les concurrents lointains", "Les régulateurs uniquement"], 0),
    s("Par quel bout construit-on une théorie du changement ?", ["Par l'impact visé, de la fin vers le début", "Par le logo", "Par le budget uniquement", "Par le recrutement"], 0),
    s("Que signifie une subvention croisée ?", ["Des clients aisés financent un tarif réduit pour d'autres", "Une amende", "Un prêt sans intérêt", "Un don anonyme"], 0),
    m("Quelles sont des sources de financement possibles ?", ["Ventes", "Subventions", "Investissement à impact", "Aucune source"], [0, 1, 2]),
    vf("La dérive de mission désigne l'éloignement progressif des bénéficiaires prioritaires.", true),
  ],
};

export const DEVELOPPEMENT_SANTE_METIERS_COURSES: SeedCourse[] = [
  NUTRITION,
  SOMMEIL,
  MEDITATION,
  LEADERSHIP,
  COACHING,
  QHSE,
  AGRICULTURE,
  PREMIERS_SECOURS,
  PEDAGOGIE,
  ENTREPRENEURIAT_SOCIAL,
];
