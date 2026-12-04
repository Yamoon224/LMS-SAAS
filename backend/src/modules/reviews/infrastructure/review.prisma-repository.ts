import { Injectable } from "@nestjs/common";
import { PrismaService } from "@shared/prisma/prisma.service";

import { roundAverage } from "../domain/course-review";
import type { CourseReviewRecord, CourseReviewWithAuthor, ReviewSummary } from "../domain/course-review";
import type { ReviewPage, ReviewRepositoryPort } from "../domain/review.repository.port";

const toRecord = (r: CourseReviewRecord): CourseReviewRecord => ({
  id: r.id,
  tenantId: r.tenantId,
  courseId: r.courseId,
  userId: r.userId,
  rating: r.rating,
  comment: r.comment,
  createdAt: r.createdAt,
  updatedAt: r.updatedAt,
});

@Injectable()
export class ReviewPrismaRepository implements ReviewRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async upsert(data: {
    tenantId: string;
    courseId: string;
    userId: string;
    rating: number;
    comment: string | null;
  }): Promise<CourseReviewRecord> {
    const record = await this.prisma.courseReview.upsert({
      where: { courseId_userId: { courseId: data.courseId, userId: data.userId } },
      create: data,
      update: { rating: data.rating, comment: data.comment },
    });
    return toRecord(record);
  }

  async findByCourseAndUser(courseId: string, userId: string): Promise<CourseReviewRecord | null> {
    const record = await this.prisma.courseReview.findUnique({
      where: { courseId_userId: { courseId, userId } },
    });
    return record ? toRecord(record) : null;
  }

  async deleteByCourseAndUser(courseId: string, userId: string): Promise<boolean> {
    const result = await this.prisma.courseReview.deleteMany({ where: { courseId, userId } });
    return result.count > 0;
  }

  async findById(id: string): Promise<CourseReviewRecord | null> {
    const record = await this.prisma.courseReview.findUnique({ where: { id } });
    return record ? toRecord(record) : null;
  }

  async deleteById(id: string): Promise<void> {
    await this.prisma.courseReview.deleteMany({ where: { id } });
  }

  async listByCourse(tenantId: string, courseId: string, page: ReviewPage): Promise<CourseReviewWithAuthor[]> {
    const records = await this.prisma.courseReview.findMany({
      where: { tenantId, courseId },
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: page.skip,
      take: page.take,
      include: { user: { select: { firstName: true, lastName: true } } },
    });
    return records.map((r) => ({
      ...toRecord(r),
      authorFirstName: r.user.firstName,
      authorLastName: r.user.lastName,
    }));
  }

  async countByRating(tenantId: string, courseId: string): Promise<Map<number, number>> {
    const groups = await this.prisma.courseReview.groupBy({
      by: ["rating"],
      where: { tenantId, courseId },
      _count: { _all: true },
    });
    return new Map(groups.map((g) => [g.rating, g._count._all]));
  }

  async summaries(courseIds: string[]): Promise<Map<string, ReviewSummary>> {
    if (courseIds.length === 0) {
      return new Map();
    }
    const groups = await this.prisma.courseReview.groupBy({
      by: ["courseId"],
      where: { courseId: { in: courseIds } },
      _avg: { rating: true },
      _count: { _all: true },
    });
    return new Map(
      groups
        .filter((g) => g._count._all > 0 && g._avg.rating !== null)
        .map((g) => [g.courseId, { average: roundAverage(g._avg.rating as number), count: g._count._all }]),
    );
  }
}
