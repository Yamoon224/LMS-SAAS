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
}
