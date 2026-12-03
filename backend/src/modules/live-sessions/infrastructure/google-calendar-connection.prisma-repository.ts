import { Injectable } from "@nestjs/common";
import { decryptSecret, encryptSecret } from "@shared/crypto/secrets-cipher";
import { PrismaService } from "@shared/prisma/prisma.service";

import type {
  GoogleCalendarConnection,
  GoogleCalendarConnectionRepositoryPort,
  SaveGoogleCalendarConnection,
} from "../domain/google-calendar.ports";

/** Le refresh token est chiffré au repos (AES-256-GCM, SECRETS_ENCRYPTION_KEY). */
@Injectable()
export class GoogleCalendarConnectionPrismaRepository implements GoogleCalendarConnectionRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async find(tenantId: string): Promise<GoogleCalendarConnection | null> {
    const row = await this.prisma.tenantGoogleCalendarConnection.findUnique({
      where: { tenantId },
    });
    if (!row) return null;
    return {
      tenantId: row.tenantId,
      accountEmail: row.accountEmail,
      calendarId: row.calendarId,
      refreshToken: decryptSecret(row.encryptedRefreshToken),
      connectedById: row.connectedById,
    };
  }

  async upsert(data: SaveGoogleCalendarConnection): Promise<void> {
    const values = {
      accountEmail: data.accountEmail,
      calendarId: data.calendarId ?? "primary",
      encryptedRefreshToken: encryptSecret(data.refreshToken),
      connectedById: data.connectedById,
    };
    await this.prisma.tenantGoogleCalendarConnection.upsert({
      where: { tenantId: data.tenantId },
      create: { tenantId: data.tenantId, ...values },
      update: values,
    });
  }

  async delete(tenantId: string): Promise<boolean> {
    const { count } = await this.prisma.tenantGoogleCalendarConnection.deleteMany({
      where: { tenantId },
    });
    return count > 0;
  }
}
