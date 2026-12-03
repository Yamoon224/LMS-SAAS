import { PERMISSIONS_KEY } from "@shared/decorators";

import { AdminPaymentsController } from "./admin-payments.controller";

const perms = (m: keyof AdminPaymentsController) => Reflect.getMetadata(PERMISSIONS_KEY, AdminPaymentsController.prototype[m]);

describe("AdminPaymentsController", () => {
  const manage = { listAll: jest.fn(), upsert: jest.fn(), setActive: jest.fn() };
  const refund = { execute: jest.fn() };
  const controller = new AdminPaymentsController(manage as never, refund as never);
  beforeEach(() => jest.resetAllMocks());

  it("listProviders n'expose pas les secrets", async () => {
    manage.listAll.mockResolvedValue([
      { id: "1", code: "PAYSTACK", label: "P", isActive: true, isTestMode: false, priority: 1, supportedMethods: ["CARD"], encryptedSecret: "x" },
    ]);
    const res = await controller.listProviders();
    expect(res).toEqual([{ id: "1", code: "PAYSTACK", label: "P", isActive: true, isTestMode: false, priority: 1, supportedMethods: ["CARD"] }]);
    expect(res[0]).not.toHaveProperty("encryptedSecret");
  });

  it("setProviderConfig délègue au upsert", async () => {
    const dto = { code: "PAYSTACK" } as never;
    manage.upsert.mockResolvedValue({ id: "1", code: "PAYSTACK", isActive: true, secret: "s" });
    expect(await controller.setProviderConfig(dto)).toEqual({ id: "1", code: "PAYSTACK", isActive: true });
    expect(manage.upsert).toHaveBeenCalledWith(dto);
  });

  it("toggleProvider active/désactive", async () => {
    manage.setActive.mockResolvedValue(undefined);
    expect(await controller.toggleProvider("PAYSTACK", false)).toEqual({ code: "PAYSTACK", isActive: false });
    expect(manage.setActive).toHaveBeenCalledWith("PAYSTACK", false);
  });

  it("refund délègue et propage les erreurs", async () => {
    refund.execute.mockResolvedValueOnce(undefined);
    expect(await controller.refund("p1", { amount: 10, reason: "r" } as never)).toEqual({ paymentId: "p1", refunded: true });
    expect(refund.execute).toHaveBeenCalledWith("p1", 10, "r");
    refund.execute.mockRejectedValueOnce(new Error("boom"));
    await expect(controller.refund("p1", {} as never)).rejects.toThrow("boom");
  });

  it("permissions requises", () => {
    expect(perms("listProviders")).toEqual(["payments.manage-providers"]);
    expect(perms("setProviderConfig")).toEqual(["payments.manage-providers"]);
    expect(perms("toggleProvider")).toEqual(["payments.manage-providers"]);
    expect(perms("refund")).toEqual(["payments.refund"]);
  });
});
