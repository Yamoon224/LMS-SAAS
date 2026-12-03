import { ConflictDomainError } from "@shared/errors";

/** Contrôle de publication : contenu généré par IA que le gestionnaire n'a pas encore relu. */
export interface CoursePublicationGuardPort {
  /** Nombre d'éléments (modules, examen) générés par IA et non relus. */
  countUnreviewedAiContent(courseId: string): Promise<number>;
}

export const COURSE_PUBLICATION_GUARD = Symbol("COURSE_PUBLICATION_GUARD");

/** La publication est refusée tant que du contenu généré par IA n'a pas été relu et validé (409). */
export class UnreviewedAiContentError extends ConflictDomainError {
  readonly code = "CONTENU_IA_NON_RELU";
  constructor(public readonly pending: number) {
    super(
      `${pending} élément(s) généré(s) par IA n'ont pas été relus. Relisez le contenu puis marquez-le comme relu avant de publier.`,
    );
  }
}
