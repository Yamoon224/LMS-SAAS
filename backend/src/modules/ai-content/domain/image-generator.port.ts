/**
 * Port vers le modèle d'images. Il renvoie les octets de l'image produite ; le contrôle du vrai type et le stockage
 * sont faits par l'appelant.
 */
export interface ImageGeneratorPort {
  /** Vrai si une clé API est configurée pour le fournisseur d'images (sinon la fonction est masquée). */
  isAvailable(): Promise<boolean>;
  /** Lève AiImageNotConfiguredError, AiProviderUnavailableError ou AiInvalidResponseError. */
  generate(prompt: string): Promise<Buffer>;
}

export const IMAGE_GENERATOR = Symbol("IMAGE_GENERATOR");
