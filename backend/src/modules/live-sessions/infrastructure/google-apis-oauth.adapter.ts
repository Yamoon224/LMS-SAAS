import { IntegrationsFacade } from "@modules/integrations/integrations.facade";
import { Injectable } from "@nestjs/common";
import { google } from "googleapis";
import type { Auth } from "googleapis";

import {
  GoogleOAuthExchangeError,
  GoogleOAuthNotConfiguredError,
} from "../domain/google-calendar.ports";
import type { GoogleOAuthPort, GoogleOAuthTokens } from "../domain/google-calendar.ports";

/** Création d'événements (dont Meet) + adresse du compte pour l'afficher à l'entreprise. */
const SCOPES = [
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/userinfo.email",
];

/**
 * ENT-53 : OAuth 2.0 Google. Les identifiants de l'application (GOOGLE_OAUTH_CLIENT_ID / _SECRET / _REDIRECT_URI,
 * ou saisis dans l'Admin) sont relus à chaque appel. `access_type=offline` + `prompt=consent` garantissent que Google
 * renvoie un refresh token même pour une entreprise qui se reconnecte.
 *
 * Non testé contre Google (aucun identifiant disponible en développement) : la logique est couverte par les tests
 * des cas d'usage avec un faux fournisseur ; cet adaptateur reste à valider en recette avec de vrais identifiants.
 */
@Injectable()
export class GoogleApisOAuthAdapter implements GoogleOAuthPort {
  constructor(private readonly integrations: IntegrationsFacade) {}

  async isConfigured(): Promise<boolean> {
    const { oauthClientId, oauthClientSecret, oauthRedirectUri } =
      await this.integrations.resolve("GOOGLE_CALENDAR");
    return Boolean(oauthClientId && oauthClientSecret && oauthRedirectUri);
  }

  async buildConsentUrl(state: string): Promise<string> {
    const client = await this.client();
    return client.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      include_granted_scopes: true,
      scope: SCOPES,
      state,
    });
  }

  async exchangeCode(code: string): Promise<GoogleOAuthTokens> {
    const client = await this.client();
    let tokens: Auth.Credentials;
    try {
      ({ tokens } = await client.getToken(code));
    } catch (error) {
      throw new GoogleOAuthExchangeError(
        `Google a refusé le code d'autorisation : ${String(error)}`,
      );
    }
    if (!tokens.refresh_token) {
      throw new GoogleOAuthExchangeError(
        "Google n'a pas renvoyé d'autorisation hors ligne. Retirez l'accès de l'application dans votre compte Google puis recommencez.",
      );
    }

    client.setCredentials(tokens);
    let accountEmail: string | null = null;
    try {
      const info = await google.oauth2({ version: "v2", auth: client }).userinfo.get();
      accountEmail = info.data.email ?? null;
    } catch {
      accountEmail = null; // l'adresse n'est qu'un affichage : sa lecture ne doit pas faire échouer la connexion
    }
    return { refreshToken: tokens.refresh_token, accountEmail };
  }

  async revoke(refreshToken: string): Promise<void> {
    const client = await this.client();
    await client.revokeToken(refreshToken);
  }

  private async client(): Promise<Auth.OAuth2Client> {
    const { oauthClientId, oauthClientSecret, oauthRedirectUri } =
      await this.integrations.resolve("GOOGLE_CALENDAR");
    if (!oauthClientId || !oauthClientSecret || !oauthRedirectUri) {
      throw new GoogleOAuthNotConfiguredError(
        "La connexion Google n'est pas configurée sur la plateforme.",
      );
    }
    return new google.auth.OAuth2(oauthClientId, oauthClientSecret, oauthRedirectUri);
  }
}
