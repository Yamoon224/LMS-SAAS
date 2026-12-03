import { PERMISSIONS_KEY } from "@shared/decorators";

import { AdminRefundsController } from "./admin-refunds.controller";

const perms = (m: keyof AdminRefundsController) => Reflect.getMetadata(PERMISSIONS_KEY, AdminRefundsController.prototype[m]);

describe("AdminRefundsController", () => {
  const list = { byStatus: jest.fn() };
  const exec = { execute: jest.fn() };
  const controller = new AdminRefundsController(list as never, exec as never);
  const adviceOf = { recommendation: "APPROUVER" };
  beforeEach(() => jest.resetAllMocks());

  const req = { id: "r1", tenantId: "t1", amount: 100, currency: "XOF", status: "ACCEPTED", paidAt: new Date(), requestedAt: new Date() };

  it("list utilise ACCEPTED par défaut et ajoute tenantId", async () => {
    list.byStatus.mockResolvedValue([{ request: req, advice: adviceOf }]);
    const res = await controller.list({} as never);
    expect(list.byStatus).toHaveBeenCalledWith("ACCEPTED");
    expect(res[0]).toMatchObject({ id: "r1", tenantId: "t1", withinAutomaticWindow: true, eligibility: null, autoAccepted: false, advice: adviceOf });
  });

  it("list respecte le statut demandé", async () => {
    list.byStatus.mockResolvedValue([]);
    expect(await controller.list({ status: "REJECTED" } as never)).toEqual([]);
    expect(list.byStatus).toHaveBeenCalledWith("REJECTED");
  });

  it("execute délègue et propage les erreurs", async () => {
    exec.execute.mockResolvedValueOnce(undefined);
    expect(await controller.execute("r1")).toEqual({ id: "r1", status: "REFUNDED" });
    exec.execute.mockRejectedValueOnce(new Error("no"));
    await expect(controller.execute("r2")).rejects.toThrow("no");
  });

  it("permissions", () => {
    expect(perms("list")).toEqual(["payments.refund"]);
    expect(perms("execute")).toEqual(["payments.refund"]);
  });
});
