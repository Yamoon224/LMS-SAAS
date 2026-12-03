/**
 * Un libellé de réponse est du HTML EN LIGNE (gras, italique, code) : l'éditeur Tiptap produit un seul paragraphe,
 * dont on retire l'enveloppe `<p>` avant stockage. Un texte brut déjà stocké (sans balise) reste valide tel quel.
 */
export function unwrapInlineHtml(html: string): string {
  return html
    .replace(/<\/p>\s*<p[^>]*>/gi, " ")
    .replace(/^\s*<p[^>]*>/i, "")
    .replace(/<\/p>\s*$/i, "")
    .trim();
}

/** Valeur initiale pour l'éditeur : le contenu en ligne est replacé dans un paragraphe. */
export function wrapInlineHtml(inline: string): string {
  return inline.trim() === "" ? "" : `<p>${inline}</p>`;
}
