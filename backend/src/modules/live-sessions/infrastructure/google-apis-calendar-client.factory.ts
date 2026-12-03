import { Injectable } from "@nestjs/common";
import { google } from "googleapis";
import type { Auth, calendar_v3 } from "googleapis";
import { nanoid } from "nanoid";

import type {
  GoogleCalendarClient,
  GoogleCalendarClientFactoryPort,
  OAuthClientCredentials,
  ServiceAccountCredentials,
} from "../domain/google-calendar.ports";
import type {
  ConferenceEvent,
  CreateConferenceEventRequest,
} from "../domain/video-conference-provider.port";

/** Client Calendar de l'API Google : seule classe qui parle au SDK `googleapis` pour les événements. */
class GoogleApisCalendarClient implements GoogleCalendarClient {
  constructor(private readonly calendar: calendar_v3.Calendar) {}

  async createEvent(
    calendarId: string,
    request: CreateConferenceEventRequest,
  ): Promise<ConferenceEvent> {
    const endAt = new Date(request.startAt.getTime() + request.durationMinutes * 60_000);
    const response = await this.calendar.events.insert({
      calendarId,
      conferenceDataVersion: 1,
      requestBody: {
        summary: request.title,
        start: { dateTime: request.startAt.toISOString(), timeZone: request.timezone },
        end: { dateTime: endAt.toISOString(), timeZone: request.timezone },
        attendees: request.attendeeEmails.map((email) => ({ email })),
        conferenceData: {
          createRequest: { requestId: nanoid(16), conferenceSolutionKey: { type: "hangoutsMeet" } },
        },
      },
    });

    const providerEventId = response.data.id;
    const meetLink = response.data.hangoutLink;
    if (!providerEventId || !meetLink) {
      throw new Error("Google Calendar n'a pas renvoyé de lien Google Meet.");
    }
    return { providerEventId, meetLink };
  }

  async cancelEvent(calendarId: string, eventId: string): Promise<void> {
    await this.calendar.events.delete({ calendarId, eventId });
  }

  async addAttendees(calendarId: string, eventId: string, attendeeEmails: string[]): Promise<void> {
    const event = await this.calendar.events.get({ calendarId, eventId });
    const existing = event.data.attendees ?? [];
    await this.calendar.events.patch({
      calendarId,
      eventId,
      requestBody: { attendees: [...existing, ...attendeeEmails.map((email) => ({ email }))] },
    });
  }
}

@Injectable()
export class GoogleApisCalendarClientFactory implements GoogleCalendarClientFactoryPort {
  forServiceAccount(credentials: ServiceAccountCredentials): GoogleCalendarClient {
    const auth = new google.auth.JWT({
      email: credentials.email,
      key: credentials.privateKey.replace(/\\n/g, "\n"),
      scopes: ["https://www.googleapis.com/auth/calendar"],
    });
    return new GoogleApisCalendarClient(google.calendar({ version: "v3", auth }));
  }

  forRefreshToken(credentials: OAuthClientCredentials, refreshToken: string): GoogleCalendarClient {
    const auth: Auth.OAuth2Client = new google.auth.OAuth2(
      credentials.clientId,
      credentials.clientSecret,
      credentials.redirectUri,
    );
    auth.setCredentials({ refresh_token: refreshToken });
    return new GoogleApisCalendarClient(google.calendar({ version: "v3", auth }));
  }
}
