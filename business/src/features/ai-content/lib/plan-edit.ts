import type { AiModulePlan } from "../schemas/ai-content.schema";

/** Opérations pures sur le plan proposé (l'utilisateur le retouche avant la génération). */

export function renameModule(plan: AiModulePlan[], index: number, title: string): AiModulePlan[] {
  return plan.map((module, i) => (i === index ? { ...module, title } : module));
}

export function renameLesson(
  plan: AiModulePlan[],
  moduleIndex: number,
  lessonIndex: number,
  title: string,
): AiModulePlan[] {
  return plan.map((module, i) =>
    i === moduleIndex
      ? {
          ...module,
          lessons: module.lessons.map((lesson, j) => (j === lessonIndex ? { title } : lesson)),
        }
      : module,
  );
}

export function removeModule(plan: AiModulePlan[], index: number): AiModulePlan[] {
  return plan.filter((_, i) => i !== index);
}

export function removeLesson(
  plan: AiModulePlan[],
  moduleIndex: number,
  lessonIndex: number,
): AiModulePlan[] {
  return plan.map((module, i) =>
    i === moduleIndex
      ? { ...module, lessons: module.lessons.filter((_, j) => j !== lessonIndex) }
      : module,
  );
}

/**
 * Plan prêt à générer : titres nettoyés, leçons vides retirées, modules sans titre ou sans leçon retirés
 * (le backend exige au moins une leçon par module).
 */
export function normalizePlan(plan: AiModulePlan[]): AiModulePlan[] {
  return plan
    .map((module) => ({
      ...module,
      title: module.title.trim(),
      lessons: module.lessons
        .map((lesson) => ({ title: lesson.title.trim() }))
        .filter((lesson) => lesson.title.length > 0),
    }))
    .filter((module) => module.title.length > 0 && module.lessons.length > 0);
}
