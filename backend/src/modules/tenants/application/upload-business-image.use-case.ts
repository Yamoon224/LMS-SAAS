import { Inject, Injectable } from "@nestjs/common";

import { detectImage, IMAGE_MAX_BYTES, InvalidImageFileError } from "../domain/logo-image";
import { LOGO_STORAGE } from "../domain/logo-storage.port";
import type { LogoStoragePort } from "../domain/logo-storage.port";

/**
 * Téléversement d'une image de contenu (couverture de formation) par une entreprise. Mêmes contrôles que le logo
 * (taille, vrai type d'après les octets, SVG refusé) avec une limite plus large ; le fichier est stocké sur le même
 * stockage public et son adresse est ensuite enregistrée avec la formation (le téléversement seul ne modifie rien).
 */
@Injectable()
export class UploadBusinessImageUseCase {
  constructor(@Inject(LOGO_STORAGE) private readonly storage: LogoStoragePort) {}

  async execute(
    content: Buffer | undefined,
    maxBytes: number = IMAGE_MAX_BYTES,
  ): Promise<{ url: string }> {
    if (!content || content.length === 0) throw new InvalidImageFileError("Aucun fichier reçu.");
    if (content.length > maxBytes) {
      throw new InvalidImageFileError(
        `L'image ne peut pas dépasser ${maxBytes / (1024 * 1024)} Mo.`,
      );
    }
    const image = detectImage(content);
    if (!image) {
      throw new InvalidImageFileError(
        "Format non pris en charge : utilisez une image PNG, JPG ou WebP.",
      );
    }
    return { url: await this.storage.store(content, image.extension) };
  }
}
