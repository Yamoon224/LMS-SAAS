import { vf, type SeedCourse, type SeedQuestion } from "../types";

/** Question à choix unique : `correct` = index (0-3) de la bonne réponse. */
const sc = (
  statement: string,
  options: [string, string, string, string],
  correct: number,
  explanation?: string,
): SeedQuestion => ({
  statement,
  options: options.map((label, i) => ({ label, correct: i === correct })),
  explanation,
});

/** Question à choix multiples : `correct` = indices des bonnes réponses. */
const mc = (
  statement: string,
  options: [string, string, string, string],
  correct: number[],
  explanation?: string,
): SeedQuestion => ({
  kind: "MULTIPLE_CHOICE",
  statement: `${statement} (plusieurs réponses)`,
  options: options.map((label, i) => ({ label, correct: correct.includes(i) })),
  explanation,
});

export const LANGUES_COMMUNICATION_COURSES: SeedCourse[] = [
  // ---------------------------------------------------------------- 1
  {
    title: "Anglais professionnel : réunions, e-mails et téléphone",
    subtitle: "Les expressions clés pour travailler en anglais avec assurance",
    description:
      "Apprenez le vocabulaire et les formules utiles pour animer une réunion, rédiger un e-mail clair, passer un appel et présenter des chiffres en anglais. Une formation concrète, centrée sur les situations réelles du travail.",
    category: "Langues",
    level: "intermediate",
    minutes: 300,
    price: 25000,
    compareAtPrice: 35000,
    objectives: [
      "Animer et conclure une réunion en anglais avec les formules adaptées",
      "Exprimer un accord ou un désaccord de façon polie et nuancée",
      "Rédiger un e-mail professionnel structuré en anglais",
      "Éviter les faux amis les plus fréquents entre le français et l'anglais",
      "Gérer un appel téléphonique : épeler, faire patienter, transférer",
      "Décrire des chiffres et des tendances avec le bon vocabulaire",
    ],
    requirements: ["Un niveau d'anglais scolaire (A2-B1) pour suivre les exemples"],
    modules: [
      {
        title: "Réunions et conversations",
        description: "Ouvrir, animer et conclure une réunion, puis donner son avis avec tact.",
        minutes: 100,
        lessons: [
          {
            title: "Ouvrir, animer et conclure une réunion",
            html: `<h3>Les trois temps d'une réunion</h3>
<p>Une réunion en anglais suit toujours la même logique : ouvrir, avancer, conclure. Quelques formules suffisent pour être à l'aise.</p>
<h3>Ouvrir</h3>
<ul>
<li><strong>Let's get started.</strong> : commençons.</li>
<li><strong>The purpose of this meeting is to...</strong> : le but de cette réunion est de...</li>
<li><strong>Today's agenda has three items.</strong> : l'ordre du jour compte trois points.</li>
</ul>
<h3>Animer</h3>
<ul>
<li><strong>Let's move on to the next point.</strong> : passons au point suivant.</li>
<li><strong>Could you give us an update on...?</strong> : pouvez-vous faire le point sur... ?</li>
<li><strong>Let's stick to the agenda.</strong> : respectons l'ordre du jour.</li>
</ul>
<h3>Conclure</h3>
<p>Résumez les décisions et les responsabilités : <em>To sum up, Awa will send the report by Friday.</em> Terminez en remerciant : <em>Thank you all for your time.</em> Les « action items » désignent les actions à mener après la réunion.</p>`,
          },
          {
            title: "Donner son avis et exprimer un désaccord poliment",
            html: `<h3>Nuancer pour rester courtois</h3>
<p>En anglais professionnel, un désaccord direct peut sembler brusque. On adoucit avec des formules de politesse et des verbes de modalité.</p>
<h3>Donner son opinion</h3>
<ul>
<li><strong>In my opinion...</strong> / <strong>From my point of view...</strong></li>
<li><strong>I tend to think that...</strong> : j'ai tendance à penser que...</li>
</ul>
<h3>Être d'accord</h3>
<ul>
<li><strong>I completely agree.</strong></li>
<li><strong>That's a good point.</strong></li>
</ul>
<h3>Être en désaccord avec tact</h3>
<ul>
<li><strong>I see your point, but...</strong> : je comprends, mais...</li>
<li><strong>I'm not sure I agree.</strong></li>
<li><strong>Could we look at it from another angle?</strong></li>
</ul>
<p>Évitez le sec <em>You are wrong.</em> Préférez <em>I'm afraid I see it differently.</em> Pour demander une précision : <em>Could you clarify what you mean by...?</em> Reformuler (<em>So what you're saying is...</em>) montre que vous avez écouté et évite les malentendus.</p>`,
          },
        ],
        quiz: [
          sc(
            "Quelle formule sert à ouvrir une réunion ?",
            ["To sum up, thank you.", "Let's get started.", "I'm afraid I disagree.", "Could you hold on, please?"],
            1,
          ),
          sc(
            "Que signifie « Let's stick to the agenda » ?",
            ["Collons l'ordre du jour au mur", "Respectons l'ordre du jour", "Changeons de salle", "Terminons la réunion"],
            1,
          ),
          vf(
            "« I see your point, but... » est une manière polie d'exprimer un désaccord.",
            true,
            "La formule reconnaît l'avis de l'autre avant de nuancer.",
          ),
        ],
      },
      {
        title: "Écrire en anglais professionnel",
        description: "Structurer un e-mail, choisir le bon registre et éviter les faux amis.",
        minutes: 100,
        lessons: [
          {
            title: "Structurer un e-mail professionnel",
            html: `<h3>Une structure simple et constante</h3>
<p>Un e-mail professionnel en anglais est bref et va droit au but. Il suit cinq éléments.</p>
<ol>
<li><strong>L'objet (subject)</strong> : précis, par exemple <em>Meeting on Tuesday: request to reschedule</em>.</li>
<li><strong>La salutation</strong> : <em>Dear Mr Sow,</em> (formel) ou <em>Hi Aminata,</em> (informel).</li>
<li><strong>Le motif</strong> : <em>I am writing to confirm...</em> ou <em>I am writing regarding...</em></li>
<li><strong>Le corps</strong> : l'information ou la demande, avec une échéance claire : <em>Could you send me the file by Thursday?</em></li>
<li><strong>La clôture</strong> : <em>I look forward to hearing from you.</em> puis <em>Kind regards,</em> ou <em>Best regards,</em> et votre nom.</li>
</ol>
<h3>Bonnes pratiques</h3>
<ul>
<li>Un message, un objectif.</li>
<li>Pour une pièce jointe : <em>Please find attached the report.</em></li>
<li>Relisez avant d'envoyer.</li>
</ul>`,
          },
          {
            title: "Registres et faux amis",
            html: `<h3>Formel ou informel ?</h3>
<p>Le registre dépend de la relation et du contexte. Avec un client ou un supérieur que l'on connaît peu, choisissez le formel : pas de contractions (<em>I would like</em> plutôt que <em>I'd like</em>), pas d'abréviations familières.</p>
<h3>Les faux amis à connaître</h3>
<p>Certains mots ressemblent au français mais ont un autre sens.</p>
<ul>
<li><strong>Actually</strong> signifie « en fait », et non « actuellement » (<em>currently</em>).</li>
<li><strong>Eventually</strong> signifie « finalement », et non « éventuellement » (<em>possibly</em>).</li>
<li><strong>To attend</strong> signifie « assister à » (<em>to attend a meeting</em>), et non « attendre » (<em>to wait</em>).</li>
<li><strong>Library</strong> signifie « bibliothèque », et non « librairie » (<em>bookshop</em>).</li>
<li><strong>Sensible</strong> signifie « raisonnable », et non « sensible » (<em>sensitive</em>).</li>
</ul>
<p>En cas de doute, vérifiez dans un dictionnaire bilingue avant d'écrire à un client.</p>`,
          },
        ],
        quiz: [
          sc(
            "Quelle salutation convient à un e-mail formel ?",
            ["Hey Mr Sow!", "Dear Mr Sow,", "Yo Sow,", "Hi buddy,"],
            1,
          ),
          sc(
            "Que signifie le mot anglais « actually » ?",
            ["Actuellement", "Autrefois", "En fait", "Rarement"],
            2,
            "Pour dire « actuellement », on emploie currently ou at the moment.",
          ),
          mc(
            "Quelles phrases peuvent clore un e-mail professionnel ?",
            [
              "I look forward to hearing from you.",
              "Kind regards,",
              "See you in hell.",
              "Best regards,",
            ],
            [0, 1, 3],
          ),
        ],
      },
      {
        title: "Téléphone et chiffres",
        description: "Gérer un appel et présenter des données chiffrées.",
        minutes: 100,
        lessons: [
          {
            title: "Gérer un appel téléphonique",
            html: `<h3>Les formules essentielles</h3>
<p>Au téléphone, on ne voit pas le visage de l'interlocuteur : la clarté est capitale.</p>
<h3>Décrocher et se présenter</h3>
<ul>
<li><strong>Good morning, Bamba Logistics, Fatou speaking. How can I help you?</strong></li>
<li><strong>This is Moussa from Dakar Export.</strong> : ici Moussa de Dakar Export.</li>
</ul>
<h3>Gérer la communication</h3>
<ul>
<li><strong>Could I speak to Ms Ba, please?</strong> : puis-je parler à Mme Ba ?</li>
<li><strong>Could you hold on a moment?</strong> : pouvez-vous patienter ?</li>
<li><strong>I'll put you through.</strong> : je vous la passe.</li>
<li><strong>Could you repeat that, please?</strong> / <strong>Could you spell that?</strong></li>
<li><strong>Can I take a message?</strong> : puis-je prendre un message ?</li>
</ul>
<h3>Épeler</h3>
<p>Pour épeler, on utilise l'alphabet phonétique : A comme Alpha, B comme Bravo, C comme Charlie. Parlez lentement, répétez les chiffres un par un et terminez par un résumé : <em>Let me repeat to make sure I have it right.</em></p>`,
          },
          {
            title: "Décrire des chiffres et des tendances",
            html: `<h3>Le vocabulaire de l'évolution</h3>
<p>Présenter des résultats suppose de décrire la hausse, la baisse ou la stabilité d'un indicateur.</p>
<h3>Verbes courants</h3>
<ul>
<li><strong>To increase / to rise</strong> : augmenter.</li>
<li><strong>To decrease / to fall / to drop</strong> : diminuer.</li>
<li><strong>To remain stable / to level off</strong> : rester stable.</li>
<li><strong>To peak</strong> : atteindre un sommet.</li>
</ul>
<h3>Attention aux prépositions</h3>
<ul>
<li><strong>by</strong> indique l'ampleur du changement : <em>Sales rose by 10%.</em></li>
<li><strong>to</strong> indique le niveau atteint : <em>Sales rose to 2 million.</em></li>
<li><strong>from... to...</strong> indique le point de départ et d'arrivée.</li>
</ul>
<h3>Nuancer</h3>
<p>Un changement peut être <em>sharp</em> (brutal), <em>steady</em> (régulier) ou <em>slight</em> (léger). Exemple : <em>Revenue fell sharply in March, then remained stable.</em> Citez toujours la période concernée : <em>in the first quarter</em>, <em>over the past year</em>.</p>`,
          },
        ],
        quiz: [
          sc(
            "Que signifie « I'll put you through » ?",
            ["Je vous la passe", "Je vous rappelle demain", "Je raccroche", "Je vous mets en attente pour la journée"],
            0,
          ),
          sc(
            "Dans « Sales rose by 10% », qu'indique la préposition « by » ?",
            ["Le niveau atteint", "L'ampleur de la variation", "La date", "La cause"],
            1,
          ),
          vf(
            "« To drop » peut s'employer pour dire qu'un chiffre diminue.",
            true,
          ),
        ],
      },
    ],
    exam: [
      sc(
        "Quelle est la fonction de l'objet (subject) d'un e-mail ?",
        ["Décorer le message", "Résumer précisément le sujet du message", "Remplacer la salutation", "Indiquer l'heure d'envoi"],
        1,
      ),
      sc(
        "Quelle phrase exprime un désaccord poli ?",
        ["You are wrong.", "That is stupid.", "I'm afraid I see it differently.", "No way."],
        2,
      ),
      mc(
        "Quelles expressions servent à conclure une réunion ?",
        [
          "To sum up, Awa will send the report by Friday.",
          "Thank you all for your time.",
          "Let's get started.",
          "Let's agree on the next steps.",
        ],
        [0, 1, 3],
      ),
      sc(
        "« Eventually » signifie en anglais :",
        ["Éventuellement", "Finalement", "Évidemment", "Rarement"],
        1,
        "Pour « éventuellement », on dit possibly ou if necessary.",
      ),
      vf(
        "En anglais, « library » désigne un lieu où l'on achète des livres.",
        false,
        "Library signifie bibliothèque ; une librairie se dit bookshop ou bookstore.",
      ),
      sc(
        "Comment dire « puis-je prendre un message ? » ?",
        ["Can I take a message?", "Can I send a letter?", "May I wait?", "Can I speak?"],
        0,
      ),
      sc(
        "Quelle phrase décrit une baisse brutale ?",
        ["Revenue rose steadily.", "Revenue remained stable.", "Revenue fell sharply.", "Revenue peaked."],
        2,
      ),
      mc(
        "Quelles pratiques conviennent à un e-mail formel ?",
        [
          "Éviter les contractions",
          "Préciser une échéance claire",
          "Utiliser des abréviations familières",
          "Relire avant d'envoyer",
        ],
        [0, 1, 3],
      ),
    ],
  },

  // ---------------------------------------------------------------- 2
  {
    title: "Espagnol pour débutants",
    subtitle: "Se présenter, commander et se débrouiller en voyage dès les premières semaines",
    description:
      "Une première approche de l'espagnol par les situations du quotidien : salutations, présentation, nombres, restaurant et orientation. Vous découvrirez aussi les règles de base : articles, genre, pluriel, ser et estar.",
    category: "Langues",
    level: "beginner",
    minutes: 240,
    objectives: [
      "Saluer et se présenter en espagnol",
      "Distinguer l'emploi de ser et de estar",
      "Compter jusqu'à dix et demander un prix ou l'heure",
      "Accorder les articles et les adjectifs avec le nom",
      "Commander au restaurant avec des formules polies",
      "Demander son chemin et comprendre les indications simples",
    ],
    requirements: ["Aucun prérequis : cette formation part de zéro"],
    modules: [
      {
        title: "Se présenter",
        description: "Salutations, présentation et la différence entre ser et estar.",
        minutes: 80,
        lessons: [
          {
            title: "Saluer et se présenter",
            html: `<h3>Les premières phrases</h3>
<p>L'espagnol se prononce presque comme il s'écrit, ce qui facilite l'apprentissage. Commençons par les salutations.</p>
<ul>
<li><strong>Hola</strong> : bonjour, salut (le h ne se prononce pas).</li>
<li><strong>Buenos días</strong> : bonjour (le matin).</li>
<li><strong>Buenas tardes</strong> : bon après-midi.</li>
<li><strong>Buenas noches</strong> : bonne soirée ou bonne nuit.</li>
<li><strong>Adiós</strong> / <strong>Hasta luego</strong> : au revoir / à tout à l'heure.</li>
</ul>
<h3>Se présenter</h3>
<ul>
<li><strong>Me llamo Awa.</strong> : je m'appelle Awa.</li>
<li><strong>¿Cómo te llamas?</strong> : comment t'appelles-tu ?</li>
<li><strong>Mucho gusto.</strong> : enchanté.</li>
<li><strong>¿Cómo estás?</strong> : comment vas-tu ?</li>
<li><strong>Muy bien, gracias.</strong> : très bien, merci.</li>
</ul>
<h3>Tutoyer ou vouvoyer ?</h3>
<p>On tutoie avec <em>tú</em> et on vouvoie avec <em>usted</em> : <em>¿Cómo se llama usted?</em> Notez aussi le point d'interrogation inversé au début des questions.</p>`,
          },
          {
            title: "Ser et estar : deux verbes pour « être »",
            html: `<h3>Deux verbes, deux usages</h3>
<p>L'espagnol possède deux verbes pour « être ». Le choix dépend de ce que l'on exprime.</p>
<h3>Ser : ce qui est durable</h3>
<ul>
<li>L'identité : <em>Soy Moussa.</em></li>
<li>L'origine : <em>Soy de Dakar.</em></li>
<li>La profession : <em>Soy profesor.</em></li>
<li>Les caractéristiques : <em>Es alto.</em></li>
</ul>
<h3>Estar : ce qui est temporaire ou localisé</h3>
<ul>
<li>L'état : <em>Estoy cansado.</em> (je suis fatigué)</li>
<li>La localisation : <em>Estamos en Madrid.</em></li>
<li>Une action en cours (avec le gérondif) : <em>Estoy estudiando.</em></li>
</ul>
<h3>Conjugaison au présent</h3>
<p><strong>Ser</strong> : soy, eres, es, somos, sois, son.</p>
<p><strong>Estar</strong> : estoy, estás, está, estamos, estáis, están.</p>
<p>Astuce : <em>ser</em> pour dire qui on est, <em>estar</em> pour dire où l'on est et comment on va.</p>`,
          },
        ],
        quiz: [
          sc(
            "Que signifie « Me llamo Awa » ?",
            ["Je suis fatiguée", "Je m'appelle Awa", "J'habite chez Awa", "Je téléphone à Awa"],
            1,
          ),
          sc(
            "Quel verbe utilise-t-on pour indiquer sa profession ?",
            ["Estar", "Ser", "Tener", "Ir"],
            1,
          ),
          vf(
            "« Estoy cansado » utilise estar parce qu'il décrit un état temporaire.",
            true,
          ),
        ],
      },
      {
        title: "La vie quotidienne",
        description: "Nombres, heure, prix, articles, genre et pluriel.",
        minutes: 80,
        lessons: [
          {
            title: "Nombres, heure et prix",
            html: `<h3>Compter de un à dix</h3>
<p><strong>1</strong> uno, <strong>2</strong> dos, <strong>3</strong> tres, <strong>4</strong> cuatro, <strong>5</strong> cinco, <strong>6</strong> seis, <strong>7</strong> siete, <strong>8</strong> ocho, <strong>9</strong> nueve, <strong>10</strong> diez.</p>
<h3>Demander un prix</h3>
<ul>
<li><strong>¿Cuánto cuesta?</strong> : combien ça coûte ? (pour un objet)</li>
<li><strong>¿Cuánto cuestan?</strong> : combien coûtent-ils ? (pour plusieurs objets)</li>
<li><strong>Es muy caro.</strong> : c'est très cher. À l'inverse, <strong>barato</strong> signifie bon marché.</li>
</ul>
<h3>Dire l'heure</h3>
<p>On demande <em>¿Qué hora es?</em> et l'on répond avec <em>es</em> pour une heure et <em>son</em> pour les autres :</p>
<ul>
<li><em>Es la una.</em> : il est une heure.</li>
<li><em>Son las tres.</em> : il est trois heures.</li>
<li><em>Son las cuatro y media.</em> : il est quatre heures et demie.</li>
</ul>
<p>Le mot <em>y</em> ajoute les minutes (<em>y cuarto</em> = et quart) et <em>menos</em> les retranche (<em>menos cuarto</em> = moins le quart).</p>`,
          },
          {
            title: "Articles, genre et pluriel",
            html: `<h3>Le genre des noms</h3>
<p>En espagnol, tout nom est masculin ou féminin. Les noms en <em>-o</em> sont généralement masculins (<em>el libro</em>) et ceux en <em>-a</em> généralement féminins (<em>la casa</em>). Il existe des exceptions : <em>el día</em> (le jour) est masculin, <em>la mano</em> (la main) est féminin.</p>
<h3>Les articles</h3>
<ul>
<li>Définis : <strong>el</strong> (masculin singulier), <strong>la</strong> (féminin singulier), <strong>los</strong> (masculin pluriel), <strong>las</strong> (féminin pluriel).</li>
<li>Indéfinis : <strong>un</strong>, <strong>una</strong>, <strong>unos</strong>, <strong>unas</strong>.</li>
</ul>
<h3>Former le pluriel</h3>
<ul>
<li>Nom terminé par une voyelle : on ajoute <em>-s</em> (<em>casa</em> devient <em>casas</em>).</li>
<li>Nom terminé par une consonne : on ajoute <em>-es</em> (<em>ciudad</em> devient <em>ciudades</em>).</li>
</ul>
<h3>L'adjectif</h3>
<p>L'adjectif s'accorde en genre et en nombre et se place le plus souvent après le nom : <em>una casa grande</em>, <em>unos libros interesantes</em>.</p>`,
          },
        ],
        quiz: [
          sc(
            "Comment dit-on « il est trois heures » ?",
            ["Es las tres", "Son las tres", "Está tres", "Tiene tres"],
            1,
          ),
          sc(
            "Quel est le pluriel de « la ciudad » ?",
            ["las ciudades", "las ciudads", "los ciudades", "las ciudad"],
            0,
          ),
          vf(
            "Le mot « mano » est féminin, même s'il se termine par -o.",
            true,
          ),
        ],
      },
      {
        title: "Voyager et commander",
        description: "Au restaurant et pour demander son chemin.",
        minutes: 80,
        lessons: [
          {
            title: "Au restaurant",
            html: `<h3>Commander poliment</h3>
<p>Pour commander, utilisez le conditionnel de politesse plutôt que l'impératif.</p>
<ul>
<li><strong>Quisiera un café, por favor.</strong> : je voudrais un café, s'il vous plaît.</li>
<li><strong>Me gustaría una ensalada.</strong> : je souhaiterais une salade.</li>
<li><strong>Para mí, el pollo.</strong> : pour moi, le poulet.</li>
</ul>
<h3>Au fil du repas</h3>
<ul>
<li><strong>La carta, por favor.</strong> : la carte, s'il vous plaît.</li>
<li><strong>¿Qué recomienda?</strong> : que recommandez-vous ?</li>
<li><strong>Soy vegetariano.</strong> : je suis végétarien.</li>
<li><strong>Está delicioso.</strong> : c'est délicieux.</li>
<li><strong>La cuenta, por favor.</strong> : l'addition, s'il vous plaît.</li>
</ul>
<h3>Quelques mots utiles</h3>
<p><em>El agua</em> (l'eau), <em>el pan</em> (le pain), <em>la carne</em> (la viande), <em>el pescado</em> (le poisson), <em>el postre</em> (le dessert). Remerciez avec <em>gracias</em> ; on répond <em>de nada</em> (de rien). Dans de nombreux pays hispanophones, le service est parfois inclus : vérifiez l'addition.</p>`,
          },
          {
            title: "Demander son chemin",
            html: `<h3>Poser la question</h3>
<ul>
<li><strong>¿Dónde está la estación?</strong> : où est la gare ?</li>
<li><strong>¿Hay un banco cerca?</strong> : y a-t-il une banque près d'ici ?</li>
<li><strong>¿Cómo llego al museo?</strong> : comment j'arrive au musée ?</li>
</ul>
<h3>Comprendre les indications</h3>
<ul>
<li><strong>a la derecha</strong> : à droite.</li>
<li><strong>a la izquierda</strong> : à gauche.</li>
<li><strong>todo recto</strong> : tout droit.</li>
<li><strong>cerca</strong> / <strong>lejos</strong> : près / loin.</li>
<li><strong>la primera calle</strong> : la première rue.</li>
</ul>
<h3>Le verbe ir (aller)</h3>
<p>Voy, vas, va, vamos, vais, van. On l'emploie avec <em>a</em> : <em>Voy a la playa.</em> (je vais à la plage), et avec <em>en</em> pour le moyen de transport : <em>Voy en autobús.</em></p>
<p>Si vous ne comprenez pas, dites <em>Más despacio, por favor.</em> (plus lentement, s'il vous plaît) ou <em>No entiendo.</em> (je ne comprends pas).</p>`,
          },
        ],
        quiz: [
          sc(
            "Comment demander poliment un café ?",
            ["Dame un café.", "Quisiera un café, por favor.", "Café ya.", "Un café, rápido."],
            1,
          ),
          sc(
            "Que signifie « a la izquierda » ?",
            ["À droite", "Tout droit", "À gauche", "Derrière"],
            2,
          ),
          mc(
            "Quelles phrases servent à demander son chemin ?",
            [
              "¿Dónde está la estación?",
              "¿Cómo llego al museo?",
              "La cuenta, por favor.",
              "¿Hay un banco cerca?",
            ],
            [0, 1, 3],
          ),
        ],
      },
    ],
    exam: [
      sc(
        "Quelle salutation utilise-t-on le matin ?",
        ["Buenas noches", "Buenas tardes", "Buenos días", "Hasta luego"],
        2,
      ),
      sc(
        "Quelle phrase est correcte pour dire d'où l'on vient ?",
        ["Estoy de Dakar.", "Soy de Dakar.", "Tengo de Dakar.", "Voy de Dakar."],
        1,
      ),
      mc(
        "Quels emplois correspondent à estar ?",
        [
          "Dire où l'on se trouve",
          "Indiquer un état temporaire",
          "Donner sa profession",
          "Indiquer son origine",
        ],
        [0, 1],
      ),
      sc(
        "Comment écrit-on « dix » ?",
        ["Nueve", "Ocho", "Siete", "Diez"],
        3,
      ),
      vf(
        "En espagnol, l'adjectif s'accorde en genre et en nombre avec le nom.",
        true,
      ),
      sc(
        "Quel est l'article défini féminin pluriel ?",
        ["las", "los", "unas", "la"],
        0,
      ),
      sc(
        "Comment demander l'addition ?",
        ["La carta, por favor.", "La cuenta, por favor.", "El postre, por favor.", "La mesa, por favor."],
        1,
      ),
      vf(
        "« Todo recto » signifie « tout droit ».",
        true,
      ),
    ],
  },

  // ---------------------------------------------------------------- 3
  {
    title: "Prise de parole en public : convaincre sans trembler",
    subtitle: "Maîtriser son trac, préparer son discours et captiver son auditoire",
    description:
      "Comprenez le trac et apprenez à le réguler, structurez un discours clair, travaillez votre voix et votre posture, puis gérez les questions du public. Une formation pratique avec des exercices à refaire avant chaque intervention.",
    category: "Expression et rédaction",
    level: "intermediate",
    minutes: 270,
    price: 20000,
    objectives: [
      "Réguler son trac avec la respiration et la préparation",
      "Structurer un discours autour d'un message clé",
      "Maîtriser le débit, les pauses et l'articulation",
      "Adopter une posture et un regard qui inspirent confiance",
      "Capter l'attention dès les premières secondes",
      "Répondre aux questions difficiles sans perdre ses moyens",
    ],
    requirements: ["Avoir déjà pris la parole devant un petit groupe, même brièvement"],
    modules: [
      {
        title: "Apprivoiser le trac et préparer son discours",
        description: "Comprendre le trac, puis construire un message structuré.",
        minutes: 90,
        lessons: [
          {
            title: "Comprendre et réguler le trac",
            html: `<h3>Le trac est normal</h3>
<p>Le trac est une réaction naturelle : face à un enjeu, le corps libère de l'adrénaline. Le cœur accélère, les mains deviennent moites, la voix peut trembler. Cette énergie, bien canalisée, rend même la prestation plus vivante.</p>
<h3>Trois leviers</h3>
<ol>
<li><strong>La préparation</strong> : ce que l'on maîtrise fait moins peur. Connaissez parfaitement votre introduction et votre conclusion.</li>
<li><strong>La respiration</strong> : inspirez par le nez en gonflant le ventre pendant quatre secondes, expirez lentement par la bouche pendant six secondes. Répétez cinq fois avant de parler.</li>
<li><strong>La visualisation</strong> : imaginez la prise de parole se dérouler bien, étape par étape.</li>
</ol>
<h3>À éviter</h3>
<ul>
<li>Vouloir à tout prix cacher son trac : l'auditoire le remarque bien moins que vous.</li>
<li>Excès de caféine avant l'intervention.</li>
</ul>
<p>Se concentrer sur le message et sur le public, plutôt que sur soi, réduit naturellement la tension.</p>`,
          },
          {
            title: "Structurer son discours",
            html: `<h3>Partir du public</h3>
<p>Avant d'écrire, répondez à trois questions : <strong>à qui</strong> je parle, <strong>pourquoi</strong> (mon objectif) et <strong>quel message</strong> je veux qu'ils retiennent. Un bon discours tient en une phrase clé.</p>
<h3>La structure en trois parties</h3>
<ol>
<li><strong>L'introduction</strong> : accroche, sujet, annonce du plan.</li>
<li><strong>Le développement</strong> : deux ou trois idées maximum, chacune illustrée par un exemple ou un chiffre.</li>
<li><strong>La conclusion</strong> : résumé du message clé et appel à l'action.</li>
</ol>
<h3>La règle de trois</h3>
<p>Les idées groupées par trois se retiennent mieux : <em>simple, rapide, efficace</em>. Au-delà, l'auditoire décroche.</p>
<h3>Notes et durée</h3>
<ul>
<li>Préférez des mots-clés à un texte intégralement rédigé : lire un texte rend la voix monotone.</li>
<li>Chronométrez-vous : mieux vaut finir quelques minutes en avance que dépasser.</li>
</ul>`,
          },
        ],
        quiz: [
          sc(
            "Quel exercice aide à réguler le trac avant de parler ?",
            ["Retenir son souffle", "La respiration abdominale lente", "Parler plus vite", "Éviter tout regard"],
            1,
          ),
          sc(
            "Combien d'idées principales recommande-t-on pour le développement ?",
            ["Dix", "Deux ou trois", "Aucune", "Au moins sept"],
            1,
          ),
          vf(
            "Lire un texte entièrement rédigé est la meilleure façon de captiver le public.",
            false,
            "La lecture rend souvent la voix monotone ; mieux vaut des mots-clés.",
          ),
        ],
      },
      {
        title: "La voix et le corps",
        description: "Utiliser sa voix et son langage corporel pour soutenir son message.",
        minutes: 90,
        lessons: [
          {
            title: "Travailler sa voix",
            html: `<h3>La voix, premier outil de l'orateur</h3>
<p>Une voix bien posée donne de la crédibilité. Quatre paramètres se travaillent.</p>
<ul>
<li><strong>Le volume</strong> : parlez assez fort pour être entendu au fond de la salle, sans crier.</li>
<li><strong>Le débit</strong> : en moyenne, on parle entre 120 et 150 mots par minute. Le trac pousse à accélérer : ralentissez volontairement.</li>
<li><strong>L'articulation</strong> : prononcez distinctement, notamment les fins de mots.</li>
<li><strong>L'intonation</strong> : variez la hauteur et le rythme pour éviter la monotonie.</li>
</ul>
<h3>Le pouvoir des pauses</h3>
<p>Un silence de deux secondes avant une idée importante la met en valeur, et laisse au public le temps d'assimiler. Beaucoup d'orateurs craignent le silence, qui est pourtant l'un de leurs meilleurs alliés.</p>
<h3>Exercices</h3>
<ol>
<li>Lisez un texte à voix haute en exagérant l'articulation.</li>
<li>Enregistrez-vous et réécoutez-vous.</li>
<li>Repérez les tics de langage (<em>euh</em>, <em>voilà</em>) et remplacez-les par une pause.</li>
</ol>`,
          },
          {
            title: "Posture, regard et gestes",
            html: `<h3>Le corps parle aussi</h3>
<p>Le public juge autant ce qu'il voit que ce qu'il entend. Un corps cohérent avec le discours renforce la confiance.</p>
<h3>La posture</h3>
<ul>
<li>Pieds écartés à la largeur des épaules, poids réparti, dos droit mais détendu.</li>
<li>Évitez de croiser les bras, de vous balancer ou de vous cacher derrière le pupitre.</li>
</ul>
<h3>Le regard</h3>
<p>Regardez les personnes, pas le mur ni vos notes. Fixez un participant pendant une phrase ou une idée, puis passez à un autre, en couvrant toute la salle.</p>
<h3>Les gestes et les déplacements</h3>
<ul>
<li>Des gestes amples, à hauteur de la taille, qui illustrent le propos.</li>
<li>Pas de gestes parasites répétitifs (jouer avec un stylo, se toucher les cheveux).</li>
<li>Se déplacer avec un but, par exemple pour marquer le passage d'une partie à l'autre.</li>
</ul>
<p>Le sourire, quand il est adapté au sujet, détend l'orateur et l'auditoire.</p>`,
          },
        ],
        quiz: [
          sc(
            "Quel est le débit moyen recommandé ?",
            ["Environ 40 mots par minute", "Environ 120 à 150 mots par minute", "Environ 300 mots par minute", "Il n'y en a pas"],
            1,
          ),
          mc(
            "Quelles pratiques améliorent l'expression orale ?",
            [
              "Marquer des pauses",
              "Articuler distinctement",
              "Parler toujours sur le même ton",
              "Varier l'intonation",
            ],
            [0, 1, 3],
          ),
          sc(
            "Où faut-il porter son regard ?",
            ["Sur le plafond", "Sur ses notes en permanence", "Sur différentes personnes du public", "Sur le mur du fond"],
            2,
          ),
        ],
      },
      {
        title: "Captiver et interagir",
        description: "Accrocher le public et gérer les questions.",
        minutes: 90,
        lessons: [
          {
            title: "Réussir son accroche",
            html: `<h3>Les premières secondes comptent</h3>
<p>L'auditoire décide très vite s'il va écouter attentivement. Une bonne accroche capte l'attention et annonce le sujet.</p>
<h3>Cinq types d'accroche</h3>
<ul>
<li><strong>La question</strong> : <em>Qui ici a déjà perdu une heure à chercher un document ?</em></li>
<li><strong>Le chiffre surprenant</strong>, à condition qu'il soit exact et sourcé.</li>
<li><strong>L'anecdote</strong> personnelle courte et pertinente.</li>
<li><strong>La citation</strong>, brève et liée au thème.</li>
<li><strong>L'affirmation forte</strong> : <em>Une réunion sans objectif est une perte de temps.</em></li>
</ul>
<h3>À retenir</h3>
<ol>
<li>L'accroche doit servir le message et non l'orateur.</li>
<li>Évitez de commencer par des excuses (<em>Je ne suis pas très à l'aise...</em>).</li>
<li>Utilisez un vocabulaire simple, des phrases courtes, des exemples concrets.</li>
</ol>
<p>Pour conclure, revenez à l'accroche : la boucle bouclée crée un effet de cohérence mémorable.</p>`,
          },
          {
            title: "Gérer les questions et les imprévus",
            html: `<h3>Les questions sont une opportunité</h3>
<p>Une question montre que le public s'intéresse. Prévoyez du temps pour elles et anticipez les plus probables.</p>
<h3>La méthode en quatre temps</h3>
<ol>
<li><strong>Écouter</strong> la question jusqu'au bout, sans couper.</li>
<li><strong>Reformuler</strong> brièvement, ce qui vous laisse réfléchir et permet à tous d'entendre.</li>
<li><strong>Répondre</strong> de façon concise, en regardant d'abord la personne puis l'ensemble du groupe.</li>
<li><strong>Vérifier</strong> : <em>Est-ce que cela répond à votre question ?</em></li>
</ol>
<h3>Si vous ne connaissez pas la réponse</h3>
<p>Dites-le simplement : <em>Je n'ai pas cette information aujourd'hui, je reviens vers vous d'ici vendredi.</em> Inventer détruit la crédibilité.</p>
<h3>Questions hostiles et imprévus</h3>
<ul>
<li>Restez calme, ne prenez pas la question comme une attaque personnelle.</li>
<li>Panne de matériel : continuez sans support, vous maîtrisez votre message.</li>
<li>Trou de mémoire : reprenez votre dernière phrase ou consultez vos mots-clés.</li>
</ul>`,
          },
        ],
        quiz: [
          sc(
            "Laquelle est une bonne accroche ?",
            [
              "S'excuser de son manque d'expérience",
              "Poser une question qui concerne le public",
              "Lire la définition du dictionnaire",
              "Annoncer qu'on va être bref sans l'être",
            ],
            1,
          ),
          sc(
            "Que faire quand on ne connaît pas la réponse à une question ?",
            ["Inventer une réponse", "Changer de sujet", "Dire qu'on reviendra vers la personne avec l'information", "Ignorer la question"],
            2,
          ),
          vf(
            "Reformuler une question avant d'y répondre est utile.",
            true,
            "Cela laisse du temps de réflexion et permet à tous d'entendre la question.",
          ),
        ],
      },
    ],
    exam: [
      sc(
        "Quelle est l'origine physiologique du trac ?",
        ["Une maladie", "La libération d'adrénaline face à un enjeu", "Un manque de vocabulaire", "Un défaut de la voix"],
        1,
      ),
      mc(
        "Quels éléments structurent un discours ?",
        ["Une introduction", "Un développement", "Une conclusion", "Un silence de dix minutes"],
        [0, 1, 2],
      ),
      sc(
        "Pourquoi la règle de trois est-elle utile ?",
        ["Elle allonge le discours", "Les idées groupées par trois se retiennent mieux", "Elle remplace la conclusion", "Elle supprime le trac"],
        1,
      ),
      sc(
        "Que faire pour contrer l'accélération du débit liée au trac ?",
        ["Parler encore plus vite", "Ralentir volontairement et marquer des pauses", "Murmurer", "Lire ses notes mot à mot"],
        1,
      ),
      vf(
        "Croiser les bras et se cacher derrière le pupitre renforce la confiance du public.",
        false,
      ),
      sc(
        "Quelle accroche est généralement déconseillée ?",
        ["Une anecdote pertinente", "Une question au public", "Des excuses sur son manque d'aisance", "Un chiffre exact"],
        2,
      ),
      sc(
        "Quelle est la première étape pour répondre à une question ?",
        ["Répondre immédiatement", "Écouter la question jusqu'au bout", "Se justifier", "Changer de sujet"],
        0,
      ),
      mc(
        "Comment conclure efficacement ?",
        [
          "Résumer le message clé",
          "Proposer un appel à l'action",
          "Introduire une nouvelle idée importante",
          "Revenir à l'accroche",
        ],
        [0, 1, 3],
      ),
    ],
  },

  // ---------------------------------------------------------------- 4
  {
    title: "Rédiger des e-mails professionnels efficaces",
    subtitle: "Des messages clairs, courtois et qui obtiennent une réponse",
    description:
      "Apprenez à structurer un e-mail, à choisir le bon ton, à écrire avec clarté et à gérer votre boîte de réception. Vous verrez aussi comment traiter les cas délicats : relance, refus et réclamation.",
    category: "Expression et rédaction",
    level: "beginner",
    minutes: 120,
    price: 0,
    objectives: [
      "Rédiger un objet précis et choisir correctement les destinataires",
      "Structurer un message avec une demande claire et une échéance",
      "Adapter le ton au destinataire et au contexte",
      "Écrire des phrases courtes, lisibles et sans ambiguïté",
      "Organiser le traitement de sa boîte de réception",
    ],
    requirements: ["Utiliser déjà une messagerie électronique"],
    modules: [
      {
        title: "La structure d'un bon e-mail",
        description: "Objet, destinataires et corps du message.",
        minutes: 40,
        lessons: [
          {
            title: "L'objet et les destinataires",
            html: `<h3>L'objet : la première impression</h3>
<p>Le destinataire décide en quelques secondes d'ouvrir ou non votre message. L'objet doit annoncer clairement le contenu et l'action attendue.</p>
<ul>
<li>Mauvais : <em>Question</em>, <em>Important</em>, <em>Bonjour</em>.</li>
<li>Bon : <em>Facture n° 128 : validation avant le 15 mars</em>.</li>
</ul>
<h3>Qui écrit-on dans quel champ ?</h3>
<ul>
<li><strong>À</strong> : les personnes qui doivent agir ou répondre.</li>
<li><strong>Cc (copie)</strong> : les personnes à informer, qui n'ont pas à agir. Les destinataires voient les adresses.</li>
<li><strong>Cci (copie cachée)</strong> : permet de masquer les adresses des destinataires, par exemple pour un envoi à de nombreux contacts externes.</li>
</ul>
<h3>Bons réflexes</h3>
<ol>
<li>Limitez le nombre de personnes en copie.</li>
<li>Changez l'objet quand le sujet de la conversation change.</li>
<li>Vérifiez l'adresse avant l'envoi : l'autocomplétion peut vous tromper.</li>
</ol>`,
          },
          {
            title: "Le corps du message",
            html: `<h3>Un message, un objectif</h3>
<p>Avant d'écrire, demandez-vous : que veux-je obtenir ? Une information, une décision, une action ? Écrivez-le dès les premières lignes.</p>
<h3>Le plan simple</h3>
<ol>
<li><strong>La formule d'appel</strong> : <em>Bonjour Madame Diop,</em></li>
<li><strong>Le contexte en une phrase</strong> : <em>Suite à notre échange de ce matin,</em></li>
<li><strong>La demande ou l'information</strong>, claire et précise.</li>
<li><strong>L'échéance</strong> : <em>Pourriez-vous me répondre avant jeudi 17 h ?</em></li>
<li><strong>La formule de politesse</strong> et la signature complète.</li>
</ol>
<h3>Longueur</h3>
<p>Un e-mail se lit souvent sur téléphone. Visez cinq à dix lignes. Si le sujet est long, mettez l'essentiel en début de message et le détail en pièce jointe.</p>
<h3>Pièces jointes</h3>
<p>Mentionnez-les dans le texte (<em>Vous trouverez ci-joint le devis</em>) et vérifiez qu'elles sont bien jointes avant d'envoyer.</p>`,
          },
        ],
        quiz: [
          sc(
            "Quel objet est le plus efficace ?",
            ["Question", "Important !!!", "Devis n° 45 : validation avant vendredi", "Bonjour"],
            2,
          ),
          sc(
            "Quel champ permet de masquer les adresses des destinataires entre eux ?",
            ["À", "Cc", "Cci", "Objet"],
            2,
          ),
          vf(
            "Il est recommandé de placer la demande principale dès les premières lignes.",
            true,
          ),
        ],
      },
      {
        title: "Ton et clarté",
        description: "Choisir son ton et écrire de façon lisible.",
        minutes: 40,
        lessons: [
          {
            title: "Adapter le ton au destinataire",
            html: `<h3>Un registre adapté</h3>
<p>Le ton d'un e-mail transmet une attitude : respect, rigueur, chaleur ou distance. Il doit correspondre à la relation et à la culture de l'organisation.</p>
<h3>Selon le destinataire</h3>
<ul>
<li><strong>Client, supérieur ou inconnu</strong> : registre soutenu, vouvoiement, formules complètes.</li>
<li><strong>Collègue proche</strong> : ton plus direct, tout en restant poli.</li>
</ul>
<h3>Formules courantes</h3>
<ul>
<li>Début : <em>Bonjour Madame, Bonjour Monsieur</em>, ou <em>Bonjour Awa</em> si vous vous connaissez.</li>
<li>Fin : <em>Cordialement</em> (neutre, universel), <em>Bien cordialement</em> (un peu plus chaleureux), <em>Respectueusement</em> (formel).</li>
</ul>
<h3>Pièges</h3>
<ul>
<li>Le texte écrit ne transmet ni intonation ni sourire : l'ironie est souvent mal comprise.</li>
<li>Les majuscules ressemblent à des cris.</li>
<li>Trop de points d'exclamation donnent un ton agressif ou peu sérieux.</li>
</ul>
<p>Pensez à reformuler les demandes de façon positive : <em>Pourriez-vous m'envoyer...</em> plutôt que <em>Vous n'avez toujours pas envoyé...</em></p>`,
          },
          {
            title: "Écrire clair et lisible",
            html: `<h3>Faciliter la lecture</h3>
<p>Personne n'aime décoder un message touffu. Quelques règles rendent le texte plus efficace.</p>
<ul>
<li><strong>Phrases courtes</strong> : une idée par phrase, une quinzaine de mots en moyenne.</li>
<li><strong>Mots simples</strong> : préférez <em>utiliser</em> à <em>procéder à l'utilisation de</em>, et évitez le jargon inutile.</li>
<li><strong>Verbes d'action</strong> plutôt que tournures abstraites : <em>Je vous envoie</em> plutôt que <em>Il sera procédé à l'envoi</em>.</li>
</ul>
<h3>Mise en page</h3>
<ol>
<li>Un paragraphe par idée, séparé par une ligne vide.</li>
<li>Des listes à puces pour énumérer.</li>
<li>Un seul passage en gras ou deux, pour l'essentiel (une date, une action).</li>
</ol>
<h3>La relecture</h3>
<p>Relisez à voix haute : on repère les phrases trop longues et les fautes. Vérifiez l'orthographe des noms propres, les chiffres, les dates et les destinataires. Une faute dans le nom du destinataire est une erreur de politesse.</p>`,
          },
        ],
        quiz: [
          sc(
            "Quelle formule de fin est neutre et universelle ?",
            ["Bisous", "Cordialement", "À plus", "Salut"],
            1,
          ),
          mc(
            "Quelles pratiques facilitent la lecture ?",
            [
              "Des phrases courtes",
              "Des listes à puces",
              "Un seul bloc de texte sans paragraphes",
              "Un paragraphe par idée",
            ],
            [0, 1, 3],
          ),
          vf(
            "Écrire un message entier en majuscules est perçu comme crier.",
            true,
          ),
        ],
      },
      {
        title: "Bonnes pratiques et cas délicats",
        description: "Gérer sa boîte de réception et traiter les messages difficiles.",
        minutes: 40,
        lessons: [
          {
            title: "Gérer sa boîte de réception",
            html: `<h3>Ne pas subir ses e-mails</h3>
<p>Consulter sa messagerie en continu fragmente l'attention et fait perdre du temps. Mieux vaut un rythme défini.</p>
<h3>Règles utiles</h3>
<ul>
<li>Traiter les e-mails à des moments fixes : par exemple matin, début d'après-midi et fin de journée.</li>
<li>Désactiver les notifications pendant le travail de fond.</li>
<li>Appliquer la règle des deux minutes : si la réponse est rapide, répondez tout de suite.</li>
</ul>
<h3>Pour chaque message</h3>
<ol>
<li><strong>Répondre</strong> si la réponse est simple.</li>
<li><strong>Planifier</strong> si elle demande du temps : bloquer un créneau dans l'agenda.</li>
<li><strong>Déléguer</strong> si quelqu'un d'autre est mieux placé.</li>
<li><strong>Archiver ou supprimer</strong> sinon.</li>
</ol>
<h3>Répondre à tous ?</h3>
<p>Utilisez « Répondre à tous » uniquement lorsque chaque destinataire a besoin de l'information. Sinon, répondez à l'expéditeur seul, pour éviter de surcharger les autres.</p>`,
          },
          {
            title: "Relance, refus et réclamation",
            html: `<h3>Rester professionnel quand c'est délicat</h3>
<p>Les messages sensibles demandent plus de soin. Une règle d'or : ne jamais écrire sous le coup de la colère. Rédigez, attendez, relisez.</p>
<h3>La relance</h3>
<p>Rappelez poliment le contexte et la date : <em>Je me permets de revenir vers vous au sujet de ma demande du 3 mars.</em> Précisez ce que vous attendez et pour quand.</p>
<h3>Le refus</h3>
<ol>
<li>Remerciez pour la demande.</li>
<li>Annoncez clairement le refus, sans détour.</li>
<li>Expliquez brièvement la raison.</li>
<li>Proposez, si possible, une alternative.</li>
</ol>
<h3>La réclamation</h3>
<p>Exposez les faits (dates, références), l'impact, puis votre attente précise. Restez factuel, sans accusation.</p>
<h3>Quand quitter l'e-mail ?</h3>
<p>Au-delà de trois échanges sans accord, un appel ou une rencontre règle souvent le problème plus vite. Enfin, méfiez-vous des messages suspects : ne cliquez pas sur un lien inattendu.</p>`,
          },
        ],
        quiz: [
          sc(
            "Quelle règle s'applique à une tâche de moins de deux minutes ?",
            ["La reporter", "La faire immédiatement", "La déléguer toujours", "La supprimer"],
            1,
          ),
          sc(
            "Quand privilégier un appel plutôt qu'un nouvel e-mail ?",
            ["Après trois échanges sans accord", "Jamais", "Pour chaque demande", "Seulement le week-end"],
            0,
          ),
          vf(
            "Il vaut mieux écrire une réclamation sous le coup de la colère pour être plus percutant.",
            false,
            "Il est préférable d'attendre et de rester factuel.",
          ),
        ],
      },
    ],
    exam: [
      sc(
        "Que doit contenir un bon objet d'e-mail ?",
        ["Un mot vague", "Le sujet précis et l'action attendue", "Uniquement le prénom", "Aucune information"],
        1,
      ),
      sc(
        "Dans quel champ place-t-on les personnes qui doivent agir ?",
        ["Cc", "Cci", "À", "Objet"],
        2,
      ),
      mc(
        "Que doit comporter le corps d'un message ?",
        ["Une formule d'appel", "Une demande claire", "Une échéance", "Un texte sans structure"],
        [0, 1, 2],
      ),
      sc(
        "Quelle formule convient à un message formel ?",
        ["Bien cordialement", "Bisous", "Ciao", "Bye"],
        0,
      ),
      vf(
        "Il faut utiliser systématiquement « Répondre à tous ».",
        false,
        "On l'utilise seulement si tous les destinataires ont besoin de l'information.",
      ),
      sc(
        "Quelle est la longueur recommandée pour un e-mail courant ?",
        ["Cinq à dix lignes", "Trois pages", "Un seul mot", "Cent lignes"],
        0,
      ),
      sc(
        "Dans un refus, que faut-il faire en premier ?",
        ["Accuser le demandeur", "Remercier pour la demande", "Ne pas répondre", "Se justifier longuement"],
        1,
      ),
      mc(
        "Quels réflexes améliorent la gestion de la messagerie ?",
        [
          "Traiter les e-mails à des moments fixes",
          "Désactiver les notifications pendant le travail de fond",
          "Consulter la boîte toutes les minutes",
          "Archiver les messages traités",
        ],
        [0, 1, 3],
      ),
    ],
  },

  // ---------------------------------------------------------------- 5
  {
    title: "Storytelling : raconter pour convaincre",
    subtitle: "Construire des histoires qui marquent, au travail comme dans la communication de marque",
    description:
      "Découvrez pourquoi les histoires sont si efficaces, comment structurer un récit, choisir un héros et des détails concrets, puis appliquer le storytelling à un pitch, à un témoignage client ou à la présentation de votre marque.",
    category: "Expression et rédaction",
    level: "advanced",
    minutes: 180,
    price: 12500,
    objectives: [
      "Expliquer pourquoi un récit est plus mémorable qu'une liste de faits",
      "Appliquer le schéma narratif à un message professionnel",
      "Construire un personnage, un obstacle et une transformation",
      "Utiliser des détails concrets pour rendre une histoire vivante",
      "Intégrer un récit dans un pitch ou un témoignage client",
    ],
    requirements: [
      "Avoir déjà préparé une présentation ou un texte professionnel",
      "Une histoire personnelle ou professionnelle à travailler",
    ],
    modules: [
      {
        title: "Pourquoi les histoires fonctionnent",
        description: "Comprendre l'effet des récits et la structure d'une histoire.",
        minutes: 60,
        lessons: [
          {
            title: "Le pouvoir des histoires",
            html: `<h3>Notre cerveau aime les récits</h3>
<p>Depuis toujours, les humains transmettent leurs savoirs par des histoires : contes, proverbes, légendes. Un récit permet de comprendre, de retenir et de ressentir. Les faits isolés laissent souvent moins de traces que les faits intégrés à une histoire.</p>
<h3>Trois effets</h3>
<ul>
<li><strong>La mémorisation</strong> : un enchaînement logique de causes et de conséquences se retient mieux qu'une série d'informations.</li>
<li><strong>L'émotion</strong> : un personnage en difficulté suscite de l'empathie, qui favorise l'attention.</li>
<li><strong>L'identification</strong> : l'auditeur se projette dans la situation et en tire une leçon pour lui.</li>
</ul>
<h3>Une illustration</h3>
<p>Dire « notre application réduit les files d'attente de 30 % » informe. Raconter la journée d'une infirmière qui récupère une heure par jour pour ses patients fait comprendre pourquoi ce chiffre compte.</p>
<p>Le storytelling n'est pas du mensonge ni du décor : c'est une manière de donner du sens aux informations.</p>`,
          },
          {
            title: "La structure d'une histoire",
            html: `<h3>Le schéma narratif</h3>
<p>Toute histoire efficace repose sur une progression. Le schéma narratif classique comporte cinq étapes.</p>
<ol>
<li><strong>La situation initiale</strong> : présente le personnage et son quotidien.</li>
<li><strong>L'élément perturbateur</strong> : un événement bouleverse l'équilibre.</li>
<li><strong>Les péripéties</strong> : les tentatives, les obstacles, les échecs.</li>
<li><strong>Le dénouement</strong> : la résolution du problème.</li>
<li><strong>La situation finale</strong> : le nouvel équilibre, qui montre la transformation.</li>
</ol>
<h3>Le voyage du héros</h3>
<p>Le mythologue Joseph Campbell a décrit un modèle fréquent dans les récits du monde entier : un héros quitte son quotidien, affronte des épreuves, puis revient transformé. Ce modèle inspire de nombreux films et récits de marque.</p>
<h3>Adapter au contexte professionnel</h3>
<p>En deux ou trois minutes, on résume : <em>où l'on en était, ce qui a changé, ce qu'on a fait, ce qu'on a appris.</em> Le conflit, c'est-à-dire l'obstacle, est le moteur : sans difficulté, il n'y a pas d'histoire.</p>`,
          },
        ],
        quiz: [
          sc(
            "Quel élément déclenche le récit dans le schéma narratif ?",
            ["La situation finale", "L'élément perturbateur", "Le titre", "La morale"],
            1,
          ),
          mc(
            "Quels effets les histoires produisent-elles ?",
            [
              "Elles favorisent la mémorisation",
              "Elles suscitent l'émotion",
              "Elles empêchent de comprendre",
              "Elles favorisent l'identification",
            ],
            [0, 1, 3],
          ),
          vf(
            "Sans obstacle ni difficulté, un récit manque de moteur.",
            true,
          ),
        ],
      },
      {
        title: "Construire son récit",
        description: "Choisir un héros, un obstacle et des détails qui comptent.",
        minutes: 60,
        lessons: [
          {
            title: "Le héros, l'obstacle et la transformation",
            html: `<h3>Un personnage auquel s'identifier</h3>
<p>Un récit repose sur un personnage clair, avec un désir précis. Sans désir, pas de direction ; sans obstacle, pas de tension.</p>
<h3>Les trois ingrédients</h3>
<ol>
<li><strong>Le désir</strong> : que veut le personnage ? Gagner un marché, guérir un proche, réussir un examen.</li>
<li><strong>L'obstacle</strong> : ce qui l'empêche d'y arriver. Il peut être extérieur (un concurrent, une panne) ou intérieur (la peur, le doute).</li>
<li><strong>La transformation</strong> : ce que le personnage a appris ou changé.</li>
</ol>
<h3>Qui est le héros en communication ?</h3>
<p>Un piège fréquent est de faire de sa marque ou de son entreprise le héros. Dans une communication efficace, le héros est le client : l'entreprise joue le rôle du guide qui lui donne un plan et l'aide à réussir.</p>
<h3>Exercice</h3>
<p>Choisissez un client réel. Écrivez en une phrase chacun des trois éléments : son désir, son obstacle et sa transformation.</p>`,
          },
          {
            title: "Des détails concrets et des émotions",
            html: `<h3>Montrer plutôt que dire</h3>
<p>Une histoire convainc par ses images. Les mots abstraits (<em>efficace, innovant, difficile</em>) glissent sur l'auditeur. Les détails concrets, eux, créent une scène.</p>
<h3>Comparez</h3>
<ul>
<li>Abstrait : <em>Le client était très mécontent.</em></li>
<li>Concret : <em>Le client a posé les clés sur le comptoir, sans un mot, et il est sorti.</em></li>
</ul>
<h3>Les outils</h3>
<ul>
<li><strong>Les cinq sens</strong> : ce que l'on voit, entend, sent, touche, goûte.</li>
<li><strong>Les chiffres précis</strong> : « 47 colis en retard » plutôt que « beaucoup ».</li>
<li><strong>Le dialogue</strong> : une réplique réelle rend la scène vivante.</li>
<li><strong>Le contraste</strong> : avant et après, espoir et crainte.</li>
</ul>
<h3>Mesure</h3>
<p>Deux ou trois détails bien choisis suffisent. Trop de description alourdit le récit. Chaque détail doit servir le message. Et il doit être vrai : un détail inventé que l'auditoire découvre faux détruit la confiance.</p>`,
          },
        ],
        quiz: [
          sc(
            "Qui devrait idéalement être le héros d'un récit de marque ?",
            ["Le dirigeant", "Le client", "Le concurrent", "Le logo"],
            1,
          ),
          sc(
            "Quelle phrase est la plus concrète ?",
            [
              "Le client était mécontent.",
              "Le client a posé les clés sur le comptoir sans un mot.",
              "La situation était compliquée.",
              "Tout allait mal.",
            ],
            1,
          ),
          vf(
            "Un obstacle peut être intérieur, comme la peur ou le doute.",
            true,
          ),
        ],
      },
      {
        title: "Appliquer le storytelling",
        description: "Utiliser le récit dans un pitch, un témoignage ou une marque, sans trahir la vérité.",
        minutes: 60,
        lessons: [
          {
            title: "Storytelling et business",
            html: `<h3>Où raconter ?</h3>
<p>Le récit est utile partout où il faut convaincre ou fédérer.</p>
<ul>
<li><strong>Le pitch</strong> : ouvrir par la situation d'un client plutôt que par un catalogue de fonctionnalités.</li>
<li><strong>Le témoignage client</strong> : avant, déclencheur, solution, après. Un témoignage chiffré est plus crédible.</li>
<li><strong>L'histoire du fondateur</strong> : pourquoi l'entreprise existe, quel problème l'a motivée.</li>
<li><strong>La communication interne</strong> : raconter une réussite d'équipe pour diffuser des pratiques.</li>
</ul>
<h3>Un modèle simple en quatre phrases</h3>
<ol>
<li><em>Il y avait...</em> (qui, où)</li>
<li><em>Jusqu'au jour où...</em> (déclencheur)</li>
<li><em>Alors...</em> (actions, obstacles)</li>
<li><em>Désormais...</em> (résultat, leçon)</li>
</ol>
<h3>Format</h3>
<p>À l'oral, une histoire dure généralement deux à trois minutes. À l'écrit, elle tient en quelques paragraphes. Terminez par un lien clair avec votre message : l'histoire est un moyen, pas une fin.</p>`,
          },
          {
            title: "Authenticité, éthique et pièges",
            html: `<h3>Une histoire doit être vraie</h3>
<p>Le storytelling puise sa force dans la confiance. Manipuler, exagérer ou inventer des témoignages expose à perdre la crédibilité et peut enfreindre la loi sur les pratiques commerciales trompeuses.</p>
<h3>Les règles éthiques</h3>
<ul>
<li>Ne pas inventer de personnes, de chiffres ni de citations présentés comme réels.</li>
<li>Obtenir l'accord des personnes dont vous racontez l'histoire.</li>
<li>Respecter la dignité des personnes : éviter de jouer sur la pitié.</li>
</ul>
<h3>Les pièges courants</h3>
<ol>
<li>Une histoire trop longue qui noie le message.</li>
<li>Une histoire sans lien avec le propos.</li>
<li>Un héros parfait qui ne rencontre aucune difficulté.</li>
<li>Expliquer la morale en insistant lourdement, alors que l'auditoire l'a comprise.</li>
</ol>
<h3>S'entraîner</h3>
<p>Racontez votre histoire à voix haute devant quelqu'un, puis demandez : <em>Qu'avez-vous retenu ?</em> Si la réponse ne correspond pas au message voulu, retravaillez le récit.</p>`,
          },
        ],
        quiz: [
          sc(
            "Quelle durée est courante pour une histoire racontée à l'oral en contexte professionnel ?",
            ["Trente secondes exactement", "Deux à trois minutes", "Une heure", "Dix secondes"],
            1,
          ),
          sc(
            "Laquelle est une règle éthique du storytelling ?",
            [
              "Inventer un témoignage plus convaincant",
              "Obtenir l'accord des personnes dont on raconte l'histoire",
              "Cacher les faits",
              "Exagérer les résultats",
            ],
            1,
          ),
          vf(
            "Une bonne histoire de marque présente un héros parfait qui n'a jamais de problème.",
            false,
            "Sans difficulté, le récit n'a ni tension ni intérêt.",
          ),
        ],
      },
    ],
    exam: [
      sc(
        "Quelle est la fonction du schéma narratif ?",
        ["Décorer le texte", "Organiser le récit en étapes logiques", "Rallonger le discours", "Remplacer le message"],
        1,
      ),
      sc(
        "Quelle étape présente le nouvel équilibre ?",
        ["La situation initiale", "Les péripéties", "La situation finale", "L'élément perturbateur"],
        2,
      ),
      mc(
        "Quels sont les ingrédients d'un récit efficace ?",
        ["Un désir", "Un obstacle", "Une transformation", "Une absence totale de conflit"],
        [0, 1, 2],
      ),
      vf(
        "En storytelling de marque, le client est idéalement le héros et l'entreprise son guide.",
        true,
      ),
      sc(
        "Pourquoi préférer des détails concrets ?",
        ["Ils créent une scène que l'auditeur visualise", "Ils allongent le texte", "Ils remplacent le message", "Ils évitent de raconter"],
        0,
      ),
      sc(
        "Quel modèle en quatre phrases commence par « Il y avait... » ?",
        [
          "Une situation, un déclencheur, des actions, un résultat",
          "Un slogan, un prix, une promotion, un contact",
          "Une liste, un tableau, un graphique, une conclusion",
          "Une critique, une excuse, une pause, un départ",
        ],
        0,
      ),
      sc(
        "Que risque-t-on en inventant un témoignage présenté comme réel ?",
        ["Rien", "Perdre sa crédibilité et s'exposer à des sanctions", "Augmenter la confiance", "Gagner un prix"],
        1,
      ),
      mc(
        "Quels pièges faut-il éviter ?",
        [
          "Une histoire trop longue",
          "Une histoire sans lien avec le message",
          "Un récit bref relié au propos",
          "Un héros sans aucune difficulté",
        ],
        [0, 1, 3],
      ),
    ],
  },

  // ---------------------------------------------------------------- 6
  {
    title: "Réussir une présentation orale avec supports visuels",
    subtitle: "Concevoir des diapositives claires et les présenter avec impact",
    description:
      "Construisez un message simple, concevez des diapositives lisibles, présentez des données avec le bon graphique, puis répétez et délivrez votre présentation avec assurance, y compris quand le matériel vous lâche.",
    category: "Expression et rédaction",
    level: "intermediate",
    minutes: 210,
    price: 18000,
    compareAtPrice: 25000,
    objectives: [
      "Formuler un message clé et un plan adaptés au public",
      "Concevoir des diapositives lisibles avec un message par diapositive",
      "Choisir le type de graphique adapté à chaque donnée",
      "Répéter et chronométrer sa présentation",
      "Présenter sans lire ses diapositives et conclure par une action",
    ],
    requirements: ["Savoir utiliser un logiciel de présentation (PowerPoint, Google Slides ou équivalent)"],
    modules: [
      {
        title: "Préparer le fond",
        description: "Clarifier le message, le public et le plan.",
        minutes: 70,
        lessons: [
          {
            title: "Le message clé et le public",
            html: `<h3>Avant d'ouvrir le logiciel</h3>
<p>Une bonne présentation se prépare sur papier, pas sur les diapositives. Trois questions guident la préparation.</p>
<ol>
<li><strong>Qui</strong> est mon public ? Ses connaissances, ses attentes, ses réticences.</li>
<li><strong>Pourquoi</strong> je présente ? Informer, convaincre, faire décider, former.</li>
<li><strong>Quel est mon message clé</strong> ? Une seule phrase que le public doit retenir.</li>
</ol>
<h3>Adapter le contenu</h3>
<ul>
<li>Un comité de direction attend l'essentiel, les chiffres clés et la décision demandée.</li>
<li>Une équipe technique attend plus de détails sur la méthode.</li>
<li>Un public mixte demande un vocabulaire accessible.</li>
</ul>
<h3>Le test de l'ascenseur</h3>
<p>Pouvez-vous résumer votre message en 30 secondes ? Si ce n'est pas le cas, il n'est pas encore assez clair. Gardez ce message en tête : chaque diapositive doit le servir. Sinon, supprimez-la.</p>`,
          },
          {
            title: "Construire un plan clair",
            html: `<h3>Un fil conducteur visible</h3>
<p>Le public suit mieux une présentation dont il connaît la progression. Annoncez le plan dès le début et rappelez-le aux transitions.</p>
<h3>Quelques plans éprouvés</h3>
<ul>
<li><strong>Problème, causes, solutions</strong> : pour convaincre ou faire décider.</li>
<li><strong>Passé, présent, futur</strong> : pour présenter une évolution.</li>
<li><strong>Situation, complication, question, réponse</strong> : pour structurer un argumentaire.</li>
<li><strong>Plan en trois points</strong> : simple et mémorisable.</li>
</ul>
<h3>Les temps de la présentation</h3>
<ol>
<li><strong>Ouverture</strong> (environ 10 % du temps) : accroche, objectif, plan.</li>
<li><strong>Corps</strong> (environ 80 %) : deux à quatre idées développées.</li>
<li><strong>Conclusion</strong> (environ 10 %) : synthèse et prochaine étape.</li>
</ol>
<h3>Règle de durée</h3>
<p>On compte souvent une à deux minutes par diapositive. Vingt minutes de présentation appellent donc environ dix à quinze diapositives, rarement plus. Prévoyez du temps pour les questions.</p>`,
          },
        ],
        quiz: [
          sc(
            "Quelle est la première étape de la préparation ?",
            ["Choisir une police", "Clarifier le public, l'objectif et le message clé", "Ajouter des animations", "Imprimer les diapositives"],
            1,
          ),
          sc(
            "Quelle part approximative du temps réserve-t-on à la conclusion ?",
            ["Environ 10 %", "Environ 50 %", "Environ 90 %", "Aucune"],
            0,
          ),
          vf(
            "Chaque diapositive doit servir le message clé.",
            true,
          ),
        ],
      },
      {
        title: "Concevoir les diapositives",
        description: "Mise en page lisible et visualisation des données.",
        minutes: 70,
        lessons: [
          {
            title: "Des diapositives lisibles",
            html: `<h3>Une diapositive soutient l'orateur</h3>
<p>Les diapositives ne sont pas un document à lire : elles illustrent ce que vous dites. Si le public lit, il n'écoute plus.</p>
<h3>Principes de conception</h3>
<ul>
<li><strong>Un message par diapositive</strong>, exprimé dans un titre-phrase : <em>Les ventes ont progressé de 12 % au deuxième trimestre</em> plutôt que <em>Ventes</em>.</li>
<li><strong>Peu de texte</strong> : quelques mots-clés, pas de paragraphes.</li>
<li><strong>Taille de police lisible</strong> depuis le fond de la salle, généralement 24 points ou plus pour le corps du texte.</li>
<li><strong>Fort contraste</strong> : texte foncé sur fond clair, ou l'inverse.</li>
<li><strong>Cohérence visuelle</strong> : mêmes polices, mêmes couleurs, mêmes marges.</li>
</ul>
<h3>Images</h3>
<p>Une image pertinente et de bonne qualité vaut mieux qu'une longue liste. Évitez les illustrations décoratives, les animations excessives et les droits d'image non vérifiés.</p>
<h3>Accessibilité</h3>
<p>Ne reposez pas sur la seule couleur pour transmettre une information : certaines personnes distinguent mal le rouge et le vert.</p>`,
          },
          {
            title: "Présenter des données",
            html: `<h3>Choisir le bon graphique</h3>
<p>Un graphique doit rendre un chiffre compréhensible en quelques secondes. Le choix dépend de la question posée aux données.</p>
<ul>
<li><strong>Courbe</strong> : une évolution dans le temps.</li>
<li><strong>Histogramme (barres)</strong> : une comparaison entre catégories.</li>
<li><strong>Secteurs (camembert)</strong> : la répartition d'un tout, avec peu de parts (trois à cinq).</li>
<li><strong>Tableau</strong> : quand le public a besoin de valeurs exactes.</li>
</ul>
<h3>Règles de lisibilité</h3>
<ol>
<li>Un titre qui donne la conclusion du graphique.</li>
<li>Des axes clairs, avec les unités.</li>
<li>Peu de couleurs, avec une couleur d'accent pour la donnée à retenir.</li>
<li>Pas de décoration en trois dimensions qui déforme les proportions.</li>
</ol>
<h3>Honnêteté des données</h3>
<p>Un axe vertical tronqué exagère les écarts. Indiquez la source des chiffres et la période concernée. Les données présentées honnêtement renforcent votre crédibilité.</p>`,
          },
        ],
        quiz: [
          sc(
            "Quel graphique convient pour montrer une évolution dans le temps ?",
            ["Un camembert", "Une courbe", "Un nuage de mots", "Aucun"],
            1,
          ),
          mc(
            "Quelles pratiques rendent une diapositive lisible ?",
            [
              "Un message par diapositive",
              "Un fort contraste",
              "Des paragraphes entiers de texte",
              "Une police lisible de loin",
            ],
            [0, 1, 3],
          ),
          vf(
            "Un axe tronqué peut exagérer visuellement les écarts entre les données.",
            true,
          ),
        ],
      },
      {
        title: "Délivrer sa présentation",
        description: "Répéter, gérer le matériel et présenter avec impact.",
        minutes: 70,
        lessons: [
          {
            title: "Répéter et préparer la logistique",
            html: `<h3>La répétition fait la différence</h3>
<p>Une présentation réussie est presque toujours une présentation répétée. La répétition révèle les passages confus, les transitions maladroites et les dépassements de temps.</p>
<h3>Comment répéter</h3>
<ol>
<li>Une première fois seul, à voix haute, avec un chronomètre.</li>
<li>Une deuxième fois devant un collègue qui vous fait des retours.</li>
<li>Une dernière fois dans la salle ou dans des conditions proches.</li>
</ol>
<h3>La logistique</h3>
<ul>
<li>Arrivez tôt pour tester le projecteur, le son et la télécommande.</li>
<li>Prévoyez un <strong>plan B</strong> : une copie du fichier au format PDF sur une clé USB et dans le nuage.</li>
<li>Vérifiez les adaptateurs (HDMI, VGA) et la connexion Internet si vous en avez besoin.</li>
<li>Gardez de l'eau à portée de main.</li>
</ul>
<p>Enfin, préparez vos transitions : une phrase qui conclut une partie et annonce la suivante. Elles donnent de la fluidité et soutiennent l'attention.</p>`,
          },
          {
            title: "Présenter avec impact",
            html: `<h3>Parler au public, pas à l'écran</h3>
<p>Le piège classique consiste à se tourner vers l'écran et à lire les diapositives. Regardez votre public et utilisez l'écran comme un repère.</p>
<h3>Bonnes pratiques</h3>
<ul>
<li>Ne répétez pas mot à mot ce qui est écrit : apportez ce qui n'y figure pas (exemple, anecdote, explication).</li>
<li>Laissez une seconde de silence à l'arrivée d'une nouvelle diapositive, le temps que le public la découvre.</li>
<li>Utilisez le pointeur ou un geste pour guider l'attention.</li>
<li>Variez l'intonation et marquez des pauses.</li>
</ul>
<h3>Gérer le temps</h3>
<p>Repérez des jalons : où devez-vous être à la moitié du temps ? Si vous êtes en retard, supprimez un exemple plutôt qu'accélérer.</p>
<h3>Conclure</h3>
<ol>
<li>Rappelez le message clé.</li>
<li>Résumez les points essentiels en trois phrases maximum.</li>
<li>Terminez par une action claire : <em>Je vous propose de valider ce budget aujourd'hui.</em></li>
<li>Remerciez et ouvrez les questions.</li>
</ol>`,
          },
        ],
        quiz: [
          sc(
            "Que faut-il prévoir en cas de panne informatique ?",
            ["Rien", "Une copie du fichier au format PDF", "Annuler la présentation", "Improviser sans notes"],
            1,
          ),
          sc(
            "Si l'on est en retard sur le temps imparti, que vaut-il mieux faire ?",
            ["Accélérer fortement le débit", "Supprimer un exemple secondaire", "Ignorer la conclusion", "Parler sans pause"],
            1,
          ),
          vf(
            "Il est conseillé de lire mot à mot les diapositives.",
            false,
            "Le public lit plus vite que l'orateur ne parle ; la présentation doit apporter autre chose.",
          ),
        ],
      },
    ],
    exam: [
      sc(
        "Quel est le rôle d'un message clé ?",
        ["Orienter tout le contenu de la présentation", "Remplir une diapositive", "Remplacer la conclusion", "Allonger la durée"],
        0,
      ),
      sc(
        "Quel type de titre est le plus efficace pour une diapositive ?",
        ["« Ventes »", "« Les ventes ont progressé de 12 % au deuxième trimestre »", "« Divers »", "« Slide 4 »"],
        1,
      ),
      mc(
        "Quels plans de présentation sont éprouvés ?",
        [
          "Problème, causes, solutions",
          "Passé, présent, futur",
          "Plan en trois points",
          "Aucun plan, on improvise",
        ],
        [0, 1, 2],
      ),
      sc(
        "Quel graphique choisir pour comparer plusieurs catégories ?",
        ["Un histogramme (barres)", "Un nuage de mots", "Une photo", "Un texte"],
        0,
      ),
      vf(
        "Un camembert convient bien pour une répartition en vingt parts.",
        false,
        "Au-delà de trois à cinq parts, le camembert devient difficile à lire.",
      ),
      sc(
        "Quelle est la meilleure façon de se préparer ?",
        ["Répéter à voix haute en se chronométrant", "Lire le texte une fois en silence", "Ne rien préparer", "Ajouter des animations"],
        0,
      ),
      sc(
        "Comment conclure efficacement ?",
        [
          "Par une action claire à entreprendre",
          "Par des excuses",
          "En disant « voilà, c'est tout »",
          "Par une nouvelle partie",
        ],
        0,
      ),
      mc(
        "Quels réflexes limitent les risques techniques ?",
        [
          "Arriver tôt pour tester le matériel",
          "Avoir une copie du fichier en PDF",
          "Compter uniquement sur la connexion Internet",
          "Vérifier les adaptateurs",
        ],
        [0, 1, 3],
      ),
    ],
  },

  // ---------------------------------------------------------------- 7
  {
    title: "Orthographe et grammaire françaises : les pièges à éviter",
    subtitle: "Accords, homophones, conjugaison et ponctuation : écrire sans fautes courantes",
    description:
      "Révisez les règles qui font le plus de fautes : accord du verbe et du participe passé, homophones, confusion entre infinitif et participe, ponctuation. Chaque règle est accompagnée d'une astuce de vérification simple.",
    category: "Langues",
    level: "beginner",
    minutes: 240,
    objectives: [
      "Accorder correctement le verbe avec son sujet",
      "Appliquer la règle d'accord du participe passé avec être et avoir",
      "Distinguer les homophones courants (a/à, ce/se, ces/ses, etc.)",
      "Différencier infinitif en -er et participe passé en -é",
      "Ponctuer correctement un texte professionnel",
    ],
    requirements: ["Savoir lire et écrire en français à un niveau courant"],
    modules: [
      {
        title: "Les accords",
        description: "Accord du verbe et du participe passé.",
        minutes: 80,
        lessons: [
          {
            title: "L'accord du verbe avec son sujet",
            html: `<h3>La règle de base</h3>
<p>Le verbe s'accorde en nombre et en personne avec son <strong>sujet</strong>, et non avec le mot qui le précède ou le suit. Pour trouver le sujet, posez la question : <em>qui est-ce qui... ?</em> devant le verbe.</p>
<h3>Cas fréquents</h3>
<ul>
<li>Sujet éloigné du verbe : <em>Les résultats de l'étude <strong>sont</strong> publiés.</em> Le sujet est « résultats », pas « étude ».</li>
<li>Sujets coordonnés par <em>et</em> : <em>Awa et Moussa <strong>travaillent</strong> ensemble.</em></li>
<li>Sujet inversé : <em>Où <strong>vont</strong> les enfants ?</em></li>
<li>Pronom relatif <em>qui</em> : le verbe s'accorde avec son antécédent : <em>C'est moi qui <strong>ai</strong> écrit ce texte.</em></li>
</ul>
<h3>Astuce</h3>
<p>Remplacez le groupe sujet par un pronom : <em>ils</em> ou <em>il</em>. <em>Les résultats de l'étude</em> se remplace par <em>ils</em>, donc le verbe est au pluriel.</p>
<h3>Attention</h3>
<p>Les terminaisons muettes (<em>-ent</em> au pluriel) ne s'entendent pas à l'oral : relisez toujours les verbes à la troisième personne du pluriel.</p>`,
          },
          {
            title: "L'accord du participe passé",
            html: `<h3>Avec l'auxiliaire être</h3>
<p>Le participe passé s'accorde avec le <strong>sujet</strong> : <em>Elle est partie.</em> <em>Ils sont arrivés.</em> <em>Les lettres sont envoyées.</em></p>
<h3>Avec l'auxiliaire avoir</h3>
<p>Le participe passé ne s'accorde jamais avec le sujet. Il s'accorde avec le <strong>complément d'objet direct (COD)</strong> uniquement si celui-ci est placé <strong>avant</strong> le verbe.</p>
<ul>
<li><em>Elle a écrit une lettre.</em> Le COD est après : pas d'accord.</li>
<li><em>La lettre qu'elle a <strong>écrite</strong>.</em> Le COD « que » (la lettre) est avant : accord au féminin singulier.</li>
<li><em>Les photos que j'ai <strong>prises</strong>.</em> Accord au féminin pluriel.</li>
</ul>
<h3>Méthode</h3>
<ol>
<li>Repérez l'auxiliaire.</li>
<li>Si c'est <em>être</em>, accordez avec le sujet.</li>
<li>Si c'est <em>avoir</em>, cherchez le COD. Est-il avant le verbe ? Si oui, accordez ; sinon, ne changez rien.</li>
</ol>
<p>Pour trouver le COD, posez la question « quoi ? » ou « qui ? » après le verbe.</p>`,
          },
        ],
        quiz: [
          sc(
            "Quelle phrase est correcte ?",
            [
              "Les résultats de l'étude est publiés.",
              "Les résultats de l'étude sont publiés.",
              "Les résultats de l'étude sommes publiés.",
              "Les résultat de l'étude sont publié.",
            ],
            1,
          ),
          sc(
            "Quelle phrase est correcte ?",
            [
              "Les photos que j'ai pris.",
              "Les photos que j'ai prise.",
              "Les photos que j'ai prises.",
              "Les photos que j'ai priser.",
            ],
            2,
          ),
          vf(
            "Avec l'auxiliaire avoir, le participe passé s'accorde toujours avec le sujet.",
            false,
            "Il s'accorde seulement avec un COD placé avant le verbe.",
          ),
        ],
      },
      {
        title: "Les homophones",
        description: "Distinguer des mots qui se prononcent de la même façon.",
        minutes: 80,
        lessons: [
          {
            title: "a/à, et/est, on/ont, son/sont, ou/où",
            html: `<h3>Le test du remplacement</h3>
<p>Pour distinguer des homophones, remplacez le mot par un équivalent.</p>
<ul>
<li><strong>a / à</strong> : si l'on peut mettre <em>avait</em>, c'est le verbe avoir (<em>Il a faim</em>). Sinon, c'est la préposition (<em>Il va à Dakar</em>).</li>
<li><strong>et / est</strong> : si l'on peut mettre <em>était</em>, c'est le verbe être (<em>Elle est contente</em>). Sinon, c'est la conjonction (<em>du pain et du beurre</em>).</li>
<li><strong>on / ont</strong> : si l'on peut mettre <em>avaient</em>, c'est le verbe avoir (<em>Ils ont fini</em>). Sinon, c'est le pronom (<em>On part demain</em>).</li>
<li><strong>son / sont</strong> : si l'on peut mettre <em>étaient</em>, c'est le verbe être (<em>Ils sont là</em>). Sinon, c'est le déterminant (<em>son livre</em>).</li>
<li><strong>ou / où</strong> : si l'on peut mettre <em>ou bien</em>, c'est la conjonction (<em>thé ou café</em>). Sinon, <em>où</em> indique le lieu ou le temps (<em>Où vas-tu ?</em>).</li>
</ul>`,
          },
          {
            title: "ce/se, ces/ses, c'est/s'est, leur/leurs",
            html: `<h3>Autres homophones fréquents</h3>
<ul>
<li><strong>ce / se</strong> : <em>se</em> précède un verbe (<em>Il se lave</em>) ; <em>ce</em> précède un nom ou le pronom <em>qui</em> (<em>ce livre</em>, <em>ce qui compte</em>).</li>
<li><strong>ces / ses</strong> : <em>ses</em> signifie « à lui, à elle » (on peut le remplacer par <em>mes</em> : <em>Il range ses affaires</em>) ; <em>ces</em> désigne ce que l'on montre (<em>ces livres-ci</em>).</li>
<li><strong>c'est / s'est</strong> : <em>c'est</em> peut se remplacer par <em>cela est</em> ; <em>s'est</em> accompagne un verbe pronominal au passé composé (<em>Il s'est levé</em>).</li>
<li><strong>leur / leurs</strong> : devant un verbe, <em>leur</em> est invariable (<em>Je leur parle</em>) ; devant un nom, il s'accorde : <em>leur voiture</em> (une seule), <em>leurs voitures</em> (plusieurs).</li>
<li><strong>ça / sa</strong> : <em>ça</em> se remplace par <em>cela</em> ; <em>sa</em> est un déterminant possessif (<em>sa maison</em>).</li>
</ul>
<h3>Entraînement</h3>
<p>Complétez : « Il (s'est / c'est) trompé de route. » La réponse est <em>s'est</em> : on peut dire « Il s'est trompé ». Prenez l'habitude de tester systématiquement.</p>`,
          },
        ],
        quiz: [
          sc(
            "Quelle phrase est correcte ?",
            [
              "Il a Dakar demain.",
              "Il va à Dakar demain.",
              "Il va a Dakar demain.",
              "Il à va Dakar demain.",
            ],
            1,
          ),
          sc(
            "Quel mot complète : « ... vas-tu ce soir ? »",
            ["Ou", "Où", "Ous", "Hou"],
            1,
          ),
          mc(
            "Quelles phrases sont correctes ?",
            [
              "Ils ont terminé leur travail.",
              "On part demain.",
              "Elle range ces affaires (les siennes).",
              "Il s'est levé tôt.",
            ],
            [0, 1, 3],
            "Pour « les siennes », on écrit ses affaires.",
          ),
        ],
      },
      {
        title: "Conjugaison et ponctuation",
        description: "Infinitif ou participe, futur ou conditionnel, et signes de ponctuation.",
        minutes: 80,
        lessons: [
          {
            title: "-er ou -é, futur ou conditionnel",
            html: `<h3>Infinitif en -er ou participe en -é ?</h3>
<p>Remplacez le verbe par un verbe du troisième groupe, par exemple <em>vendre</em> ou <em>prendre</em>.</p>
<ul>
<li>Si l'on peut dire <em>vendre</em>, c'est l'infinitif : <em>Il faut manger</em> (on dit « il faut vendre »).</li>
<li>Si l'on peut dire <em>vendu</em>, c'est le participe passé : <em>J'ai mangé</em> (on dit « j'ai vendu »).</li>
</ul>
<h3>Futur ou conditionnel ?</h3>
<p>À la première personne du singulier, les verbes en -er font <em>-erai</em> au futur et <em>-erais</em> au conditionnel. Les sons se ressemblent, mais le sens diffère.</p>
<ul>
<li><strong>Futur</strong> : <em>Demain, je mangerai tôt.</em> (c'est certain)</li>
<li><strong>Conditionnel</strong> : <em>Si j'avais faim, je mangerais.</em> (hypothèse)</li>
</ul>
<p>Astuce : remplacez <em>je</em> par <em>nous</em> : <em>nous mangerons</em> (futur) ou <em>nous mangerions</em> (conditionnel).</p>
`,
          },
          {
            title: "Ponctuation et majuscules",
            html: `<h3>La ponctuation structure la pensée</h3>
<p>Une phrase mal ponctuée peut changer de sens ou devenir confuse.</p>
<ul>
<li><strong>Le point</strong> termine la phrase ; la phrase suivante commence par une majuscule.</li>
<li><strong>La virgule</strong> sépare les éléments d'une énumération, isole une apposition ou une incise : <em>Awa, la directrice, est arrivée.</em></li>
<li><strong>Le point-virgule</strong> sépare deux propositions liées par le sens.</li>
<li><strong>Les deux-points</strong> introduisent une énumération, une explication ou une citation.</li>
</ul>
<h3>Erreurs courantes</h3>
<ol>
<li>Une virgule entre le sujet et le verbe : on n'écrit pas « Les employés, sont partis ».</li>
<li>Des points de suspension après <em>etc.</em> : on écrit simplement <em>etc.</em></li>
<li>Une majuscule aux jours et aux mois : on écrit <em>lundi</em>, <em>mars</em>.</li>
</ol>
<h3>Les espaces</h3>
<p>En français, on met une espace avant les signes doubles (<em>; : ! ?</em>) et après. Pas d'espace avant le point ni la virgule. Les guillemets français s'écrivent avec des espaces : « comme ceci ».</p>`,
          },
        ],
        quiz: [
          sc(
            "Quelle phrase est correcte ?",
            ["Il faut mangé.", "Il faut manger.", "Il faut mangez.", "Il faut mangés."],
            1,
            "On peut dire « il faut vendre » : c'est l'infinitif.",
          ),
          sc(
            "Quelle phrase est correcte ?",
            [
              "Si j'aurais le temps, je viendrais.",
              "Si j'avais le temps, je viendrais.",
              "Si j'avais le temps, je viendrai.",
              "Si j'aurais le temps, je viendrai.",
            ],
            1,
          ),
          vf(
            "On écrit « Les employés, sont partis » avec une virgule entre le sujet et le verbe.",
            false,
            "On ne sépare pas le sujet de son verbe par une virgule.",
          ),
        ],
      },
    ],
    exam: [
      sc(
        "Avec quoi le verbe s'accorde-t-il ?",
        ["Le mot qui le précède", "Son sujet", "Le dernier mot de la phrase", "Le complément"],
        1,
      ),
      sc(
        "Quelle phrase est correcte ?",
        [
          "Elle est parti hier.",
          "Elle est partie hier.",
          "Elle est partis hier.",
          "Elle est partit hier.",
        ],
        1,
      ),
      sc(
        "Quelle phrase est correcte ?",
        [
          "Les lettres qu'elle a écrit.",
          "Les lettres qu'elle a écrites.",
          "Les lettres qu'elle a écrire.",
          "Les lettres qu'elle à écrites.",
        ],
        1,
      ),
      mc(
        "Quelles phrases sont correctes ?",
        [
          "Ils ont fini leur travail.",
          "Elle a faim.",
          "Il va a Dakar.",
          "Thé ou café ?",
        ],
        [0, 1, 3],
      ),
      sc(
        "Quel mot complète : « Il ... trompé d'adresse » ?",
        ["c'est", "s'est", "ses", "ces"],
        1,
      ),
      vf(
        "« Leur » est invariable lorsqu'il est placé devant un verbe (« Je leur parle »).",
        true,
      ),
      sc(
        "Quelle forme exprime une hypothèse : « Si j'avais faim, je ... » ?",
        ["mangerai", "mangerais", "mangeais", "mangerait"],
        1,
      ),
      mc(
        "Quelles règles de ponctuation sont correctes ?",
        [
          "Pas de virgule entre le sujet et le verbe",
          "Pas de points de suspension après etc.",
          "Une majuscule aux noms de mois",
          "Une espace avant les deux-points en français",
        ],
        [0, 1, 3],
      ),
    ],
  },

  // ---------------------------------------------------------------- 8
  {
    title: "Arabe pour débutants : alphabet, salutations et premières phrases",
    subtitle: "Lire l'alphabet arabe, se présenter et construire ses premières phrases",
    description:
      "Découvrez l'écriture arabe, ses voyelles et ses règles de liaison, puis apprenez à saluer, vous présenter et compter. Vous verrez aussi la phrase nominale, l'article défini et la différence entre arabe standard et dialectes.",
    category: "Langues",
    level: "beginner",
    minutes: 300,
    price: 22000,
    compareAtPrice: 30000,
    objectives: [
      "Reconnaître les lettres de l'alphabet arabe et leurs formes",
      "Lire les voyelles brèves et les signes de prononciation",
      "Saluer et se présenter avec des formules courantes",
      "Construire une phrase nominale simple",
      "Compter de un à dix",
      "Utiliser l'article défini et comprendre les lettres solaires",
    ],
    requirements: ["Aucun prérequis : la formation part de zéro"],
    modules: [
      {
        title: "Découvrir l'écriture",
        description: "Sens d'écriture, formes des lettres et voyelles.",
        minutes: 110,
        lessons: [
          {
            title: "L'alphabet arabe",
            html: `<h3>Une écriture qui se lit de droite à gauche</h3>
<p>L'arabe s'écrit et se lit de <strong>droite à gauche</strong>. Son alphabet compte <strong>28 lettres</strong>, toutes des consonnes (certaines servent aussi de voyelles longues). Il n'existe pas de majuscules.</p>
<h3>Quatre formes par lettre</h3>
<p>L'écriture est cursive : la plupart des lettres se lient entre elles et changent légèrement de forme selon leur position dans le mot : <strong>isolée, initiale, médiane ou finale</strong>.</p>
<h3>Les lettres qui ne se lient pas à gauche</h3>
<p>Six lettres se rattachent à la lettre qui les précède mais jamais à celle qui les suit : <strong>ا</strong> (alif), <strong>د</strong> (dāl), <strong>ذ</strong> (dhāl), <strong>ر</strong> (rā'), <strong>ز</strong> (zāy) et <strong>و</strong> (wāw). Après elles, la lettre suivante prend sa forme initiale.</p>
<h3>Des sons nouveaux</h3>
<p>Certains sons n'existent pas en français : <strong>ع</strong> (ʿayn, son guttural), <strong>ح</strong> (ḥā', h expiré fort), <strong>خ</strong> (khā', comme la jota espagnole), <strong>غ</strong> (ghayn, proche d'un r grasseyé) et <strong>ق</strong> (qāf, k articulé au fond de la gorge). Écoutez et répétez chaque son.</p>`,
          },
          {
            title: "Voyelles et signes de prononciation",
            html: `<h3>Des voyelles qui s'écrivent peu</h3>
<p>Dans la plupart des textes, on n'écrit que les consonnes et les voyelles longues. Le lecteur déduit les voyelles brèves grâce à sa connaissance de la langue. Dans les ouvrages pour débutants et le Coran, on ajoute des signes.</p>
<h3>Les trois voyelles brèves</h3>
<ul>
<li><strong>Fatha</strong> (un petit trait au-dessus) : son « a ».</li>
<li><strong>Damma</strong> (une petite boucle au-dessus) : son « ou ».</li>
<li><strong>Kasra</strong> (un trait sous la lettre) : son « i ».</li>
</ul>
<h3>Les voyelles longues</h3>
<p>Elles sont notées par des lettres : <strong>ا</strong> pour « â », <strong>و</strong> pour « oû », <strong>ي</strong> pour « î ».</p>
<h3>Autres signes</h3>
<ul>
<li><strong>Sukūn</strong> (petit rond) : indique l'absence de voyelle.</li>
<li><strong>Shadda</strong> : indique le doublement d'une consonne.</li>
</ul>
<p>La durée des voyelles est importante : une voyelle longue dure environ deux fois plus qu'une brève et peut changer le sens d'un mot.</p>`,
          },
        ],
        quiz: [
          sc(
            "Dans quel sens se lit l'arabe ?",
            ["De gauche à droite", "De droite à gauche", "De haut en bas", "Dans les deux sens"],
            1,
          ),
          sc(
            "Combien de lettres compte l'alphabet arabe ?",
            ["18", "24", "28", "36"],
            2,
          ),
          vf(
            "Les voyelles brèves sont généralement écrites dans les textes courants.",
            false,
            "Elles sont omises dans la plupart des textes et notées surtout dans les ouvrages pédagogiques.",
          ),
        ],
      },
      {
        title: "Saluer et se présenter",
        description: "Formules de salutation et phrase nominale.",
        minutes: 95,
        lessons: [
          {
            title: "Les salutations",
            html: `<h3>Les formules à connaître</h3>
<ul>
<li><strong>السلام عليكم</strong> (as-salāmu ʿalaykum) : « que la paix soit sur vous », salutation universelle. On répond <strong>وعليكم السلام</strong> (wa ʿalaykumu s-salām).</li>
<li><strong>مرحباً</strong> (marḥaban) : bonjour, bienvenue.</li>
<li><strong>صباح الخير</strong> (ṣabāḥ al-khayr) : bonjour (le matin). Réponse : <strong>صباح النور</strong> (ṣabāḥ an-nūr).</li>
<li><strong>مساء الخير</strong> (masā' al-khayr) : bonsoir.</li>
<li><strong>مع السلامة</strong> (maʿa s-salāma) : au revoir.</li>
</ul>
<h3>Demander et dire comment on va</h3>
<ul>
<li><strong>كيف حالك؟</strong> (kayfa ḥāluka ?) : comment vas-tu ? (à un homme). À une femme : <em>kayfa ḥāluki ?</em></li>
<li><strong>أنا بخير</strong> (anā bi-khayr) : je vais bien.</li>
<li><strong>شكراً</strong> (shukran) : merci.</li>
<li><strong>اسمي ...</strong> (ismī ...) : je m'appelle...</li>
</ul>
<p>En arabe, la forme de la phrase change selon que l'on s'adresse à un homme ou à une femme. Prenez l'habitude de l'indiquer dès le début.</p>`,
          },
          {
            title: "Pronoms et phrase nominale",
            html: `<h3>Les pronoms personnels</h3>
<ul>
<li><strong>أنا</strong> (anā) : je.</li>
<li><strong>أنتَ</strong> (anta) : tu (masculin) ; <strong>أنتِ</strong> (anti) : tu (féminin).</li>
<li><strong>هو</strong> (huwa) : il ; <strong>هي</strong> (hiya) : elle.</li>
<li><strong>نحن</strong> (naḥnu) : nous.</li>
</ul>
<h3>La phrase nominale</h3>
<p>En arabe, il n'y a pas de verbe « être » au présent. On juxtapose simplement le sujet et son attribut.</p>
<ul>
<li><strong>أنا طالب</strong> (anā ṭālib) : je suis étudiant.</li>
<li><strong>هي طالبة</strong> (hiya ṭāliba) : elle est étudiante.</li>
</ul>
<h3>Le féminin</h3>
<p>La plupart des noms et adjectifs féminins se forment en ajoutant le <em>tā' marbūṭa</em> (<strong>ة</strong>) à la forme masculine, par exemple <em>muʿallim</em> (enseignant) et <em>muʿallima</em> (enseignante).</p>
<p>Cette structure simple vous permet déjà de dire votre métier, votre nationalité et votre état.</p>`,
          },
        ],
        quiz: [
          sc(
            "Que signifie « shukran » ?",
            ["Bonjour", "Merci", "Au revoir", "Pardon"],
            1,
          ),
          sc(
            "Comment dit-on « je suis étudiant » en arabe ?",
            ["Anā ṭālib", "Anā huwa ṭālib", "Hiya ṭālib", "Naḥnu ṭālib"],
            0,
          ),
          vf(
            "En arabe, on utilise un verbe « être » au présent dans une phrase nominale.",
            false,
            "Le sujet et l'attribut se juxtaposent sans verbe.",
          ),
        ],
      },
      {
        title: "Vocabulaire et structure",
        description: "Nombres, article défini et variétés de l'arabe.",
        minutes: 95,
        lessons: [
          {
            title: "Compter de un à dix",
            html: `<h3>Les nombres</h3>
<ul>
<li><strong>1</strong> واحد (wāḥid)</li>
<li><strong>2</strong> اثنان (ithnān)</li>
<li><strong>3</strong> ثلاثة (thalātha)</li>
<li><strong>4</strong> أربعة (arbaʿa)</li>
<li><strong>5</strong> خمسة (khamsa)</li>
<li><strong>6</strong> ستة (sitta)</li>
<li><strong>7</strong> سبعة (sabʿa)</li>
<li><strong>8</strong> ثمانية (thamāniya)</li>
<li><strong>9</strong> تسعة (tisʿa)</li>
<li><strong>10</strong> عشرة (ʿashara)</li>
</ul>
<h3>Les chiffres écrits</h3>
<p>Dans les pays du Maghreb, on utilise généralement les chiffres 0, 1, 2, 3, 4, 5, 6, 7, 8, 9 comme en Europe. Dans de nombreux pays du Machrek, on emploie les chiffres arabes orientaux : ٠ ١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩. Les nombres s'écrivent de gauche à droite, même au milieu d'un texte qui se lit de droite à gauche.</p>
<h3>Demander un prix</h3>
<p><strong>بكم هذا؟</strong> (bikam hādhā ?) : combien coûte ceci ? Vous pouvez ensuite comprendre la réponse grâce aux nombres appris.</p>`,
          },
          {
            title: "L'article défini et les variétés de l'arabe",
            html: `<h3>L'article défini « al- »</h3>
<p>L'arabe n'a pas d'article indéfini. L'article défini est <strong>ال</strong> (al-), collé au nom : <em>kitāb</em> (un livre), <em>al-kitāb</em> (le livre).</p>
<h3>Lettres lunaires et lettres solaires</h3>
<p>Devant certaines consonnes, le « l » de l'article s'assimile et la consonne se prononce doublée. Ce sont les lettres <strong>solaires</strong>.</p>
<ul>
<li>Lettre lunaire : <em>al-qamar</em> (la lune), le « l » se prononce.</li>
<li>Lettre solaire : <em>ash-shams</em> (le soleil), le « l » devient « sh ». On écrit pourtant ال شمس sans changement.</li>
</ul>
<p>Les lettres solaires sont au nombre de quatorze, dont <em>t, th, d, dh, r, z, s, sh, ṣ, ḍ, ṭ, ẓ, l, n</em>.</p>
<h3>Arabe standard et dialectes</h3>
<p>L'<strong>arabe standard moderne</strong> est utilisé dans l'écrit, la presse, l'éducation et les médias. Au quotidien, on parle des <strong>dialectes</strong> (darija au Maroc, dialecte égyptien, levantin, etc.), parfois très différents entre eux. Commencez par le standard, puis choisissez un dialecte selon votre objectif.</p>`,
          },
        ],
        quiz: [
          sc(
            "Quelle est la forme de l'article défini arabe ?",
            ["Ul-", "Al-", "El- seulement", "Il-"],
            1,
          ),
          mc(
            "Parmi ces affirmations sur l'arabe, lesquelles sont exactes ?",
            [
              "Il existe un arabe standard moderne et des dialectes",
              "L'arabe n'a pas d'article indéfini",
              "L'alphabet compte 12 lettres",
              "Le Maghreb utilise souvent les chiffres 0 à 9 comme en Europe",
            ],
            [0, 1, 3],
          ),
          sc(
            "Comment dit-on « dix » en arabe ?",
            ["Sitta", "ʿAshara", "Tisʿa", "Khamsa"],
            1,
          ),
        ],
      },
    ],
    exam: [
      sc(
        "Combien de formes une lettre arabe peut-elle prendre selon sa position ?",
        ["Une seule", "Jusqu'à quatre", "Dix", "Aucune"],
        1,
      ),
      sc(
        "Quelle lettre ne se lie pas à la lettre suivante ?",
        ["ب", "ا", "ك", "م"],
        1,
        "L'alif ne se lie pas à gauche, comme dād, dhāl, rā', zāy et wāw.",
      ),
      mc(
        "Quelles sont des voyelles brèves ?",
        ["Fatha", "Damma", "Kasra", "Shadda"],
        [0, 1, 2],
      ),
      sc(
        "Que répond-on à « as-salāmu ʿalaykum » ?",
        ["Shukran", "Wa ʿalaykumu s-salām", "Ṣabāḥ an-nūr", "Maʿa s-salāma"],
        1,
      ),
      vf(
        "En arabe, on peut dire « Je suis étudiant » sans verbe « être ».",
        true,
      ),
      sc(
        "Quelle lettre sert à former le féminin de nombreux noms ?",
        ["Le tā' marbūṭa", "Le shadda", "Le sukūn", "L'alif seul"],
        0,
      ),
      sc(
        "Dans « ash-shams », que se passe-t-il avec l'article ?",
        ["Le « l » s'assimile à la consonne suivante", "L'article disparaît", "Le mot devient féminin", "Il devient indéfini"],
        0,
      ),
      sc(
        "Quelle variété de l'arabe sert à l'écrit et aux médias ?",
        ["Le dialecte local", "L'arabe standard moderne", "Aucune", "Le latin"],
        1,
      ),
    ],
  },

  // ---------------------------------------------------------------- 9
  {
    title: "Allemand pour débutants",
    subtitle: "Prononcer, se présenter et construire des phrases simples en allemand",
    description:
      "Une introduction progressive à l'allemand : prononciation, salutations, présent des verbes, genres des noms, négation, accusatif, heures et ordre des mots. Chaque notion est illustrée par des phrases utiles dans la vie quotidienne.",
    category: "Langues",
    level: "beginner",
    minutes: 300,
    price: 20500,
    objectives: [
      "Prononcer correctement les sons spécifiques de l'allemand",
      "Se présenter et saluer selon le moment de la journée",
      "Conjuguer sein, haben et les verbes réguliers au présent",
      "Identifier le genre des noms avec der, die, das",
      "Utiliser la négation et l'accusatif de base",
      "Placer le verbe correctement dans une phrase ou une question",
    ],
    requirements: ["Aucun prérequis : cette formation part de zéro"],
    modules: [
      {
        title: "Premiers pas",
        description: "Prononciation, salutations, verbes sein et haben.",
        minutes: 100,
        lessons: [
          {
            title: "Prononciation et salutations",
            html: `<h3>Des sons à connaître</h3>
<ul>
<li><strong>ä, ö, ü</strong> : les trémas (Umlaute) modifient la voyelle. Le <em>ü</em> se prononce comme le « u » français.</li>
<li><strong>ß</strong> : « s » sourd (<em>Straße</em>, la rue).</li>
<li><strong>ch</strong> : son soufflé, après a, o, u (<em>Buch</em>) et plus doux après e, i (<em>ich</em>).</li>
<li><strong>sch</strong> : comme « ch » en français (<em>Schule</em>).</li>
<li><strong>z</strong> : « ts » (<em>Zeit</em>).</li>
<li><strong>w</strong> : « v » (<em>Wasser</em>) ; <strong>v</strong> : le plus souvent « f » (<em>Vater</em>).</li>
</ul>
<h3>Saluer</h3>
<ul>
<li><strong>Hallo</strong> : salut.</li>
<li><strong>Guten Morgen</strong> : bonjour (le matin).</li>
<li><strong>Guten Tag</strong> : bonjour (la journée).</li>
<li><strong>Guten Abend</strong> : bonsoir.</li>
<li><strong>Auf Wiedersehen</strong> / <strong>Tschüss</strong> : au revoir (formel / familier).</li>
</ul>
<h3>Se présenter</h3>
<p><em>Ich heiße Awa. Wie heißen Sie ?</em> (Comment vous appelez-vous ?) ; <em>Wie geht's ?</em> (Comment ça va ?) ; <em>Danke, gut.</em> (Merci, bien.)</p>`,
          },
          {
            title: "Le présent, sein et haben",
            html: `<h3>Les verbes réguliers</h3>
<p>On retire <em>-en</em> de l'infinitif et on ajoute les terminaisons. Exemple avec <em>lernen</em> (apprendre) :</p>
<ul>
<li>ich lern<strong>e</strong></li>
<li>du lern<strong>st</strong></li>
<li>er / sie / es lern<strong>t</strong></li>
<li>wir lern<strong>en</strong></li>
<li>ihr lern<strong>t</strong></li>
<li>sie / Sie lern<strong>en</strong></li>
</ul>
<h3>Sein (être) et haben (avoir)</h3>
<ul>
<li><strong>sein</strong> : ich bin, du bist, er ist, wir sind, ihr seid, sie sind.</li>
<li><strong>haben</strong> : ich habe, du hast, er hat, wir haben, ihr habt, sie haben.</li>
</ul>
<h3>Tutoiement et vouvoiement</h3>
<p>On tutoie avec <em>du</em> (famille, amis, enfants) et on vouvoie avec <em>Sie</em> (avec une majuscule), qui se conjugue comme la troisième personne du pluriel.</p>
<p>Exemples : <em>Ich bin Lehrer.</em> (Je suis enseignant.) <em>Wir haben Zeit.</em> (Nous avons du temps.)</p>`,
          },
        ],
        quiz: [
          sc(
            "Comment dit-on « bonsoir » en allemand ?",
            ["Guten Morgen", "Guten Abend", "Guten Tag", "Tschüss"],
            1,
          ),
          sc(
            "Quelle est la conjugaison correcte de sein à « ich » ?",
            ["ich ist", "ich bin", "ich bist", "ich sind"],
            1,
          ),
          vf(
            "En allemand, « Sie » avec une majuscule désigne la forme de politesse (vouvoiement).",
            true,
          ),
        ],
      },
      {
        title: "Noms, négation et accusatif",
        description: "Genres, pluriel, négation et premier cas.",
        minutes: 100,
        lessons: [
          {
            title: "Les genres et les noms",
            html: `<h3>Trois genres</h3>
<p>L'allemand compte trois genres, marqués par l'article défini :</p>
<ul>
<li><strong>der</strong> : masculin (<em>der Mann</em>, l'homme).</li>
<li><strong>die</strong> : féminin (<em>die Frau</em>, la femme).</li>
<li><strong>das</strong> : neutre (<em>das Kind</em>, l'enfant).</li>
</ul>
<h3>Le pluriel</h3>
<p>Au pluriel, l'article est toujours <strong>die</strong> : <em>die Männer</em>, <em>die Frauen</em>, <em>die Kinder</em>. La formation du pluriel est variable : ajout de <em>-e</em>, <em>-er</em>, <em>-n</em>, <em>-en</em> ou changement de voyelle (tréma). Apprenez donc chaque nom avec son article et son pluriel.</p>
<h3>Les majuscules</h3>
<p>En allemand, <strong>tous les noms prennent une majuscule</strong>, y compris les noms communs : <em>der Tisch</em> (la table), <em>das Buch</em> (le livre).</p>
<h3>Astuces pour retenir le genre</h3>
<ul>
<li>Les noms en <em>-ung</em> sont féminins (<em>die Zeitung</em>, le journal).</li>
<li>Les noms en <em>-chen</em> sont neutres (<em>das Mädchen</em>, la fille).</li>
</ul>`,
          },
          {
            title: "Négation et accusatif",
            html: `<h3>La négation : nicht et kein</h3>
<ul>
<li><strong>nicht</strong> nie un verbe, un adjectif ou un groupe : <em>Ich arbeite nicht.</em> (Je ne travaille pas.)</li>
<li><strong>kein</strong> nie un nom précédé de <em>ein</em> ou sans article : <em>Ich habe kein Auto.</em> (Je n'ai pas de voiture.)</li>
</ul>
<h3>L'accusatif</h3>
<p>Le complément d'objet direct se met à l'accusatif. Seul le <strong>masculin</strong> change à ce cas :</p>
<ul>
<li>der devient <strong>den</strong> : <em>Ich sehe den Mann.</em></li>
<li>ein devient <strong>einen</strong> : <em>Ich habe einen Bruder.</em></li>
<li>kein devient <strong>keinen</strong> : <em>Ich habe keinen Bruder.</em></li>
</ul>
<p>Le féminin, le neutre et le pluriel restent inchangés : <em>Ich habe eine Schwester. Ich habe ein Auto.</em></p>
<h3>Exercice</h3>
<p>Complétez : « Ich kaufe ... Apfel. » (der Apfel est masculin) : on écrit <em>einen Apfel</em>.</p>`,
          },
        ],
        quiz: [
          sc(
            "Quel est l'article défini du pluriel ?",
            ["der", "das", "die", "den"],
            2,
          ),
          sc(
            "Quelle phrase est correcte ?",
            ["Ich habe ein Bruder.", "Ich habe einen Bruder.", "Ich habe eine Bruder.", "Ich habe einem Bruder."],
            1,
            "Bruder est masculin ; à l'accusatif, ein devient einen.",
          ),
          vf(
            "En allemand, tous les noms communs prennent une majuscule.",
            true,
          ),
        ],
      },
      {
        title: "Vie quotidienne",
        description: "Nombres, heure et ordre des mots.",
        minutes: 100,
        lessons: [
          {
            title: "Les nombres et l'heure",
            html: `<h3>Compter de un à dix</h3>
<p><strong>1</strong> eins, <strong>2</strong> zwei, <strong>3</strong> drei, <strong>4</strong> vier, <strong>5</strong> fünf, <strong>6</strong> sechs, <strong>7</strong> sieben, <strong>8</strong> acht, <strong>9</strong> neun, <strong>10</strong> zehn.</p>
<h3>Demander et dire l'heure</h3>
<ul>
<li><strong>Wie spät ist es ?</strong> ou <strong>Wie viel Uhr ist es ?</strong> : quelle heure est-il ?</li>
<li><strong>Es ist drei Uhr.</strong> : il est trois heures.</li>
<li><strong>Es ist halb vier.</strong> : il est trois heures et demie. Attention : <em>halb vier</em> signifie littéralement « la moitié de quatre », c'est-à-dire 3 h 30.</li>
<li><strong>Es ist Viertel nach drei.</strong> : trois heures et quart.</li>
<li><strong>Es ist Viertel vor vier.</strong> : quatre heures moins le quart.</li>
</ul>
<h3>Les jours de la semaine</h3>
<p>Montag, Dienstag, Mittwoch, Donnerstag, Freitag, Samstag, Sonntag. Tous sont masculins : <em>am Montag</em> (lundi). Notez que les noms de jours prennent une majuscule.</p>
<p>Pour dire « à quelle heure ? », on emploie <em>um</em> : <em>Um acht Uhr.</em> (à huit heures).</p>`,
          },
          {
            title: "L'ordre des mots",
            html: `<h3>Le verbe en deuxième position</h3>
<p>Dans une phrase déclarative, le verbe conjugué occupe toujours la <strong>deuxième place</strong>, même si une autre information ouvre la phrase.</p>
<ul>
<li><em>Ich lerne heute Deutsch.</em> (J'apprends l'allemand aujourd'hui.)</li>
<li><em>Heute lerne ich Deutsch.</em> (Aujourd'hui, j'apprends l'allemand.) Le sujet passe après le verbe.</li>
</ul>
<h3>Les questions fermées</h3>
<p>La question à laquelle on répond par oui ou non place le verbe en <strong>première position</strong> : <em>Sprichst du Deutsch ?</em> (Parles-tu allemand ?)</p>
<h3>Les questions ouvertes</h3>
<p>Le mot interrogatif ouvre la phrase, suivi du verbe :</p>
<ul>
<li><strong>Wer</strong> : qui ? <em>Wer ist das ?</em></li>
<li><strong>Was</strong> : quoi ? <em>Was machst du ?</em></li>
<li><strong>Wo</strong> : où ? <em>Wo wohnst du ?</em></li>
<li><strong>Wann</strong> : quand ? <em>Wann kommst du ?</em></li>
<li><strong>Wie</strong> : comment ? <em>Wie heißt du ?</em></li>
</ul>
<p>Cette règle du verbe en deuxième position est l'une des plus importantes de la grammaire allemande.</p>`,
          },
        ],
        quiz: [
          sc(
            "Que signifie « Es ist halb vier » ?",
            ["Il est 4 h 30", "Il est 3 h 30", "Il est 4 h", "Il est 3 h"],
            1,
          ),
          sc(
            "Dans une phrase déclarative allemande, où se place le verbe conjugué ?",
            ["En première position", "En deuxième position", "En dernière position uniquement", "N'importe où"],
            1,
          ),
          mc(
            "Quels mots sont des mots interrogatifs allemands ?",
            ["Wer", "Wo", "Wann", "Heute"],
            [0, 1, 2],
          ),
        ],
      },
    ],
    exam: [
      sc(
        "Comment se prononce le « z » allemand ?",
        ["Comme « z » français", "Comme « ts »", "Comme « k »", "Il est muet"],
        1,
      ),
      sc(
        "Quelle est la conjugaison de haben à « du » ?",
        ["du habe", "du hast", "du hat", "du haben"],
        1,
      ),
      mc(
        "Quelles phrases sont grammaticalement correctes ?",
        [
          "Ich habe einen Bruder.",
          "Ich habe eine Schwester.",
          "Ich habe ein Auto.",
          "Ich habe ein Bruder.",
        ],
        [0, 1, 2],
      ),
      sc(
        "Quel article accompagne « Mädchen » ?",
        ["der", "die", "das", "den"],
        2,
        "Les noms en -chen sont neutres.",
      ),
      vf(
        "Seul le masculin change de forme à l'accusatif (der devient den).",
        true,
      ),
      sc(
        "Quelle phrase est correcte ?",
        ["Ich habe nicht Auto.", "Ich habe kein Auto.", "Ich habe nein Auto.", "Ich nicht habe Auto."],
        1,
      ),
      sc(
        "Comment dit-on « quelle heure est-il ? » ?",
        ["Wie alt bist du ?", "Wie spät ist es ?", "Wo wohnst du ?", "Was machst du ?"],
        1,
      ),
      sc(
        "Quelle phrase respecte la règle du verbe en deuxième position ?",
        ["Heute ich lerne Deutsch.", "Heute lerne ich Deutsch.", "Lerne heute ich Deutsch.", "Ich heute lerne Deutsch."],
        1,
      ),
    ],
  },

  // ---------------------------------------------------------------- 10
  {
    title: "Communication interculturelle : travailler avec des cultures différentes",
    subtitle: "Comprendre les différences culturelles pour éviter les malentendus et collaborer efficacement",
    description:
      "Explorez les grands modèles d'analyse des cultures (contexte, hiérarchie, rapport au temps), apprenez à communiquer au sein d'équipes internationales et à désamorcer les malentendus. Une formation de réflexion et de pratique pour les équipes multiculturelles.",
    category: "Expression et rédaction",
    level: "advanced",
    minutes: 240,
    price: 9000,
    objectives: [
      "Distinguer une généralisation culturelle d'un stéréotype",
      "Situer des cultures sur l'axe contexte fort / contexte faible",
      "Décrire les dimensions de Hofstede et leurs implications au travail",
      "Comparer les rapports au temps monochrone et polychrone",
      "Adapter sa communication dans une équipe internationale",
      "Analyser un malentendu avec la méthode Décrire, Interpréter, Évaluer",
    ],
    requirements: [
      "Une expérience professionnelle dans un contexte diversifié est utile",
      "Une curiosité pour les autres façons de travailler",
    ],
    modules: [
      {
        title: "Comprendre la culture",
        description: "Ce qu'est la culture, et comment les cultures diffèrent dans la communication.",
        minutes: 80,
        lessons: [
          {
            title: "L'iceberg culturel et les stéréotypes",
            html: `<h3>La culture comme un iceberg</h3>
<p>On compare souvent la culture à un iceberg. La partie visible regroupe les éléments observables : langue, cuisine, vêtements, fêtes. La partie immergée, bien plus vaste, contient les valeurs, les croyances et les normes implicites : rapport à l'autorité, au temps, à la famille, à l'honneur.</p>
<h3>Pourquoi les malentendus ?</h3>
<p>La plupart des conflits interculturels viennent de la partie cachée. Deux personnes de bonne volonté interprètent le même comportement différemment, parce qu'elles ne partagent pas les mêmes normes.</p>
<h3>Généralisation ou stéréotype ?</h3>
<ul>
<li>Une <strong>généralisation culturelle</strong> décrit une tendance moyenne d'un groupe. Elle sert d'hypothèse de départ, qu'on vérifie.</li>
<li>Un <strong>stéréotype</strong> est une croyance figée, appliquée à tous les individus sans nuance.</li>
</ul>
<p>Chaque personne est aussi influencée par sa génération, sa profession, sa région et son histoire. Les modèles aident à comprendre, ils ne prédisent pas un individu.</p>`,
          },
          {
            title: "Contexte fort et contexte faible",
            html: `<h3>Le modèle d'Edward T. Hall</h3>
<p>L'anthropologue Edward T. Hall a distingué les cultures selon la manière dont le sens est transmis.</p>
<h3>Cultures à contexte faible</h3>
<p>Le message est explicite : on dit ce que l'on veut dire. La clarté, la précision et l'écrit comptent. Exemples souvent cités : l'Allemagne, les pays scandinaves, les États-Unis.</p>
<h3>Cultures à contexte fort</h3>
<p>Une grande partie du sens est implicite : ton de la voix, silence, relation, situation. On évite le refus direct pour préserver l'harmonie. Exemples souvent cités : le Japon, de nombreux pays arabes, asiatiques et africains.</p>
<h3>Conséquences au travail</h3>
<ul>
<li>Un « oui » peut signifier « j'ai compris » plutôt que « je suis d'accord ».</li>
<li>Un silence peut être de la réflexion, de la politesse ou un désaccord discret.</li>
<li>Dans un contexte fort, on construit d'abord la relation avant de parler affaires.</li>
</ul>
<p>Ces cultures se situent sur un continuum, et chaque pays contient des variations.</p>`,
          },
        ],
        quiz: [
          sc(
            "Que contient la partie immergée de l'iceberg culturel ?",
            ["Les vêtements", "Les valeurs et les normes implicites", "Les plats", "Les monuments"],
            1,
          ),
          sc(
            "Dans une culture à contexte fort, comment le sens est-il transmis ?",
            ["Uniquement par écrit", "Beaucoup par l'implicite, le ton et la relation", "Jamais", "Par des contrats seuls"],
            1,
          ),
          vf(
            "Un stéréotype est une généralisation que l'on vérifie et nuance.",
            false,
            "Le stéréotype est figé ; c'est la généralisation culturelle qui sert d'hypothèse à vérifier.",
          ),
        ],
      },
      {
        title: "Dimensions et rapport au temps",
        description: "Les travaux de Hofstede, de Hall et d'Erin Meyer.",
        minutes: 80,
        lessons: [
          {
            title: "Les dimensions de Hofstede",
            html: `<h3>Un modèle issu d'une grande enquête</h3>
<p>Le chercheur néerlandais Geert Hofstede a analysé des valeurs liées au travail dans de nombreux pays. Son modèle décrit plusieurs dimensions, dont les suivantes.</p>
<ul>
<li><strong>La distance hiérarchique</strong> : le degré d'acceptation d'une répartition inégale du pouvoir. Une distance forte suppose le respect de l'autorité ; une distance faible favorise un management plus participatif.</li>
<li><strong>L'individualisme et le collectivisme</strong> : priorité aux objectifs personnels ou à ceux du groupe.</li>
<li><strong>Le contrôle de l'incertitude</strong> : tolérance à l'ambiguïté et aux changements.</li>
<li><strong>La masculinité et la féminité</strong> : importance donnée à la compétition et à la réussite, ou à la coopération et à la qualité de vie.</li>
<li><strong>L'orientation à long terme</strong> et l'indulgence, ajoutées ensuite.</li>
</ul>
<h3>Application</h3>
<p>Un manager d'une culture à faible distance hiérarchique qui demande « qu'en pensez-vous ? » peut déconcerter une équipe habituée à recevoir des directives claires. Il vaut mieux expliciter ses attentes et créer un espace sûr pour l'expression.</p>`,
          },
          {
            title: "Le rapport au temps",
            html: `<h3>Monochrone ou polychrone</h3>
<p>Edward T. Hall a aussi décrit deux rapports au temps.</p>
<h3>Le temps monochrone</h3>
<p>On fait une chose à la fois, on respecte les horaires, le temps est une ressource que l'on planifie et que l'on ne gaspille pas. Retard et interruptions sont mal perçus. Exemples souvent cités : l'Allemagne, la Suisse, les pays nordiques.</p>
<h3>Le temps polychrone</h3>
<p>On mène plusieurs activités en parallèle, la relation passe avant le calendrier, les horaires sont des repères souples. Les interruptions sont normales : accueillir une personne qui passe est une marque de respect. Exemples souvent cités : de nombreux pays d'Afrique, d'Amérique latine et du Moyen-Orient.</p>
<h3>Dans la pratique</h3>
<ul>
<li>Clarifiez les attentes : <em>Cette réunion commence-t-elle strictement à 9 h ?</em></li>
<li>Distinguez une échéance ferme d'une date indicative.</li>
<li>Évitez de juger un retard comme un manque de respect sans connaître le contexte.</li>
</ul>
<p>Erin Meyer, dans <em>The Culture Map</em>, propose huit échelles (communiquer, évaluer, convaincre, diriger, décider, faire confiance, désaccord, planifier) pour situer les cultures les unes par rapport aux autres.</p>`,
          },
        ],
        quiz: [
          sc(
            "Quelle dimension de Hofstede mesure l'acceptation d'une répartition inégale du pouvoir ?",
            ["Le contrôle de l'incertitude", "La distance hiérarchique", "L'indulgence", "L'orientation à long terme"],
            1,
          ),
          sc(
            "Quel rapport au temps place la relation avant le calendrier ?",
            ["Monochrone", "Polychrone", "Aucun", "Les deux à égalité toujours"],
            1,
          ),
          vf(
            "Le temps monochrone consiste à faire plusieurs choses en parallèle.",
            false,
            "C'est le temps polychrone ; le monochrone fait une chose à la fois.",
          ),
        ],
      },
      {
        title: "Agir en contexte multiculturel",
        description: "Communiquer en équipe internationale et analyser les malentendus.",
        minutes: 80,
        lessons: [
          {
            title: "Communiquer dans une équipe internationale",
            html: `<h3>Des pratiques simples et efficaces</h3>
<p>Dans une équipe où l'on parle souvent une langue qui n'est pas la langue maternelle de tous, quelques habitudes évitent beaucoup de malentendus.</p>
<ul>
<li><strong>Parler clairement</strong> : phrases courtes, rythme modéré, mots simples.</li>
<li><strong>Éviter les idiomes et l'humour local</strong> qui se traduisent mal (<em>« mettre les pieds dans le plat »</em>).</li>
<li><strong>Reformuler et vérifier</strong> : <em>Pour être sûr de bien se comprendre, je résume...</em></li>
<li><strong>Confirmer par écrit</strong> les décisions et les actions : l'écrit laisse du temps à ceux qui travaillent dans une langue étrangère.</li>
<li><strong>Donner la parole</strong> : ne pas laisser les plus à l'aise à l'oral monopoliser la réunion.</li>
</ul>
<h3>Attention au feedback</h3>
<p>Dans certaines cultures, la critique est directe et précise ; dans d'autres, elle est adoucie ou donnée en privé. Un feedback perçu comme humiliant peut bloquer la collaboration. Informez-vous sur les préférences et demandez comment chacun souhaite recevoir ses retours.</p>
<h3>Les réunions à distance</h3>
<p>Tenez compte des fuseaux horaires et alternez les horaires pour répartir l'effort.</p>`,
          },
          {
            title: "Désamorcer un malentendu",
            html: `<h3>La méthode Décrire, Interpréter, Évaluer</h3>
<p>Face à un comportement qui nous surprend, nous évaluons trop vite : <em>« Il est impoli. »</em> La méthode DIE, issue des travaux de Milton Bennett, ralentit ce réflexe en trois étapes.</p>
<ol>
<li><strong>Décrire</strong> les faits observables, sans jugement : <em>Il n'a rien dit pendant la réunion.</em></li>
<li><strong>Interpréter</strong> en produisant plusieurs hypothèses : il est en désaccord ? Il réfléchit ? Il juge poli de ne pas contredire devant le chef ? Il ne maîtrise pas la langue ?</li>
<li><strong>Évaluer</strong> seulement après avoir vérifié, en posant des questions ouvertes.</li>
</ol>
<h3>Cultiver l'intelligence culturelle</h3>
<ul>
<li><strong>Curiosité</strong> : poser des questions sincères.</li>
<li><strong>Humilité</strong> : accepter que sa manière de faire n'est pas la seule.</li>
<li><strong>Flexibilité</strong> : adapter son style sans renoncer à ses valeurs.</li>
</ul>
<p>Après un malentendu, parlez-en calmement, sans chercher de coupable : <em>« J'ai l'impression que nous n'avons pas compris la même chose, pouvons-nous clarifier ? »</em></p>`,
          },
        ],
        quiz: [
          sc(
            "Que signifie la lettre D de la méthode DIE ?",
            ["Décider", "Décrire", "Dénoncer", "Déléguer"],
            1,
          ),
          mc(
            "Quelles pratiques facilitent la communication internationale ?",
            [
              "Éviter les idiomes",
              "Reformuler pour vérifier la compréhension",
              "Confirmer les décisions par écrit",
              "Parler le plus vite possible",
            ],
            [0, 1, 2],
          ),
          vf(
            "Devant un silence en réunion, il faut conclure immédiatement que la personne est en désaccord.",
            false,
            "Un silence peut avoir plusieurs significations ; il faut vérifier avant d'évaluer.",
          ),
        ],
      },
    ],
    exam: [
      sc(
        "Que représente la partie visible de l'iceberg culturel ?",
        ["Les valeurs profondes", "Les éléments observables comme la langue et la cuisine", "Les normes implicites", "Les croyances"],
        1,
      ),
      sc(
        "Selon Hall, quel type de culture privilégie le message explicite ?",
        ["Contexte faible", "Contexte fort", "Aucune", "Toutes de la même façon"],
        0,
      ),
      mc(
        "Quelles dimensions appartiennent au modèle de Hofstede ?",
        [
          "La distance hiérarchique",
          "L'individualisme et le collectivisme",
          "Le contrôle de l'incertitude",
          "Le nombre de langues parlées",
        ],
        [0, 1, 2],
      ),
      sc(
        "Dans une culture polychrone, comment sont perçus les horaires ?",
        ["Comme des repères souples", "Comme des lois strictes", "Comme interdits dans tous les cas", "Comme interdits"],
        0,
      ),
      vf(
        "Une généralisation culturelle décrit une tendance et ne prédit pas le comportement de chaque individu.",
        true,
      ),
      sc(
        "Quelle étape de la méthode DIE vient en dernier ?",
        ["Décrire", "Interpréter", "Évaluer", "Aucune"],
        2,
      ),
      sc(
        "Pourquoi confirmer les décisions par écrit dans une équipe internationale ?",
        [
          "Pour laisser du temps à ceux qui travaillent dans une langue étrangère",
          "Pour éviter de parler",
          "Pour remplacer toute réunion",
          "Pour cacher des informations",
        ],
        0,
      ),
      mc(
        "Quelles qualités composent l'intelligence culturelle citée dans la formation ?",
        ["Curiosité", "Humilité", "Flexibilité", "Entêtement"],
        [0, 1, 2],
      ),
    ],
  },
];
