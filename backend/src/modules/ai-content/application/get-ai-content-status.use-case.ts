import { Inject, Injectable } from "@nestjs/common";

import { CONTENT_GENERATOR } from "../domain/content-generator.port";
import type { ContentGeneratorPort } from "../domain/content-generator.port";
import { IMAGE_GENERATOR } from "../domain/image-generator.port";
import type { ImageGeneratorPort } from "../domain/image-generator.port";

/** Indique si la génération par IA est disponible (clés API configurées), pour afficher ou masquer les actions. */
@Injectable()
export class GetAiContentStatusUseCase {
  constructor(
    @Inject(CONTENT_GENERATOR) private readonly generator: ContentGeneratorPort,
    @Inject(IMAGE_GENERATOR) private readonly images: ImageGeneratorPort,
  ) {}

  async execute(): Promise<{ available: boolean; coverAvailable: boolean }> {
    const [available, coverAvailable] = await Promise.all([
      this.generator.isAvailable(),
      this.images.isAvailable(),
    ]);
    return { available, coverAvailable };
  }
}
