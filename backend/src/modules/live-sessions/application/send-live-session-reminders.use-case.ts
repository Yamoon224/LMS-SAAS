import { Inject, Injectable, Logger } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";

import { buildSessionCalendarFile } from "../domain/live-session-calendar-file";
import { dueReminders } from "../domain/live-session-reminders";
import { LIVE_SESSION_REPOSITORY } from "../domain/live-session.repository.port";
import type { LiveSessionRepositoryPort } from "../domain/live-session.repository.port";
import { LiveSessionReminderEvent } from "../live-sessions.events";

/**
 * ENT-56 : rappels programmés J-1 et H-1. À chaque passage du planificateur, émet `live-session.reminder` pour
 * chaque rappel dû (règles pures dans domain/live-session-reminders). L'envoi est réservé AVANT l'émission
 * (mise à jour conditionnelle atomique) : deux instances ou un passage rejoué n'envoient jamais deux fois le même
 * rappel. Compromis assumé : un rappel réservé dont l'émission échoue n'est pas rejoué (préférence à l'absence de
 * doublon plutôt qu'à l'envoi garanti).
 */
@Injectable()
export class SendLiveSessionRemindersUseCase {
  private readonly logger = new Logger(SendLiveSessionRemindersUseCase.name);

  constructor(
    @Inject(LIVE_SESSION_REPOSITORY)
    private readonly liveSessionRepository: LiveSessionRepositoryPort,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async execute(now: Date = new Date()): Promise<number> {
    const candidates = await this.liveSessionRepository.listReminderCandidates(now);
    let sent = 0;

    for (const { session, dayBeforeSent, hourBeforeSent } of candidates) {
      const kinds = dueReminders({
        startAt: session.startAt,
        createdAt: session.toSnapshot().createdAt,
        now,
        dayBeforeSent,
        hourBeforeSent,
      });

      for (const kind of kinds) {
        try {
          if (!(await this.liveSessionRepository.claimReminder(session.id, kind, now))) continue;
          this.eventEmitter.emit(
            "live-session.reminder",
            new LiveSessionReminderEvent(
              session.id,
              session.courseId,
              session.title,
              session.startAt,
              session.meetLink ?? "",
              kind,
              session.timezone,
              buildSessionCalendarFile(session, now),
            ),
          );
          sent += 1;
        } catch (error) {
          this.logger.error(
            `Rappel ${kind} de la session ${session.id} en erreur : ${String(error)}`,
          );
        }
      }
    }
    return sent;
  }
}
