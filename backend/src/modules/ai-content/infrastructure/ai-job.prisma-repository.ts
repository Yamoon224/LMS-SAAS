import { Injectable } from "@nestjs/common";
import type { AiGenerationJob, Prisma } from "@prisma/client";
import { PrismaService } from "@shared/prisma/prisma.service";

import type {
  AiJobRepositoryPort,
  AiJobType,
  AiJobUpdate,
  AiJobView,
  NewAiJob,
} from "../domain/ai-job";

function toView(row: AiGenerationJob): AiJobView {
  return {
    id: row.id,
    type: row.type as AiJobType,
    courseId: row.courseId,
    status: row.status,
    progress: row.progress,
    total: row.total,
    stepLabel: row.stepLabel,
    result: row.result,
    errorCode: row.errorCode,
    errorMessage: row.errorMessage,
    createdAt: row.createdAt,
    startedAt: row.startedAt,
    finishedAt: row.finishedAt,
  };
}

@Injectable()
export class AiJobPrismaRepository implements AiJobRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async create(job: NewAiJob): Promise<AiJobView> {
    return toView(
      await this.prisma.aiGenerationJob.create({
        data: {
          tenantId: job.tenantId,
          userId: job.userId,
          courseId: job.courseId,
          type: job.type,
          total: job.total,
          input: job.input as Prisma.InputJsonValue,
        },
      }),
    );
  }

  async findInTenant(jobId: string, tenantId: string): Promise<AiJobView | null> {
    const row = await this.prisma.aiGenerationJob.findFirst({ where: { id: jobId, tenantId } });
    return row ? toView(row) : null;
  }

  async listForCourse(courseId: string, tenantId: string, limit: number): Promise<AiJobView[]> {
    const rows = await this.prisma.aiGenerationJob.findMany({
      where: { courseId, tenantId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return rows.map(toView);
  }

  async update(jobId: string, patch: AiJobUpdate): Promise<void> {
    const { result, ...rest } = patch;
    await this.prisma.aiGenerationJob.update({
      where: { id: jobId },
      data: {
        ...rest,
        ...(result !== undefined ? { result: result as Prisma.InputJsonValue } : {}),
      },
    });
  }

  async failUnfinished(errorCode: string, errorMessage: string): Promise<number> {
    const { count } = await this.prisma.aiGenerationJob.updateMany({
      where: { status: { in: ["QUEUED", "RUNNING"] } },
      data: { status: "FAILED", errorCode, errorMessage, finishedAt: new Date() },
    });
    return count;
  }
}
