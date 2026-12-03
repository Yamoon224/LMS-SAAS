import { Inject, Injectable, Logger } from "@nestjs/common";

import { AI_ASSET_STORAGE } from "../domain/ai-assets.port";
import type { AiAssetStoragePort } from "../domain/ai-assets.port";
import { AiImageNotConfiguredError } from "../domain/ai-content.errors";
import { buildCoverPrompt } from "../domain/cover-prompt";
import { IMAGE_GENERATOR } from "../domain/image-generator.port";
import type { ImageGeneratorPort } from "../domain/image-generator.port";
import { PROMPT_INPUT_LIMITS } from "../domain/content-moderation";

import { AiGenerationBilling, chargeThenSave } from "./ai-generation-billing.service";
import { assertSafePromptInput } from "./generate-json";

export interface GenerateCoverInput {
  tenantId: string;
  userId: string;
  title: string;
  subtitle?: string;
  category?: string;
}

/**
 * Génère une image de couverture à partir du titre (formation en cours de création ou existante) : limite de
 * débit et solde vérifiés avant l'appel, image contrôlée (vrai type) et stockée, débit seulement une fois l'image
 * stockée. L'adresse renvoyée est ensuite enregistrée avec la formation par le formulaire.
 */
@Injectable()
export class GenerateCoverUseCase {
  private readonly logger = new Logger(GenerateCoverUseCase.name);

  constructor(
    @Inject(IMAGE_GENERATOR) private readonly images: ImageGeneratorPort,
    @Inject(AI_ASSET_STORAGE) private readonly assets: AiAssetStoragePort,
    private readonly billing: AiGenerationBilling,
  ) {}

  async execute(input: GenerateCoverInput): Promise<{ url: string }> {
    if (!(await this.images.isAvailable())) throw new AiImageNotConfiguredError();
    assertSafePromptInput("titre", input.title, PROMPT_INPUT_LIMITS.title);
    assertSafePromptInput("sous-titre", input.subtitle, PROMPT_INPUT_LIMITS.subtitle);
    assertSafePromptInput("catégorie", input.category, PROMPT_INPUT_LIMITS.title);

    const ticket = await this.billing.open("cover", input);
    const image = await this.images.generate(
      buildCoverPrompt({ title: input.title, subtitle: input.subtitle, category: input.category }),
    );
    // Le stockage contrôle le vrai type de l'image ; l'échec avant débit ne coûte rien.
    const url = await this.assets.storeImage(image);
    try {
      return await chargeThenSave(ticket, input.title, async () => ({ url }));
    } catch (error) {
      // Débit refusé : l'image stockée n'est référencée par rien, on ne la laisse pas sur le disque.
      await this.assets
        .remove(url)
        .catch((cleanupError: unknown) =>
          this.logger.warn(`Suppression de l'image orpheline impossible : ${String(cleanupError)}`),
        );
      throw error;
    }
  }
}
