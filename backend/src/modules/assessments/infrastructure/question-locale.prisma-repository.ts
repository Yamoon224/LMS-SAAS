import { Injectable } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { PrismaService } from "@shared/prisma/prisma.service";

import type { QuestionLocaleRecord, TranslatableQuestion } from "../domain/question-locale";
import type {
  QuestionLocaleRepositoryPort,
  UpsertQuestionLocaleData,
} from "../domain/question-locale.repository.port";

function toLabels(value: Prisma.JsonValue | null): Record<string, string> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const labels: Record<string, string> = {};
  for (const [id, label] of Object.entries(value)) {
    if (typeof label === "string") labels[id] = label;
  }
  return labels;
}

@Injectable()
export class QuestionLocalePrismaRepository implements QuestionLocaleRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async listTranslatableQuestions(courseId: string): Promise<TranslatableQuestion[]> {
    const records = await this.prisma.question.findMany({
      where: { OR: [{ quiz: { module: { courseId } } }, { exam: { courseId } }] },
      include: { options: { orderBy: { order: "asc" } } },
      orderBy: [{ order: "asc" }],
    });
    return records.map((record) => ({
      id: record.id,
      scope: record.examId ? "EXAM" : "QUIZ",
      statementHtml: record.statementHtml,
      explanation: record.explanation,
      options: record.options.map((option) => ({ id: option.id, label: option.label })),
    }));
  }

  async upsert(courseId: string, data: UpsertQuestionLocaleData): Promise<boolean> {
    const owned = await this.prisma.question.findFirst({
      where: {
        id: data.questionId,
        OR: [{ quiz: { module: { courseId } } }, { exam: { courseId } }],
      },
      select: { id: true },
    });
    if (!owned) return false;
    const content = {
      origin: data.origin,
      statementHtml: data.statementHtml,
      explanation: data.explanation,
      optionLabels: data.optionLabels ?? undefined,
    };
    await this.prisma.questionLocale.upsert({
      where: { questionId_locale: { questionId: data.questionId, locale: data.locale } },
      update: content,
      create: { questionId: data.questionId, locale: data.locale, ...content },
    });
    return true;
  }

  async findForQuestions(
    questionIds: readonly string[],
    locale: string,
  ): Promise<QuestionLocaleRecord[]> {
    if (questionIds.length === 0) return [];
    const records = await this.prisma.questionLocale.findMany({
      where: { questionId: { in: [...questionIds] }, locale },
    });
    return records.map((record) => ({
      questionId: record.questionId,
      locale: record.locale,
      statementHtml: record.statementHtml,
      explanation: record.explanation,
      optionLabels: toLabels(record.optionLabels),
    }));
  }

  async findCourseIdOfAttempt(attemptId: string): Promise<string | null> {
    const attempt = await this.prisma.attempt.findUnique({
      where: { id: attemptId },
      select: {
        exam: { select: { courseId: true } },
        quiz: { select: { module: { select: { courseId: true } } } },
      },
    });
    return attempt?.exam?.courseId ?? attempt?.quiz?.module.courseId ?? null;
  }
}
