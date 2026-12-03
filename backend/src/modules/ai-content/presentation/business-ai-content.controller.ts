import { CoursesFacade } from "@modules/courses/courses.facade";
import { Body, Controller, Get, HttpCode, Param, Post } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentTenant, CurrentUser, RequirePermissions } from "@shared/decorators";
import type { AuthenticatedUser } from "@shared/decorators/current-user.decorator";

import { AiGenerationBilling } from "../application/ai-generation-billing.service";
import { AiJobRunner } from "../application/ai-job-runner.service";
import {
  GetAiReviewStatusUseCase,
  MarkAiContentReviewedUseCase,
} from "../application/ai-review.use-cases";
import { GenerateCoverUseCase } from "../application/generate-cover.use-case";
import { GenerateCourseOutlineUseCase } from "../application/generate-course-outline.use-case";
import { GenerateExamUseCase } from "../application/generate-exam.use-case";
import { GenerateModuleContentUseCase } from "../application/generate-module-content.use-case";
import { GenerateQuizUseCase } from "../application/generate-quiz.use-case";
import { GetAiContentStatusUseCase } from "../application/get-ai-content-status.use-case";

import {
  GenerateCourseJobDto,
  GenerateCoverDto,
  GenerateExamDto,
  GenerateExamJobDto,
  GenerateModuleDto,
  GenerateModuleJobDto,
  GenerateOutlineDto,
  GenerateQuizDto,
  MarkReviewedDto,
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
    private readonly billing: AiGenerationBilling,
    private readonly runner: AiJobRunner,
    private readonly reviewStatus: GetAiReviewStatusUseCase,
    private readonly markReviewed: MarkAiContentReviewedUseCase,
  ) {}

  @Get("status")
  @RequirePermissions("courses.manage")
  @ApiOperation({
    summary:
      "Disponibilité de la génération IA (clé API), solde de crédits, tarif par type et limites en vigueur",
  })
  async status(@CurrentTenant() tenantId: string, @Param("courseId") courseId: string) {
    await this.coursesFacade.assertCourseInTenant(courseId, tenantId);
    return {
      ...(await this.getStatusUseCase.execute()),
      ...(await this.billing.estimate(tenantId)),
    };
  }

  @Get("estimate")
  @RequirePermissions("courses.manage")
  @ApiOperation({
    summary: "Estimation du coût en crédits IA : solde, tarif par type de génération, limites",
  })
  async estimate(@CurrentTenant() tenantId: string, @Param("courseId") courseId: string) {
    await this.coursesFacade.assertCourseInTenant(courseId, tenantId);
    return this.billing.estimate(tenantId);
  }

  @Post("outline")
  @RequirePermissions("courses.manage")
  @ApiOperation({ summary: "Proposer un plan de formation à partir du titre (non enregistré)" })
  async outline(
    @CurrentTenant() tenantId: string,
    @Param("courseId") courseId: string,
    @Body() dto: GenerateOutlineDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.generateOutlineUseCase.execute({ courseId, tenantId, userId: user.userId, ...dto });
  }

  @Post("modules")
  @RequirePermissions("courses.manage")
  @ApiOperation({ summary: "Générer et enregistrer un module : leçons, ressources et quiz" })
  async module(
    @CurrentTenant() tenantId: string,
    @Param("courseId") courseId: string,
    @Body() dto: GenerateModuleDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.generateModuleUseCase.execute({ courseId, tenantId, userId: user.userId, ...dto });
  }

  @Post("exam")
  @RequirePermissions("courses.manage")
  @ApiOperation({ summary: "Générer et enregistrer l'examen final (remplace l'examen existant)" })
  async exam(
    @CurrentTenant() tenantId: string,
    @Param("courseId") courseId: string,
    @Body() dto: GenerateExamDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.generateExamUseCase.execute({ courseId, tenantId, userId: user.userId, ...dto });
  }

  @Post("jobs/course")
  @HttpCode(202)
  @RequirePermissions("courses.manage")
  @ApiOperation({
    summary:
      "Générer en arrière-plan tous les modules d'un plan (une tâche, progression module par module) : répond 202 avec la tâche",
  })
  jobCourse(
    @CurrentTenant() tenantId: string,
    @Param("courseId") courseId: string,
    @Body() dto: GenerateCourseJobDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.runner.submitCourse(courseId, { tenantId, userId: user.userId }, dto);
  }

  @Post("jobs/outline")
  @HttpCode(202)
  @RequirePermissions("courses.manage")
  @ApiOperation({
    summary: "Proposer un plan en arrière-plan (résultat dans la tâche, rien n'est enregistré)",
  })
  jobOutline(
    @CurrentTenant() tenantId: string,
    @Param("courseId") courseId: string,
    @Body() dto: GenerateOutlineDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.runner.submitOutline(courseId, { tenantId, userId: user.userId }, dto);
  }

  @Post("jobs/module")
  @HttpCode(202)
  @RequirePermissions("courses.manage")
  @ApiOperation({ summary: "Générer un module en arrière-plan" })
  jobModule(
    @CurrentTenant() tenantId: string,
    @Param("courseId") courseId: string,
    @Body() dto: GenerateModuleJobDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.runner.submitModule(courseId, { tenantId, userId: user.userId }, dto);
  }

  @Post("jobs/exam")
  @HttpCode(202)
  @RequirePermissions("courses.manage")
  @ApiOperation({ summary: "Générer l'examen final en arrière-plan" })
  jobExam(
    @CurrentTenant() tenantId: string,
    @Param("courseId") courseId: string,
    @Body() dto: GenerateExamJobDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.runner.submitExam(courseId, { tenantId, userId: user.userId }, dto);
  }

  @Get("jobs")
  @RequirePermissions("courses.manage")
  @ApiOperation({ summary: "Dernières tâches de génération de la formation (10 au plus)" })
  jobs(@CurrentTenant() tenantId: string, @Param("courseId") courseId: string) {
    return this.runner.listForCourse(courseId, tenantId);
  }

  @Get("jobs/:jobId")
  @RequirePermissions("courses.manage")
  @ApiOperation({ summary: "Statut, progression, résultat ou erreur d'une tâche de génération" })
  job(@CurrentTenant() tenantId: string, @Param("jobId") jobId: string) {
    return this.runner.get(jobId, tenantId);
  }

  @Get("review")
  @RequirePermissions("courses.manage")
  @ApiOperation({
    summary: "Contenu généré par IA qui attend une relecture (badge « Brouillon IA »)",
  })
  review(@CurrentTenant() tenantId: string, @Param("courseId") courseId: string) {
    return this.reviewStatus.execute(courseId, tenantId);
  }

  @Post("review")
  @HttpCode(200)
  @RequirePermissions("courses.manage")
  @ApiOperation({
    summary:
      "Marquer le contenu IA comme relu : tout, un module (moduleId) ou l'examen (exam). Requis avant publication",
  })
  markAsReviewed(
    @CurrentTenant() tenantId: string,
    @Param("courseId") courseId: string,
    @Body() dto: MarkReviewedDto,
  ) {
    return this.markReviewed.execute(courseId, tenantId, dto);
  }
}

