import type { Metadata } from "next";
import { Suspense } from "react";

import { GoogleCalendarCallback } from "@/features/live-sessions/components/GoogleCalendarCallback";

export const metadata: Metadata = {
  title: "Connexion Google Calendar",
};

export default function GoogleCalendarCallbackRoute() {
  return (
    <Suspense fallback={null}>
      <GoogleCalendarCallback />
    </Suspense>
  );
}
