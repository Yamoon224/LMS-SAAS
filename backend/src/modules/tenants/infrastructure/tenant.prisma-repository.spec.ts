import { Prisma } from "@prisma/client";

import { TenantStatus } from "../domain/tenant-status";

import { TenantPrismaRepository } from "./tenant.prisma-repository";

const row = (over: Record<string, unknown> = {}) => ({
  id: "t1",
  name: "N",
  slug: "n",
  status: "ACTIVE",
  statusReason: null,
  country: "CI",
  currency: "XOF",
  defaultLocale: "fr",
  branding: { primaryColor: "#000000" },
  legalInfo: { rccm: "x" },
  contactEmail: "c@x.io",
  contactPhone: "1",
  offlinePaymentEnabled: true,
  offlinePaymentInstructions: "virement",
  payoutAccount: { iban: "x" },
  payoutAccountVerified: false,
  createdAt: new Date("2026-01-01"),
  ...over,
});

function build() {
  const prisma = { tenant: { findUnique: jest.fn(), count: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn() } };
  return { prisma, repo: new TenantPrismaRepository(prisma as never) };
}

describe("TenantPrismaRepository", () => {
  it("findById / findBySlug mappent vers le domaine ou renvoient null", async () => {
    const { prisma, repo } = build();
    prisma.tenant.findUnique.mockResolvedValueOnce(row()).mockResolvedValueOnce(null).mockResolvedValueOnce(row()).mockResolvedValueOnce(null);
    await expect(repo.findById("t1")).resolves.toMatchObject({ id: "t1", slug: "n", status: "ACTIVE" });
    expect(prisma.tenant.findUnique).toHaveBeenLastCalledWith({ where: { id: "t1" } });
    await expect(repo.findById("zz")).resolves.toBeNull();
    await expect(repo.findBySlug("n")).resolves.toMatchObject({ id: "t1" });
    expect(prisma.tenant.findUnique).toHaveBeenLastCalledWith({ where: { slug: "n" } });
    await expect(repo.findBySlug("zz")).resolves.toBeNull();
  });

  it("existsBySlug", async () => {
    const { prisma, repo } = build();
    prisma.tenant.count.mockResolvedValueOnce(2).mockResolvedValueOnce(0);
    await expect(repo.existsBySlug("n")).resolves.toBe(true);
    await expect(repo.existsBySlug("n")).resolves.toBe(false);
    expect(prisma.tenant.count).toHaveBeenCalledWith({ where: { slug: "n" } });
  });

  it("listAll trie par creation decroissante", async () => {
    const { prisma, repo } = build();
    prisma.tenant.findMany.mockResolvedValue([row(), row({ id: "t2" })]);
    const all = await repo.listAll();
    expect(prisma.tenant.findMany).toHaveBeenCalledWith({ orderBy: { createdAt: "desc" } });
    expect(all.map((t) => t.id)).toEqual(["t1", "t2"]);
  });

  it("create demarre toujours en DRAFT", async () => {
    const { prisma, repo } = build();
    prisma.tenant.create.mockResolvedValue(row({ status: "DRAFT" }));
    const t = await repo.create({ name: "N", slug: "n", country: "CI", currency: "XOF", defaultLocale: "fr" });
    expect(prisma.tenant.create).toHaveBeenCalledWith({
      data: { name: "N", slug: "n", country: "CI", currency: "XOF", defaultLocale: "fr", status: "DRAFT" },
    });
    expect(t.status).toBe("DRAFT");
  });

  it("updateStatus: ACTIVE efface le motif, SUSPENDED le conserve, ARCHIVED horodate", async () => {
    const { prisma, repo } = build();
    await repo.updateStatus("t1", TenantStatus.ACTIVE, "ignore");
    expect(prisma.tenant.update.mock.calls[0][0].data).toEqual({ status: TenantStatus.ACTIVE, statusReason: null, archivedAt: undefined });
    await repo.updateStatus("t1", TenantStatus.SUSPENDED, "impaye");
    expect(prisma.tenant.update.mock.calls[1][0].data).toEqual({ status: TenantStatus.SUSPENDED, statusReason: "impaye", archivedAt: undefined });
    await repo.updateStatus("t1", TenantStatus.ARCHIVED);
    const archived = prisma.tenant.update.mock.calls[2][0].data;
    expect(archived.archivedAt).toBeInstanceOf(Date);
    expect(prisma.tenant.update.mock.calls[2][0].where).toEqual({ id: "t1" });
  });

  it("findSettings expose uniquement les reglages", async () => {
    const { prisma, repo } = build();
    prisma.tenant.findUnique.mockResolvedValueOnce(row()).mockResolvedValueOnce(null);
    await expect(repo.findSettings("t1")).resolves.toEqual({
      name: "N",
      branding: { primaryColor: "#000000" },
      legalInfo: { rccm: "x" },
      contactEmail: "c@x.io",
      contactPhone: "1",
      offlinePaymentEnabled: true,
      offlinePaymentInstructions: "virement",
      payoutAccount: { iban: "x" },
      payoutAccountVerified: false,
    });
    await expect(repo.findSettings("zz")).resolves.toBeNull();
  });

  it("updateSettings transmet les scalaires et ne touche pas aux JSON non fournis", async () => {
    const { prisma, repo } = build();
    await repo.updateSettings("t1", { name: "X", contactEmail: "e" } as never);
    expect(prisma.tenant.update).toHaveBeenCalledWith({ where: { id: "t1" }, data: { name: "X", contactEmail: "e" } });
  });

  it("updateSettings convertit null en Prisma.DbNull et garde les objets", async () => {
    const { prisma, repo } = build();
    await repo.updateSettings("t1", { branding: null, legalInfo: { a: 1 }, payoutAccount: null } as never);
    const data = prisma.tenant.update.mock.calls[0][0].data;
    expect(data.branding).toBe(Prisma.DbNull);
    expect(data.legalInfo).toEqual({ a: 1 });
    expect(data.payoutAccount).toBe(Prisma.DbNull);
  });
});