/** Génération IA du quiz d'un module existant (les questions se fondent sur ses leçons). */
@ApiTags("Entreprise / Génération IA du contenu")
@Controller("business/modules/:moduleId/ai-content")
export class BusinessModuleAiContentController {
  constructor(
    private readonly generateQuizUseCase: GenerateQuizUseCase,
    private readonly runner: AiJobRunner,
  ) {}

  @Post("jobs/quiz")
  @HttpCode(202)
  @RequirePermissions("courses.manage")
  @ApiOperation({ summary: "Générer le quiz d'un module en arrière-plan" })
  jobQuiz(
    @CurrentTenant() tenantId: string,
    @Param("moduleId") moduleId: string,
    @Body() dto: GenerateQuizDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.runner.submitQuiz(moduleId, { tenantId, userId: user.userId }, dto);
  }

  @Post("quiz")
  @RequirePermissions("courses.manage")
  @ApiOperation({ summary: "Générer des questions de quiz pour un module (ajout ou remplacement)" })
  async quiz(
    @CurrentTenant() tenantId: string,
    @Param("moduleId") moduleId: string,
    @Body() dto: GenerateQuizDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.generateQuizUseCase.execute({ moduleId, tenantId, userId: user.userId, ...dto });
  }
}

/** Image de couverture générée par IA : fonctionne aussi pendant la création, avant que la formation existe. */
@ApiTags("Entreprise / Génération IA du contenu")
@Controller("business/ai-content")
export class BusinessAiCoverController {
  constructor(
    private readonly generateCoverUseCase: GenerateCoverUseCase,
    private readonly getStatusUseCase: GetAiContentStatusUseCase,
    private readonly billing: AiGenerationBilling,
  ) {}

  @Get("status")
  @RequirePermissions("courses.manage")
  @ApiOperation({
    summary:
      "Disponibilité de la génération IA (texte et images), solde et tarifs, hors contexte d'une formation (formulaire de création)",
  })
  async status(@CurrentTenant() tenantId: string) {
    return {
      ...(await this.getStatusUseCase.execute()),
      ...(await this.billing.estimate(tenantId)),
    };
  }

  @Post("cover")
  @HttpCode(200)
  @RequirePermissions("courses.manage")
  @ApiOperation({
    summary:
      "Générer une image de couverture à partir du titre ; renvoie l'adresse de l'image stockée (à enregistrer avec la formation)",
  })
  cover(
    @CurrentTenant() tenantId: string,
    @Body() dto: GenerateCoverDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.generateCoverUseCase.execute({ tenantId, userId: user.userId, ...dto });
  }
}
