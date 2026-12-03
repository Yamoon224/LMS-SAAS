import { MediaAssetPrismaRepository } from "./media-asset.prisma-repository";

const record = {
  id: "m1",
  tenantId: "t1",
  kind: "VIDEO",
  status: "UPLOADING",
  originalFilename: "a.mp4",
  mimeType: "video/mp4",
  sizeBytes: 100,
  storageKey: "tenants/t1/a.mp4",
  hlsPrefix: null,
  durationSeconds: null,
  downloadAllowed: false,
  failureReason: null,
};

describe("MediaAssetPrismaRepository", () => {
  const d = {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    aggregate: jest.fn(),
  };
  const repo = new MediaAssetPrismaRepository({ mediaAsset: d } as never);

  beforeEach(() => jest.resetAllMocks());

  it("findById maps or returns null", async () => {
    d.findUnique.mockResolvedValueOnce(record).mockResolvedValueOnce(null);
    expect((await repo.findById("m1"))?.toSnapshot()).toMatchObject({ id: "m1", tenantId: "t1", sizeBytes: 100 });
    await expect(repo.findById("x")).resolves.toBeNull();
  });

  it("findByIdInTenant filters by tenantId", async () => {
    d.findFirst.mockResolvedValueOnce(record).mockResolvedValueOnce(null);
    expect((await repo.findByIdInTenant("m1", "t1"))?.id).toBe("m1");
    expect(d.findFirst).toHaveBeenCalledWith({ where: { id: "m1", tenantId: "t1" } });
    await expect(repo.findByIdInTenant("m1", "other")).resolves.toBeNull();
  });

  it("create forces UPLOADING status", async () => {
    d.create.mockResolvedValue(record);
    await repo.create({
      tenantId: "t1",
      kind: "VIDEO",
      originalFilename: "a.mp4",
      mimeType: "video/mp4",
      sizeBytes: 100,
      storageKey: "k",
      downloadAllowed: false,
    } as never);
    expect(d.create).toHaveBeenCalledWith({
      data: {
        tenantId: "t1",
        kind: "VIDEO",
        originalFilename: "a.mp4",
        mimeType: "video/mp4",
        sizeBytes: 100,
        storageKey: "k",
        downloadAllowed: false,
        status: "UPLOADING",
      },
    });
  });

  it("save does not set readyAt unless the asset is READY", async () => {
    d.findUnique.mockResolvedValue(record);
    const asset = (await repo.findById("m1"))!;
    await repo.save(asset);
    expect(d.update).toHaveBeenCalledWith({
      where: { id: "m1" },
      data: {
        status: "UPLOADING",
        hlsPrefix: null,
        durationSeconds: null,
        failureReason: null,
        readyAt: undefined,
      },
    });
  });

  it("save sets readyAt when READY", async () => {
    d.findUnique.mockResolvedValue({ ...record, status: "READY", hlsPrefix: "p" });
    const asset = (await repo.findById("m1"))!;
    await repo.save(asset);
    const data = d.update.mock.calls[0][0].data;
    expect(data.status).toBe("READY");
    expect(data.readyAt).toBeInstanceOf(Date);
  });

  it("delete removes by id", async () => {
    await repo.delete("m1");
    expect(d.delete).toHaveBeenCalledWith({ where: { id: "m1" } });
  });

  it("sumSizeBytesForTenant excludes rejected and failed assets, defaults to 0", async () => {
    d.aggregate.mockResolvedValueOnce({ _sum: { sizeBytes: 42 } }).mockResolvedValueOnce({ _sum: { sizeBytes: null } });
    await expect(repo.sumSizeBytesForTenant("t1")).resolves.toBe(42);
    expect(d.aggregate).toHaveBeenCalledWith({
      where: { tenantId: "t1", status: { notIn: ["REJECTED", "FAILED"] } },
      _sum: { sizeBytes: true },
    });
    await expect(repo.sumSizeBytesForTenant("t1")).resolves.toBe(0);
  });

  it("listProcessing and listScanPending", async () => {
    d.findMany.mockResolvedValue([record]);
    expect(await repo.listProcessing()).toHaveLength(1);
    expect(d.findMany).toHaveBeenLastCalledWith({ where: { status: "PROCESSING" } });
    expect(await repo.listScanPending(5)).toHaveLength(1);
    expect(d.findMany).toHaveBeenLastCalledWith({
      where: { status: "SCAN_PENDING" },
      orderBy: { createdAt: "asc" },
      take: 5,
    });
  });
});
