import { UsersFacade } from "@modules/users/users.facade";
import { Inject, Injectable } from "@nestjs/common";
import { NotFoundDomainError } from "@shared/errors";

import { assertCanJoinLiveSession, joinWindow } from "../domain/live-session-join-window";
import { LIVE_SESSION_REPOSITORY } from "../domain/live-session.repository.port";
import type { LiveSessionRepositoryPort } from "../domain/live-session.repository.port";
import { buildJitsiJoinUrl, readJitsiConfig } from "../infrastructure/jitsi-jwt";
import { JITSI_EVENT_PREFIX } from "../infrastructure/jitsi-video-conference.adapter";

/**
 * Lien de connexion personnel à une session. Pour Jitsi : URL signée (JWT) portant l'identité et le rôle
 * (modérateur pour le formateur), valable jusqu'à la fin de la session. Pour Google Meet (ou une session sans
 * fournisseur Jitsi) : le lien d'origine. Le contrôle d'accès (tenant, inscription) est fait par l'appelant.
 */
@Injectable()
export class GetLiveSessionJoinUrlUseCase {
  constructor(
    @Inject(LIVE_SESSION_REPOSITORY) private readonly sessions: LiveSessionRepositoryPort,
    private readonly usersFacade: UsersFacade,
  ) {}

  async execute(
    liveSessionId: string,
    userId: string,
    options: { moderator: boolean; now?: Date },
  ): Promise<{ joinUrl: string | null }> {
    const session = await this.sessions.findById(liveSessionId);
    if (!session) throw new NotFoundDomainError(`Session live introuvable: ${liveSessionId}`);
    const now = options.now ?? new Date();
    assertCanJoinLiveSession(session, now);

    const eventId = session.googleEventId;
    if (!session.meetLink || !eventId?.startsWith(JITSI_EVENT_PREFIX)) {
      return { joinUrl: session.meetLink };
    }

    const user = await this.usersFacade.findById(userId);
    if (!user) throw new NotFoundDomainError(`Utilisateur introuvable: ${userId}`);
    const room = eventId.slice(JITSI_EVENT_PREFIX.length);
    const { closesAt } = joinWindow(session);
    const joinUrl = buildJitsiJoinUrl(
      readJitsiConfig(),
      room,
      { id: user.id, name: user.fullName, email: user.email, moderator: options.moderator },
      closesAt,
      now,
    );
    return { joinUrl };
  }
}
