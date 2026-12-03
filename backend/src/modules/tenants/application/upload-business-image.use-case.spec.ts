import { IMAGE_MAX_BYTES, InvalidImageFileError } from "../domain/logo-image";
import type { LogoStoragePort } from "../domain/logo-storage.port";

import { UploadBusinessImageUseCase } from "./upload-business-image.use-case";

const PNG = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.alloc(32),
]);

describe("UploadBusinessImageUseCase", () => {
  const store = jest.fn<Promise<string>, [Buffer, string]>();
  const storage: LogoStoragePort = { store, isOwnUrl: () => false, remove: jest.fn() };
  const useCase = new UploadBusinessImageUseCase(storage);

  beforeEach(() =>
    store.mockReset().mockResolvedValue("https://api.example.test/v1/assets/logos/x.png"),
  );

  it("stocke une image valide et renvoie son adresse publique", async () => {
    await expect(useCase.execute(PNG)).resolves.toEqual({
      url: "https://api.example.test/v1/assets/logos/x.png",
    });
    expect(store).toHaveBeenCalledWith(PNG, "png");
  });

  it("refuse l'absence de fichier", async () => {
    await expect(useCase.execute(undefined)).rejects.toBeInstanceOf(InvalidImageFileError);
    await expect(useCase.execute(Buffer.alloc(0))).rejects.toBeInstanceOf(InvalidImageFileError);
  });

  it("refuse un fichier trop volumineux", async () => {
    const big = Buffer.concat([PNG, Buffer.alloc(IMAGE_MAX_BYTES)]);
    await expect(useCase.execute(big)).rejects.toThrow("5 Mo");
    expect(store).not.toHaveBeenCalled();
  });

  it("applique une limite plus basse quand elle est fournie (logo : 2 Mo)", async () => {
    const twoMb = 2 * 1024 * 1024;
    const big = Buffer.concat([PNG, Buffer.alloc(twoMb)]);
    await expect(useCase.execute(big, twoMb)).rejects.toThrow("2 Mo");
    expect(store).not.toHaveBeenCalled();
    await expect(useCase.execute(PNG, twoMb)).resolves.toHaveProperty("url");
  });

  it("refuse un faux type (SVG, texte) d'après les octets, pas le nom", async () => {
    await expect(
      useCase.execute(Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'></svg>")),
    ).rejects.toThrow("PNG, JPG ou WebP");
    expect(store).not.toHaveBeenCalled();
  });
});
