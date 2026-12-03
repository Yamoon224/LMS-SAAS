"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  useConnectGoogleCalendar,
  useDisconnectGoogleCalendar,
  useGoogleCalendarStatus,
} from "@/features/live-sessions/hooks/useGoogleCalendar";

/**
 * Connexion du calendrier Google de l'entreprise (ENT-53) : les sessions et leurs liens Meet sont alors créés dans
 * son propre calendrier. Sans connexion (ou si la plateforme n'a pas activé OAuth), le compte de service de la
 * plateforme est utilisé.
 */
export function GoogleCalendarCard() {
  const status = useGoogleCalendarStatus();
  const connect = useConnectGoogleCalendar();
  const disconnect = useDisconnectGoogleCalendar();

  if (!status.data) return null;
  const { oauthConfigured, connected, accountEmail } = status.data;
  // Rien à proposer : pas connecté et OAuth non activé sur la plateforme.
  if (!oauthConfigured && !connected) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Calendrier Google</CardTitle>
        <CardDescription>
          {connected
            ? "Vos sessions live et leurs liens Meet sont créés dans votre calendrier Google."
            : "Connectez votre compte Google pour créer vos sessions live et leurs liens Meet dans votre propre calendrier. À défaut, le calendrier de la plateforme est utilisé."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="font-medium">
          {connected ? `Connecté${accountEmail ? ` : ${accountEmail}` : ""}` : "Non connecté"}
        </p>
        {connected ? (
          <Button
            variant="outline"
            size="sm"
            disabled={disconnect.isPending}
            onClick={() => disconnect.mutate()}
          >
            Déconnecter
          </Button>
        ) : (
          <Button size="sm" disabled={connect.isPending} onClick={() => connect.mutate()}>
            Connecter Google Calendar
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
