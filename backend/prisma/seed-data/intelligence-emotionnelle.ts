import { vf, type SeedCourse } from "./types";

export const INTELLIGENCE_EMOTIONNELLE: SeedCourse = {
  title: "Intelligence émotionnelle au travail",
  subtitle:
    "Mieux comprendre ses émotions, se maîtriser et construire des relations professionnelles solides",
  description:
    "Une formation pour développer les compétences émotionnelles qui font la différence en entreprise. Vous y apprendrez à identifier vos émotions, à garder la maîtrise de vous-même sous pression et à mieux comprendre celles des autres. Chaque module propose des méthodes concrètes à appliquer dans vos échanges quotidiens avec vos collègues, votre hiérarchie et vos clients.",
  category: "Soft skills",
  level: "intermediate",
  minutes: 225,
  modules: [
    {
      title: "Conscience de soi et émotions",
      description:
        "Comprendre ce qu'est l'intelligence émotionnelle, reconnaître ses émotions et identifier ses déclencheurs.",
      minutes: 70,
      lessons: [
        {
          title: "Qu'est-ce que l'intelligence émotionnelle ?",
          html: `<h3>Une définition</h3>
<p>L'intelligence émotionnelle est la capacité à percevoir, comprendre et gérer ses propres émotions ainsi que celles des autres. Le terme a été formalisé par les psychologues Peter Salovey et John Mayer en 1990, puis popularisé par Daniel Goleman dans les années 1990.</p>
<h3>Les cinq composantes selon Goleman</h3>
<ol>
<li><strong>La conscience de soi</strong> : reconnaître ses émotions et leur influence.</li>
<li><strong>La maîtrise de soi</strong> : réguler ses réactions et ses impulsions.</li>
<li><strong>La motivation</strong> : se mobiliser pour des objectifs au-delà de la récompense immédiate.</li>
<li><strong>L'empathie</strong> : comprendre les émotions des autres.</li>
<li><strong>Les compétences sociales</strong> : communiquer, influencer, gérer les relations.</li>
</ol>
<h3>Pourquoi cela compte au travail</h3>
<p>Contrairement au quotient intellectuel, largement stable, les compétences émotionnelles peuvent se développer par la pratique. Elles améliorent la communication, la gestion des conflits et le travail d'équipe.</p>
<p><strong>À retenir :</strong> l'intelligence émotionnelle n'est pas de supprimer ses émotions, mais de savoir les utiliser avec discernement.</p>`,
        },
        {
          title: "Identifier et nommer ses émotions",
          html: `<h3>Mettre des mots sur ce que l'on ressent</h3>
<p>On ne peut gérer que ce que l'on a identifié. Nommer précisément une émotion, par exemple « frustré » plutôt que « mal », aide déjà à en réduire l'intensité.</p>
<h3>Les émotions de base</h3>
<p>Le psychologue Paul Ekman a identifié six émotions universelles : la joie, la tristesse, la colère, la peur, la surprise et le dégoût. Toutes les nuances émotionnelles s'en dérivent.</p>
<h3>Le rôle de chaque émotion</h3>
<ul>
<li><strong>La peur</strong> signale un danger ou une incertitude.</li>
<li><strong>La colère</strong> signale une injustice ou une limite franchie.</li>
<li><strong>La tristesse</strong> signale une perte ou un besoin de soutien.</li>
<li><strong>La joie</strong> signale que le besoin est satisfait.</li>
</ul>
<h3>Un exercice simple</h3>
<ol>
<li>Observez ce que vous ressentez dans le corps (gorge serrée, chaleur, tension).</li>
<li>Nommez l'émotion le plus précisément possible.</li>
<li>Demandez-vous quel besoin elle exprime.</li>
</ol>
<p>Aucune émotion n'est bonne ou mauvaise : seul le comportement qui en découle peut l'être.</p>`,
        },
        {
          title: "Reconnaître ses déclencheurs et ses biais",
          html: `<h3>Ce qui nous fait réagir</h3>
<p>Un déclencheur est une situation, un mot ou un comportement qui provoque une réaction émotionnelle forte. Il est souvent lié à une expérience passée ou à une valeur personnelle.</p>
<h3>Les déclencheurs fréquents au travail</h3>
<ul>
<li>Une critique perçue comme injuste.</li>
<li>Un manque de reconnaissance.</li>
<li>Une surcharge ou une urgence imposée.</li>
<li>Être interrompu ou ignoré en réunion.</li>
</ul>
<h3>Le détournement émotionnel</h3>
<p>Goleman parle de « détournement amygdalien » : face à une menace perçue, l'amygdale, structure cérébrale impliquée dans la peur, peut déclencher une réaction impulsive avant que la réflexion n'intervienne.</p>
<h3>Mieux se connaître</h3>
<ol>
<li>Tenez un court journal de vos réactions fortes : situation, émotion, comportement.</li>
<li>Repérez les schémas récurrents.</li>
<li>Demandez un retour sincère à un collègue de confiance sur la façon dont vous êtes perçu.</li>
</ol>
<p><strong>À retenir :</strong> connaître ses déclencheurs permet de les anticiper.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Qui a popularisé l'intelligence émotionnelle auprès du grand public ?",
          options: [
            { label: "Sigmund Freud" },
            { label: "Daniel Goleman", correct: true },
            { label: "Frederick Taylor" },
            { label: "Henri Fayol" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement:
            "Quelles sont des composantes de l'intelligence émotionnelle selon Goleman ? (plusieurs réponses)",
          options: [
            { label: "La conscience de soi", correct: true },
            { label: "L'empathie", correct: true },
            { label: "La puissance physique" },
            { label: "Les compétences sociales", correct: true },
          ],
        },
        {
          statement: "Combien d'émotions universelles Paul Ekman a-t-il identifiées ?",
          options: [
            { label: "Deux" },
            { label: "Quatre" },
            { label: "Huit" },
            { label: "Six", correct: true },
          ],
        },
        vf("Nommer précisément une émotion aide à en réduire l'intensité.", true),
      ],
    },
    {
      title: "Maîtrise de soi et gestion du stress émotionnel",
      description: "Réguler ses réactions, gérer le stress et garder son sang-froid sous pression.",
      minutes: 80,
      lessons: [
        {
          title: "Réguler ses réactions",
          html: `<h3>Entre le stimulus et la réaction</h3>
<p>La maîtrise de soi ne consiste pas à étouffer ses émotions, mais à choisir son comportement. Il existe un espace entre ce qui nous arrive et la façon dont nous réagissons : c'est là que l'on peut agir.</p>
<h3>Des techniques de régulation</h3>
<ol>
<li><strong>Faire une pause</strong> : quelques secondes de silence ou quitter la pièce avant de répondre.</li>
<li><strong>Respirer</strong> lentement par le ventre : cela apaise le système nerveux.</li>
<li><strong>Prendre du recul</strong> : se demander si l'incident aura encore de l'importance dans une semaine.</li>
<li><strong>Différer la réponse</strong> : relire un message agacé et attendre avant de l'envoyer.</li>
</ol>
<h3>La réévaluation cognitive</h3>
<p>Selon les travaux du psychologue James Gross, réinterpréter une situation (« il est peut-être débordé » plutôt que « il me méprise ») est une stratégie de régulation plus efficace à long terme que la suppression des émotions.</p>
<p><strong>À retenir :</strong> ce que l'on supprime revient souvent plus fort, ce que l'on régule s'apaise.</p>`,
        },
        {
          title: "Le stress et ses effets émotionnels",
          html: `<h3>Comprendre le stress</h3>
<p>Le stress est la réponse de l'organisme face à une exigence perçue comme dépassant ses ressources. Un stress modéré peut stimuler, mais un stress prolongé épuise et altère le jugement.</p>
<h3>Les signes à repérer</h3>
<ul>
<li><strong>Physiques</strong> : tensions, fatigue, troubles du sommeil, maux de tête.</li>
<li><strong>Émotionnels</strong> : irritabilité, anxiété, sentiment de débordement.</li>
<li><strong>Comportementaux</strong> : isolement, procrastination, erreurs d'inattention.</li>
</ul>
<h3>Des leviers concrets</h3>
<ol>
<li>La <strong>cohérence cardiaque</strong> : respirer à un rythme d'environ six respirations par minute, pendant cinq minutes, aide à se détendre.</li>
<li>Planifier ses priorités et apprendre à dire non.</li>
<li>Prendre de vraies pauses et préserver son sommeil.</li>
<li>Pratiquer une activité physique régulière.</li>
<li>Parler à un proche, à son manager ou à un professionnel quand la charge devient trop lourde.</li>
</ol>
<p>Demander de l'aide n'est pas un signe de faiblesse, c'est une compétence.</p>`,
        },
        {
          title: "Garder son sang-froid dans les situations difficiles",
          html: `<h3>Réagir à la critique et à la tension</h3>
<p>Les situations difficiles, comme un reproche, un désaccord vif ou une urgence, sont celles où la maîtrise de soi est la plus testée.</p>
<h3>Recevoir une critique</h3>
<ol>
<li>Écoutez jusqu'au bout sans vous justifier.</li>
<li>Reformulez pour vérifier que vous avez bien compris.</li>
<li>Séparez la critique du comportement de celle de votre valeur personnelle.</li>
<li>Remerciez, puis prenez le temps d'y réfléchir avant de répondre si nécessaire.</li>
</ol>
<h3>Exprimer un désaccord calmement</h3>
<ul>
<li>Parlez de faits plutôt que de jugements sur la personne.</li>
<li>Utilisez le « je » : « Je me sens mal à l'aise quand les délais changent sans prévenir » plutôt que « Tu ne respectes jamais rien ».</li>
<li>Choisissez le bon moment, jamais à chaud devant témoins.</li>
</ul>
<blockquote>Répondre au lieu de réagir : la différence tient souvent à quelques secondes de recul.</blockquote>
<p>Après un incident, prenez le temps d'analyser ce qui s'est passé pour mieux faire la fois suivante.</p>`,
        },
      ],
      quiz: [
        {
          statement: "Quelle est la meilleure première réaction face à un message qui vous agace ?",
          options: [
            { label: "Répondre immédiatement sur le même ton" },
            { label: "Transférer le message à toute l'équipe" },
            { label: "Faire une pause avant de répondre", correct: true },
            { label: "Ignorer définitivement l'expéditeur" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Quels sont des signes possibles de stress prolongé ? (plusieurs réponses)",
          options: [
            { label: "Troubles du sommeil", correct: true },
            { label: "Irritabilité", correct: true },
            { label: "Augmentation durable de l'énergie et de la concentration" },
            { label: "Erreurs d'inattention", correct: true },
          ],
        },
        {
          statement: "En quoi consiste la réévaluation cognitive ?",
          options: [
            { label: "Réinterpréter une situation sous un autre angle", correct: true },
            { label: "Refuser de penser à la situation" },
            { label: "Reporter la faute sur autrui" },
            { label: "Supprimer toute émotion" },
          ],
          explanation: "Par exemple : « il est peut-être débordé » plutôt que « il me méprise ».",
        },
        vf(
          "Maîtriser ses émotions signifie les supprimer complètement.",
          false,
          "Il s'agit de choisir son comportement, pas de nier ce que l'on ressent.",
        ),
      ],
    },
    {
      title: "Empathie et relations professionnelles",
      description:
        "Comprendre les émotions des autres, écouter activement et communiquer de façon constructive.",
      minutes: 75,
      lessons: [
        {
          title: "Développer son empathie",
          html: `<h3>Comprendre sans forcément approuver</h3>
<p>L'empathie est la capacité à comprendre ce que ressent une autre personne et son point de vue. Elle ne signifie pas être d'accord avec elle, ni la plaindre.</p>
<h3>Trois formes d'empathie</h3>
<ul>
<li><strong>Cognitive</strong> : comprendre intellectuellement la perspective de l'autre.</li>
<li><strong>Émotionnelle</strong> : ressentir en partie ce que l'autre ressent.</li>
<li><strong>Compassionnelle</strong> : être motivé à aider.</li>
</ul>
<h3>Comment la développer</h3>
<ol>
<li>Observez les signaux non verbaux : expression du visage, ton de la voix, posture.</li>
<li>Posez des questions ouvertes sur ce que vit l'autre.</li>
<li>Mettez-vous à sa place : quelles contraintes, quelles pressions subit-il ?</li>
<li>Évitez de juger trop vite.</li>
</ol>
<h3>Les limites à connaître</h3>
<p>Une empathie émotionnelle excessive peut conduire à l'épuisement. Garder une certaine distance permet de rester disponible sans se laisser submerger.</p>
<p><strong>À retenir :</strong> l'empathie se travaille par l'attention portée à l'autre.</p>`,
        },
        {
          title: "L'écoute active",
          html: `<h3>Écouter pour comprendre</h3>
<p>La plupart des gens écoutent pour répondre. L'écoute active consiste à écouter pour comprendre, en montrant à l'interlocuteur qu'il est entendu.</p>
<h3>Les techniques de l'écoute active</h3>
<ol>
<li><strong>Être pleinement présent</strong> : posez le téléphone, regardez la personne.</li>
<li><strong>Laisser des silences</strong> : ils permettent à l'autre de formuler sa pensée.</li>
<li><strong>Reformuler</strong> : « Si je comprends bien, tu es inquiet à cause du nouveau délai ».</li>
<li><strong>Poser des questions ouvertes</strong> : « Qu'est-ce qui t'inquiète le plus ? »</li>
<li><strong>Refléter l'émotion</strong> : « Tu sembles frustré ».</li>
</ol>
<h3>Ce qui bloque l'écoute</h3>
<ul>
<li>Couper la parole.</li>
<li>Donner des conseils non sollicités.</li>
<li>Penser à sa réponse pendant que l'autre parle.</li>
<li>Minimiser : « Ce n'est pas grave ».</li>
</ul>
<p>Écouter vraiment est souvent plus utile qu'apporter immédiatement une solution.</p>`,
        },
        {
          title: "Communiquer et gérer les conflits avec intelligence émotionnelle",
          html: `<h3>La communication non violente</h3>
<p>Développée par le psychologue Marshall Rosenberg, la communication non violente (CNV) propose quatre étapes pour s'exprimer sans agresser :</p>
<ol>
<li><strong>Observation</strong> : décrire les faits sans les juger.</li>
<li><strong>Sentiment</strong> : dire ce que l'on ressent.</li>
<li><strong>Besoin</strong> : exprimer le besoin qui se cache derrière ce sentiment.</li>
<li><strong>Demande</strong> : formuler une demande claire, concrète et réalisable.</li>
</ol>
<blockquote>« Quand la réunion a démarré sans moi (observation), j'ai été contrarié (sentiment), car j'ai besoin d'être informé (besoin). Peux-tu me prévenir à l'avenir ? (demande) »</blockquote>
<h3>Aborder un conflit</h3>
<ul>
<li>Chercher les besoins de chacun plutôt que désigner un coupable.</li>
<li>Reconnaître sa part de responsabilité.</li>
<li>Viser une solution gagnant-gagnant.</li>
</ul>
<p>Un conflit géré avec respect peut renforcer une relation de travail : il clarifie les attentes et la confiance.</p>`,
        },
      ],
      quiz: [
        {
          statement: "L'empathie cognitive consiste à :",
          options: [
            { label: "Ressentir exactement la même émotion que l'autre" },
            { label: "Comprendre intellectuellement la perspective de l'autre", correct: true },
            { label: "Donner systématiquement raison à l'autre" },
            { label: "Éviter toute émotion" },
          ],
        },
        {
          kind: "MULTIPLE_CHOICE",
          statement: "Quelles pratiques relèvent de l'écoute active ? (plusieurs réponses)",
          options: [
            { label: "Reformuler les propos de l'autre", correct: true },
            { label: "Couper la parole pour aller plus vite" },
            { label: "Poser des questions ouvertes", correct: true },
            { label: "Laisser des silences", correct: true },
          ],
        },
        {
          statement: "Quelle est la bonne séquence des étapes de la CNV ?",
          options: [
            { label: "Demande, besoin, sentiment, observation" },
            { label: "Sentiment, demande, observation, besoin" },
            { label: "Observation, sentiment, besoin, demande", correct: true },
            { label: "Besoin, observation, demande, sentiment" },
          ],
        },
        vf(
          "Être empathique oblige à être d'accord avec l'autre personne.",
          false,
          "On peut comprendre le point de vue de l'autre sans l'approuver.",
        ),
      ],
    },
  ],
  exam: [
    {
      statement: "Qu'est-ce que l'intelligence émotionnelle ?",
      options: [
        { label: "Un test de quotient intellectuel" },
        { label: "La capacité à supprimer toutes ses émotions" },
        { label: "Un style de management autoritaire" },
        {
          label: "La capacité à percevoir, comprendre et gérer ses émotions et celles des autres",
          correct: true,
        },
      ],
    },
    {
      kind: "MULTIPLE_CHOICE",
      statement:
        "Quelles émotions font partie des six émotions universelles d'Ekman ? (plusieurs réponses)",
      options: [
        { label: "La joie", correct: true },
        { label: "La colère", correct: true },
        { label: "L'ennui" },
        { label: "Le dégoût", correct: true },
      ],
    },
    vf("Connaître ses déclencheurs émotionnels permet de mieux les anticiper.", true),
    {
      statement: "Que désigne le « détournement amygdalien » ?",
      options: [
        {
          label: "Une réaction impulsive déclenchée avant la réflexion face à une menace perçue",
          correct: true,
        },
        { label: "Une technique de relaxation" },
        { label: "Une méthode de communication" },
        { label: "Une maladie du sommeil" },
      ],
    },
    {
      statement:
        "Quelle technique de respiration vise environ six respirations par minute pendant cinq minutes ?",
      options: [
        { label: "L'apnée prolongée" },
        { label: "La cohérence cardiaque", correct: true },
        { label: "L'hyperventilation" },
        { label: "La respiration thoracique rapide" },
      ],
    },
    {
      kind: "MULTIPLE_CHOICE",
      statement: "Quelles stratégies aident à garder la maîtrise de soi ? (plusieurs réponses)",
      options: [
        { label: "Faire une pause avant de répondre", correct: true },
        { label: "Réagir immédiatement à chaud" },
        { label: "Réinterpréter la situation", correct: true },
        { label: "Différer l'envoi d'un message agacé", correct: true },
      ],
    },
    {
      statement: "Quelle formulation respecte les principes d'une expression non agressive ?",
      options: [
        { label: "« Tu ne respectes jamais rien. »" },
        { label: "« Tu es incompétent. »" },
        {
          label: "« Je me sens mal à l'aise quand les délais changent sans prévenir. »",
          correct: true,
        },
        { label: "« Tout le monde pense comme moi. »" },
      ],
      explanation: "Elle décrit un ressenti à la première personne au lieu de juger l'autre.",
    },
    vf("L'écoute active consiste notamment à reformuler et à poser des questions ouvertes.", true),
    {
      statement: "Dans la CNV, que vient juste après l'expression du sentiment ?",
      options: [
        { label: "La demande" },
        { label: "L'observation" },
        { label: "La critique" },
        { label: "Le besoin", correct: true },
      ],
    },
  ],
};
