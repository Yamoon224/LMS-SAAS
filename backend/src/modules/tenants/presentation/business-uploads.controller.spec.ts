import { PERMISSIONS_KEY } from "@shared/decorators";

import { IMAGE_MAX_BYTES, LOGO_MAX_BYTES } from "../domain/logo-image";

import { BusinessUploadsController } from "./business-uploads.controller";

describe("BusinessUploadsController", () => {
  const upload = { execute: jest.fn() };
  const controller = new BusinessUploadsController(upload as never);
  const file = { buffer: Buffer.from("img") };
  beforeEach(() => upload.execute.mockReset());

  it.each([
    ["uploadImage", "courses.manage"],
    ["uploadLogo", "settings.manage"],
    ["uploadBanner", "settings.manage"],
  ] as const)("la route %s exige %s", (method, permission) => {
    expect(Reflect.getMetadata(PERMISSIONS_KEY, BusinessUploadsController.prototype[method])).toEqual([permission]);
  });

  it("uploadImage utilise la limite par defaut", async () => {
    upload.execute.mockResolvedValue({ url: "u" });
    await expect(controller.uploadImage(file)).resolves.toEqual({ url: "u" });
    expect(upload.execute).toHaveBeenCalledWith(file.buffer);
  });

  it("uploadLogo applique la limite logo", async () => {
    await controller.uploadLogo(file);
    expect(upload.execute).toHaveBeenCalledWith(file.buffer, LOGO_MAX_BYTES);
  });

  it("uploadBanner applique la limite image", async () => {
    await controller.uploadBanner(undefined);
    expect(upload.execute).toHaveBeenCalledWith(undefined, IMAGE_MAX_BYTES);
  });

  it("propage les erreurs de validation", async () => {
    upload.execute.mockRejectedValue(new Error("format invalide"));
    await expect(controller.uploadLogo(file)).rejects.toThrow("format invalide");
  });
});
