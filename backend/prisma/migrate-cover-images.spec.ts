import {
  downloadImage,
  isForbiddenHost,
  migrateCoverImages,
  type CoverRow,
  type MigrationDeps,
} from "./migrate-cover-images";

const PNG = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.alloc(32),
]);
const OWN = "https://api.example.test/v1/assets/logos";
const UNSPLASH = "https://images.unsplash.com/photo-1?w=1200";

function setup(covers: CoverRow[], overrides: Partial<MigrationDeps> = {}) {
  const updates: Array<[string, string, string]> = [];
  const deps: MigrationDeps = {
    listCovers: async () => covers,
    updateCover: async (id, previous, hosted) => {
      updates.push([id, previous, hosted]);
      return true;
    },
    download: jest.fn(async () => ({ buffer: PNG, extension: "png" as const })),
    store: jest.fn(
      async (_buffer: Buffer, extension: string) => `${OWN}/uuid-${extension}.${extension}`,
    ),
    ownBaseUrl: OWN,
    allowedHosts: ["images.unsplash.com"],
    ...overrides,
  };
  return { deps, updates };
}

describe("migrateCoverImages", () => {
  it("télécharge, stocke et remplace l'adresse externe", async () => {
    const { deps, updates } = setup([{ id: "c1", coverImageUrl: UNSPLASH }]);
    const report = await migrateCoverImages(deps);
    expect(report).toMatchObject({ migrated: 1, alreadyHosted: 0, failed: [] });
    expect(updates).toEqual([["c1", UNSPLASH, `${OWN}/uuid-png.png`]]);
  });

  it("ne touche pas aux couvertures déjà hébergées chez nous (idempotent)", async () => {
    const { deps, updates } = setup([{ id: "c1", coverImageUrl: `${OWN}/abc.png` }]);
    const report = await migrateCoverImages(deps);
    expect(report).toMatchObject({ migrated: 0, alreadyHosted: 1 });
    expect(deps.download).not.toHaveBeenCalled();
    expect(updates).toEqual([]);
  });

  it("ignore les hôtes hors périmètre et les adresses invalides", async () => {
    const { deps } = setup([
      { id: "c1", coverImageUrl: "https://cdn.client.test/a.png" },
      { id: "c2", coverImageUrl: "pas une url" },
    ]);
    const report = await migrateCoverImages(deps);
    expect(report.outOfScope).toBe(2);
    expect(deps.download).not.toHaveBeenCalled();
  });

  it("tous les hôtes si demandé", async () => {
    const { deps } = setup([{ id: "c1", coverImageUrl: "https://cdn.client.test/a.png" }], {
      allowedHosts: "all",
    });
    expect((await migrateCoverImages(deps)).migrated).toBe(1);
  });

  it("une photo partagée par deux formations n'est téléchargée qu'une fois", async () => {
    const { deps, updates } = setup([
      { id: "c1", coverImageUrl: UNSPLASH },
      { id: "c2", coverImageUrl: UNSPLASH },
    ]);
    await migrateCoverImages(deps);
    expect(deps.download).toHaveBeenCalledTimes(1);
    expect(deps.store).toHaveBeenCalledTimes(1);
    expect(updates).toHaveLength(2);
  });

  it("un échec laisse l'ancienne adresse, est rapporté, et n'arrête pas les autres", async () => {
    const download = jest
      .fn()
      .mockRejectedValueOnce(new Error("réponse HTTP 404"))
      .mockResolvedValueOnce({ buffer: PNG, extension: "png" });
    const { deps, updates } = setup(
      [
        { id: "c1", coverImageUrl: "https://images.unsplash.com/a" },
        { id: "c2", coverImageUrl: "https://images.unsplash.com/b" },
      ],
      { download },
    );
    const report = await migrateCoverImages(deps);
    expect(report.failed).toEqual([
      { courseId: "c1", url: "https://images.unsplash.com/a", reason: "réponse HTTP 404" },
    ]);
    expect(report.migrated).toBe(1);
    expect(updates.map(([id]) => id)).toEqual(["c2"]);
  });

  it("simulation : rien n'est téléchargé, stocké ni écrit", async () => {
    const { deps, updates } = setup([{ id: "c1", coverImageUrl: UNSPLASH }], { dryRun: true });
    const report = await migrateCoverImages(deps);
    expect(report).toMatchObject({ dryRun: true, migrated: 1 });
    expect(deps.download).not.toHaveBeenCalled();
    expect(deps.store).not.toHaveBeenCalled();
    expect(updates).toEqual([]);
  });

  it("ne compte pas une couverture modifiée entre-temps", async () => {
    const { deps } = setup([{ id: "c1", coverImageUrl: UNSPLASH }], {
      updateCover: async () => false,
    });
    expect((await migrateCoverImages(deps)).migrated).toBe(0);
  });
});

