import { CoursesFacade } from "@modules/courses/courses.facade";
import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentTenant, RequirePermissions } from "@shared/decorators";

import { GenerateCourseOutlineUseCase } from "../application/generate-course-outline.use-case";
import { GenerateExamUseCase } from "../application/generate-exam.use-case";
import { GenerateModuleContentUseCase } from "../application/generate-module-content.use-case";
import { GenerateQuizUseCase } from "../application/generate-quiz.use-case";
import { GetAiContentStatusUseCase } from "../application/get-ai-content-status.use-case";

import {
  GenerateExamDto,
  GenerateModuleDto,
  GenerateOutlineDto,
  GenerateQuizDto,
} from "./dto/ai-content.dto";

/** Génération du contenu d'une formation par IA : plan, modules (leçons, ressources, quiz) et examen final. */
@ApiTags("Entreprise / Génération IA du contenu")
@Controller("business/courses/:courseId/ai-content")
export class BusinessAiContentController {
  constructor(
    private readonly coursesFacade: CoursesFacade,
    private readonly getStatusUseCase: GetAiContentStatusUseCase,
    private readonly generateOutlineUseCase: GenerateCourseOutlineUseCase,
    private readonly generateModuleUseCase: GenerateModuleContentUseCase,
    private readonly generateExamUseCase: GenerateExamUseCase,
  ) {}

  @Get("status")
  @RequirePermissions("courses.manage")
  @ApiOperation({ summary: "La génération IA est-elle disponible (clé API configurée) ?" })
  async status(@CurrentTenant() tenantId: string, @Param("courseId") courseId: string) {
    await this.coursesFacade.assertCourseInTenant(courseId, tenantId);
    return this.getStatusUseCase.execute();
  }

  @Post("outline")
  @RequirePermissions("courses.manage")
  @ApiOperation({ summary: "Proposer un plan de formation à partir du titre (non enregistré)" })
  async outline(
    @CurrentTenant() tenantId: string,
    @Param("courseId") courseId: string,
    @Body() dto: GenerateOutlineDto,
  ) {
    return this.generateOutlineUseCase.execute({ courseId, tenantId, ...dto });
  }

  @Post("modules")
  @RequirePermissions("courses.manage")
  @ApiOperation({ summary: "Générer et enregistrer un module : leçons, ressources et quiz" })
  async module(
    @CurrentTenant() tenantId: string,
    @Param("courseId") courseId: string,
    @Body() dto: GenerateModuleDto,
  ) {
    return this.generateModuleUseCase.execute({ courseId, tenantId, ...dto });
  }

  @Post("exam")
  @RequirePermissions("courses.manage")
  @ApiOperation({ summary: "Générer et enregistrer l'examen final (remplace l'examen existant)" })
  async exam(
    @CurrentTenant() tenantId: string,
    @Param("courseId") courseId: string,
    @Body() dto: GenerateExamDto,
  ) {
    return this.generateExamUseCase.execute({ courseId, tenantId, ...dto });
  }
}

/** Génération IA du quiz d'un module existant (les questions se fondent sur ses leçons). */
@ApiTags("Entreprise / Génération IA du contenu")
@Controller("business/modules/:moduleId/ai-content")
export class BusinessModuleAiContentController {
  constructor(private readonly generateQuizUseCase: GenerateQuizUseCase) {}

  @Post("quiz")
  @RequirePermissions("courses.manage")
  @ApiOperation({ summary: "Générer des questions de quiz pour un module (ajout ou remplacement)" })
  async quiz(
    @CurrentTenant() tenantId: string,
    @Param("moduleId") moduleId: string,
    @Body() dto: GenerateQuizDto,
  ) {
    return this.generateQuizUseCase.execute({ moduleId, tenantId, ...dto });
  }
}
