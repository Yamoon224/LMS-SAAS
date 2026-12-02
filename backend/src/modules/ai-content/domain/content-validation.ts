import { sanitizeHtml } from "@shared/security/html-sanitizer";
import sanitizeHtmlLib from "sanitize-html";

import { AiInvalidResponseError } from "./ai-content.errors";
import type {
  CourseLevel,
  GeneratedModuleContent,
  GeneratedOutline,
  GeneratedQuestion,
  GeneratedQuestionType,
} from "./generated-content";

/** Fonctions pures : extraction du JSON renvoyé par l'IA et validation stricte avant toute écriture. */

export const LESSON_TAGS = ["p", "h3", "ul", "ol", "li", "strong", "em", "blockquote"] as const;
const LEVELS: readonly CourseLevel[] = ["beginner", "intermediate", "advanced"];
const QUESTION_TYPES: readonly GeneratedQuestionType[] = [
  "SINGLE_CHOICE",
  "MULTIPLE_CHOICE",
  "TRUE_FALSE",
];

const MIN_LESSON_WORDS = 40;
const MAX_LESSON_CHARS = 8000;
const EM_DASH = /\s*—\s*/g;

function invalid(message: string): never {
  throw new AiInvalidResponseError(`Réponse de l'IA invalide : ${message}`);
}

/** Normalise un texte brut : retire les tirets cadratins, compacte les espaces et borne la longueur. */
export function cleanText(value: unknown, max: number, field: string): string {
  if (typeof value !== "string") invalid(`« ${field} » doit être un texte.`);
  const text = value.replace(EM_DASH, ", ").replace(/\s+/g, " ").trim();
  if (text.length === 0) invalid(`« ${field} » est vide.`);
  return text.length > max ? text.slice(0, max).trim() : text;
}

function optionalText(value: unknown, max: number, field: string): string | null {
  if (value === undefined || value === null || value === "") return null;
  return cleanText(value, max, field);
}

export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function countWords(html: string): number {
  const text = html.replace(/<[^>]+>/g, " ").trim();
  return text.length === 0 ? 0 : text.split(/\s+/).length;
}

