import { CoursesFacade } from "@modules/courses/courses.facade";
import { EnrollmentsFacade } from "@modules/enrollments/enrollments.facade";
import { UsersFacade } from "@modules/users/users.facade";
import { Inject, Injectable } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";

import { ATTENDANCE_REPOSITORY } from "../domain/attendance.repository.port";
import type { AttendanceRepositoryPort } from "../domain/attendance.repository.port";
import type { LiveSession } from "../domain/live-session.entity";
import { LIVE_SESSION_REPOSITORY } from "../domain/live-session.repository.port";
import type { LiveSessionRepositoryPort } from "../domain/live-session.repository.port";
import {
  VIDEO_CONFERENCE_PROVIDER,
  type VideoConferenceProviderPort,
} from "../domain/video-conference-provider.port";
import { buildSessionCalendarFile } from "../domain/live-session-calendar-file";
import { LiveSessionScheduledEvent } from "../live-sessions.events";

export interface ScheduleLiveSessionInput {
  courseId: string;
  moduleId?: string;
  title: string;
  startAt: Date;
  durationMinutes: number;
  timezone: string;
  capacity?: number;
  /** Inscrit d'office les apprenants déjà inscrits à la formation (défaut : oui), dans la limite de la capacité. */
  autoRegister?: boolean;
}

/**
 * ENT-52/ENT-53: planifie une session live et crée automatiquement
 * l'événement Google Calendar avec visioconférence Google Meet, en invitant
 * d'emblée tous les apprenants déjà inscrits à la formation avec un accès
 * actif (ENT-55 couvre les inscriptions ultérieures, via
 * InviteLateEnrolleeListener).
 */
@Injectable()
export class ScheduleLiveSessionUseCase {
  constructor(
    @Inject(LIVE_SESSION_REPOSITORY) private readonly liveSessionRepository: LiveSessionRepositoryPort,
    @Inject(VIDEO_CONFERENCE_PROVIDER)
    private readonly videoConferenceProvider: VideoConferenceProviderPort,
    private readonly coursesFacade: CoursesFacade,
    private readonly enrollmentsFacade: EnrollmentsFacade,
    private readonly usersFacade: UsersFacade,
    private readonly eventEmitter: EventEmitter2,
    @Inject(ATTENDANCE_REPOSITORY) private readonly attendanceRepository: AttendanceRepositoryPort,
  ) {}

  async execute(input: ScheduleLiveSessionInput): Promise<LiveSession> {
    const course = await this.coursesFacade.findById(input.courseId);

    const learners = await this.resolveActiveLearners(input.courseId);
    const attendeeEmails = learners.map((learner) => learner.email);

    // L'événement est créé AVANT la séance : si le fournisseur échoue (identifiants absents, service indisponible),
    // rien n'est enregistré et on ne laisse pas de séance sans lien dans le calendrier.
    const event = await this.videoConferenceProvider.createEvent({
      title: input.title,
      startAt: input.startAt,
      durationMinutes: input.durationMinutes,
      timezone: input.timezone,
      attendeeEmails,
      tenantId: course.tenantId,
    });

    let session: LiveSession;
    try {
      session = await this.liveSessionRepository.create({
        tenantId: course.tenantId,
        courseId: input.courseId,
        moduleId: input.moduleId,
        title: input.title,
        startAt: input.startAt,
        durationMinutes: input.durationMinutes,
        timezone: input.timezone,
        capacity: input.capacity,
      });
    } catch (error) {
      // Compensation : l'événement du fournisseur n'a plus de séance associée.
      await this.videoConferenceProvider.cancelEvent(event.providerEventId, course.tenantId).catch(() => undefined);
      throw error;
    }

    session.attachGoogleMeet(event.meetLink, event.providerEventId);
    await this.liveSessionRepository.save(session);

    if (input.autoRegister ?? true) {
      await this.registerLearners(session, learners.map((learner) => learner.id));
    }

    this.eventEmitter.emit(
      "live-session.scheduled",
      new LiveSessionScheduledEvent(
        session.id,
        input.courseId,
        input.title,
        input.startAt,
        event.meetLink,
        buildSessionCalendarFile(session),
        input.timezone,
      ),
    );

    return session;
  }

  /** Inscrit les apprenants à la séance, sans dépasser la capacité ; un échec isolé n'annule pas la planification. */
  private async registerLearners(session: LiveSession, userIds: string[]): Promise<void> {
    const seats = session.capacity ?? userIds.length;
    for (const userId of userIds.slice(0, Math.max(0, seats))) {
      await this.attendanceRepository.register(session.id, userId).catch(() => undefined);
    }
  }

  private async resolveActiveLearners(courseId: string): Promise<Array<{ id: string; email: string }>> {
    const enrollments = await this.enrollmentsFacade.listForCourse(courseId);
    const activeEnrollments = enrollments.filter((enrollment) => enrollment.hasContentAccess());

    const users = await Promise.all(
      activeEnrollments.map((enrollment) => this.usersFacade.findById(enrollment.userId)),
    );

    return users
      .filter((user): user is NonNullable<typeof user> => user !== null)
      .map((user) => ({ id: user.id, email: user.email }));
  }
}
