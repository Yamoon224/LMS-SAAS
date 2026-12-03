import { Inject, Injectable } from "@nestjs/common";

import { AiNotConfiguredError } from "../domain/ai-content.errors";
import { CONTENT_GENERATOR } from "../domain/content-generator.port";
import type { ContentGeneratorPort } from "../domain/content-generator.port";
import { IMAGE_GENERATOR } from "../domain/image-generator.port";
import type { ImageGeneratorPort } from "../domain/image-generator.port";

export type AiProviderTarget = "content" | "image";

/**
 * Essai de connexion depuis l'écran Intégrations de l'Admin, avec la configuration EFFECTIVE (enregistrée, sinon
 * environnement). Rien n'est facturé ni enregistré ; l'essai du texte est minimal, celui de l'image produit une vraie
 * image (le fournisseur la facture à la plateforme).
 */
@Injectable()
export class TestAiProviderUseCase {
  constructor(
    @Inject(CONTENT_GENERATOR) private readonly generator: ContentGeneratorPort,
    @Inject(IMAGE_GENERATOR) private readonly images: ImageGeneratorPort,
  ) {}

  async execute(target: AiProviderTarget): Promise<{ ok: true; detail: string }> {
    if (target === "image") {
      const image = await this.images.generate(
        "Une pomme rouge sur une table en bois, photographie simple, sans texte.",
      );
      return { ok: true, detail: `Image reçue (${Math.round(image.length / 1024)} Ko).` };
    }
    if (!(await this.generator.isAvailable())) throw new AiNotConfiguredError();
    const reply = await this.generator.generate({
      system: "Tu réponds en un seul mot.",
      user: "Réponds exactement : OK",
      maxTokens: 16,
    });
    return { ok: true, detail: `Réponse reçue : ${reply.trim().slice(0, 40)}` };
  }
}
