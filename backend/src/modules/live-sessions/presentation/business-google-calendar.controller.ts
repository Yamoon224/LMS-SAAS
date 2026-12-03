import { Body, Controller, Delete, Get, HttpCode, Post } from "@nestjs/common";
import { ApiOperation, ApiProperty, ApiTags } from "@nestjs/swagger";
import { CurrentTenant, CurrentUser, RequirePermissions } from "@shared/decorators";
import type { AuthenticatedUser } from "@shared/decorators/current-user.decorator";
import { IsNotEmpty, IsString, MaxLength } from "class-validator";

import {
  CompleteGoogleCalendarConnectionUseCase,
  DisconnectGoogleCalendarUseCase,
  GetGoogleCalendarStatusUseCase,
  StartGoogleCalendarConnectionUseCase,
} from "../application/google-calendar-connection.use-cases";

export class CompleteGoogleCalendarDto {
  @ApiProperty({ description: "Code d'autorisation renvoyé par Google dans l'URL de redirection." })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2048)
  code!: string;

  @ApiProperty({ description: "Paramètre `state` renvoyé tel quel par Google." })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2048)
  state!: string;
}

/** ENT-53 : connexion du calendrier Google de l'entreprise (OAuth 2.0) pour ses sessions live. */
@ApiTags("Entreprise / Sessions live")
@Controller("business/google-calendar")
export class BusinessGoogleCalendarController {
  constructor(
    private readonly getStatusUseCase: GetGoogleCalendarStatusUseCase,
    private readonly startConnectionUseCase: StartGoogleCalendarConnectionUseCase,
    private readonly completeConnectionUseCase: CompleteGoogleCalendarConnectionUseCase,
    private readonly disconnectUseCase: DisconnectGoogleCalendarUseCase,
  ) {}

  @Get()
  @RequirePermissions("live-sessions.manage")
  @ApiOperation({ summary: "État de la connexion Google Calendar de l'entreprise (ENT-53)" })
  status(@CurrentTenant() tenantId: string) {
    return this.getStatusUseCase.execute(tenantId);
  }

  @Post("connect")
  @HttpCode(200)
  @RequirePermissions("live-sessions.manage")
  @ApiOperation({
    summary:
      "Démarrer le consentement Google : renvoie l'URL vers laquelle rediriger l'utilisateur",
  })
  connect(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser) {
    return this.startConnectionUseCase.execute(tenantId, user.userId);
  }

  @Post("callback")
  @HttpCode(200)
  @RequirePermissions("live-sessions.manage")
  @ApiOperation({
    summary: "Terminer le consentement Google avec le code et le state de la redirection",
  })
  callback(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CompleteGoogleCalendarDto,
  ) {
    return this.completeConnectionUseCase.execute({
      tenantId,
      userId: user.userId,
      code: dto.code,
      state: dto.state,
    });
  }

  @Delete()
  @HttpCode(204)
  @RequirePermissions("live-sessions.manage")
  @ApiOperation({
    summary: "Déconnecter le calendrier Google (repli sur le compte de service de la plateforme)",
  })
  async disconnect(@CurrentTenant() tenantId: string): Promise<void> {
    await this.disconnectUseCase.execute(tenantId);
  }
}
