import { Body, Controller, HttpCode, Post } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { RequirePermissions } from "@shared/decorators";

import { TestAiProviderUseCase } from "../application/test-ai-provider.use-case";

import { TestAiProviderDto } from "./dto/ai-provider.dto";

/** Essai de connexion des fournisseurs d'IA (texte et images), depuis l'écran Intégrations. */
@ApiTags("Admin / Intégrations")
@Controller("admin/ai-content")
export class AdminAiProviderController {
  constructor(private readonly testUseCase: TestAiProviderUseCase) {}

  @Post("test")
  @HttpCode(200)
  @RequirePermissions("integrations.manage")
  @ApiOperation({
    summary: "Tester le fournisseur d'IA de contenu ou d'images avec sa configuration effective",
  })
  test(@Body() dto: TestAiProviderDto) {
    return this.testUseCase.execute(dto.target);
  }
}
