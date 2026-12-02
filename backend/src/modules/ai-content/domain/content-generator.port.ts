export interface GenerationRequest {
  /** Consignes générales (rôle, format de sortie). */
  system: string;
  /** Demande précise : sujet, contraintes, schéma JSON attendu. */
  user: string;
  maxTokens: number;
}

/**
 * Port vers le modèle de langage. Il renvoie le texte brut de la réponse (le JSON est extrait et validé par le
 * domaine) et ne connaît ni le contenu pédagogique ni la persistance.
 */
export interface ContentGeneratorPort {
  /** Vrai si une clé API est configurée. */
  isAvailable(): Promise<boolean>;
  /** Lève AiNotConfiguredError ou AiProviderUnavailableError. */
  generate(request: GenerationRequest): Promise<string>;
}

export const CONTENT_GENERATOR = Symbol("CONTENT_GENERATOR");
