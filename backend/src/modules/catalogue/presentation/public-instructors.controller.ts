import { Controller, Get, Param } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentTenant, Public } from "@shared/decorators";
import { TenantNotResolvedError } from "@shared/errors";

import { GetPublicInstructorUseCase } from "../application/get-public-instructor.use-case";

/** Page formateur publique : formateurs d'au moins une formation publiée du tenant. */
@ApiTags("Plateforme publique / Catalogue")
@Controller("public/instructors")
export class PublicInstructorsController {
  constructor(private readonly getPublicInstructorUseCase: GetPublicInstructorUseCase) {}

  @Get(":id")
  @Public()
  @ApiOperation({ summary: "Profil public d'un formateur : nom, bio, photo, statistiques et formations publiées (jamais d'e-mail)" })
  async findOne(@CurrentTenant() tenantId: string, @Param("id") id: string) {
    if (!tenantId) {
      throw new TenantNotResolvedError("Le profil formateur nécessite une entreprise: utilisez le sous-domaine de l'entreprise.");
    }
    return this.getPublicInstructorUseCase.execute(id, tenantId);
  }
}
