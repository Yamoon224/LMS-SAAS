import { Injectable } from "@nestjs/common";
import { PrismaService } from "@shared/prisma/prisma.service";

import type { BillingProfile } from "../domain/billing-profile";
import type {
  EnrollmentPricing,
  LearnerBillingProfileRepositoryPort,
  SaleQuoteDataPort,
} from "../domain/sale-quote.ports";

/** Lectures nécessaires au devis d'une vente : pays du vendeur et prix figé de l'inscription de l'apprenant. */
@Injectable()
export class SaleQuoteDataPrismaAdapter implements SaleQuoteDataPort {
  constructor(private readonly prisma: PrismaService) {}

  async tenantCountry(tenantId: string): Promise<string | null> {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { country: true },
    });
    return tenant?.country ?? null;
  }

  async enrollmentPricing(
    enrollmentId: string,
    userId: string,
    tenantId: string,
  ): Promise<EnrollmentPricing | null> {
    const enrollment = await this.prisma.enrollment.findFirst({
      where: { id: enrollmentId, userId, course: { tenantId } },
      select: { pricePaid: true, currency: true, status: true },
    });
    return enrollment
      ? { amount: enrollment.pricePaid, currency: enrollment.currency, status: enrollment.status }
      : null;
  }
}

@Injectable()
export class LearnerBillingProfilePrismaRepository implements LearnerBillingProfileRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async find(userId: string): Promise<BillingProfile | null> {
    const record = await this.prisma.learnerBillingProfile.findUnique({ where: { userId } });
    return record
      ? { companyName: record.companyName, taxId: record.taxId, address: record.address }
      : null;
  }

  async save(userId: string, profile: BillingProfile): Promise<void> {
    await this.prisma.learnerBillingProfile.upsert({
      where: { userId },
      create: { userId, ...profile },
      update: { ...profile },
    });
  }
}
