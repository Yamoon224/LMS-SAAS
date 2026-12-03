import type { LiveSessionReminderKind } from "./live-session-reminders";
import type { LiveSession } from "./live-session.entity";

/** ENT-56 : session planifiée dont un rappel reste à envoyer, avec l'état des rappels déjà envoyés. */
export interface ReminderCandidate {
  session: LiveSession;
  dayBeforeSent: boolean;
  hourBeforeSent: boolean;
}

export interface CreateLiveSessionData {
  tenantId: string;
  courseId: string;
  moduleId?: string;
  title: string;
  startAt: Date;
  durationMinutes: number;
  timezone: string;
  capacity?: number;
}

/** Port (abstraction) que l'infrastructure (Prisma) doit implémenter. */
export interface LiveSessionRepositoryPort {
  findById(id: string): Promise<LiveSession | null>;
  listByCourse(courseId: string): Promise<LiveSession[]>;
  listByModule(moduleId: string): Promise<LiveSession[]>;
  /** Toutes les sessions d'un tenant (vue d'ensemble du back-office), les plus récentes d'abord. */
  listByTenant(tenantId: string): Promise<LiveSession[]>;
  /** PUB-05 : prochaines sessions (planifiées ou en cours, non terminées avant `from`) de plusieurs formations. */
  listUpcomingByCourses(courseIds: string[], from: Date, limit: number): Promise<LiveSession[]>;
  /** BE: sessions planifiées dont l'heure de début est dépassée, pour le passage automatique en IN_PROGRESS/COMPLETED. */
  listScheduledStartingBefore(cutoff: Date): Promise<LiveSession[]>;
  listInProgressEndingBefore(cutoff: Date): Promise<LiveSession[]>;
  /** ENT-56 : sessions planifiées commençant dans les prochaines 24 h dont au moins un rappel n'est pas parti. */
  listReminderCandidates(now: Date): Promise<ReminderCandidate[]>;
  /** ENT-56 : enregistre l'envoi d'un rappel de façon atomique ; false si un autre passage l'a déjà fait. */
  claimReminder(liveSessionId: string, kind: LiveSessionReminderKind, now: Date): Promise<boolean>;
  create(data: CreateLiveSessionData): Promise<LiveSession>;
  save(session: LiveSession): Promise<void>;
  countRegistrations(liveSessionId: string): Promise<number>;
}

export const LIVE_SESSION_REPOSITORY = Symbol("LIVE_SESSION_REPOSITORY");
