import { Controller, Post, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { RequirePermissions } from "@shared/decorators";

import { UploadBusinessImageUseCase } from "../application/upload-business-image.use-case";
import { IMAGE_MAX_BYTES, LOGO_MAX_BYTES } from "../domain/logo-image";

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

  /** Logo de l'entreprise : 2 Mo, réservé à la gestion des paramètres. Rien n'est enregistré avant « Enregistrer ». */
  @Post("logo")
  @RequirePermissions("settings.manage")
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: LOGO_MAX_BYTES + 1, files: 1 } }))
  @ApiOperation({ summary: "Téléverser le logo (PNG, JPG ou WebP, 2 Mo max) et obtenir son adresse publique" })
  async uploadLogo(@UploadedFile() file: { buffer: Buffer } | undefined) {
    return this.uploadBusinessImage.execute(file?.buffer, LOGO_MAX_BYTES);
  }

  /** Bannière de la page d'accueil apprenant : 5 Mo, réservé à la gestion des paramètres. */
  @Post("banner")
  @RequirePermissions("settings.manage")
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: IMAGE_MAX_BYTES + 1, files: 1 } }))
  @ApiOperation({ summary: "Téléverser la bannière (PNG, JPG ou WebP, 5 Mo max) et obtenir son adresse publique" })
  async uploadBanner(@UploadedFile() file: { buffer: Buffer } | undefined) {
    return this.uploadBusinessImage.execute(file?.buffer, IMAGE_MAX_BYTES);
  }
}
