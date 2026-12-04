import { Injectable } from "@nestjs/common";

import { GetReviewSummariesUseCase } from "./application/review-use-cases";

/** Seule API publique du module reviews (utilisée par le catalogue pour les notes des cartes). */
@Injectable()
export class ReviewsFacade {
  constructor(private readonly getReviewSummariesUseCase: GetReviewSummariesUseCase) {}

  /** Note moyenne (1 décimale) et nombre d'avis ; les formations sans avis sont absentes de la Map. */
  getSummaries(courseIds: string[]): Promise<Map<string, { average: number; count: number }>> {
    return this.getReviewSummariesUseCase.execute(courseIds);
  }
}
