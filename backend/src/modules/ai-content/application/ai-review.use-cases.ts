import { CoursesFacade } from "@modules/courses/courses.facade";
import { Inject, Injectable } from "@nestjs/common";

import { AI_CONTENT_REPOSITORY } from "../domain/ai-content.repository.port";
import type { AiContentRepositoryPort } from "../domain/ai-content.repository.port";
import type { AiReviewScope, AiReviewStatus } from "../domain/generated-content";

/** Contenu généré par IA qui attend une relecture (badge « Brouillon IA » et blocage de la publication). */
@Injectable()
export class GetAiReviewStatusUseCase {
  constructor(
    private readonly courses: CoursesFacade,
    @Inject(AI_CONTENT_REPOSITORY) private readonly repository: AiContentRepositoryPort,
  ) {}

  async execute(courseId: string, tenantId: string): Promise<AiReviewStatus> {
    await this.courses.assertCourseInTenant(courseId, tenantId);
    return this.repository.readReviewStatus(courseId);
  }
}

/** Le gestionnaire atteste avoir relu le contenu généré : le brouillon IA est levé (tout, un module ou l'examen). */
@Injectable()
export class MarkAiContentReviewedUseCase {
  constructor(
    private readonly courses: CoursesFacade,
    @Inject(AI_CONTENT_REPOSITORY) private readonly repository: AiContentRepositoryPort,
  ) {}

  async execute(
    courseId: string,
    tenantId: string,
    scope: AiReviewScope,
  ): Promise<{ updated: number; status: AiReviewStatus }> {
    await this.courses.assertCourseInTenant(courseId, tenantId);
    const updated = await this.repository.markReviewed(courseId, scope);
    return { updated, status: await this.repository.readReviewStatus(courseId) };
  }
}
