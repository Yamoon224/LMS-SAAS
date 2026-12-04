import { Controller, Delete, Get, HttpCode, Param, Query } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentTenant, CurrentUser, RequirePermissions } from "@shared/decorators";
import type { AuthenticatedUser } from "@shared/decorators/current-user.decorator";

import { ModerateReviewsUseCase } from "../application/review-use-cases";

/** Modération des avis d'une formation de l'entreprise. */
@ApiTags("Entreprise / Avis")
@Controller("business/courses/:courseId/reviews")
export class BusinessReviewsController {
  constructor(private readonly moderateReviewsUseCase: ModerateReviewsUseCase) {}

  @Get()
  @RequirePermissions("courses.manage")
  @ApiOperation({ summary: "Lister les avis d'une formation (page, pageSize)" })
  list(
    @CurrentTenant() tenantId: string,
    @Param("courseId") courseId: string,
    @Query("page") page?: string,
    @Query("pageSize") pageSize?: string,
  ) {
    return this.moderateReviewsUseCase.list(
      tenantId,
      courseId,
      page === undefined ? undefined : Number(page),
      pageSize === undefined ? undefined : Number(pageSize),
    );
  }

  @Delete(":reviewId")
  @HttpCode(204)
  @RequirePermissions("courses.manage")
  @ApiOperation({ summary: "Supprimer un avis (modération, tracé dans le journal d'audit)" })
  async remove(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param("courseId") courseId: string,
    @Param("reviewId") reviewId: string,
  ): Promise<void> {
    await this.moderateReviewsUseCase.remove({ tenantId, courseId, reviewId, actorId: user.userId });
  }
}
