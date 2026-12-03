import { AttestationPrismaRepository } from "./attestation.prisma-repository";
import { CertificateLibraryPrismaRepository } from "./certificate-library.prisma-repository";
import { CertificateTemplatePrismaRepository } from "./certificate-template.prisma-repository";
import { CertificatePrismaRepository } from "./certificate.prisma-repository";

const now = new Date("2026-01-02T03:04:05Z");

const certRecord = {
  id: "c1",
  enrollmentId: "e1",
  templateId: "tpl",
  number: "CERT-1",
  status: "ISSUED",
  learnerNameSnapshot: "Ada",
  courseTitleSnapshot: "Maths",
  scorePercent: 88,
  pdfUrl: "k.pdf",
  qrVerificationUrl: "https://v",
  revocationReason: null,
  issuedAt: now,
  revokedAt: null,
};

const attRecord = {
  id: "a1",
  enrollmentId: "e1",
  number: "ATT-1",
  status: "ISSUED",
  learnerNameSnapshot: "Ada",
  courseTitleSnapshot: "Maths",
  progressPercent: 50,
  durationMinutes: 30,
  startedAt: now,
  endedAt: now,
  pdfUrl: "k.pdf",
  qrVerificationUrl: "https://v",
  revocationReason: null,
  issuedAt: now,
  revokedAt: null,
};

function delegate() {
  return {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    delete: jest.fn(),
  };
}

describe("CertificatePrismaRepository", () => {
  const d = delegate();
  const repo = new CertificatePrismaRepository({ certificate: d } as never);

  beforeEach(() => jest.resetAllMocks());

  it("findById maps the record or returns null", async () => {
    d.findUnique.mockResolvedValueOnce(certRecord).mockResolvedValueOnce(null);
    const found = await repo.findById("c1");
    expect(d.findUnique).toHaveBeenCalledWith({ where: { id: "c1" } });
    expect(found?.toSnapshot()).toMatchObject({ id: "c1", number: "CERT-1", scorePercent: 88, issuedAt: now });
    await expect(repo.findById("zz")).resolves.toBeNull();
  });

  it("findByIdInTenant filters through the course tenant", async () => {
    d.findFirst.mockResolvedValueOnce(certRecord).mockResolvedValueOnce(null);
    expect((await repo.findByIdInTenant("c1", "t1"))?.id).toBe("c1");
    expect(d.findFirst).toHaveBeenCalledWith({ where: { id: "c1", enrollment: { course: { tenantId: "t1" } } } });
    await expect(repo.findByIdInTenant("c1", "other")).resolves.toBeNull();
  });

  it("findByEnrollmentId and findByNumber", async () => {
    d.findUnique.mockResolvedValue(certRecord);
    expect((await repo.findByEnrollmentId("e1"))?.number).toBe("CERT-1");
    expect(d.findUnique).toHaveBeenLastCalledWith({ where: { enrollmentId: "e1" } });
    expect((await repo.findByNumber("CERT-1"))?.id).toBe("c1");
    expect(d.findUnique).toHaveBeenLastCalledWith({ where: { number: "CERT-1" } });
    d.findUnique.mockResolvedValue(null);
    await expect(repo.findByEnrollmentId("x")).resolves.toBeNull();
    await expect(repo.findByNumber("x")).resolves.toBeNull();
  });

  it("listByTenant scopes by tenant, newest first", async () => {
    d.findMany.mockResolvedValue([certRecord]);
    const list = await repo.listByTenant("t1");
    expect(d.findMany).toHaveBeenCalledWith({
      where: { enrollment: { course: { tenantId: "t1" } } },
      orderBy: { issuedAt: "desc" },
    });
    expect(list).toHaveLength(1);
    expect(list[0]?.id).toBe("c1");
  });

  it("create persists the listed fields only", async () => {
    d.create.mockResolvedValue(certRecord);
    const data = {
      enrollmentId: "e1",
      templateId: "tpl",
      number: "CERT-1",
      learnerNameSnapshot: "Ada",
      courseTitleSnapshot: "Maths",
      scorePercent: 88,
      pdfUrl: "k.pdf",
      qrVerificationUrl: "https://v",
    };
    const created = await repo.create(data);
    expect(d.create).toHaveBeenCalledWith({ data });
    expect(created.number).toBe("CERT-1");
  });

  it("save updates status, reason and revokedAt", async () => {
    d.findUnique.mockResolvedValue(certRecord);
    d.update.mockResolvedValue(undefined);
    const cert = (await repo.findById("c1"))!;
    await repo.save(cert);
    const snap = cert.toSnapshot();
    expect(d.update).toHaveBeenCalledWith({
      where: { id: "c1" },
      data: { status: snap.status, revocationReason: snap.revocationReason, revokedAt: snap.revokedAt },
    });
  });
});

