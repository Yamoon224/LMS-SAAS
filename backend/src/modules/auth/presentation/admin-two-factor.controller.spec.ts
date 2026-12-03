import { PERMISSIONS_KEY } from "@shared/decorators";

import { AdminTenantTwoFactorController, AdminTwoFactorController } from "./admin-two-factor.controller";

describe("AdminTwoFactorController", () => {
  const reset = { execute: jest.fn() };
  const actor = { userId: "admin" } as never;
  beforeEach(() => reset.execute.mockReset());

  it("exige admin-users.manage", () => {
    expect(Reflect.getMetadata(PERMISSIONS_KEY, AdminTwoFactorController.prototype.reset)).toEqual(["admin-users.manage"]);
  });

  it("reinitialise la 2FA de la cible", async () => {
    const controller = new AdminTwoFactorController(reset as never);
    await expect(controller.reset("u1", actor)).resolves.toEqual({ id: "u1", twoFactorReset: true });
    expect(reset.execute).toHaveBeenCalledWith({ targetUserId: "u1", actorUserId: "admin" });
  });

  it("propage les erreurs", async () => {
    reset.execute.mockRejectedValue(new Error("interdit"));
    await expect(new AdminTwoFactorController(reset as never).reset("u1", actor)).rejects.toThrow("interdit");
  });
});

describe("AdminTenantTwoFactorController", () => {
  const reset = { execute: jest.fn() };

  it("exige tenants.suspend", () => {
    expect(Reflect.getMetadata(PERMISSIONS_KEY, AdminTenantTwoFactorController.prototype.reset)).toEqual(["tenants.suspend"]);
  });

  it("borne la reinitialisation au tenant de l'URL", async () => {
    const controller = new AdminTenantTwoFactorController(reset as never);
    await expect(controller.reset("t1", "u1", { userId: "admin" } as never)).resolves.toEqual({ id: "u1", twoFactorReset: true });
    expect(reset.execute).toHaveBeenCalledWith({ targetUserId: "u1", actorUserId: "admin", scopeTenantId: "t1" });
  });
});
