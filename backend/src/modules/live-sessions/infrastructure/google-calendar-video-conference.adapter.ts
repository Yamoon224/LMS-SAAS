import { IntegrationsFacade } from "@modules/integrations/integrations.facade";
import { Inject, Injectable, Logger } from "@nestjs/common";

import {
  GOOGLE_CALENDAR_CLIENT_FACTORY,
  GOOGLE_CALENDAR_CONNECTION_REPOSITORY,
} from "../domain/google-calendar.ports";
import type {
  GoogleCalendarClient,
  GoogleCalendarClientFactoryPort,
  GoogleCalendarConnectionRepositoryPort,
} from "../domain/google-calendar.ports";
import type {
  ConferenceEvent,
  CreateConferenceEventRequest,
  VideoConferenceProviderPort,
} from "../domain/video-conference-provider.port";

interface CalendarTarget {
  client: GoogleCalendarClient;
  calendarId: string;
}

/** Autorisation retirée ou expirée côté Google (refresh token révoqué) : le calendrier de l'entreprise est inutilisable. */
export function isGoogleAuthRevoked(error: unknown): boolean {
  const candidate = error as {
    message?: unknown;
    response?: { data?: { error?: unknown } };
  } | null;
  return (
    candidate?.response?.data?.error === "invalid_grant" ||
    (typeof candidate?.message === "string" && candidate.message.includes("invalid_grant"))
  );
}

/**
 * Adaptateur Google Calendar API (section 12.6) : événement avec visioconférence Google Meet (conferenceData).
 *
 * ENT-53 : si l'entreprise a connecté son compte Google (OAuth 2.0), l'événement et le lien Meet sont créés dans
 * SON calendrier. Sinon (pas de connexion, identifiants OAuth de la plateforme absents, autorisation révoquée) on
 * retombe sur le compte de service unique de la plateforme, comme avant. La configuration est relue à chaque appel
 * (ADM-37).
 */
@Injectable()
export class GoogleCalendarVideoConferenceAdapter implements VideoConferenceProviderPort {
  private readonly logger = new Logger(GoogleCalendarVideoConferenceAdapter.name);

  constructor(
    private readonly integrations: IntegrationsFacade,
    @Inject(GOOGLE_CALENDAR_CONNECTION_REPOSITORY)
    private readonly connections: GoogleCalendarConnectionRepositoryPort,
    @Inject(GOOGLE_CALENDAR_CLIENT_FACTORY)
    private readonly clients: GoogleCalendarClientFactoryPort,
  ) {}

  async createEvent(request: CreateConferenceEventRequest): Promise<ConferenceEvent> {
    return this.withCalendar(request.tenantId, (target) =>
      target.client.createEvent(target.calendarId, request),
    );
  }

  async cancelEvent(providerEventId: string, tenantId?: string): Promise<void> {
    try {
      await this.withCalendar(tenantId, (target) =>
        target.client.cancelEvent(target.calendarId, providerEventId),
      );
    } catch (error) {
      this.logger.error(
        `Échec de la suppression de l'événement Google Calendar ${providerEventId}`,
        error,
      );
    }
  }

  async addAttendees(
    providerEventId: string,
    attendeeEmails: string[],
    tenantId?: string,
  ): Promise<void> {
    await this.withCalendar(tenantId, (target) =>
      target.client.addAttendees(target.calendarId, providerEventId, attendeeEmails),
    );
  }

  /** Calendrier de l'entreprise s'il est connecté et utilisable, sinon compte de service (repli). */
  private async withCalendar<T>(
    tenantId: string | undefined,
    operation: (target: CalendarTarget) => Promise<T>,
  ): Promise<T> {
    const tenantTarget = tenantId ? await this.tenantTarget(tenantId) : null;
    if (tenantTarget) {
      try {
        return await operation(tenantTarget);
      } catch (error) {
        if (!isGoogleAuthRevoked(error)) throw error;
        this.logger.warn(
          `Autorisation Google de l'entreprise ${tenantId} révoquée ou expirée : repli sur le compte de service de la plateforme.`,
        );
      }
    }
    return operation(await this.platformTarget());
  }

  private async tenantTarget(tenantId: string): Promise<CalendarTarget | null> {
    const connection = await this.connections.find(tenantId);
    if (!connection) return null;
    const { oauthClientId, oauthClientSecret, oauthRedirectUri } =
      await this.integrations.resolve("GOOGLE_CALENDAR");
    if (!oauthClientId || !oauthClientSecret || !oauthRedirectUri) return null;
    return {
      client: this.clients.forRefreshToken(
        { clientId: oauthClientId, clientSecret: oauthClientSecret, redirectUri: oauthRedirectUri },
        connection.refreshToken,
      ),
      calendarId: connection.calendarId,
    };
  }

  private async platformTarget(): Promise<CalendarTarget> {
    const config = await this.integrations.resolve("GOOGLE_CALENDAR");
    return {
      client: this.clients.forServiceAccount({
        email: config.serviceAccountEmail ?? "",
        privateKey: config.privateKey ?? "",
      }),
      calendarId: config.calendarId || "primary",
    };
  }
}
