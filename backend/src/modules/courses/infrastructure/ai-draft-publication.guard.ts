import { Injectable } from "@nestjs/common";
import { PrismaService } from "@shared/prisma/prisma.service";

import type { CoursePublicationGuardPort } from "../domain/course-publication-guard.port";

/** Compte le contenu IA à relire : même définition que l'écran de relecture (module, leçon ou quiz, et examen). */
@Injectable()
export class AiDraftPublicationGuard implements CoursePublicationGuardPort {
  constructor(private readonly prisma: PrismaService) {}

  async countUnreviewedAiContent(courseId: string): Promise<number> {
    const pending = { not: null } as const;
    const [modules, exam] = await Promise.all([
      this.prisma.module.count({
        where: {
          courseId,
          OR: [
            { aiDraftAt: pending },
            { lessons: { some: { aiDraftAt: pending } } },
            { quiz: { is: { aiDraftAt: pending } } },
          ],
        },
      }),
      this.prisma.exam.count({ where: { courseId, aiDraftAt: pending } }),
    ]);
    return modules + exam;
  }
}
