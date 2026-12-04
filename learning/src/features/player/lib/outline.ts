import type { CourseContent, OutlineLesson, OutlineModule } from "../schemas/player.schema";

export interface FlatLesson extends OutlineLesson {
  moduleId: string;
  moduleTitle: string;
  moduleIndex: number;
  accessible: boolean;
}

/** Liste plate des leçons dans l'ordre module puis leçon. */
export function flattenLessons(content: CourseContent): FlatLesson[] {
  return [...content.modules]
    .sort((a, b) => a.order - b.order)
    .flatMap((mod, moduleIndex) =>
      [...mod.lessons]
        .sort((a, b) => a.order - b.order)
        .map((lesson) => ({
          ...lesson,
          moduleId: mod.id,
          moduleTitle: mod.title,
          moduleIndex,
          accessible: mod.accessible,
        })),
    );
}

export function sortedModules(content: CourseContent): OutlineModule[] {
  return [...content.modules].sort((a, b) => a.order - b.order);
}

/** Première leçon accessible non terminée, sinon la première accessible. */
export function pickResumeLesson(lessons: FlatLesson[]): FlatLesson | undefined {
  const accessible = lessons.filter((lesson) => lesson.accessible);
  return accessible.find((lesson) => !lesson.completed) ?? accessible[0];
}

/** Voisines accessibles (les leçons verrouillées sont sautées). */
export function neighbours(lessons: FlatLesson[], lessonId: string): { previous?: FlatLesson; next?: FlatLesson } {
  const accessible = lessons.filter((lesson) => lesson.accessible);
  const index = accessible.findIndex((lesson) => lesson.id === lessonId);
  if (index === -1) return {};
  return { previous: accessible[index - 1], next: accessible[index + 1] };
}

/** Leçons terminées / total d'un module (en-tête de section). */
export function moduleProgress(mod: OutlineModule): { done: number; total: number } {
  return { done: mod.lessons.filter((lesson) => lesson.completed).length, total: mod.lessons.length };
}

/** Module qui contient la leçon dont l'URL est `.../learn/<leçon>` (ou celui du quiz `.../learn/quiz/<module>`). */
export function moduleIdForPath(content: CourseContent, pathname: string): string | undefined {
  const quiz = /\/learn\/quiz\/([^/]+)$/.exec(pathname);
  if (quiz) return content.modules.find((mod) => mod.id === quiz[1])?.id;
  const lesson = /\/learn\/([^/]+)$/.exec(pathname);
  if (!lesson) return undefined;
  return content.modules.find((mod) => mod.lessons.some((l) => l.id === lesson[1]))?.id;
}

/** Part de leçons terminées, 0-100 (anneau de progression). */
export function progressPercent(done: number, total: number): number {
  return total > 0 ? Math.round((done / total) * 100) : 0;
}
