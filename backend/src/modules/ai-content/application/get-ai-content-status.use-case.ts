import { Inject, Injectable } from "@nestjs/common";

import { CONTENT_GENERATOR } from "../domain/content-generator.port";
import type { ContentGeneratorPort } from "../domain/content-generator.port";

/** Indique si la génération par IA est disponible (clé API configurée), pour afficher ou masquer les actions. */
@Injectable()
export class GetAiContentStatusUseCase {
  constructor(@Inject(CONTENT_GENERATOR) private readonly generator: ContentGeneratorPort) {}

  async execute(): Promise<{ available: boolean }> {
    return { available: await this.generator.isAvailable() };
  }
}
