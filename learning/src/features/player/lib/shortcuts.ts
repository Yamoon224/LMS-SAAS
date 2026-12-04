export type PlayerShortcut = "previous" | "next" | "toggleOutline";

interface KeyLike {
  key: string;
  altKey: boolean;
  shiftKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
}

/**
 * Raccourcis du lecteur : toujours Alt+Maj+touche (jamais une touche seule, qui gênerait la saisie, le lecteur
 * média et les lecteurs d'écran). Alt+Maj+← / → : leçon précédente / suivante ; Alt+Maj+M : contenu du cours.
 */
export function shortcutFor(event: KeyLike): PlayerShortcut | null {
  if (!event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey) return null;
  if (event.key === "ArrowLeft") return "previous";
  if (event.key === "ArrowRight") return "next";
  if (event.key === "m" || event.key === "M") return "toggleOutline";
  return null;
}

/** Vrai quand la cible est un champ de saisie : on n'intercepte alors rien. */
export function isEditableTarget(target: EventTarget | null): boolean {
  const el = target as { tagName?: string; isContentEditable?: boolean } | null;
  if (!el?.tagName) return false;
  return el.isContentEditable === true || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
}
