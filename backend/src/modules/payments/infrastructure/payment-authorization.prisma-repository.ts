import { Injectable } from "@nestjs/common";
import { decryptSecret, encryptSecret } from "@shared/crypto/secrets-cipher";
import { PrismaService } from "@shared/prisma/prisma.service";

import type {
  PaymentAuthorizationRepositoryPort,
  SaveCardAuthorizationData,
  SavedCardAuthorization,
} from "../domain/payment-authorization.repository.port";

/** Le code d'autorisation est chiffré au repos (AES-256-GCM, SECRETS_ENCRYPTION_KEY), comme les identifiants des passerelles. */
@Injectable()
export class PaymentAuthorizationPrismaRepository implements PaymentAuthorizationRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async upsert(data: SaveCardAuthorizationData): Promise<void> {
    const values = {
      encryptedAuthorizationCode: encryptSecret(data.authorizationCode),
      customerEmail: data.customerEmail,
      last4: data.last4 ?? null,
      brand: data.brand ?? null,
      // Une carte (ré)enregistrée repart sans historique d'échecs.
      failedAttempts: 0,
      lastFailureReason: null,
      lastFailedAt: null,
    };
    await this.prisma.tenantPaymentAuthorization.upsert({
      where: {
        tenantId_providerCode: { tenantId: data.tenantId, providerCode: data.providerCode },
      },
      create: { tenantId: data.tenantId, providerCode: data.providerCode, ...values },
      update: values,
    });
  }

  async findForTenant(tenantId: string): Promise<SavedCardAuthorization | null> {
    const row = await this.prisma.tenantPaymentAuthorization.findFirst({
      where: { tenantId },
      orderBy: { updatedAt: "desc" },
    });
    if (!row) return null;
    return {
      tenantId: row.tenantId,
      providerCode: row.providerCode,
      authorizationCode: decryptSecret(row.encryptedAuthorizationCode),
      customerEmail: row.customerEmail,
      last4: row.last4,
      brand: row.brand,
    };
  }

  async deleteForTenant(tenantId: string): Promise<boolean> {
    const { count } = await this.prisma.tenantPaymentAuthorization.deleteMany({
      where: { tenantId },
    });
    return count > 0;
  }

  async recordFailure(tenantId: string, reason: string, now: Date = new Date()): Promise<number> {
    const row = await this.prisma.tenantPaymentAuthorization.findFirst({
      where: { tenantId },
      orderBy: { updatedAt: "desc" },
      select: { id: true },
    });
    if (!row) return 0;
    const updated = await this.prisma.tenantPaymentAuthorization.update({
      where: { id: row.id },
      data: {
        failedAttempts: { increment: 1 },
        lastFailureReason: reason.slice(0, 500),
        lastFailedAt: now,
      },
      select: { failedAttempts: true },
    });
    return updated.failedAttempts;
  }

  async resetFailures(tenantId: string): Promise<void> {
    await this.prisma.tenantPaymentAuthorization.updateMany({
      where: { tenantId, failedAttempts: { gt: 0 } },
      data: { failedAttempts: 0, lastFailureReason: null, lastFailedAt: null },
    });
  }
}
