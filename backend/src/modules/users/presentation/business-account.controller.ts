import { Body, Controller, Get, Patch } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser, SkipSubscriptionCheck } from "@shared/decorators";
import type { AuthenticatedUser } from "@shared/decorators/current-user.decorator";

import { GetOwnProfileUseCase } from "../application/get-own-profile.use-case";
import { UpdateOwnProfileUseCase } from "../application/update-own-profile.use-case";

import { UpdateOwnProfileDto } from "./dto/update-own-profile.dto";

/**
 * Profil du membre de l'entreprise connecté (formateur, gestionnaire) : nom, téléphone, bio et photo publiées sur
 * la fiche des formations. Opération sur son PROPRE compte : l'identité vient du jeton, aucun identifiant n'est
 * accepté en entrée, donc pas de permission de rôle à exiger (comme la 2FA).
 */
@ApiTags("Entreprise / Mon profil")
@Controller("business/account")
export class BusinessAccountController {
  constructor(
    private readonly getOwnProfileUseCase: GetOwnProfileUseCase,
    private readonly updateOwnProfileUseCase: UpdateOwnProfileUseCase,
  ) {}

  @Get("me")
  @SkipSubscriptionCheck()
  @ApiOperation({ summary: "Mon profil (nom, téléphone, bio, photo)" })
  async me(@CurrentUser() user: AuthenticatedUser) {
    return this.getOwnProfileUseCase.execute(user.userId);
  }

  @Patch("me")
  @SkipSubscriptionCheck()
  @ApiOperation({ summary: "Modifier mon profil, dont la bio (1000 caractères) et la photo de formateur" })
  async updateMe(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateOwnProfileDto) {
    await this.updateOwnProfileUseCase.execute(user.userId, {
      firstName: dto.firstName,
      lastName: dto.lastName,
      phone: dto.phone,
      locale: dto.locale,
      bio: dto.bio,
      avatarUrl: dto.avatarUrl,
    });
    return this.getOwnProfileUseCase.execute(user.userId);
  }
}
