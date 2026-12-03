import { Injectable } from "@nestjs/common";

import type {
  ConferenceEvent,
  CreateConferenceEventRequest,
  VideoConferenceProviderPort,
} from "../domain/video-conference-provider.port";

import { GoogleCalendarVideoConferenceAdapter } from "./google-calendar-video-conference.adapter";
import { JITSI_EVENT_PREFIX, JitsiVideoConferenceAdapter } from "./jitsi-video-conference.adapter";

/** Fournisseur utilisé pour les NOUVELLES sessions : VIDEO_CONFERENCE_PROVIDER=jitsi|google (défaut : google). */
export function selectedProvider(env: NodeJS.ProcessEnv = process.env): "jitsi" | "google" {
  return env.VIDEO_CONFERENCE_PROVIDER?.trim().toLowerCase() === "jitsi" ? "jitsi" : "google";
}

/**
 * Aiguille vers Jitsi ou Google Meet. La création suit la configuration ; l'annulation et les invitations suivent
 * le fournisseur qui a créé l'événement (préfixe de l'identifiant), donc les sessions Google existantes restent
 * gérables après un basculement vers Jitsi.
 */
@Injectable()
export class VideoConferenceRouterAdapter implements VideoConferenceProviderPort {
  constructor(
    private readonly google: GoogleCalendarVideoConferenceAdapter,
    private readonly jitsi: JitsiVideoConferenceAdapter,
  ) {}

  createEvent(request: CreateConferenceEventRequest): Promise<ConferenceEvent> {
    return selectedProvider() === "jitsi" ? this.jitsi.createEvent(request) : this.google.createEvent(request);
  }

  cancelEvent(providerEventId: string, tenantId?: string): Promise<void> {
    return providerEventId.startsWith(JITSI_EVENT_PREFIX)
      ? this.jitsi.cancelEvent()
      : this.google.cancelEvent(providerEventId, tenantId);
  }

  addAttendees(providerEventId: string, attendeeEmails: string[], tenantId?: string): Promise<void> {
    return providerEventId.startsWith(JITSI_EVENT_PREFIX)
      ? this.jitsi.addAttendees()
      : this.google.addAttendees(providerEventId, attendeeEmails, tenantId);
  }
}
