import {
  BadGatewayDomainError,
  ConflictDomainError,
  DomainError,
  PaymentRequiredDomainError,
  ServiceUnavailableDomainError,
  TooManyRequestsDomainError,
} from "@shared/errors";

/** Solde de crédits IA insuffisant pour la génération demandée : refusé avant tout appel au fournisseur (402). */
export class AiCreditsInsufficientError extends PaymentRequiredDomainError {
  readonly code = "CREDITS_INSUFFISANTS";
  constructor(
    public readonly required: number,
    public readonly balance: number,
  ) {
    super(
      `Crédits IA insuffisants : ${required} requis, ${balance} disponible(s). Rechargez votre portefeuille de crédits.`,
    );
  }
}

/** Trop de générations demandées dans la fenêtre (entreprise ou utilisateur) : réessayer après le délai (429). */
export class AiRateLimitedError extends TooManyRequestsDomainError {
  readonly code = "IA_LIMITE_ATTEINTE";
  constructor(
    public readonly scope: "tenant" | "user",
    public readonly window: "minute" | "day",
    public readonly retryAfterSeconds: number,
  ) {
    super(
      `Limite de générations IA atteinte (${scope === "tenant" ? "entreprise" : "utilisateur"}, ${
        window === "minute" ? "par minute" : "par jour"
      }). Réessayez dans ${retryAfterSeconds} s.`,
    );
  }
}

/** Le contenu produit par l'IA contient un motif interdit (lien, coordonnées, balises, propos inacceptables) (502). */
export class AiContentRefusedError extends BadGatewayDomainError {
  readonly code = "IA_CONTENU_REFUSE";
}

/** Un texte saisi pour guider l'IA ressemble à une injection de consignes : refusé avant l'appel (400). */
export class AiPromptRejectedError extends DomainError {
  readonly code = "IA_ENTREE_REFUSEE";
}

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

/** Remplacer l'examen effacerait la base des tentatives déjà passées : refusé (409). */
export class ExamHasAttemptsError extends ConflictDomainError {
  readonly code = "EXAMEN_AVEC_TENTATIVES";
  constructor() {
    super("Cet examen a déjà des tentatives d'apprenants : il ne peut pas être régénéré.");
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

/** Aucun fournisseur d'images configuré : la génération de couverture est indisponible (503). */
export class AiImageNotConfiguredError extends ServiceUnavailableDomainError {
  readonly code = "IA_IMAGE_NON_CONFIGUREE";
  constructor() {
    super(
      "La génération d'images par IA n'est pas configurée : aucune clé API n'a été renseignée.",
    );
  }
}
