import { IntegrationsFacade } from "@modules/integrations/integrations.facade";
import { Injectable, Logger } from "@nestjs/common";

import { AiNotConfiguredError, AiProviderUnavailableError } from "../domain/ai-content.errors";
import type { ContentGeneratorPort, GenerationRequest } from "../domain/content-generator.port";

interface AnthropicResponse {
  content?: { type: string; text?: string }[];
}

interface ChatCompletionResponse {
  choices?: { message?: { content?: string | null } }[];
}

/** URL de type « /chat/completions » (OpenRouter, OpenAI et compatibles) : format OpenAI ; sinon API Messages d'Anthropic. */
function isChatCompletionsUrl(url: string): boolean {
  return /\/chat\/completions\/?$/.test(url);
}

const REQUEST_TIMEOUT_MS = 90_000;
const DEFAULT_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_MODEL = "anthropic/claude-haiku-5.5";

/**
 * Adaptateur HTTP vers un fournisseur de modèle de langage : OpenRouter par défaut (format chat/completions,
 * compatible OpenAI) ou l'API Messages d'Anthropic si l'URL configurée la désigne (fetch natif, comme l'adaptateur de traduction). URL, clé et
 * modèle viennent de l'intégration AI_CONTENT, relue à chaque appel : une modification dans l'Admin s'applique
 * sans redémarrage. La clé n'est jamais journalisée.
 */
@Injectable()
export class AnthropicContentGeneratorAdapter implements ContentGeneratorPort {
  private readonly logger = new Logger(AnthropicContentGeneratorAdapter.name);

  constructor(private readonly integrations: IntegrationsFacade) {}

  async isAvailable(): Promise<boolean> {
    const config = await this.integrations.resolve("AI_CONTENT");
    return (config.apiKey ?? "").trim().length > 0;
  }

  async generate(request: GenerationRequest): Promise<string> {
    const config = await this.integrations.resolve("AI_CONTENT");
    const apiKey = (config.apiKey ?? "").trim();
    if (apiKey.length === 0) throw new AiNotConfiguredError();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const url = config.apiUrl || DEFAULT_URL;
      const model = config.model || DEFAULT_MODEL;
      const openAiFormat = isChatCompletionsUrl(url);
      const response = await fetch(url, {
        method: "POST",
        headers: openAiFormat
          ? { authorization: `Bearer ${apiKey}`, "content-type": "application/json" }
          : {
              "x-api-key": apiKey,
              "anthropic-version": "2023-06-01",
              "content-type": "application/json",
            },
        body: JSON.stringify(
          openAiFormat
            ? {
                model,
                max_tokens: request.maxTokens,
                temperature: 0.6,
                messages: [
                  { role: "system", content: request.system },
                  { role: "user", content: request.user },
                ],
              }
            : {
                model,
                max_tokens: request.maxTokens,
                temperature: 0.6,
                system: request.system,
                messages: [{ role: "user", content: request.user }],
              },
        ),
        signal: controller.signal,
      });
      if (!response.ok) {
        this.logger.error(
          `Échec de l'appel au fournisseur d'IA (${response.status}): ${await response.text()}`,
        );
        throw new AiProviderUnavailableError(
          `Le fournisseur d'IA a répondu avec le statut ${response.status}.`,
        );
      }
      const text = openAiFormat
        ? (((await response.json()) as ChatCompletionResponse).choices?.[0]?.message?.content ?? "")
        : (((await response.json()) as AnthropicResponse).content ?? [])
            .filter((block) => block.type === "text" && typeof block.text === "string")
            .map((block) => block.text)
            .join("");
      if (text.trim().length === 0)
        throw new AiProviderUnavailableError("Le fournisseur d'IA a renvoyé une réponse vide.");
      return text;
    } catch (error) {
      if (error instanceof AiProviderUnavailableError) throw error;
      const reason = controller.signal.aborted ? "délai dépassé" : "erreur réseau";
      this.logger.error(
        `Fournisseur d'IA injoignable (${reason}): ${error instanceof Error ? error.message : String(error)}`,
      );
      throw new AiProviderUnavailableError(`Le fournisseur d'IA est injoignable (${reason}).`);
    } finally {
      clearTimeout(timer);
    }
  }
}
