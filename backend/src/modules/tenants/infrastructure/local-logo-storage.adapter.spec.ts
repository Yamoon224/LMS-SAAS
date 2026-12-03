import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { LocalLogoStorageAdapter } from "./local-logo-storage.adapter";

describe("LocalLogoStorageAdapter.remove", () => {
  const previous = { dir: process.env.LOGO_STORAGE_DIR, base: process.env.PUBLIC_ASSETS_BASE_URL };
  let directory: string;

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), "lms-assets-"));
    process.env.LOGO_STORAGE_DIR = directory;
    process.env.PUBLIC_ASSETS_BASE_URL = "https://api.test/v1/assets/logos";
  });

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true });
    process.env.LOGO_STORAGE_DIR = previous.dir;
    process.env.PUBLIC_ASSETS_BASE_URL = previous.base;
  });

  it("supprime un fichier stocké (PDF compris)", async () => {
    const adapter = new LocalLogoStorageAdapter();
    const url = await adapter.store(Buffer.from("%PDF-1.4"), "pdf");
    const filename = url.split("/").pop() as string;
    expect(existsSync(join(directory, filename))).toBe(true);
    await adapter.remove(url);
    expect(existsSync(join(directory, filename))).toBe(false);
  });

  it("est idempotent : un fichier déjà absent ne lève aucune erreur", async () => {
    const adapter = new LocalLogoStorageAdapter();
    const url = await adapter.store(Buffer.from("x"), "png");
    await adapter.remove(url);
    await expect(adapter.remove(url)).resolves.toBeUndefined();
  });

  it("ignore une adresse extérieure ou un nom qui n'est pas celui d'un fichier généré", async () => {
    const adapter = new LocalLogoStorageAdapter();
    const keep = join(directory, "important.txt");
    writeFileSync(keep, "garder");
    await adapter.remove("https://autre.test/v1/assets/logos/important.txt");
    await adapter.remove("https://api.test/v1/assets/logos/important.txt");
    await adapter.remove("https://api.test/v1/assets/logos/../important.txt");
    expect(existsSync(keep)).toBe(true);
  });
});
