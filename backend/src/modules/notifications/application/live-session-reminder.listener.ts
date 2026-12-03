import { EnrollmentsFacade } from "@modules/enrollments/enrollments.facade";
import { LiveSessionReminderEvent } from "@modules/live-sessions/live-sessions.events";
import { Injectable, Logger } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";

import { NotificationChannel } from "../domain/notification-channel";

import { formatSessionStart } from "./format-session-start";
import { NotifyUserUseCase } from "./notify-user.use-case";

/**
 * ENT-56 : rappels J-1 / H-1 aux apprenants inscrits (accès actif) : e-mail avec invitation .ics jointe, et message
 * WhatsApp en plus quand la passerelle est configurée et que l'apprenant a un numéro (sinon NotifyUserUseCase
 * n'enfile rien). L'échec d'un destinataire n'empêche pas les suivants.
 */
@Injectable()
export class LiveSessionReminderListener {
  private readonly logger = new Logger(LiveSessionReminderListener.name);

  constructor(
    private readonly notifyUserUseCase: NotifyUserUseCase,
    private readonly enrollmentsFacade: EnrollmentsFacade,
  ) {}

  @OnEvent("live-session.reminder")
  async handle(event: LiveSessionReminderEvent): Promise<void> {
    const enrollments = await this.enrollmentsFacade.listForCourse(event.courseId);
    const learners = enrollments.filter((enrollment) => enrollment.hasContentAccess());
    const templateKey =
      event.kind === "DAY_BEFORE" ? "live-session.reminder-day" : "live-session.reminder-hour";
    const payload = {
      sessionTitle: event.title,
      startAt: formatSessionStart(event.startAt, event.timezone),
      meetLink: event.meetLink,
    };

    for (const enrollment of learners) {
      const common = { userId: enrollment.userId, templateKey };
      const deliveries = [
        this.notifyUserUseCase.execute({
          ...common,
          channel: NotificationChannel.EMAIL,
          payload: { ...payload, ics: event.ics },
        }),
        this.notifyUserUseCase.execute({
          ...common,
          channel: NotificationChannel.WHATSAPP,
          payload,
        }),
      ];
      for (const result of await Promise.allSettled(deliveries)) {
        if (result.status === "rejected") {
          this.logger.warn(
            `Rappel de session ${event.liveSessionId} non envoyé à ${enrollment.userId} : ${String(result.reason)}`,
          );
        }
      }
    }
  }
}
