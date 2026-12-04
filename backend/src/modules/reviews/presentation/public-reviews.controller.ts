import { Body, Controller, Delete, Get, HttpCode, Param, Put, Query } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentTenant, CurrentUser, Public, RequirePermissions } from "@shared/decorators";
import type { AuthenticatedUser } from "@shared/decorators/current-user.decorator";
import { TenantNotResolvedError } from "@shared/errors";

import {
  DeleteMyReviewUseCase,
  GetMyReviewUseCase,
  ListPublicReviewsUseCase,
  UpsertMyReviewUseCase,
} from "../application/review-use-cases";

import { UpsertReviewDto } from "./dto/upsert-review.dto";

function requireTenant(tenantId: string | undefined): string {
  if (!tenantId) {
    throw new TenantNotResolvedError("Les avis nécessitent une entreprise: utilisez le sous-domaine de l'entreprise.");
  }
  return tenantId;
}

/** Avis et notes des formations : lecture publique, écriture réservée aux apprenants inscrits. */
@ApiTags("Plateforme publique / Avis")
@Controller("public/courses/:courseId/reviews")
export class PublicReviewsController {
  constructor(
    private readonly listPublicReviewsUseCase: ListPublicReviewsUseCase,
    private readonly upsertMyReviewUseCase: UpsertMyReviewUseCase,
    private readonly getMyReviewUseCase: GetMyReviewUseCase,
    private readonly deleteMyReviewUseCase: DeleteMyReviewUseCase,
  ) {}

  @Get()
  @Public()
  @ApiOperation({
    summary: "Avis d'une formation publiée : résumé (moyenne, nombre, répartition) + liste paginée (page, pageSize)",
  })
  list(
    @CurrentTenant() tenantId: string,
    @Param("courseId") courseId: string,
    @Query("page") page?: string,
    @Query("pageSize") pageSize?: string,
  ) {
    return this.listPublicReviewsUseCase.execute(
      requireTenant(tenantId),
      courseId,
      page === undefined ? undefined : Number(page),
      pageSize === undefined ? undefined : Number(pageSize),
    );
  }

  @Get("me")
  @RequirePermissions("learner.take-lesson")
  @ApiOperation({ summary: "Mon avis sur la formation (404 si aucun)" })
  mine(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
    @Param("courseId") courseId: string,
  ) {
    return this.getMyReviewUseCase.execute(tenantId, courseId, user.userId);
  }

  @Put("me")
  @RequirePermissions("learner.take-lesson")
  @ApiOperation({ summary: "Créer ou modifier mon avis (note 1-5, commentaire <= 2000 caractères) ; inscription requise" })
  upsert(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
    @Param("courseId") courseId: string,
    @Body() dto: UpsertReviewDto,
  ) {
    return this.upsertMyReviewUseCase.execute({
      tenantId,
      courseId,
      userId: user.userId,
      rating: dto.rating,
      comment: dto.comment,
    });
  }

  @Delete("me")
  @HttpCode(204)
  @RequirePermissions("learner.take-lesson")
  @ApiOperation({ summary: "Supprimer mon avis" })
  async remove(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
    @Param("courseId") courseId: string,
  ): Promise<void> {
    await this.deleteMyReviewUseCase.execute(tenantId, courseId, user.userId);
  }
}
