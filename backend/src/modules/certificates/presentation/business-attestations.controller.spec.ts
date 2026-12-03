import { PERMISSIONS_KEY } from "@shared/decorators";

import { BusinessAttestationsController } from "./business-attestations.controller";

const perms = (m: keyof BusinessAttestationsController): unknown =>
  Reflect.getMetadata(PERMISSIONS_KEY, BusinessAttestationsController.prototype[m]);

describe("BusinessAttestationsController", () => {
  const list = { listForTenant: jest.fn() };
  const download = { executeForTenant: jest.fn() };
  const revoke = { execute: jest.fn() };
  let controller: BusinessAttestationsController;

  beforeEach(() => {
    jest.resetAllMocks();
    controller = new BusinessAttestationsController(list as never, download as never, revoke as never);
  });

  it("requires certificates.manage on every route", () => {
    for (const m of ["list", "downloadUrl", "revoke"] as const) expect(perms(m)).toEqual(["certificates.manage"]);
  });

  it("maps attestations of the tenant", async () => {
    const issuedAt = new Date();
    list.listForTenant.mockResolvedValue([
      {
        id: "a1",
        number: "ATT-1",
        status: "ISSUED",
        learnerNameSnapshot: "Ada",
        courseTitleSnapshot: "Maths",
        progressPercent: 80,
        issuedAt,
        revocationReason: null,
      },
    ]);
    await expect(controller.list("t1")).resolves.toEqual([
      {
        id: "a1",
        number: "ATT-1",
        status: "ISSUED",
        learnerName: "Ada",
        courseTitle: "Maths",
        progressPercent: 80,
        issuedAt,
        revocationReason: null,
      },
    ]);
    expect(list.listForTenant).toHaveBeenCalledWith("t1");
  });

  it("returns a download url for the tenant", async () => {
    download.executeForTenant.mockResolvedValue("u");
    await expect(controller.downloadUrl("t1", "a1")).resolves.toEqual({ url: "u" });
    expect(download.executeForTenant).toHaveBeenCalledWith("a1", "t1");
  });

  it("revokes with actor and reason", async () => {
    revoke.execute.mockResolvedValue(undefined);
    await expect(
      controller.revoke("t1", { userId: "u1" } as never, "a1", { reason: "erreur" } as never),
    ).resolves.toEqual({ attestationId: "a1", status: "REVOKED" });
    expect(revoke.execute).toHaveBeenCalledWith("a1", "t1", "erreur", "u1");
  });

  it("propagates revoke errors", async () => {
    revoke.execute.mockRejectedValue(new Error("boom"));
    await expect(controller.revoke("t1", { userId: "u" } as never, "a", { reason: "r" } as never)).rejects.toThrow(
      "boom",
    );
  });
});
