import {
  AiContentRefusedError,
  AiNotConfiguredError,
  AiPromptRejectedError,
} from "../domain/ai-content.errors";
import type { ContentGeneratorPort, GenerationRequest } from "../domain/content-generator.port";
import { findForbiddenContent, findPromptInjection } from "../domain/content-moderation";
import { extractJson } from "../domain/content-validation";

/**
 * Appelle l'IA et renvoie son JSON brut (à valider par le domaine). Lève AiNotConfiguredError sans clé API, et
 * AiContentRefusedError si la réponse contient un motif interdit (lien, coordonnées, balises, propos inacceptables) :
 * le filtre s'applique au JSON brut, avant l'assainissement du HTML, pour que des balises injectées soient refusées
 * et non silencieusement retirées.
 */
export async function generateJson(
  generator: ContentGeneratorPort,
  request: GenerationRequest,
): Promise<unknown> {
  if (!(await generator.isAvailable())) throw new AiNotConfiguredError();
  const json = extractJson(await generator.generate(request));
  const violation = findForbiddenContent(json);
  if (violation) {
    throw new AiContentRefusedError(
      `Contenu généré refusé par la modération : ${violation.reason}. Relancez la génération.`,
    );
  }
  return json;
}

/** Contrôle un champ libre avant son insertion dans un prompt (injection de consignes, longueur). */
export function assertSafePromptInput(
  label: string,
  value: string | null | undefined,
  maxLength: number,
): void {
  if (!value) return;
  const violation = findPromptInjection(value, maxLength);
  if (violation) {
    throw new AiPromptRejectedError(`Le champ « ${label} » est refusé : ${violation.reason}.`);
  }
}
