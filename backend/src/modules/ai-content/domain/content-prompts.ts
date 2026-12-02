import type { CourseContentDigest, ModuleDigest } from "./generated-content";

/** Prompts (fonctions pures) : consignes de rôle, de format et de sûreté communes à toutes les générations. */

const LANGUAGE_NAMES: Record<string, string> = {
  fr: "français",
  en: "anglais",
  es: "espagnol",
  pt: "portugais",
  ar: "arabe",
  de: "allemand",
  it: "italien",
  ru: "russe",
  tr: "turc",
  zh: "chinois",
};

export function languageName(code: string): string {
  return LANGUAGE_NAMES[code.toLowerCase().slice(0, 2)] ?? code;
}

export function buildSystemPrompt(language: string): string {
  return [
    "Tu es concepteur pédagogique senior et rédiges des formations professionnelles claires et exactes.",
    `Rédige dans la langue suivante : ${languageName(language)}.`,
    "Réponds UNIQUEMENT par un objet JSON valide, sans texte avant ou après, sans bloc de code.",
    "N'invente aucune URL, aucune référence bibliographique précise, aucun chiffre ou statistique non vérifiable : en cas de doute, reste général.",
    "N'emploie jamais le tiret cadratin. Le HTML des leçons n'utilise que les balises p, h3, ul, ol, li, strong, em, blockquote, sans attribut.",
    "Contenu concret, exact, avec exemples et conseils applicables ; pas de remplissage.",
  ].join("\n");
}

const QUESTIONS_SCHEMA =
  '[{"type": "SINGLE_CHOICE" | "MULTIPLE_CHOICE" | "TRUE_FALSE", "statement": string, "explanation": string, "options": [{"label": string, "isCorrect": boolean}]}]';

export interface OutlineContext {
  title: string;
  subtitle: string | null;
  description: string | null;
  modulesCount: number;
  lessonsPerModule: number;
  audience?: string;
  objectives?: string;
}

export function buildOutlinePrompt(context: OutlineContext): string {
  return [
    `Propose le plan d'une formation intitulée « ${context.title} ».`,
    context.subtitle ? `Sous-titre existant : ${context.subtitle}` : "",
    context.description ? `Description existante : ${context.description}` : "",
    context.audience ? `Public cible : ${context.audience}` : "",
    context.objectives ? `Objectifs : ${context.objectives}` : "",
    `Contraintes : exactement ${context.modulesCount} modules, chacun avec exactement ${context.lessonsPerModule} leçons, dans une progression logique.`,
    "Schéma JSON attendu :",
    '{"subtitle": string (max 200 caractères), "description": string (2 à 4 phrases), "category": string (max 60), "level": "beginner" | "intermediate" | "advanced", "estimatedDurationMinutes": nombre entier, "modules": [{"title": string, "description": string (1 à 2 phrases), "lessons": [{"title": string}]}]}',
  ]
    .filter(Boolean)
    .join("\n");
}

export interface ModuleContext {
  courseTitle: string;
  moduleTitle: string;
  moduleDescription?: string;
  lessonTitles: string[];
  withResources: boolean;
  withQuiz: boolean;
}

export function buildModulePrompt(context: ModuleContext): string {
  const lines = [
    `Formation : « ${context.courseTitle} ». Module : « ${context.moduleTitle} ».`,
    context.moduleDescription ? `Description du module : ${context.moduleDescription}` : "",
    "Rédige le contenu de ces leçons, dans cet ordre, avec exactement une entrée par leçon :",
    ...context.lessonTitles.map((title, index) => `${index + 1}. ${title}`),
    "Chaque leçon : HTML de 110 à 200 mots (un ou deux sous-titres h3, paragraphes, listes, un exemple concret).",
  ];
  const schema: string[] = ['"lessons": [{"html": string}]'];
  if (context.withResources) {
    lines.push(
      "Ressources : un HTML « Ressources et exercices » avec un mini glossaire, une check-list, deux ou trois exercices pratiques et des pistes de lecture données en TITRES génériques sans URL.",
    );
    schema.push('"resources": {"html": string}');
  }
  if (context.withQuiz) {
    lines.push(
      "Quiz : exactement 4 questions sur ce module, dont au moins une MULTIPLE_CHOICE et une TRUE_FALSE (deux options Vrai et Faux). SINGLE_CHOICE et TRUE_FALSE ont une seule bonne réponse, avec 4 options pour SINGLE_CHOICE. Ajoute une courte explication par question. Varie la position de la bonne réponse.",
    );
    schema.push(`"quiz": ${QUESTIONS_SCHEMA}`);
  }
  lines.push(`Schéma JSON attendu : {${schema.join(", ")}}`);
  return lines.filter(Boolean).join("\n");
}

const DIGEST_LIMIT = 9000;

/** Résume le contenu existant (titres et extraits) sous une limite de taille pour le prompt d'examen. */
export function digestContent(content: CourseContentDigest): string {
  const lessonCount = content.modules.reduce((sum, module) => sum + module.lessons.length, 0) || 1;
  const perLesson = Math.max(120, Math.floor(DIGEST_LIMIT / lessonCount));
  return content.modules
    .map((module, index) => {
      const lessons = module.lessons
        .map((lesson) => `- ${lesson.title} : ${lesson.text.slice(0, perLesson)}`)
        .join("\n");
      return `Module ${index + 1} : ${module.title}\n${lessons}`;
    })
    .join("\n\n");
}

export function buildExamPrompt(
  courseTitle: string,
  content: CourseContentDigest,
  questionsCount: number,
): string {
  return [
    `Formation : « ${courseTitle} ». Contenu :`,
    digestContent(content),
    `Rédige exactement ${questionsCount} questions d'examen final couvrant tous les modules, uniquement sur ce contenu, avec un niveau de difficulté varié.`,
    "Mélange SINGLE_CHOICE (4 options), MULTIPLE_CHOICE et TRUE_FALSE (Vrai et Faux). Une seule bonne réponse sauf MULTIPLE_CHOICE. Ajoute une courte explication. Varie la position de la bonne réponse.",
    `Schéma JSON attendu : {"questions": ${QUESTIONS_SCHEMA}}`,
  ].join("\n");
}

export function buildQuizPrompt(
  courseTitle: string,
  module: ModuleDigest,
  questionsCount: number,
): string {
  const mixed =
    questionsCount >= 4
      ? "Parmi elles, au moins une MULTIPLE_CHOICE et une TRUE_FALSE (deux options Vrai et Faux)."
      : "Mélange les types de questions.";
  return [
    `Formation : « ${courseTitle} ». Contenu du module :`,
    digestContent({ modules: [module] }),
    `Rédige exactement ${questionsCount} questions de quiz sur ce module, uniquement à partir de ce contenu.`,
    `${mixed} SINGLE_CHOICE : 4 options et une seule bonne réponse ; TRUE_FALSE : une seule bonne réponse ; MULTIPLE_CHOICE : au moins une bonne réponse. Ajoute une courte explication par question. Varie la position de la bonne réponse.`,
    `Schéma JSON attendu : {"questions": ${QUESTIONS_SCHEMA}}`,
  ].join("\n");
}
