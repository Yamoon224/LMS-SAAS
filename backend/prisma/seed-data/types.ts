export type QuestionKind = "SINGLE_CHOICE" | "MULTIPLE_CHOICE" | "TRUE_FALSE";

export interface SeedOption {
  label: string;
  correct?: boolean;
}

export interface SeedQuestion {
  kind?: QuestionKind; // SINGLE_CHOICE par défaut
  statement: string;
  options: SeedOption[];
  explanation?: string;
}

export interface SeedLesson {
  title: string;
  /** HTML limité aux balises autorisées par le assainisseur (p, h3, ul, ol, li, strong, em, blockquote). */
  html: string;
}

export interface SeedModule {
  title: string;
  description: string;
  minutes: number;
  lessons: SeedLesson[];
  quiz: SeedQuestion[];
}

export interface SeedCourse {
  title: string;
  subtitle: string;
  description: string;
  category: string;
  level: "beginner" | "intermediate" | "advanced";
  minutes: number;
  /** Prix en XOF (0 ou omis = gratuit) et prix barré optionnel. */
  price?: number;
  compareAtPrice?: number;
  /** « Ce que vous allez apprendre » et prérequis (sinon repli : titres des modules / mention générique). */
  objectives?: string[];
  requirements?: string[];
  modules: SeedModule[];
  /** Examen final : questions couvrant l'ensemble de la formation. */
  exam: SeedQuestion[];
}

export const vf = (statement: string, isTrue: boolean, explanation?: string): SeedQuestion => ({
  kind: "TRUE_FALSE",
  statement,
  options: [
    { label: "Vrai", correct: isTrue },
    { label: "Faux", correct: !isTrue },
  ],
  explanation,
});
