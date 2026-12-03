import { PERMISSIONS_KEY } from "@shared/decorators";

import { AdminWalletsController } from "./admin-wallets.controller";

const perms = (m: keyof AdminWalletsController) => Reflect.getMetadata(PERMISSIONS_KEY, AdminWalletsController.prototype[m]);

describe("AdminWalletsController", () => {
  const balance = { execute: jest.fn() };
  const process = { validate: jest.fn(), approve: jest.fn(), execute: jest.fn(), reject: jest.fn() };
  const list = { execute: jest.fn() };
  const batch = { execute: jest.fn() };
  const controller = new AdminWalletsController(balance as never, process as never, list as never, batch as never);
  const user = { userId: "u1" } as never;
  beforeEach(() => jest.resetAllMocks());

  it("getTenantBalance délègue avec le tenant demandé", async () => {
    balance.execute.mockResolvedValue({ availableAmount: 5 });
    expect(await controller.getTenantBalance("t9")).toEqual({ availableAmount: 5 });
    expect(balance.execute).toHaveBeenCalledWith("t9");
  });

  it("validate / approve passent l'utilisateur (double validation)", async () => {
    expect(await controller.validate("p1", user)).toEqual({ id: "p1", status: "VALIDATED" });
    expect(process.validate).toHaveBeenCalledWith("p1", "u1");
    expect(await controller.approve("p1", user)).toEqual({ id: "p1", status: "APPROVED" });
    expect(process.approve).toHaveBeenCalledWith("p1", "u1");
  });

  it("execute transmet la preuve, reject le motif", async () => {
    expect(await controller.execute("p1", { proofUrl: "https://proof" } as never)).toEqual({ id: "p1", status: "EXECUTED" });
    expect(process.execute).toHaveBeenCalledWith("p1", "https://proof");
    expect(await controller.reject("p1", { reason: "non" } as never)).toEqual({ id: "p1", status: "REJECTED" });
    expect(process.reject).toHaveBeenCalledWith("p1", "non");
  });

  it("propage les erreurs de domaine et ne renvoie pas de succès", async () => {
    process.approve.mockRejectedValue(new Error("même opérateur"));
    await expect(controller.approve("p1", user)).rejects.toThrow("même opérateur");
  });

  it("payoutBatch et CSV", async () => {
    const b = {
      generatedAt: new Date("2026-01-01"),
      lines: [{ payoutId: "p1", tenantName: "=Acme", amount: 100, currency: "XOF", destinationType: "BANK", accountName: "N", accountNumber: "123", requestedAt: null }],
      totals: [{ currency: "XOF", count: 1, amount: 100 }],
    };
    batch.execute.mockResolvedValue(b);
    expect(await controller.payoutBatch()).toBe(b);
    const csv = await controller.payoutBatchCsv();
    expect(typeof csv).toBe("string");
    expect(csv).toContain("reference");
    expect(csv).toContain("p1");
    expect(csv).not.toContain(",=Acme");
    expect(Reflect.getMetadata("__headers__", AdminWalletsController.prototype.payoutBatchCsv)).toEqual(
      expect.arrayContaining([expect.objectContaining({ name: "Content-Type", value: "text/csv; charset=utf-8" })]),
    );
  });

  it("listByStatus n'expose que id, tenantId, amount, status", async () => {
    list.execute.mockResolvedValue([{ id: "p", tenantId: "t", amount: 1, status: "REQUESTED", destination: { accountNumber: "SECRET" } }]);
    const res = await controller.listByStatus("REQUESTED");
    expect(list.execute).toHaveBeenCalledWith("REQUESTED");
    expect(res).toEqual([{ id: "p", tenantId: "t", amount: 1, status: "REQUESTED" }]);
  });

  it("permissions", () => {
    expect(perms("getTenantBalance")).toEqual(["wallet.view-all"]);
    expect(perms("validate")).toEqual(["payouts.validate"]);
    expect(perms("approve")).toEqual(["payouts.approve"]);
    expect(perms("execute")).toEqual(["payouts.execute"]);
    expect(perms("reject")).toEqual(["payouts.approve"]);
    expect(perms("payoutBatch")).toEqual(["payouts.execute"]);
    expect(perms("payoutBatchCsv")).toEqual(["payouts.execute"]);
    expect(perms("listByStatus")).toEqual(["payouts.validate"]);
  });
});
