import { IS_PUBLIC_KEY, PERMISSIONS_KEY } from "@shared/decorators";

import { AccountActivationController, AdminUsersController } from "./admin-users.controller";

const perms = (method: keyof AdminUsersController) =>
  Reflect.getMetadata(PERMISSIONS_KEY, AdminUsersController.prototype[method]) as string[] | undefined;

function build() {
  const invite = { execute: jest.fn() };
  const resend = { execute: jest.fn() };
  const status = { suspend: jest.fn(), reactivate: jest.fn(), deactivate: jest.fn() };
  const assign = { execute: jest.fn() };
  const list = { execute: jest.fn() };
  const scope = { execute: jest.fn() };
  const roles = { listByTenant: jest.fn() };
  const controller = new AdminUsersController(
    invite as never,
    resend as never,
    status as never,
    assign as never,
    list as never,
    scope as never,
    roles as never,
  );
  return { controller, invite, resend, status, assign, list, scope, roles };
}

describe("AdminUsersController", () => {
  it.each(["invite", "list", "listRoles", "resendInvitation", "suspend", "reactivate", "deactivate", "assignRoles"] as const)(
    "la route %s exige admin-users.manage",
    (method) => {
      expect(perms(method)).toEqual(["admin-users.manage"]);
    },
  );

  it("invite verifie la portee des roles (plateforme) puis invite un PLATFORM_ADMIN", async () => {
    const { controller, invite, scope } = build();
    invite.execute.mockResolvedValue({ user: { id: "u1", status: "INVITED" } });
    const dto = { email: "a@x.io", firstName: "A", lastName: "B", phone: "1", locale: "fr", roleIds: ["r1"] };

    await expect(controller.invite(dto as never)).resolves.toEqual({ id: "u1", status: "INVITED" });

    expect(scope.execute).toHaveBeenCalledWith(["r1"], null);
    expect(invite.execute).toHaveBeenCalledWith({ tenantId: null, type: "PLATFORM_ADMIN", ...dto });
  });

  it("invite n'invite pas si les roles sont hors perimetre", async () => {
    const { controller, invite, scope } = build();
    scope.execute.mockRejectedValue(new Error("hors perimetre"));
    await expect(controller.invite({ roleIds: ["r1"] } as never)).rejects.toThrow("hors perimetre");
    expect(invite.execute).not.toHaveBeenCalled();
  });

  it("list projette les comptes plateforme", async () => {
    const { controller, list } = build();
    list.execute.mockResolvedValue([
      { id: "u1", email: "e", fullName: "F", phone: null, status: "ACTIVE", roleIds: ["r"], secret: "x" },
    ]);
    const res = await controller.list();
    expect(list.execute).toHaveBeenCalledWith(null);
    expect(res).toEqual([{ id: "u1", email: "e", fullName: "F", phone: null, status: "ACTIVE", roleIds: ["r"] }]);
  });

  it("listRoles liste les roles plateforme", async () => {
    const { controller, roles } = build();
    roles.listByTenant.mockResolvedValue([{ id: "r" }]);
    await expect(controller.listRoles()).resolves.toEqual([{ id: "r" }]);
    expect(roles.listByTenant).toHaveBeenCalledWith(null);
  });

  it("resendInvitation / suspend / reactivate / deactivate delegent et repondent", async () => {
    const { controller, resend, status } = build();
    await expect(controller.resendInvitation("u1")).resolves.toEqual({ id: "u1", invitationResent: true });
    await expect(controller.suspend("u1")).resolves.toEqual({ id: "u1", status: "SUSPENDED" });
    await expect(controller.reactivate("u1")).resolves.toEqual({ id: "u1", status: "ACTIVE" });
    await expect(controller.deactivate("u1")).resolves.toEqual({ id: "u1", status: "DEACTIVATED" });
    expect(resend.execute).toHaveBeenCalledWith("u1");
    expect(status.suspend).toHaveBeenCalledWith("u1");
    expect(status.reactivate).toHaveBeenCalledWith("u1");
    expect(status.deactivate).toHaveBeenCalledWith("u1");
  });

  it("assignRoles delegue et propage les erreurs", async () => {
    const { controller, assign } = build();
    await expect(controller.assignRoles("u1", { roleIds: ["r1"] } as never)).resolves.toEqual({ id: "u1", roleIds: ["r1"] });
    expect(assign.execute).toHaveBeenCalledWith("u1", ["r1"]);
    assign.execute.mockRejectedValue(new Error("boom"));
    await expect(controller.assignRoles("u1", { roleIds: [] } as never)).rejects.toThrow("boom");
  });
});

describe("AccountActivationController", () => {
  it("activate est public et delegue token + mot de passe", async () => {
    const useCase = { execute: jest.fn() };
    const controller = new AccountActivationController(useCase as never);
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, AccountActivationController.prototype.activate)).toBe(true);
    await expect(controller.activate({ token: "t", password: "p", extra: 1 } as never)).resolves.toEqual({ activated: true });
    expect(useCase.execute).toHaveBeenCalledWith({ token: "t", password: "p" });
  });
});
