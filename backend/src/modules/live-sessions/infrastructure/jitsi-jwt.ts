import { createHmac } from "node:crypto";

export interface JitsiConfig {
  /** Adresse publique de l'instance Jitsi, sans barre finale (ex. https://meet.exemple.com). */
  baseUrl: string;
  /** Identifiant d'application (claim `iss`) déclaré côté Jitsi (JWT_APP_ID). Vide = pas d'authentification JWT. */
  appId: string;
  /** Secret partagé HS256 (JWT_APP_SECRET côté Jitsi). Vide = pas d'authentification JWT. */
  appSecret: string;
  /** Domaine XMPP (claim `sub`) ; par défaut le nom d'hôte de baseUrl. */
  subject: string;
}

export interface JitsiParticipant {
  id: string;
  name: string;
  email: string;
  moderator: boolean;
}

const JITSI_DEFAULT_URL = "https://meet.jit.si";

/** Configuration relue à chaque appel (modifiable sans redémarrage de la logique métier). */
export function readJitsiConfig(env: NodeJS.ProcessEnv = process.env): JitsiConfig {
  const baseUrl = (env.JITSI_BASE_URL?.trim() || JITSI_DEFAULT_URL).replace(/\/+$/, "");
  let host = "";
  try {
    host = new URL(baseUrl).hostname;
  } catch {
    host = "";
  }
  return {
    baseUrl,
    appId: env.JITSI_APP_ID?.trim() ?? "",
    appSecret: env.JITSI_APP_SECRET?.trim() ?? "",
    subject: env.JITSI_SUBJECT?.trim() || host,
  };
}

export function isJitsiJwtEnabled(config: JitsiConfig): boolean {
  return config.appId !== "" && config.appSecret !== "";
}

const base64url = (input: Buffer | string): string => Buffer.from(input).toString("base64url");

/** JWT HS256 minimal (pas de dépendance supplémentaire). */
export function signHs256Jwt(payload: Record<string, unknown>, secret: string): string {
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64url(JSON.stringify(payload));
  const signature = createHmac("sha256", secret).update(`${header}.${body}`).digest();
  return `${header}.${body}.${base64url(signature)}`;
}

/** Nom de salle : slug du titre + suffixe aléatoire (non devinable) fourni par l'appelant. */
export function jitsiRoomName(title: string, suffix: string): string {
  const slug = title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return slug ? `${slug}-${suffix}` : suffix;
}

/**
 * Lien de connexion à une salle. Avec l'authentification JWT activée, le jeton porte l'identité de l'utilisateur
 * et son rôle (modérateur pour le formateur) et expire à `expiresAt` ; sinon le lien nu est renvoyé.
 */
export function buildJitsiJoinUrl(
  config: JitsiConfig,
  room: string,
  participant: JitsiParticipant,
  expiresAt: Date,
  now: Date = new Date(),
): string {
  const url = `${config.baseUrl}/${encodeURIComponent(room)}`;
  if (!isJitsiJwtEnabled(config)) return url;
  const token = signHs256Jwt(
    {
      aud: "jitsi",
      iss: config.appId,
      sub: config.subject,
      room,
      nbf: Math.floor(now.getTime() / 1000) - 60,
      exp: Math.floor(expiresAt.getTime() / 1000),
      moderator: participant.moderator,
      context: {
        user: {
          id: participant.id,
          name: participant.name,
          email: participant.email,
          moderator: participant.moderator ? "true" : "false",
          affiliation: participant.moderator ? "owner" : "member",
        },
      },
    },
    config.appSecret,
  );
  return `${url}?jwt=${token}`;
}
