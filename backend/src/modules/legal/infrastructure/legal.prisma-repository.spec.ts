import { LegalPrismaRepository } from "./legal.prisma-repository";

const now = new Date("2026-03-01T00:00:00Z");
const record = {
  id: "d1",
  type: "TERMS",
  version: 2,
  title: "T",
  content: "C",
  publishedAt: null,
  createdAt: now,
};
const doc = { ...record };

describe("LegalPrismaRepository", () => {
  const legalDocument = { findMany: jest.fn(), findUnique: jest.fn(), create: jest.fn(), updateMany: jest.fn() };
  const legalAcceptance = { findMany: jest.fn(), upsert: jest.fn() };
  const repo = new LegalPrismaRepository({ legalDocument, legalAcceptance } as never);

  beforeEach(() => jest.resetAllMocks());

  it("listAll includes acceptance counts and orders by type then version desc", async () => {
    legalDocument.findMany.mockResolvedValue([{ ...record, _count: { acceptances: 5 } }]);
    await expect(repo.listAll()).resolves.toEqual([{ ...doc, acceptancesCount: 5 }]);
    expect(legalDocument.findMany).toHaveBeenCalledWith({
      orderBy: [{ type: "asc" }, { version: "desc" }],
      include: { _count: { select: { acceptances: true } } },
    });
  });

  it("listByType filters by type", async () => {
    legalDocument.findMany.mockResolvedValue([record]);
    await expect(repo.listByType("TERMS" as never)).resolves.toEqual([doc]);
    expect(legalDocument.findMany).toHaveBeenCalledWith({ where: { type: "TERMS" }, orderBy: { version: "desc" } });
  });

  it("findById returns the doc or null", async () => {
    legalDocument.findUnique.mockResolvedValueOnce(record).mockResolvedValueOnce(null);
    await expect(repo.findById("d1")).resolves.toEqual(doc);
    await expect(repo.findById("x")).resolves.toBeNull();
  });

  it("createDraft creates and maps; unique violations propagate", async () => {
    const data = { type: "TERMS" as never, version: 2, title: "T", content: "C" };
    legalDocument.create.mockResolvedValueOnce(record);
    await expect(repo.createDraft(data)).resolves.toEqual(doc);
    expect(legalDocument.create).toHaveBeenCalledWith({ data });
    legalDocument.create.mockRejectedValueOnce(Object.assign(new Error("dup"), { code: "P2002" }));
    await expect(repo.createDraft(data)).rejects.toMatchObject({ code: "P2002" });
  });

  it("updateDraft only touches unpublished documents", async () => {
    legalDocument.updateMany.mockResolvedValueOnce({ count: 1 });
    await repo.updateDraft("d1", { title: "n", content: "c" });
    expect(legalDocument.updateMany).toHaveBeenCalledWith({
      where: { id: "d1", publishedAt: null },
      data: { title: "n", content: "c" },
    });
  });

  it("updateDraft throws when nothing was updated (published or missing)", async () => {
    legalDocument.updateMany.mockResolvedValue({ count: 0 });
    await expect(repo.updateDraft("d1", { title: "n", content: "c" })).rejects.toThrow(/Aucun brouillon/);
  });

  it("markPublished only publishes drafts", async () => {
    await repo.markPublished("d1", now);
    expect(legalDocument.updateMany).toHaveBeenCalledWith({
      where: { id: "d1", publishedAt: null },
      data: { publishedAt: now },
    });
  });

  it("findAcceptedDocumentIds short-circuits on empty input", async () => {
    await expect(repo.findAcceptedDocumentIds("u1", [])).resolves.toEqual([]);
    expect(legalAcceptance.findMany).not.toHaveBeenCalled();
  });

  it("findAcceptedDocumentIds scopes by user", async () => {
    legalAcceptance.findMany.mockResolvedValue([{ documentId: "d1" }]);
    await expect(repo.findAcceptedDocumentIds("u1", ["d1", "d2"])).resolves.toEqual(["d1"]);
    expect(legalAcceptance.findMany).toHaveBeenCalledWith({
      where: { userId: "u1", documentId: { in: ["d1", "d2"] } },
      select: { documentId: true },
    });
  });

  it("recordAcceptance is an idempotent upsert", async () => {
    await repo.recordAcceptance("u1", "d1");
    expect(legalAcceptance.upsert).toHaveBeenCalledWith({
      where: { userId_documentId: { userId: "u1", documentId: "d1" } },
      create: { userId: "u1", documentId: "d1" },
      update: {},
    });
  });
});
