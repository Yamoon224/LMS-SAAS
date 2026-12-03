import { buildIcsCalendar } from "./ics-calendar";

export interface CalendarFile {
  filename: string;
  content: string;
}

export interface CalendarSession {
  id: string;
  title: string;
  startAt: Date;
  durationMinutes: number;
  meetLink: string | null;
  timezone: string;
}

/**
 * Fichier .ics d'une session live (invitation jointe aux e-mails, ENT-56). Le nom du fichier n'est construit qu'à
 * partir de l'identifiant (jamais du titre) : pas d'injection d'en-tête.
 */
export function buildSessionCalendarFile(
  session: CalendarSession,
  now: Date = new Date(),
): CalendarFile {
  return {
    filename: `session-${session.id.replace(/[^A-Za-z0-9-]/g, "")}.ics`,
    content: buildIcsCalendar({
      uid: session.id,
      title: session.title,
      startAt: session.startAt,
      durationMinutes: session.durationMinutes,
      url: session.meetLink,
      timezone: session.timezone,
      now,
    }),
  };
}
