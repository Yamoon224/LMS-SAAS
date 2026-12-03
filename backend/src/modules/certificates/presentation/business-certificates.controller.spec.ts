import { PERMISSIONS_KEY } from "@shared/decorators";

import { BusinessCertificatesController } from "./business-certificates.controller";

const perms = (method: keyof BusinessCertificatesController): unknown =>
  Reflect.getMetadata(PERMISSIONS_KEY, BusinessCertificatesController.prototype[method]);

describe("BusinessCertificatesController", () => {
  const list = { listForTenant: jest.fn() };
  const revoke = { execute: jest.fn() };
  const reissue = { execute: jest.fn() };
  const download = { execute: jest.fn() };
  const createTemplate = { execute: jest.fn() };
  const listTemplates = { execute: jest.fn() };
  let controller: BusinessCertificatesController;

  beforeEach(() => {
    jest.resetAllMocks();
    controller = new BusinessCertificatesController(
      list as never,
      revoke as never,
      reissue as never,
      download as never,
      createTemplate as never,
      listTemplates as never,
    );
  });

  it("requires certificates.manage on every route", () => {
    for (const m of ["list", "downloadUrl", "revoke", "reissue", "createTemplate", "listTemplates"] as const) {
      expect(perms(m)).toEqual(["certificates.manage"]);
    }
  });

  it("lists certificates of the tenant with a reduced projection", async () => {
    const issuedAt = new Date();
    list.listForTenant.mockResolvedValue([
      {
        id: "c1",
        number: "CERT-1",
        status: "ISSUED",
        learnerNameSnapshot: "Ada",
        courseTitleSnapshot: "Maths",
        scorePercent: 90,
        issuedAt,
        revocationReason: null,
        secret: "x",
      },
    ]);
    const result = await controller.list("t1");
    expect(list.listForTenant).toHaveBeenCalledWith("t1");
    expect(result).toEqual([
      {
        id: "c1",
        number: "CERT-1",
        status: "ISSUED",
        learnerName: "Ada",
        courseTitle: "Maths",
        scorePercent: 90,
        issuedAt,
        revocationReason: null,
      },
    ]);
  });

  it("returns the download url scoped by tenant", async () => {
    download.execute.mockResolvedValue("https://u");
    await expect(controller.downloadUrl("t1", "c1")).resolves.toEqual({ url: "https://u" });
    expect(download.execute).toHaveBeenCalledWith("c1", "t1");
  });

  it("propagates domain errors on download", async () => {
    download.execute.mockRejectedValue(new Error("nf"));
    await expect(controller.downloadUrl("t1", "c1")).rejects.toThrow("nf");
  });

  it("revokes with the reason", async () => {
    revoke.execute.mockResolvedValue(undefined);
    await expect(controller.revoke("t1", "c1", { reason: "fraude" } as never)).resolves.toEqual({
      certificateId: "c1",
      status: "REVOKED",
    });
    expect(revoke.execute).toHaveBeenCalledWith("c1", "t1", "fraude");
  });

  it("reissues a certificate", async () => {
    reissue.execute.mockResolvedValue({ id: "c2", number: "CERT-2", other: 1 });
    await expect(controller.reissue("t1", "c1")).resolves.toEqual({ id: "c2", number: "CERT-2" });
    expect(reissue.execute).toHaveBeenCalledWith("c1", "t1");
  });

  it("creates a template defaulting isDefault to false", async () => {
    createTemplate.execute.mockResolvedValue({ id: "x", name: "N", isDefault: false });
    const design = { a: 1 };
    const result = await controller.createTemplate("t1", { name: "N", design } as never);
    expect(createTemplate.execute).toHaveBeenCalledWith({ tenantId: "t1", name: "N", design, isDefault: false });
    expect(result).toEqual({ id: "x", name: "N", isDefault: false });
  });

  it("creates a default template when requested", async () => {
    createTemplate.execute.mockResolvedValue({ id: "x", name: "N", isDefault: true });
    await controller.createTemplate("t1", { name: "N", design: {}, isDefault: true } as never);
    expect(createTemplate.execute).toHaveBeenCalledWith(expect.objectContaining({ isDefault: true }));
  });

  it("lists templates", async () => {
    listTemplates.execute.mockResolvedValue([{ id: "a", name: "A", isDefault: true, design: {} }]);
    await expect(controller.listTemplates("t1")).resolves.toEqual([{ id: "a", name: "A", isDefault: true }]);
    expect(listTemplates.execute).toHaveBeenCalledWith("t1");
  });
});
