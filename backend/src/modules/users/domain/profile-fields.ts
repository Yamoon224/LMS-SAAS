import { DomainError } from "@shared/errors/domain-error";

export const BIO_MAX_LENGTH = 1000;
export const AVATAR_URL_MAX_LENGTH = 600;

export class InvalidProfileFieldError extends DomainError {
  readonly code = "PROFIL_INVALIDE";
}

/** Bio : texte brut, espaces de bord retirés ; vide => null (efface). */
export function normalizeBio(value: string): string | null {
  const bio = value.trim();
  if (bio.length > BIO_MAX_LENGTH) {
    throw new InvalidProfileFieldError(`La bio ne peut pas dépasser ${BIO_MAX_LENGTH} caractères.`);
  }
  return bio === "" ? null : bio;
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

/**
 * Photo : URL absolue `https` sans identifiants intégrés (`http` toléré uniquement pour localhost : stockage de
 * développement). Refuse `javascript:`, `data:` et les chemins relatifs. Vide => null (efface).
 */
export function normalizeAvatarUrl(value: string): string | null {
  const url = value.trim();
  if (url === "") return null;
  if (url.length > AVATAR_URL_MAX_LENGTH) {
    throw new InvalidProfileFieldError("L'adresse de la photo est trop longue.");
  }
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new InvalidProfileFieldError("La photo doit être une URL https:// valide.");
  }
  const secure = parsed.protocol === "https:" || (parsed.protocol === "http:" && LOCAL_HOSTS.has(parsed.hostname));
  if (!secure || !parsed.hostname || parsed.username || parsed.password) {
    throw new InvalidProfileFieldError("La photo doit être une URL https:// valide.");
  }
  return url;
}
