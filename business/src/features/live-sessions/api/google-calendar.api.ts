import { z } from "zod";

import { apiClient } from "@/lib/api-client";

/** GET /business/google-calendar - connexion Google Calendar de l'entreprise (ENT-53). */
export const googleCalendarStatusSchema = z.object({
  /** La plateforme a configuré OAuth : sinon la connexion n'est pas proposée. */
  oauthConfigured: z.boolean(),
  connected: z.boolean(),
  accountEmail: z.string().nullable(),
  calendarId: z.string().nullable(),
});
export type GoogleCalendarStatus = z.infer<typeof googleCalendarStatusSchema>;

export async function fetchGoogleCalendarStatus(): Promise<GoogleCalendarStatus> {
  return googleCalendarStatusSchema.parse(
    await apiClient.get<unknown>("/business/google-calendar"),
  );
}

/** POST /business/google-calendar/connect - renvoie l'URL de consentement Google. */
export async function startGoogleCalendarConnection(): Promise<{ url: string }> {
  return z
    .object({ url: z.string().url() })
    .parse(await apiClient.post<unknown>("/business/google-calendar/connect"));
}

/** POST /business/google-calendar/callback - termine le consentement avec le code et le state de la redirection. */
export async function completeGoogleCalendarConnection(values: {
  code: string;
  state: string;
}): Promise<GoogleCalendarStatus> {
  return googleCalendarStatusSchema.parse(
    await apiClient.post<unknown, { code: string; state: string }>(
      "/business/google-calendar/callback",
      values,
    ),
  );
}

/** DELETE /business/google-calendar - déconnexion (repli sur le compte de service de la plateforme). */
export async function disconnectGoogleCalendar(): Promise<void> {
  await apiClient.delete<void>("/business/google-calendar");
}
