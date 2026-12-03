import { PERMISSIONS_KEY } from "@shared/decorators";

import { AdminReconciliationController } from "./admin-reconciliation.controller";

const perms = (m: keyof AdminReconciliationController) => Reflect.getMetadata(PERMISSIONS_KEY, AdminReconciliationController.prototype[m]);

describe("AdminReconciliationController", () => {
  const overview = { execute: jest.fn() };
  const replay = { execute: jest.fn() };
  const dup = { execute: jest.fn() };
  const controller = new AdminReconciliationController(overview as never, replay as never, dup as never);
  beforeEach(() => jest.resetAllMocks());

  it("overview délègue", async () => {
    overview.execute.mockResolvedValue({ pending: [] });
    expect(await controller.overview()).toEqual({ pending: [] });
  });

  it("replay transmet webhook et userId", async () => {
    replay.execute.mockResolvedValue({ ok: true });
    expect(await controller.replay("w1", { userId: "u1" } as never)).toEqual({ ok: true });
    expect(replay.execute).toHaveBeenCalledWith("w1", "u1");
  });

  it("refundDuplicate rembourse et propage l'erreur", async () => {
    dup.execute.mockResolvedValueOnce(undefined);
    expect(await controller.refundDuplicate("p1")).toEqual({ paymentId: "p1", status: "REFUNDED" });
    dup.execute.mockRejectedValueOnce(new Error("x"));
    await expect(controller.refundDuplicate("p2")).rejects.toThrow("x");
  });

  it("permissions", () => {
    expect(perms("overview")).toEqual(["payments.reconcile"]);
    expect(perms("replay")).toEqual(["payments.reconcile"]);
    expect(perms("refundDuplicate")).toEqual(["payments.refund"]);
  });
});
