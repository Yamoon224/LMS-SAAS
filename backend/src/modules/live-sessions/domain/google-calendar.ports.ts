import { DomainError, ServiceUnavailableDomainError } from "@shared/errors";

import type {
  ConferenceEvent,
  CreateConferenceEventRequest,
} from "./video-conference-provider.port";

/**
 * ENT-53 : ports de l'intégration Google Calendar par entreprise (OAuth 2.0). Rien ici ne connaît le SDK Google :
 * les adaptateurs d'infrastructure l'implémentent, les tests utilisent de faux fournisseurs (aucun identifiant
 * Google n'est nécessaire pour les exécuter).
 */

/** Opérations Calendar nécessaires, sur un calendrier donné, avec des identifiants déjà résolus. */
export interface GoogleCalendarClient {
  createEvent(calendarId: string, request: CreateConferenceEventRequest): Promise<ConferenceEvent>;
  cancelEvent(calendarId: string, eventId: string): Promise<void>;
  addAttendees(calendarId: string, eventId: string, attendeeEmails: string[]): Promise<void>;
}

export interface ServiceAccountCredentials {
  email: string;
  privateKey: string;
}

export interface OAuthClientCredentials {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export interface GoogleCalendarClientFactoryPort {
  /** Compte de service unique de la plateforme (repli). */
  forServiceAccount(credentials: ServiceAccountCredentials): GoogleCalendarClient;
  /** Calendrier d'une entreprise, via son refresh token. */
  forRefreshToken(credentials: OAuthClientCredentials, refreshToken: string): GoogleCalendarClient;
}

export const GOOGLE_CALENDAR_CLIENT_FACTORY = Symbol("GOOGLE_CALENDAR_CLIENT_FACTORY");

export interface GoogleOAuthTokens {
  refreshToken: string;
  accountEmail: string | null;
}

/** Consentement OAuth 2.0 : URL d'autorisation, échange du code, révocation. */
export interface GoogleOAuthPort {
  /** Vrai si l'identifiant client, le secret et l'URI de redirection de la plateforme sont renseignés. */
  isConfigured(): Promise<boolean>;
  buildConsentUrl(state: string): Promise<string>;
  /** Échange le code d'autorisation contre un refresh token (hors ligne). Lève si Google n'en renvoie pas. */
  exchangeCode(code: string): Promise<GoogleOAuthTokens>;
  /** Révocation côté Google ; ne doit jamais empêcher la déconnexion locale. */
  revoke(refreshToken: string): Promise<void>;
}

export const GOOGLE_OAUTH = Symbol("GOOGLE_OAUTH");

export interface GoogleCalendarConnection {
  tenantId: string;
  accountEmail: string | null;
  calendarId: string;
  /** Refresh token en clair : usage interne uniquement, jamais exposé par l'API. */
  refreshToken: string;
  connectedById: string | null;
}

export interface SaveGoogleCalendarConnection {
  tenantId: string;
  accountEmail: string | null;
  calendarId?: string;
  refreshToken: string;
  connectedById: string | null;
}

export interface GoogleCalendarConnectionRepositoryPort {
  find(tenantId: string): Promise<GoogleCalendarConnection | null>;
  /** Le refresh token est chiffré au repos par l'implémentation. */
  upsert(data: SaveGoogleCalendarConnection): Promise<void>;
  delete(tenantId: string): Promise<boolean>;
}

export const GOOGLE_CALENDAR_CONNECTION_REPOSITORY = Symbol(
  "GOOGLE_CALENDAR_CONNECTION_REPOSITORY",
);

export interface OAuthStatePayload {
  tenantId: string;
  userId: string;
}

/** Jeton `state` signé et daté : lie le consentement à l'entreprise ET à l'utilisateur qui l'a demandé (anti-CSRF). */
export interface OAuthStateSignerPort {
  sign(payload: OAuthStatePayload, now: Date): string;
  /** Renvoie la charge si la signature est valide et le jeton non expiré, sinon null. */
  verify(state: string, now: Date): OAuthStatePayload | null;
}

export const OAUTH_STATE_SIGNER = Symbol("OAUTH_STATE_SIGNER");

export class GoogleOAuthNotConfiguredError extends ServiceUnavailableDomainError {
  readonly code = "GOOGLE_OAUTH_NON_CONFIGURE";
}

export class InvalidGoogleOAuthStateError extends DomainError {
  readonly code = "GOOGLE_OAUTH_ETAT_INVALIDE";
}

export class GoogleOAuthExchangeError extends DomainError {
  readonly code = "GOOGLE_OAUTH_ECHEC";
}
