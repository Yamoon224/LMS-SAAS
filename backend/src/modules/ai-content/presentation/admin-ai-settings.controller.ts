import { Body, Controller, Get, Put } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser, RequirePermissions } from "@shared/decorators";
import type { AuthenticatedUser } from "@shared/decorators/current-user.decorator";

import {
  GetAiRevenueUseCase,
  GetAiSettingsViewUseCase,
  UpdateAiSettingsUseCase,
} from "../application/ai-settings.use-cases";

import { UpdateAiSettingsDto } from "./dto/ai-settings.dto";

/** Paramètres de la génération IA de contenu : tarif en crédits par type et limites de débit. */
@ApiTags("Admin / Génération IA")
@Controller("admin/ai-content-settings")
export class AdminAiSettingsController {
  constructor(
    private readonly viewUseCase: GetAiSettingsViewUseCase,
    private readonly updateUseCase: UpdateAiSettingsUseCase,
    private readonly revenueUseCase: GetAiRevenueUseCase,
  ) {}

  @Get()
  @RequirePermissions("finance-settings.manage")
  @ApiOperation({ summary: "Coûts en crédits, limites, valeurs par défaut, bornes et historique" })
  get() {
    return this.viewUseCase.execute();
  }

  @Put()
  @RequirePermissions("finance-settings.manage")
  @ApiOperation({
    summary: "Modifier coûts et limites (versionné, effet immédiat pour les futures générations)",
  })
  async update(@Body() dto: UpdateAiSettingsDto, @CurrentUser() user: AuthenticatedUser) {
    return {
      settings: await this.updateUseCase.execute(
        {
          costs: dto.costs ? { ...dto.costs } : undefined,
          limits: dto.limits ? { ...dto.limits } : undefined,
        },
        user.userId,
      ),
    };
  }

  @Get("revenue")
  @RequirePermissions("finance-settings.manage")
  @ApiOperation({
    summary: "Revenus en crédits IA : crédits consommés par les générations, par mois",
  })
  revenue() {
    return this.revenueUseCase.execute();
  }
}
