/**
 * ENT-56 : règles pures des rappels programmés d'une session live (J-1 et H-1). Aucune dépendance.
 *
 * - J-1 : dès 24 h avant le début ; H-1 : dès 1 h avant le début.
 * - Un rappel n'est dû que si la session existait déjà à l'ouverture de sa fenêtre : une session planifiée 5 h
 *   avant son début n'envoie pas de « rappel J-1 » en même temps que son invitation.
 * - Rattrapage après une panne du planificateur : le rappel J-1 est abandonné s'il reste moins d'une heure
 *   (H-1 le remplace) ; plus aucun rappel une fois la session commencée.
 * - Idempotence : un rappel déjà envoyé n'est jamais renvoyé (l'enregistrement de l'envoi est fait par le dépôt).
 */
export type LiveSessionReminderKind = "DAY_BEFORE" | "HOUR_BEFORE";

export const HOUR_MS = 3_600_000;
export const DAY_MS = 24 * HOUR_MS;

export interface ReminderCheck {
  startAt: Date;
  createdAt: Date;
  now: Date;
  dayBeforeSent: boolean;
  hourBeforeSent: boolean;
}

export function dueReminders(check: ReminderCheck): LiveSessionReminderKind[] {
  const start = check.startAt.getTime();
  const now = check.now.getTime();
  const created = check.createdAt.getTime();
  const remaining = start - now;
  if (remaining <= 0) return [];

  const due: LiveSessionReminderKind[] = [];
  if (
    !check.dayBeforeSent &&
    remaining <= DAY_MS &&
    remaining > HOUR_MS &&
    created <= start - DAY_MS
  ) {
    due.push("DAY_BEFORE");
  }
  if (!check.hourBeforeSent && remaining <= HOUR_MS && created <= start - HOUR_MS) {
    due.push("HOUR_BEFORE");
  }
  return due;
}
