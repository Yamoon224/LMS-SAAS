import { Inject, Injectable, Logger } from "@nestjs/common";

import {
  GOOGLE_CALENDAR_CONNECTION_REPOSITORY,
  GOOGLE_OAUTH,
  GoogleOAuthNotConfiguredError,
  InvalidGoogleOAuthStateError,
  OAUTH_STATE_SIGNER,
} from "../domain/google-calendar.ports";
import type {
  GoogleCalendarConnectionRepositoryPort,
  GoogleOAuthPort,
  OAuthStateSignerPort,
} from "../domain/google-calendar.ports";

export interface GoogleCalendarStatus {
  /** La plateforme a renseigné les identifiants OAuth : la connexion est proposée aux entreprises. */
  oauthConfigured: boolean;
  connected: boolean;
  accountEmail: string | null;
  calendarId: string | null;
}

async function statusFor(
  tenantId: string,
  connections: GoogleCalendarConnectionRepositoryPort,
  oauth: GoogleOAuthPort,
): Promise<GoogleCalendarStatus> {
  const [connection, oauthConfigured] = await Promise.all([
    connections.find(tenantId),
    oauth.isConfigured(),
  ]);
  return {
    oauthConfigured,
    connected: connection !== null,
    accountEmail: connection?.accountEmail ?? null,
    calendarId: connection?.calendarId ?? null,
  };
}

/** ENT-53 : état de la connexion Google Calendar de l'entreprise (jamais le refresh token). */
@Injectable()
export class GetGoogleCalendarStatusUseCase {
  constructor(
    @Inject(GOOGLE_CALENDAR_CONNECTION_REPOSITORY)
    private readonly connections: GoogleCalendarConnectionRepositoryPort,
    @Inject(GOOGLE_OAUTH) private readonly oauth: GoogleOAuthPort,
  ) {}

  execute(tenantId: string): Promise<GoogleCalendarStatus> {
    return statusFor(tenantId, this.connections, this.oauth);
  }
}

/** ENT-53 : démarre le consentement OAuth 2.0 (URL Google, `state` signé lié à l'entreprise et à l'utilisateur). */
@Injectable()
export class StartGoogleCalendarConnectionUseCase {
  constructor(
    @Inject(GOOGLE_OAUTH) private readonly oauth: GoogleOAuthPort,
    @Inject(OAUTH_STATE_SIGNER) private readonly signer: OAuthStateSignerPort,
  ) {}

  async execute(
    tenantId: string,
    userId: string,
    now: Date = new Date(),
  ): Promise<{ url: string }> {
    if (!(await this.oauth.isConfigured())) {
      throw new GoogleOAuthNotConfiguredError(
        "La connexion Google n'est pas configurée sur la plateforme (GOOGLE_OAUTH_CLIENT_ID / SECRET / REDIRECT_URI).",
      );
    }
    const state = this.signer.sign({ tenantId, userId }, now);
    return { url: await this.oauth.buildConsentUrl(state) };
  }
}

export interface CompleteGoogleCalendarConnectionInput {
  tenantId: string;
  userId: string;
  code: string;
  state: string;
}

/**
 * ENT-53 : termine le consentement. Le `state` doit être signé, non expiré et émis pour CETTE entreprise et CET
 * utilisateur : un lien de consentement transmis à un tiers ne peut pas rattacher son compte Google à une autre
 * entreprise. Le refresh token est stocké chiffré ; une reconnexion remplace la précédente.
 */
@Injectable()
export class CompleteGoogleCalendarConnectionUseCase {
  private readonly logger = new Logger(CompleteGoogleCalendarConnectionUseCase.name);

  constructor(
    @Inject(GOOGLE_CALENDAR_CONNECTION_REPOSITORY)
    private readonly connections: GoogleCalendarConnectionRepositoryPort,
    @Inject(GOOGLE_OAUTH) private readonly oauth: GoogleOAuthPort,
    @Inject(OAUTH_STATE_SIGNER) private readonly signer: OAuthStateSignerPort,
  ) {}

  async execute(
    input: CompleteGoogleCalendarConnectionInput,
    now: Date = new Date(),
  ): Promise<GoogleCalendarStatus> {
    const payload = this.signer.verify(input.state, now);
    if (!payload || payload.tenantId !== input.tenantId || payload.userId !== input.userId) {
      throw new InvalidGoogleOAuthStateError(
        "La demande de connexion Google est invalide ou expirée. Recommencez.",
      );
    }

    const tokens = await this.oauth.exchangeCode(input.code);
    const previous = await this.connections.find(input.tenantId);
    await this.connections.upsert({
      tenantId: input.tenantId,
      accountEmail: tokens.accountEmail,
      refreshToken: tokens.refreshToken,
      connectedById: input.userId,
    });
    if (previous && previous.refreshToken !== tokens.refreshToken) {
      // L'ancien jeton n'a plus d'usage : on le révoque sans bloquer la connexion si Google refuse.
      await this.oauth.revoke(previous.refreshToken).catch((error: unknown) => {
        this.logger.warn(
          `Révocation de l'ancien jeton Google impossible (${input.tenantId}) : ${String(error)}`,
        );
      });
    }
    return statusFor(input.tenantId, this.connections, this.oauth);
  }
}

/** ENT-53 : déconnexion. Les prochaines sessions utiliseront le compte de service de la plateforme (repli). */
@Injectable()
export class DisconnectGoogleCalendarUseCase {
  private readonly logger = new Logger(DisconnectGoogleCalendarUseCase.name);

  constructor(
    @Inject(GOOGLE_CALENDAR_CONNECTION_REPOSITORY)
    private readonly connections: GoogleCalendarConnectionRepositoryPort,
    @Inject(GOOGLE_OAUTH) private readonly oauth: GoogleOAuthPort,
  ) {}

  async execute(tenantId: string): Promise<void> {
    const connection = await this.connections.find(tenantId);
    if (!connection) return;
    await this.connections.delete(tenantId);
    await this.oauth.revoke(connection.refreshToken).catch((error: unknown) => {
      this.logger.warn(`Révocation du jeton Google impossible (${tenantId}) : ${String(error)}`);
    });
  }
}
