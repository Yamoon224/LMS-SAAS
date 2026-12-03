import { createHmac, timingSafeEqual } from "node:crypto";

import { Injectable } from "@nestjs/common";

import type { OAuthStatePayload, OAuthStateSignerPort } from "../domain/google-calendar.ports";

/** Durée de validité d'un consentement en cours. */
export const OAUTH_STATE_TTL_MS = 10 * 60_000;

/**
 * `state` OAuth : base64url(charge JSON) + "." + HMAC-SHA256 (clé dérivée de SECRETS_ENCRYPTION_KEY, avec un
 * contexte dédié pour ne jamais réutiliser la clé de chiffrement telle quelle). Sans état serveur.
 */
@Injectable()
export class HmacOAuthStateSigner implements OAuthStateSignerPort {
  sign(payload: OAuthStatePayload, now: Date): string {
    const json = JSON.stringify({
      t: payload.tenantId,
      u: payload.userId,
      e: now.getTime() + OAUTH_STATE_TTL_MS,
    });
    const body = Buffer.from(json).toString("base64url");
    return `${body}.${this.mac(body)}`;
  }

  verify(state: string, now: Date): OAuthStatePayload | null {
    const [body, signature, ...rest] = state.split(".");
    if (!body || !signature || rest.length > 0) return null;

    const expected = Buffer.from(this.mac(body));
    const received = Buffer.from(signature);
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;

    try {
      const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as {
        t?: unknown;
        u?: unknown;
        e?: unknown;
      };
      if (
        typeof parsed.t !== "string" ||
        typeof parsed.u !== "string" ||
        typeof parsed.e !== "number"
      )
        return null;
      if (parsed.e < now.getTime()) return null;
      return { tenantId: parsed.t, userId: parsed.u };
    } catch {
      return null;
    }
  }

  private mac(body: string): string {
    const secret = process.env.SECRETS_ENCRYPTION_KEY;
    if (!secret)
      throw new Error("SECRETS_ENCRYPTION_KEY doit être défini pour signer l'état OAuth.");
    return createHmac("sha256", `google-oauth-state:${secret}`).update(body).digest("base64url");
  }
}