describe("AttestationPrismaRepository", () => {
  const d = delegate();
  const repo = new AttestationPrismaRepository({ attestation: d } as never);

  beforeEach(() => jest.resetAllMocks());

  it("finders map or return null", async () => {
    d.findUnique.mockResolvedValue(attRecord);
    d.findFirst.mockResolvedValue(attRecord);
    expect((await repo.findById("a1"))?.toSnapshot()).toMatchObject({ id: "a1", progressPercent: 50 });
    expect((await repo.findByEnrollmentId("e1"))?.number).toBe("ATT-1");
    expect((await repo.findByNumber("ATT-1"))?.id).toBe("a1");
    expect((await repo.findByIdInTenant("a1", "t1"))?.id).toBe("a1");
    expect(d.findFirst).toHaveBeenCalledWith({ where: { id: "a1", enrollment: { course: { tenantId: "t1" } } } });
    d.findUnique.mockResolvedValue(null);
    d.findFirst.mockResolvedValue(null);
    await expect(repo.findById("x")).resolves.toBeNull();
    await expect(repo.findByEnrollmentId("x")).resolves.toBeNull();
    await expect(repo.findByNumber("x")).resolves.toBeNull();
    await expect(repo.findByIdInTenant("x", "t")).resolves.toBeNull();
  });

  it("listByTenant and listByUser filter on tenant", async () => {
    d.findMany.mockResolvedValue([attRecord]);
    expect(await repo.listByTenant("t1")).toHaveLength(1);
    expect(d.findMany).toHaveBeenLastCalledWith({
      where: { enrollment: { course: { tenantId: "t1" } } },
      orderBy: { issuedAt: "desc" },
    });
    expect(await repo.listByUser("u1", "t1")).toHaveLength(1);
    expect(d.findMany).toHaveBeenLastCalledWith({
      where: { enrollment: { userId: "u1", course: { tenantId: "t1" } } },
      orderBy: { issuedAt: "desc" },
    });
  });

  it("create passes data through and save updates revocation fields", async () => {
    d.create.mockResolvedValue(attRecord);
    const data = { enrollmentId: "e1", number: "ATT-1" };
    expect((await repo.create(data as never)).id).toBe("a1");
    expect(d.create).toHaveBeenCalledWith({ data });

    d.findUnique.mockResolvedValue(attRecord);
    const att = (await repo.findById("a1"))!;
    await repo.save(att);
    expect(d.update).toHaveBeenCalledWith({
      where: { id: "a1" },
      data: { status: "ISSUED", revocationReason: null, revokedAt: null },
    });
  });
});

describe("CertificateLibraryPrismaRepository", () => {
  const d = delegate();
  const repo = new CertificateLibraryPrismaRepository({ certificateLibraryTemplate: d } as never);
  const record = { id: "l1", name: "N", description: "D", design: { k: 1 }, isPublished: true, createdAt: now, updatedAt: now };

  beforeEach(() => jest.resetAllMocks());

  it("listAll and listPublished query with the right filters and order", async () => {
    d.findMany.mockResolvedValue([record]);
    expect(await repo.listAll()).toEqual([record]);
    expect(d.findMany).toHaveBeenLastCalledWith({ orderBy: { createdAt: "desc" } });
    expect(await repo.listPublished()).toEqual([record]);
    expect(d.findMany).toHaveBeenLastCalledWith({ where: { isPublished: true }, orderBy: { name: "asc" } });
  });

  it("findById returns the template or null", async () => {
    d.findUnique.mockResolvedValueOnce(record).mockResolvedValueOnce(null);
    expect((await repo.findById("l1"))?.name).toBe("N");
    await expect(repo.findById("zz")).resolves.toBeNull();
  });

  it("create, update, setPublished, delete", async () => {
    d.create.mockResolvedValue(record);
    const data = { name: "N", description: "D", design: { k: 1 } };
    expect((await repo.create(data as never)).id).toBe("l1");
    expect(d.create).toHaveBeenCalledWith({ data });
    await repo.update("l1", data as never);
    expect(d.update).toHaveBeenCalledWith({ where: { id: "l1" }, data });
    await repo.setPublished("l1", false);
    expect(d.update).toHaveBeenLastCalledWith({ where: { id: "l1" }, data: { isPublished: false } });
    await repo.delete("l1");
    expect(d.delete).toHaveBeenCalledWith({ where: { id: "l1" } });
  });
});

describe("CertificateTemplatePrismaRepository", () => {
  const d = delegate();
  const repo = new CertificateTemplatePrismaRepository({ certificateTemplate: d } as never);
  const record = { id: "tp", tenantId: "t1", name: "N", design: { a: 1 }, isDefault: true, createdAt: now };

  beforeEach(() => jest.resetAllMocks());

  it("findById and findDefaultForTenant", async () => {
    d.findUnique.mockResolvedValueOnce(record).mockResolvedValueOnce(null);
    const tpl = await repo.findById("tp");
    expect({ id: tpl?.id, tenantId: tpl?.tenantId, isDefault: tpl?.isDefault, design: tpl?.design }).toEqual({
      id: "tp",
      tenantId: "t1",
      isDefault: true,
      design: { a: 1 },
    });
    await expect(repo.findById("x")).resolves.toBeNull();
    d.findFirst.mockResolvedValueOnce(record).mockResolvedValueOnce(null);
    expect((await repo.findDefaultForTenant("t1"))?.id).toBe("tp");
    expect(d.findFirst).toHaveBeenCalledWith({ where: { tenantId: "t1", isDefault: true } });
    await expect(repo.findDefaultForTenant("t2")).resolves.toBeNull();
  });

  it("listByTenant filters on tenant", async () => {
    d.findMany.mockResolvedValue([record]);
    expect(await repo.listByTenant("t1")).toHaveLength(1);
    expect(d.findMany).toHaveBeenCalledWith({ where: { tenantId: "t1" }, orderBy: { createdAt: "desc" } });
  });

  it("create and clearDefaultForTenant", async () => {
    d.create.mockResolvedValue(record);
    const data = { tenantId: "t1", name: "N", design: { a: 1 }, isDefault: true };
    expect((await repo.create(data as never)).id).toBe("tp");
    expect(d.create).toHaveBeenCalledWith({ data });
    await repo.clearDefaultForTenant("t1");
    expect(d.updateMany).toHaveBeenCalledWith({
      where: { tenantId: "t1", isDefault: true },
      data: { isDefault: false },
    });
  });
});
