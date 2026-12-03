import { PERMISSIONS_KEY } from "@shared/decorators";

import { BusinessRefundsController } from "./business-refunds.controller";

const perms = (m: keyof BusinessRefundsController) => Reflect.getMetadata(PERMISSIONS_KEY, BusinessRefundsController.prototype[m]);

describe("BusinessRefundsController", () => {
  const list = { forTenant: jest.fn() };
  const decide = { execute: jest.fn() };
  const controller = new BusinessRefundsController(list as never, decide as never);
  beforeEach(() => jest.resetAllMocks());

  it("list mappe les demandes du tenant", async () => {
    list.forTenant.mockResolvedValue([
      { request: { id: "r1", amount: 5, paidAt: new Date(), requestedAt: new Date(), eligibility: { ok: true }, autoAccepted: true }, advice: null },
    ]);
    const res = await controller.list("t1");
    expect(list.forTenant).toHaveBeenCalledWith("t1");
    expect(res[0]).toMatchObject({ id: "r1", eligibility: { ok: true }, autoAccepted: true });
    expect(res[0]).not.toHaveProperty("tenantId");
  });

  it("accept", async () => {
    decide.execute.mockResolvedValue("ACCEPTED");
    expect(await controller.accept("t1", "r1", { amount: 50 } as never)).toEqual({ id: "r1", status: "ACCEPTED" });
    expect(decide.execute).toHaveBeenCalledWith({ tenantId: "t1", refundId: "r1", decision: "ACCEPT", amount: 50 });
  });

  it("reject", async () => {
    decide.execute.mockResolvedValue("REJECTED");
    expect(await controller.reject("t1", "r1", { note: "n" } as never)).toEqual({ id: "r1", status: "REJECTED" });
    expect(decide.execute).toHaveBeenCalledWith({ tenantId: "t1", refundId: "r1", decision: "REJECT", note: "n" });
  });

  it("propage les erreurs de domaine", async () => {
    decide.execute.mockRejectedValue(new Error("dom"));
    await expect(controller.reject("t1", "r1", { note: "" } as never)).rejects.toThrow("dom");
  });

  it("permissions", () => {
    for (const m of ["list", "accept", "reject"] as const) expect(perms(m)).toEqual(["refunds.manage"]);
  });
});
