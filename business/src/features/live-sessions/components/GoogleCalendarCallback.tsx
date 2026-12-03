"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { useCompleteGoogleCalendar } from "@/features/live-sessions/hooks/useGoogleCalendar";

/**
 * Page de retour de Google (URI de redirection OAuth) : transmet `code` et `state` au serveur, qui vérifie que le
 * consentement a bien été demandé par cet utilisateur pour cette entreprise, puis renvoie vers les sessions live.
 */
export function GoogleCalendarCallback() {
  const router = useRouter();
  const params = useSearchParams();
  const { mutate, isPending, isError } = useCompleteGoogleCalendar();
  const started = useRef(false);

  const code = params.get("code");
  const state = params.get("state");
  const refused = params.get("error");

  useEffect(() => {
    // Un code d'autorisation est à usage unique : on ne l'envoie qu'une fois (React StrictMode rejoue les effets).
    if (started.current || !code || !state) return;
    started.current = true;
    mutate({ code, state }, { onSuccess: () => router.replace("/live-sessions") });
  }, [code, state, mutate, router]);

  const missing = !code || !state;
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      <PageHeader
        title="Connexion Google Calendar"
        description="Finalisation de la connexion à votre compte Google."
      />
      {isPending && <p className="text-muted-foreground text-sm">Connexion en cours…</p>}
      {(refused || missing) && (
        <p className="text-destructive text-sm">
          {refused
            ? "L’accès à votre compte Google a été refusé."
            : "Réponse de Google incomplète."}
        </p>
      )}
      {isError && (
        <p className="text-destructive text-sm">
          La connexion a échoué ou a expiré. Recommencez depuis les sessions live.
        </p>
      )}
      {(refused || missing || isError) && (
        <Button asChild variant="outline" className="self-start">
          <a href="/live-sessions">Retour aux sessions live</a>
        </Button>
      )}
    </div>
  );
}
