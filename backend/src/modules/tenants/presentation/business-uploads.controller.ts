import { Controller, Post, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { RequirePermissions } from "@shared/decorators";

import { UploadBusinessImageUseCase } from "../application/upload-business-image.use-case";
import { IMAGE_MAX_BYTES } from "../domain/logo-image";

/** Téléversement d'images de contenu pour l'espace entreprise (couverture de formation). */
@ApiTags("Entreprise / Téléversements")
@Controller("business/uploads")
export class BusinessUploadsController {
  constructor(private readonly uploadBusinessImage: UploadBusinessImageUseCase) {}

  /** Le fichier n'est rattaché à aucune formation tant que son adresse n'est pas enregistrée avec elle. */
  @Post("images")
  @RequirePermissions("courses.manage")
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: IMAGE_MAX_BYTES + 1, files: 1 } }))
  @ApiOperation({
    summary: "Téléverser une image (PNG, JPG ou WebP, 5 Mo max) et obtenir son adresse publique",
  })
  async uploadImage(@UploadedFile() file: { buffer: Buffer } | undefined) {
    return this.uploadBusinessImage.execute(file?.buffer);
  }
}
