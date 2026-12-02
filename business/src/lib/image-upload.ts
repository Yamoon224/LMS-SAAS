/** Formats et taille acceptés pour une image téléversée (le serveur contrôle aussi le vrai type du fichier). */
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const IMAGE_ACCEPT = "image/png,image/jpeg,image/webp";
const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

/** Contrôle côté client avant l'envoi ; renvoie un message d'erreur en français, ou null si le fichier est acceptable. */
export function validateImageFile(file: { type: string; size: number }): string | null {
  if (!ALLOWED_TYPES.has(file.type))
    return "Format non pris en charge : utilisez une image PNG, JPG ou WebP.";
  if (file.size <= 0) return "Le fichier est vide.";
  if (file.size > IMAGE_MAX_BYTES)
    return `L'image ne peut pas dépasser ${IMAGE_MAX_BYTES / (1024 * 1024)} Mo.`;
  return null;
}
