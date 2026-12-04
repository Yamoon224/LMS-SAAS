import { Injectable } from "@nestjs/common";
import { PrismaService } from "@shared/prisma/prisma.service";

import type { WishlistEntry, WishlistRepositoryPort } from "../domain/wishlist.repository.port";

@Injectable()
export class WishlistPrismaRepository implements WishlistRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async add(userId: string, courseId: string, tenantId: string): Promise<void> {
    await this.prisma.wishlistItem.upsert({
      where: { userId_courseId: { userId, courseId } },
      create: { userId, courseId, tenantId },
      update: {},
    });
  }

  async remove(userId: string, courseId: string, tenantId: string): Promise<void> {
    await this.prisma.wishlistItem.deleteMany({ where: { userId, courseId, tenantId } });
  }

  async listByUser(userId: string, tenantId?: string): Promise<WishlistEntry[]> {
    const rows = await this.prisma.wishlistItem.findMany({
      where: tenantId ? { userId, tenantId } : { userId },
      orderBy: { createdAt: "desc" },
      select: { courseId: true, createdAt: true },
    });
    return rows.map((row) => ({ courseId: row.courseId, createdAt: row.createdAt }));
  }
}