describe("downloadImage", () => {
  const ok = (body: Buffer, headers: Record<string, string> = {}) =>
    new Response(new Uint8Array(body), { status: 200, headers });

  it("accepte une vraie image PNG", async () => {
    const fetchImpl = jest.fn(async () => ok(PNG)) as unknown as typeof fetch;
    await expect(downloadImage(UNSPLASH, { fetchImpl })).resolves.toMatchObject({
      extension: "png",
    });
  });

  it("refuse un faux type (HTML, SVG) même servi avec un type MIME image", async () => {
    const fetchImpl = jest.fn(async () =>
      ok(Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>"), { "content-type": "image/png" }),
    ) as unknown as typeof fetch;
    await expect(downloadImage(UNSPLASH, { fetchImpl })).rejects.toThrow(
      "format non pris en charge",
    );
  });

  it("refuse une image trop volumineuse (en-tête ou flux)", async () => {
    const big = Buffer.concat([PNG, Buffer.alloc(2048)]);
    const declared = jest.fn(async () =>
      ok(PNG, { "content-length": "999999999" }),
    ) as unknown as typeof fetch;
    await expect(downloadImage(UNSPLASH, { fetchImpl: declared })).rejects.toThrow(
      "trop volumineuse",
    );
    const streamed = jest.fn(async () => ok(big)) as unknown as typeof fetch;
    await expect(downloadImage(UNSPLASH, { fetchImpl: streamed, maxBytes: 1024 })).rejects.toThrow(
      "trop volumineuse",
    );
  });

  it("refuse http, les hôtes privés et une réponse en erreur", async () => {
    const fetchImpl = jest.fn(
      async () => new Response(null, { status: 404 }),
    ) as unknown as typeof fetch;
    await expect(downloadImage("http://images.unsplash.com/a", { fetchImpl })).rejects.toThrow(
      "non https",
    );
    await expect(downloadImage("https://127.0.0.1/a.png", { fetchImpl })).rejects.toThrow(
      "hôte refusé",
    );
    await expect(downloadImage(UNSPLASH, { fetchImpl })).rejects.toThrow("HTTP 404");
  });

  it("suit une redirection vers un hôte autorisé, refuse les autres", async () => {
    const fetchImpl = jest
      .fn()
      .mockResolvedValueOnce(
        new Response(null, { status: 302, headers: { location: "https://images.unsplash.com/b" } }),
      )
      .mockResolvedValueOnce(ok(PNG)) as unknown as typeof fetch;
    await expect(
      downloadImage(UNSPLASH, { fetchImpl, allowedHosts: ["images.unsplash.com"] }),
    ).resolves.toMatchObject({ extension: "png" });

    const toForeign = jest.fn(
      async () => new Response(null, { status: 302, headers: { location: "https://evil.test/x" } }),
    ) as unknown as typeof fetch;
    await expect(
      downloadImage(UNSPLASH, { fetchImpl: toForeign, allowedHosts: ["images.unsplash.com"] }),
    ).rejects.toThrow("non autorisé");

    const toPrivate = jest.fn(
      async () => new Response(null, { status: 302, headers: { location: "https://10.0.0.5/x" } }),
    ) as unknown as typeof fetch;
    await expect(
      downloadImage(UNSPLASH, { fetchImpl: toPrivate, allowedHosts: "all" }),
    ).rejects.toThrow("hôte refusé");
  });
});

describe("isForbiddenHost", () => {
  it.each([
    "localhost",
    "127.0.0.1",
    "10.1.2.3",
    "172.20.0.4",
    "192.168.1.1",
    "169.254.169.254",
    "postgres",
    "[::1]",
    "db.internal",
  ])("refuse %s", (host) => expect(isForbiddenHost(host)).toBe(true));
  it.each(["images.unsplash.com", "cdn.acme.com", "172.32.0.1"])("accepte %s", (host) =>
    expect(isForbiddenHost(host)).toBe(false),
  );
});
