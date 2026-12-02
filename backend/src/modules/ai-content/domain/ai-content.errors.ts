import {
  BadGatewayDomainError,
  ConflictDomainError,
  ServiceUnavailableDomainError,
} from "@shared/errors";

/** Aucune clé API configurée pour le fournisseur d'IA : la génération est indisponible (503). */
export class AiNotConfiguredError extends ServiceUnavailableDomainError {
  readonly code = "IA_NON_CONFIGUREE";
  constructor() {
    super("La génération par IA n'est pas configurée : aucune clé API n'a été renseignée.");
  }
}

/** La réponse de l'IA est inexploitable (JSON illisible, bornes non respectées) : rien n'est écrit (502). */
export class AiInvalidResponseError extends BadGatewayDomainError {
  readonly code = "IA_REPONSE_INVALIDE";
}

/** Le fournisseur d'IA est injoignable, trop lent ou a refusé la requête (502). */
export class AiProviderUnavailableError extends BadGatewayDomainError {
  readonly code = "IA_FOURNISSEUR_INDISPONIBLE";
}

/** La génération modifie le contenu : elle n'est autorisée que pour une formation en brouillon (409). */
export class CourseNotDraftError extends ConflictDomainError {
  readonly code = "FORMATION_NON_BROUILLON";
  constructor() {
    super("La génération par IA n'est possible que pour une formation en brouillon.");
  }
}

/** L'examen final se construit à partir du contenu existant : il faut au moins un module (409). */
export class CourseWithoutModuleError extends ConflictDomainError {
  readonly code = "FORMATION_SANS_MODULE";
  constructor() {
    super("Ajoutez au moins un module avant de générer l'examen final.");
  }
}

/** Le module n'a aucune leçon avec du texte : rien sur quoi fonder les questions du quiz (409). */
export class ModuleWithoutLessonError extends ConflictDomainError {
  readonly code = "MODULE_SANS_LECON";
  constructor() {
    super("Ajoutez au moins une leçon rédigée à ce module avant de générer son quiz.");
  }
}

/** Remplacer les questions effacerait la base des tentatives déjà passées : refusé, on ajoute plutôt (409). */
export class QuizHasAttemptsError extends ConflictDomainError {
  readonly code = "QUIZ_AVEC_TENTATIVES";
  constructor() {
    super(
      "Ce quiz a déjà des tentatives d'apprenants : ses questions ne peuvent pas être remplacées. Ajoutez des questions à la place.",
    );
  }
}
