export type CourseLevel = "beginner" | "intermediate" | "advanced";
export type GeneratedQuestionType = "SINGLE_CHOICE" | "MULTIPLE_CHOICE" | "TRUE_FALSE";

export interface GeneratedOutline {
  subtitle: string;
  description: string;
  category: string;
  level: CourseLevel;
  estimatedDurationMinutes: number;
  modules: { title: string; description: string; lessons: { title: string }[] }[];
}

export interface GeneratedOption {
  label: string;
  isCorrect: boolean;
}

export interface GeneratedQuestion {
  type: GeneratedQuestionType;
  /** HTML assaini (paragraphe). */
  statementHtml: string;
  explanation: string | null;
  options: GeneratedOption[];
}

export interface GeneratedLesson {
  title: string;
  contentHtml: string;
  isMandatory: boolean;
}

export interface GeneratedModuleContent {
  lessons: GeneratedLesson[];
  quiz: GeneratedQuestion[];
}

/** Document téléchargeable rattaché au module : leçon de type lien, téléchargement autorisé. */
export interface GeneratedDownload {
  title: string;
  contentHtml: string;
  url: string;
}

export interface ModuleToCreate {
  title: string;
  description: string | null;
  lessons: GeneratedLesson[];
  quiz: GeneratedQuestion[];
  downloads?: GeneratedDownload[];
}

/** Contenu généré par IA qui attend une relecture avant publication de la formation. */
export interface AiReviewStatus {
  modules: { moduleId: string; title: string }[];
  exam: boolean;
  /** Modules à relire, plus l'examen s'il est à relire. */
  pendingCount: number;
}

/** Périmètre de « marquer comme relu » : un module, l'examen, ou tout (aucun des deux). */
export interface AiReviewScope {
  moduleId?: string;
  exam?: boolean;
}

/** Contenu d'un module déjà persisté, tel que lu pour construire son quiz. */
export interface ModuleDigest {
  title: string;
  lessons: { title: string; text: string }[];
}

export type QuizMode = "append" | "replace";

/** Contenu déjà persisté d'une formation, tel que lu pour construire l'examen. */
export interface CourseContentDigest {
  modules: { title: string; lessons: { title: string; text: string }[] }[];
}
