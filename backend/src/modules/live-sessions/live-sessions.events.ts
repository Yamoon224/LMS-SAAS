/**
 * Événements de domaine publics du module live-sessions. Contrairement aux
 * fichiers de domain/application/infrastructure/presentation, ce fichier est
 * une sortie publique au même titre que la façade - les autres modules
 * peuvent s'y abonner (@OnEvent) sans violer les frontières de couches
 * (section 13.2, "communication entre modules... par événements de domaine").
 */

/** ENT-57 : pointage manuel d'une présence par l'entreprise - consommé par l'audit. */
export class LiveAttendanceMarkedEvent {
  constructor(
    public readonly liveSessionId: string,
    public readonly tenantId: string,
    public readonly actorId: string,
    public readonly learnerUserId: string,
    public readonly present: boolean,
  ) {}
}

/** ENT-53: consommé par le module notifications pour informer les inscrits. */
export class LiveSessionScheduledEvent {
  constructor(
    public readonly liveSessionId: string,
    public readonly courseId: string,
    public readonly title: string,
    public readonly startAt: Date,
    public readonly meetLink: string,
    /** ENT-56 : invitation .ics à joindre à l'e-mail. */
    public readonly ics?: { filename: string; content: string },
    /** Fuseau de la session, pour afficher l'heure locale dans les messages. */
    public readonly timezone?: string,
  ) {}
}

/** ENT-56 : rappel programmé J-1 / H-1, consommé par le module notifications (e-mail + WhatsApp). */
export class LiveSessionReminderEvent {
  constructor(
    public readonly liveSessionId: string,
    public readonly courseId: string,
    public readonly title: string,
    public readonly startAt: Date,
    public readonly meetLink: string,
    public readonly kind: "DAY_BEFORE" | "HOUR_BEFORE",
    public readonly timezone: string,
    public readonly ics: { filename: string; content: string },
  ) {}
}
