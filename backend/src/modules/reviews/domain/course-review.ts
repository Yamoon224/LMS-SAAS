import sanitizeHtmlLib from "sanitize-html";

export const MIN_RATING = 1;
export const MAX_RATING = 5;
export const MAX_COMMENT_LENGTH = 2000;

export interface CourseReviewRecord {
  id: string;
  tenantId: string;
  courseId: string;
  userId: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CourseReviewWithAuthor extends CourseReviewRecord {
  authorFirstName: string;
  authorLastName: string;
}

export interface ReviewSummary {
  average: number;
  count: number;
}

/** Arrondi à une décimale (4,25 -> 4,3). */
export function roundAverage(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Commentaire en TEXTE BRUT : toute balise est retirée (le front l'affiche comme texte), les entités
 * produites par l'assainissement sont décodées, les espaces sont rognés. Vide -> null.
 */
export function normalizeComment(raw: string | null | undefined): string | null {
  if (!raw) {
    return null;
  }
  const stripped = sanitizeHtmlLib(raw, { allowedTags: [], allowedAttributes: {} })
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .trim();
  return stripped.length > 0 ? stripped : null;
}

/** Auteur public : prénom + initiale du nom, jamais d'email ni de nom complet. */
export function publicAuthorName(firstName: string, lastName: string): string {
  const first = firstName.trim();
  const initial = lastName.trim().charAt(0).toUpperCase();
  return initial ? `${first} ${initial}.`.trim() : first;
}
