import { Injectable } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { PrismaService } from "@shared/prisma/prisma.service";

import { ExamHasAttemptsError, QuizHasAttemptsError } from "../domain/ai-content.errors";
import type { AiContentRepositoryPort } from "../domain/ai-content.repository.port";
import type {
  AiReviewScope,
  AiReviewStatus,
  CourseContentDigest,
  GeneratedQuestion,
  ModuleDigest,
  ModuleToCreate,
  QuizMode,
} from "../domain/generated-content";

function toQuestionData(question: GeneratedQuestion, order: number) {
  return {
    type: question.type,
    statementHtml: question.statementHtml,
    explanation: question.explanation,
    points: 1,
    order,
    options: {
      create: question.options.map((option, index) => ({
        label: option.label,
        isCorrect: option.isCorrect,
        order: index,
      })),
    },
  } satisfies Omit<Prisma.QuestionCreateInput, "quiz" | "exam">;
}

function stripHtml(html: string | null): string {
  return (html ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Écriture du contenu généré. Les tables modules, lessons, quizzes, questions, options et exams appartiennent au
 * contenu pédagogique ; elles ne sont modifiées ici que pour une génération, toujours dans une transaction.
 */
@Injectable()
export class AiContentPrismaRepository implements AiContentRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async createModule(courseId: string, data: ModuleToCreate) {
    const draftAt = new Date();
    return this.prisma.$transaction(async (tx) => {
      const last = await tx.module.aggregate({ where: { courseId }, _max: { order: true } });
      const courseModule = await tx.module.create({
        data: {
          courseId,
          title: data.title,
          description: data.description,
          order: (last._max.order ?? 0) + 1,
          aiDraftAt: draftAt,
        },
      });
      for (const [index, lesson] of data.lessons.entries()) {
        await tx.lesson.create({
          data: {
            moduleId: courseModule.id,
            title: lesson.title,
            order: index + 1,
            contentHtml: lesson.contentHtml,
            resourceType: "TEXT",
            isMandatory: lesson.isMandatory,
            aiDraftAt: draftAt,
          },
        });
      }
      for (const [index, download] of (data.downloads ?? []).entries()) {
        await tx.lesson.create({
          data: {
            moduleId: courseModule.id,
            title: download.title,
            order: data.lessons.length + index + 1,
            contentHtml: download.contentHtml,
            resourceType: "LINK",
            storageUrl: download.url,
            downloadAllowed: true,
            isMandatory: false,
            aiDraftAt: draftAt,
          },
        });
      }
      if (data.quiz.length > 0) {
        const quiz = await tx.quiz.create({
          data: {
            moduleId: courseModule.id,
            passingScorePercent: 60,
            shuffleQuestions: true,
            shuffleAnswers: true,
            resultsDisplay: "SCORE_AND_ANSWERS",
            aiDraftAt: draftAt,
          },
        });
        for (const [index, question] of data.quiz.entries()) {
          await tx.question.create({
            data: { ...toQuestionData(question, index + 1), quiz: { connect: { id: quiz.id } } },
          });
        }
      }
      return {
        moduleId: courseModule.id,
        lessons: data.lessons.length,
        questions: data.quiz.length,
      };
    });
  }

  async readContentDigest(courseId: string): Promise<CourseContentDigest> {
    const modules = await this.prisma.module.findMany({
      where: { courseId },
      orderBy: { order: "asc" },
      include: {
        lessons: { orderBy: { order: "asc" }, select: { title: true, contentHtml: true } },
      },
    });
    return {
      modules: modules.map((entry) => ({
        title: entry.title,
        lessons: entry.lessons.map((lesson) => ({
          title: lesson.title,
          text: stripHtml(lesson.contentHtml),
        })),
      })),
    };
  }

  async readModuleDigest(moduleId: string): Promise<ModuleDigest> {
    const entry = await this.prisma.module.findUniqueOrThrow({
      where: { id: moduleId },
      include: {
        lessons: { orderBy: { order: "asc" }, select: { title: true, contentHtml: true } },
      },
    });
    return {
      title: entry.title,
      lessons: entry.lessons.map((lesson) => ({
        title: lesson.title,
        text: stripHtml(lesson.contentHtml),
      })),
    };
  }

  async quizHasAttempts(moduleId: string): Promise<boolean> {
    const quiz = await this.prisma.quiz.findUnique({ where: { moduleId }, select: { id: true } });
    if (!quiz) return false;
    return (await this.prisma.attempt.count({ where: { quizId: quiz.id } })) > 0;
  }

  async examHasAttempts(courseId: string): Promise<boolean> {
    const exam = await this.prisma.exam.findUnique({ where: { courseId }, select: { id: true } });
    if (!exam) return false;
    return (await this.prisma.attempt.count({ where: { examId: exam.id } })) > 0;
  }

  async saveQuizQuestions(moduleId: string, questions: GeneratedQuestion[], mode: QuizMode) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.quiz.findUnique({ where: { moduleId }, select: { id: true } });
      const quizId =
        existing?.id ??
        (
          await tx.quiz.create({
            data: {
              moduleId,
              passingScorePercent: 60,
              shuffleQuestions: true,
              shuffleAnswers: true,
              resultsDisplay: "SCORE_AND_ANSWERS",
              aiDraftAt: new Date(),
            },
          })
        ).id;
      if (existing)
        await tx.quiz.update({ where: { id: quizId }, data: { aiDraftAt: new Date() } });
      let start = 0;
      if (existing && mode === "replace") {
        if ((await tx.attempt.count({ where: { quizId } })) > 0) throw new QuizHasAttemptsError();
        await tx.question.deleteMany({ where: { quizId } });
      } else if (existing) {
        const last = await tx.question.aggregate({ where: { quizId }, _max: { order: true } });
        start = last._max.order ?? 0;
      }
      for (const [index, question] of questions.entries()) {
        await tx.question.create({
          data: {
            ...toQuestionData(question, start + index + 1),
            quiz: { connect: { id: quizId } },
          },
        });
      }
      return { quizId, questions: questions.length };
    });
  }

  async saveExamQuestions(courseId: string, questions: GeneratedQuestion[], mode: QuizMode) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.exam.findUnique({ where: { courseId }, select: { id: true } });
      const settings = {
        passingScorePercent: 60,
        maxAttempts: 3,
        timeLimitMinutes: 30,
        allowReentry: false,
      };
      const draftAt = new Date();
      let examId: string;
      let start = 0;
      if (existing) {
        examId = existing.id;
        if (mode === "replace") {
          if ((await tx.attempt.count({ where: { examId } })) > 0) throw new ExamHasAttemptsError();
          await tx.question.deleteMany({ where: { examId } });
          await tx.exam.update({
            where: { id: examId },
            data: { ...settings, aiDraftAt: draftAt },
          });
        } else {
          const last = await tx.question.aggregate({ where: { examId }, _max: { order: true } });
          start = last._max.order ?? 0;
          await tx.exam.update({ where: { id: examId }, data: { aiDraftAt: draftAt } });
        }
      } else {
        examId = (await tx.exam.create({ data: { courseId, ...settings, aiDraftAt: draftAt } })).id;
      }
      for (const [index, question] of questions.entries()) {
        await tx.question.create({
          data: {
            ...toQuestionData(question, start + index + 1),
            exam: { connect: { id: examId } },
          },
        });
      }
      return { examId, questions: questions.length };
    });
  }

  async readReviewStatus(courseId: string): Promise<AiReviewStatus> {
    const pending = { not: null } as const;
    const [modules, exam] = await Promise.all([
      this.prisma.module.findMany({
        where: {
          courseId,
          OR: [
            { aiDraftAt: pending },
            { lessons: { some: { aiDraftAt: pending } } },
            { quiz: { is: { aiDraftAt: pending } } },
          ],
        },
        orderBy: { order: "asc" },
        select: { id: true, title: true },
      }),
      this.prisma.exam.count({ where: { courseId, aiDraftAt: pending } }),
    ]);
    return {
      modules: modules.map((entry) => ({ moduleId: entry.id, title: entry.title })),
      exam: exam > 0,
      pendingCount: modules.length + (exam > 0 ? 1 : 0),
    };
  }

  async markReviewed(courseId: string, scope: AiReviewScope): Promise<number> {
    const everything = !scope.moduleId && !scope.exam;
    const pending = { not: null } as const;
    const cleared = { aiDraftAt: null };
    return this.prisma.$transaction(async (tx) => {
      let updated = 0;
      if (scope.moduleId || everything) {
        const modules = await tx.module.findMany({
          where: scope.moduleId ? { id: scope.moduleId, courseId } : { courseId },
          select: { id: true },
        });
        const ids = modules.map((entry) => entry.id);
        const where = { aiDraftAt: pending };
        updated += (
          await tx.module.updateMany({ where: { id: { in: ids }, ...where }, data: cleared })
        ).count;
        updated += (
          await tx.lesson.updateMany({ where: { moduleId: { in: ids }, ...where }, data: cleared })
        ).count;
        updated += (
          await tx.quiz.updateMany({ where: { moduleId: { in: ids }, ...where }, data: cleared })
        ).count;
      }
      if (scope.exam || everything) {
        updated += (
          await tx.exam.updateMany({ where: { courseId, aiDraftAt: pending }, data: cleared })
        ).count;
      }
      return updated;
    });
  }
}
