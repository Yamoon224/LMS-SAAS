import { IntegrationsFacade } from "@modules/integrations/integrations.facade";
import { Injectable, Logger } from "@nestjs/common";

import {
  AiImageNotConfiguredError,
  AiInvalidResponseError,
  AiProviderUnavailableError,
} from "../domain/ai-content.errors";
import type { ImageGeneratorPort } from "../domain/image-generator.port";

const REQUEST_TIMEOUT_MS = 120_000;
const DEFAULT_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_MODEL = "google/gemini-2.5-flash-image";
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

interface ChatImageResponse {
  choices?: { message?: { images?: { image_url?: { url?: string } }[] } }[];
}
interface ImagesApiResponse {
  data?: { b64_json?: string; url?: string }[];
}

/** URL « /images/generations » : API d'images compatible OpenAI ; sinon chat/completions avec sortie image (OpenRouter). */
export function isImagesApiUrl(url: string): boolean {
  return /\/images\/generations\/?$/.test(url);
}

/** Décode une adresse `data:image/...;base64,...` ; null si le format est inattendu. */
export function decodeDataUrl(value: string): Buffer | null {
  const match = /^data:image\/[a-z0-9.+-]+;base64,([A-Za-z0-9+/=\s]+)$/i.exec(value);
  return match?.[1] ? Buffer.from(match[1].replace(/\s+/g, ""), "base64") : null;
}

/** Adaptateur HTTP vers un fournisseur d'images. Configuration relue à chaque appel (intégration AI_IMAGE). */
@Injectable()
export class OpenAiImageGeneratorAdapter implements ImageGeneratorPort {
  private readonly logger = new Logger(OpenAiImageGeneratorAdapter.name);

  constructor(private readonly integrations: IntegrationsFacade) {}

  async isAvailable(): Promise<boolean> {
    const config = await this.integrations.resolve("AI_IMAGE");
    return (config.apiKey ?? "").trim().length > 0;
  }

  async generate(prompt: string): Promise<Buffer> {
    const config = await this.integrations.resolve("AI_IMAGE");
    const apiKey = (config.apiKey ?? "").trim();
    if (apiKey.length === 0) throw new AiImageNotConfiguredError();
    const url = config.apiUrl || DEFAULT_URL;
    const model = config.model || DEFAULT_MODEL;
    const imagesApi = isImagesApiUrl(url);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
        body: JSON.stringify(
          imagesApi
            ? { model, prompt, n: 1, size: "1792x1024", response_format: "b64_json" }
            : {
                model,
                modalities: ["image", "text"],
                messages: [{ role: "user", content: prompt }],
              },
        ),
        signal: controller.signal,
      });
      if (!response.ok) {
        this.logger.error(
          `Échec de l'appel au fournisseur d'images (${response.status}): ${await response.text()}`,
        );
        throw new AiProviderUnavailableError(
          `Le fournisseur d'images a répondu avec le statut ${response.status}.`,
        );
      }
      const buffer = await this.readImage(imagesApi, await response.json(), controller.signal);
      if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
        throw new AiInvalidResponseError("L'image reçue est vide ou trop volumineuse.");
      }
      return buffer;
    } catch (error) {
      if (error instanceof AiProviderUnavailableError || error instanceof AiInvalidResponseError) {
        throw error;
      }
      const reason = controller.signal.aborted ? "délai dépassé" : "erreur réseau";
      this.logger.error(
        `Fournisseur d'images injoignable (${reason}): ${error instanceof Error ? error.message : String(error)}`,
      );
      throw new AiProviderUnavailableError(`Le fournisseur d'images est injoignable (${reason}).`);
    } finally {
      clearTimeout(timer);
    }
  }

  private async readImage(imagesApi: boolean, body: unknown, signal: AbortSignal): Promise<Buffer> {
    if (imagesApi) {
      const entry = (body as ImagesApiResponse).data?.[0];
      if (entry?.b64_json) return Buffer.from(entry.b64_json, "base64");
      if (entry?.url && /^https:\/\//.test(entry.url)) {
        const download = await fetch(entry.url, { signal });
        if (!download.ok) {
          throw new AiProviderUnavailableError("L'image générée n'a pas pu être téléchargée.");
        }
        return Buffer.from(await download.arrayBuffer());
      }
      throw new AiInvalidResponseError(
        "La réponse du fournisseur d'images ne contient pas d'image.",
      );
    }
    const url = (body as ChatImageResponse).choices?.[0]?.message?.images?.[0]?.image_url?.url;
    const decoded = url ? decodeDataUrl(url) : null;
    if (!decoded) {
      throw new AiInvalidResponseError(
        "La réponse du fournisseur d'images ne contient pas d'image.",
      );
    }
    return decoded;
  }
}
