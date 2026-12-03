import { PERMISSIONS_KEY } from "@shared/decorators";

import { AdminTenantPayoutAccountController } from "./admin-tenant-payout-account.controller";

describe("AdminTenantPayoutAccountController", () => {
  const get = { execute: jest.fn() };
  const verify = { execute: jest.fn() };
  const controller = new AdminTenantPayoutAccountController(get as never, verify as never);

  it("get exige tenants.read, verify exige payout-accounts.verify", () => {
    expect(Reflect.getMetadata(PERMISSIONS_KEY, AdminTenantPayoutAccountController.prototype.get)).toEqual(["tenants.read"]);
    expect(Reflect.getMetadata(PERMISSIONS_KEY, AdminTenantPayoutAccountController.prototype.verify)).toEqual(["payout-accounts.verify"]);
  });

  it("get delegue", async () => {
    get.execute.mockResolvedValue({ masked: "***1234" });
    await expect(controller.get("t1")).resolves.toEqual({ masked: "***1234" });
    expect(get.execute).toHaveBeenCalledWith("t1");
  });

  it("verify passe l'identite de l'admin", async () => {
    verify.execute.mockResolvedValue({ verified: true });
    await expect(controller.verify("t1", { userId: "a" } as never)).resolves.toEqual({ verified: true });
    expect(verify.execute).toHaveBeenCalledWith("t1", "a");
  });
});
