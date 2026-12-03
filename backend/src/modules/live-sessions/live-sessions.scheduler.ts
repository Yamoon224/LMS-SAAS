import { Injectable } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";

import { SendLiveSessionRemindersUseCase } from "./application/send-live-session-reminders.use-case";
import { TransitionLiveSessionStatusesUseCase } from "./application/transition-live-session-statuses.use-case";

/** BE: fait avancer les statuts des sessions live selon l'horloge serveur. */
@Injectable()
export class LiveSessionsScheduler {
  constructor(
    private readonly transitionLiveSessionStatusesUseCase: TransitionLiveSessionStatusesUseCase,
    private readonly sendLiveSessionRemindersUseCase: SendLiveSessionRemindersUseCase,
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async transitionStatuses(): Promise<void> {
    await this.transitionLiveSessionStatusesUseCase.execute();
  }

  /** ENT-56 : rappels J-1 / H-1 (le pas de 5 minutes borne le retard d'envoi). */
  @Cron(CronExpression.EVERY_5_MINUTES)
  async sendReminders(): Promise<void> {
    await this.sendLiveSessionRemindersUseCase.execute();
  }
}
