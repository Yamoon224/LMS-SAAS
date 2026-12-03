import { randomBytes } from "node:crypto";

import { Injectable } from "@nestjs/common";

import type {
  ConferenceEvent,
  CreateConferenceEventRequest,
  VideoConferenceProviderPort,
} from "../domain/video-conference-provider.port";

import { jitsiRoomName, readJitsiConfig } from "./jitsi-jwt";

/** Préfixe de l'identifiant d'événement : permet d'aiguiller annulation et invitations vers Jitsi. */
export const JITSI_EVENT_PREFIX = "jitsi:";

/**
 * Adaptateur Jitsi Meet (open source, auto-hébergeable, sans abonnement). Une salle Jitsi n'a pas besoin d'être
 * créée côté serveur : elle existe dès que le premier participant se connecte. On génère donc un nom de salle non
 * devinable et on renvoie son adresse. Les invités reçoivent le lien par les notifications de la plateforme ; le
 * lien personnel (jeton JWT, rôle modérateur/participant) est produit à la connexion, pas ici.
 */
@Injectable()
export class JitsiVideoConferenceAdapter implements VideoConferenceProviderPort {
  async createEvent(request: CreateConferenceEventRequest): Promise<ConferenceEvent> {
    const config = readJitsiConfig();
    const room = jitsiRoomName(request.title, randomBytes(8).toString("hex"));
    return {
      providerEventId: `${JITSI_EVENT_PREFIX}${room}`,
      meetLink: `${config.baseUrl}/${encodeURIComponent(room)}`,
    };
  }

  /** Rien à supprimer : la salle disparaît d'elle-même, et les jetons expirent à la fin de la session. */
  async cancelEvent(): Promise<void> {
    return;
  }

  /** Aucun carnet d'invités côté Jitsi : l'accès est contrôlé par la plateforme (inscription + fenêtre horaire). */
  async addAttendees(): Promise<void> {
    return;
  }
}
