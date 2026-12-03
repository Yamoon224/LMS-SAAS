import { PERMISSIONS_KEY } from "@shared/decorators";

import { AdminTenantUsersController } from "./admin-tenant-users.controller";

describe("AdminTenantUsersController", () => {
  const useCase = {
    suspend: jest.fn(),
    reactivate: jest.fn(),
    resendInvitationFor: jest.fn(),
    sendPasswordReset: jest.fn(),
    transferOwnership: jest.fn(),
  };
  const controller = new AdminTenantUsersController(useCase as never);
  const actor = { userId: "admin" } as never;

  it.each(["suspend", "reactivate", "resendInvitation", "passwordReset", "transferOwnership"] as const)(
    "la route %s exige tenants.suspend",
    (method) => {
      expect(Reflect.getMetadata(PERMISSIONS_KEY, AdminTenantUsersController.prototype[method])).toEqual(["tenants.suspend"]);
    },
  );

  it("delegue avec tenant, utilisateur et acteur", async () => {
    await expect(controller.suspend("t", "u", actor)).resolves.toEqual({ id: "u", status: "SUSPENDED" });
    await expect(controller.reactivate("t", "u", actor)).resolves.toEqual({ id: "u", status: "ACTIVE" });
    await expect(controller.resendInvitation("t", "u", actor)).resolves.toEqual({ id: "u", invitationResent: true });
    await expect(controller.passwordReset("t", "u", actor)).resolves.toEqual({ id: "u", passwordResetSent: true });
    await expect(controller.transferOwnership("t", { newOwnerUserId: "n" } as never, actor)).resolves.toEqual({
      tenantId: "t",
      newOwnerUserId: "n",
    });
    expect(useCase.suspend).toHaveBeenCalledWith("t", "u", "admin");
    expect(useCase.reactivate).toHaveBeenCalledWith("t", "u", "admin");
    expect(useCase.resendInvitationFor).toHaveBeenCalledWith("t", "u", "admin");
    expect(useCase.sendPasswordReset).toHaveBeenCalledWith("t", "u", "admin");
    expect(useCase.transferOwnership).toHaveBeenCalledWith("t", "n", "admin");
  });

  it("propage les erreurs du cas d'usage", async () => {
    useCase.suspend.mockRejectedValue(new Error("dernier proprietaire"));
    await expect(controller.suspend("t", "u", actor)).rejects.toThrow("dernier proprietaire");
  });
});
