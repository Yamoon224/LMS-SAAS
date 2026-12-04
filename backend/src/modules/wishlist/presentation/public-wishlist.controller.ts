import { Controller, Delete, Get, HttpCode, Param, Post, Query } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentTenant, CurrentUser, RequirePermissions } from "@shared/decorators";
import type { AuthenticatedUser } from "@shared/decorators/current-user.decorator";

import {
  AddToWishlistUseCase,
  ListWishlistIdsUseCase,
  ListWishlistUseCase,
  RemoveFromWishlistUseCase,
} from "../application/wishlist.use-cases";

const MAX_PAGE_SIZE = 50;
const DEFAULT_PAGE_SIZE = 12;

function positiveInt(raw: unknown, fallback: number, max = Number.MAX_SAFE_INTEGER): number {
  const value = Number.parseInt(String(raw ?? ""), 10);
  if (!Number.isFinite(value) || value < 1) return fallback;
  return Math.min(value, max);
}

/** Liste de souhaits de l'apprenant connecté, dans le tenant courant. */
@ApiTags("Plateforme publique / Liste de souhaits")
@Controller("public/wishlist")
export class PublicWishlistController {
  constructor(
    private readonly addUseCase: AddToWishlistUseCase,
    private readonly removeUseCase: RemoveFromWishlistUseCase,
    private readonly listUseCase: ListWishlistUseCase,
    private readonly listIdsUseCase: ListWishlistIdsUseCase,
  ) {}

  @Get()
  @RequirePermissions("learner.view-own-enrollments")
  @ApiOperation({ summary: "Ma liste de souhaits (cartes de formations publiées, les plus récemment ajoutées d'abord) ; page/pageSize" })
  async list(@CurrentUser() user: AuthenticatedUser, @CurrentTenant() tenantId: string, @Query() query: Record<string, unknown>) {
    return this.listUseCase.execute(
      user.userId,
      tenantId,
      positiveInt(query.page, 1),
      positiveInt(query.pageSize, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE),
    );
  }

  // Déclarée avant ":courseId" pour la lisibilité ; GET et DELETE n'entrent de toute façon pas en conflit.
  @Get("ids")
  @RequirePermissions("learner.view-own-enrollments")
  @ApiOperation({ summary: "Ids des formations de ma liste de souhaits (état des cœurs)" })
  async ids(@CurrentUser() user: AuthenticatedUser, @CurrentTenant() tenantId: string) {
    return { courseIds: await this.listIdsUseCase.execute(user.userId, tenantId) };
  }

  @Post(":courseId")
  @HttpCode(200)
  @RequirePermissions("learner.view-own-enrollments")
  @ApiOperation({
    summary:
      "Ajoute une formation publiée (idempotent). 404 si non publiée/inconnue/autre tenant ; si l'apprenant y a déjà accès : 200 { wishlisted: false, reason: ALREADY_ENROLLED }",
  })
  async add(@CurrentUser() user: AuthenticatedUser, @CurrentTenant() tenantId: string, @Param("courseId") courseId: string) {
    return this.addUseCase.execute(user.userId, tenantId, courseId);
  }

  @Delete(":courseId")
  @HttpCode(204)
  @RequirePermissions("learner.view-own-enrollments")
  @ApiOperation({ summary: "Retire une formation de la liste (idempotent)" })
  async remove(@CurrentUser() user: AuthenticatedUser, @CurrentTenant() tenantId: string, @Param("courseId") courseId: string) {
    await this.removeUseCase.execute(user.userId, tenantId, courseId);
  }
}
