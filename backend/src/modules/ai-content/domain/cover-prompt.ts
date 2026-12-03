/** Consigne d'image de couverture : sans texte (les modèles d'images écrivent mal), style éditorial sobre. */
export function buildCoverPrompt(input: {
  title: string;
  subtitle?: string | null;
  category?: string | null;
}): string {
  return [
    `Image de couverture pour une formation professionnelle intitulée « ${input.title} ».`,
    input.subtitle ? `Thème : ${input.subtitle}.` : "",
    input.category ? `Domaine : ${input.category}.` : "",
    "Style : photographie ou illustration éditoriale moderne, lumineuse, sobre, format paysage 16:9, composition claire avec un sujet principal.",
    "Contraintes : aucun texte, aucune lettre, aucun logo, aucune marque, aucun visage reconnaissable d'une personne réelle.",
  ]
    .filter(Boolean)
    .join(" ");
}
