/** Stockage public des fichiers produits par la génération (images de couverture, documents PDF de ressources). */
export interface AiAssetStoragePort {
  /** Contrôle le vrai type (png, jpg, webp), stocke et renvoie l'adresse publique. */
  storeImage(content: Buffer): Promise<string>;
  /** Stocke un PDF et renvoie l'adresse publique. */
  storePdf(content: Buffer): Promise<string>;
  /** Supprime un fichier stocké (compensation quand l'écriture en base qui le référence échoue). */
  remove(url: string): Promise<void>;
}

export const AI_ASSET_STORAGE = Symbol("AI_ASSET_STORAGE");
