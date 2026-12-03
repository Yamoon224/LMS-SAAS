/** Stockage des logos d'entreprise : fichiers publics (affichés sur les sites de l'entreprise), adresse stable. */
export interface LogoStoragePort {
  /** Enregistre l'image et renvoie son adresse publique absolue. */
  store(content: Buffer, extension: string): Promise<string>;
  /** Vrai si `url` désigne un fichier de ce stockage (seule exception à la règle « logo en https »). */
  isOwnUrl(url: string): boolean;
  /**
   * Supprime un fichier de ce stockage (compensation d'une écriture annulée). Sans effet si l'adresse n'est pas
   * celle d'un fichier du stockage ou si le fichier n'existe plus : jamais d'erreur, jamais de chemin extérieur.
   */
  remove(url: string): Promise<void>;
}

export const LOGO_STORAGE = Symbol("LOGO_STORAGE");
