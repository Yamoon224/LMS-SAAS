/** Date de début lisible, dans le fuseau de la session (repli sur UTC si le fuseau est inconnu). */
export function formatSessionStart(startAt: Date, timezone?: string): string {
  try {
    return startAt.toLocaleString("fr-FR", {
      timeZone: timezone || "UTC",
      dateStyle: "full",
      timeStyle: "short",
    });
  } catch {
    return startAt.toLocaleString("fr-FR", {
      timeZone: "UTC",
      dateStyle: "full",
      timeStyle: "short",
    });
  }
}
