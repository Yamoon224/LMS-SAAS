import { AiNotConfiguredError } from "../domain/ai-content.errors";
import type { ContentGeneratorPort, GenerationRequest } from "../domain/content-generator.port";
import { extractJson } from "../domain/content-validation";

/** Appelle l'IA et renvoie son JSON brut (à valider par le domaine). Lève AiNotConfiguredError sans clé API. */
export async function generateJson(
  generator: ContentGeneratorPort,
  request: GenerationRequest,
): Promise<unknown> {
  if (!(await generator.isAvailable())) throw new AiNotConfiguredError();
  return extractJson(await generator.generate(request));
}