/** Extrait le premier objet ou tableau JSON d'une réponse, y compris entourée de texte ou d'un bloc ```json. */
export function extractJson(raw: string): unknown {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(raw);
  const candidate = (fenced?.[1] ?? raw).trim();
  const start = candidate.search(/[{[]/);
  if (start === -1) invalid("aucun JSON trouvé.");
  const close = candidate[start] === "{" ? "}" : "]";
  const end = candidate.lastIndexOf(close);
  if (end <= start) invalid("JSON incomplet (réponse probablement tronquée).");
  try {
    return JSON.parse(candidate.slice(start, end + 1)) as unknown;
  } catch {
    return invalid("JSON illisible.");
  }
}

function asObject(value: unknown, field: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    invalid(`« ${field} » doit être un objet.`);
  return value as Record<string, unknown>;
}

function asArray(value: unknown, field: string, min: number, max: number): unknown[] {
  if (!Array.isArray(value)) invalid(`« ${field} » doit être une liste.`);
  if (value.length < min || value.length > max)
    invalid(`« ${field} » doit contenir entre ${min} et ${max} éléments.`);
  return value as unknown[];
}

/** Nettoie un HTML de leçon : balises limitées à LESSON_TAGS puis sanitiseur commun du dépôt. */
export function toLessonHtml(value: unknown, field: string, minWords = MIN_LESSON_WORDS): string {
  if (typeof value !== "string") invalid(`« ${field} » doit être un texte HTML.`);
  const narrowed = sanitizeHtmlLib(value.replace(/—/g, "-"), {
    allowedTags: [...LESSON_TAGS],
    allowedAttributes: {},
  }).trim();
  const html = sanitizeHtml(narrowed);
  if (countWords(html) < minWords)
    invalid(`« ${field} » est trop court (moins de ${minWords} mots).`);
  if (html.length > MAX_LESSON_CHARS) invalid(`« ${field} » est trop long.`);
  return html;
}

export function parseOutline(
  raw: unknown,
  bounds: { modulesCount: number; lessonsPerModule: number },
): GeneratedOutline {
  const data = asObject(raw, "plan");
  const level = data.level;
  if (typeof level !== "string" || !LEVELS.includes(level as CourseLevel)) {
    invalid("« level » doit valoir beginner, intermediate ou advanced.");
  }
  const duration = Number(data.estimatedDurationMinutes);
  if (!Number.isFinite(duration)) invalid("« estimatedDurationMinutes » doit être un nombre.");
  const modules = asArray(data.modules, "modules", 1, 8)
    .slice(0, bounds.modulesCount)
    .map((entry, index) => {
      const module = asObject(entry, `modules[${index}]`);
      const lessons = asArray(module.lessons, `modules[${index}].lessons`, 1, 8)
        .slice(0, Math.min(bounds.lessonsPerModule, 6))
        .map((lesson, lessonIndex) => {
          const source =
            typeof lesson === "string"
              ? { title: lesson }
              : asObject(lesson, `lessons[${lessonIndex}]`);
          return {
            title: cleanText(source.title, 150, `modules[${index}].lessons[${lessonIndex}].title`),
          };
        });
      return {
        title: cleanText(module.title, 150, `modules[${index}].title`),
        description: cleanText(module.description, 500, `modules[${index}].description`),
        lessons,
      };
    });
  return {
    subtitle: cleanText(data.subtitle, 200, "subtitle"),
    description: cleanText(data.description, 2000, "description"),
    category: cleanText(data.category, 60, "category"),
    level: level as CourseLevel,
    estimatedDurationMinutes: Math.min(6000, Math.max(10, Math.round(duration))),
    modules,
  };
}

/** Valide une liste de questions : types connus, 2 à 6 options, une seule bonne réponse sauf choix multiple. */
export function parseQuestions(
  raw: unknown,
  bounds: { min: number; max: number },
  field = "questions",
): GeneratedQuestion[] {
  return asArray(raw, field, bounds.min, Number.MAX_SAFE_INTEGER)
    .slice(0, bounds.max)
    .map((entry, index) => {
      const label = `${field}[${index}]`;
      const question = asObject(entry, label);
      const type = question.type;
      if (typeof type !== "string" || !QUESTION_TYPES.includes(type as GeneratedQuestionType)) {
        invalid(`« ${label}.type » inconnu.`);
      }
      const kind = type as GeneratedQuestionType;
      const options = asArray(question.options, `${label}.options`, 2, 6).map(
        (option, optionIndex) => {
          const path = `${label}.options[${optionIndex}]`;
          const source = asObject(option, path);
          if (typeof source.isCorrect !== "boolean")
            invalid(`« ${path}.isCorrect » doit être un booléen.`);
          return {
            label: cleanText(source.label, 300, `${path}.label`),
            isCorrect: source.isCorrect,
          };
        },
      );
      const correct = options.filter((option) => option.isCorrect).length;
      if (kind === "TRUE_FALSE" && options.length !== 2)
        invalid(`« ${label} » (vrai/faux) doit avoir deux options.`);
      if (kind === "MULTIPLE_CHOICE" ? correct < 1 : correct !== 1) {
        invalid(`« ${label} » a un nombre de bonnes réponses incohérent.`);
      }
      if (new Set(options.map((option) => option.label.toLowerCase())).size !== options.length) {
        invalid(`« ${label} » contient des options identiques.`);
      }
      return {
        type: kind,
        statementHtml: `<p>${escapeHtml(cleanText(question.statement, 500, `${label}.statement`))}</p>`,
        explanation: optionalText(question.explanation, 500, `${label}.explanation`),
        options,
      };
    });
}

export interface ModuleExpectations {
  lessonTitles: string[];
  withResources: boolean;
  withQuiz: boolean;
}

/** Valide le contenu d'un module : autant de leçons que demandé, ressources et quiz si prévus. */
export function parseModuleContent(
  raw: unknown,
  expected: ModuleExpectations,
): GeneratedModuleContent {
  const data = asObject(raw, "module");
  const count = expected.lessonTitles.length;
  const lessons = asArray(data.lessons, "lessons", count, count).map((entry, index) => {
    const lesson = asObject(entry, `lessons[${index}]`);
    return {
      title: expected.lessonTitles[index] ?? "",
      contentHtml: toLessonHtml(lesson.html, `lessons[${index}].html`),
      isMandatory: true,
    };
  });
  if (expected.withResources) {
    const resources = asObject(data.resources, "resources");
    lessons.push({
      title: "Ressources et exercices",
      contentHtml: toLessonHtml(resources.html, "resources.html", 25),
      isMandatory: false,
    });
  }
  const quiz = expected.withQuiz ? parseQuestions(data.quiz, { min: 3, max: 8 }, "quiz") : [];
  return { lessons, quiz };
}
