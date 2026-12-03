import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  completeGoogleCalendarConnection,
  disconnectGoogleCalendar,
  fetchGoogleCalendarStatus,
  startGoogleCalendarConnection,
} from "../api/google-calendar.api";

const GOOGLE_CALENDAR_KEY = ["google-calendar"] as const;

export function useGoogleCalendarStatus() {
  return useQuery({ queryKey: GOOGLE_CALENDAR_KEY, queryFn: fetchGoogleCalendarStatus });
}

/** Demande l'URL de consentement puis y redirige le navigateur. */
export function useConnectGoogleCalendar() {
  return useMutation({
    mutationFn: startGoogleCalendarConnection,
    onSuccess: ({ url }) => {
      window.location.assign(url);
    },
  });
}

export function useCompleteGoogleCalendar() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { successMessage: "Calendrier Google connecté." },
    mutationFn: completeGoogleCalendarConnection,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: GOOGLE_CALENDAR_KEY }),
  });
}

export function useDisconnectGoogleCalendar() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { successMessage: "Calendrier Google déconnecté." },
    mutationFn: disconnectGoogleCalendar,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: GOOGLE_CALENDAR_KEY }),
  });
}
