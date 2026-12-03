import { PERMISSIONS_KEY } from "@shared/decorators";

import { TENANT_LEARNER_ROLE_NAME } from "../domain/default-tenant-roles";

import { BusinessUsersController } from "./business-users.controller";

const perms = (method: keyof BusinessUsersController) =>
  Reflect.getMetadata(PERMISSIONS_KEY, BusinessUsersController.prototype[method]) as string[] | undefined;

function build() {
  const m = {
    invite: { execute: jest.fn() },
    resend: { execute: jest.fn() },
    status: { suspend: jest.fn(), reactivate: jest.fn(), deactivate: jest.fn() },
    assign: { execute: jest.fn() },
    list: { execute: jest.fn() },
    scope: { execute: jest.fn() },
    trainers: { execute: jest.fn() },
    learner: { execute: jest.fn() },
    roles: { listByTenant: jest.fn() },
  };
  const controller = new BusinessUsersController(
    m.invite as never,
    m.resend as never,
    m.status as never,
    m.assign as never,
    m.list as never,
    m.scope as never,
    m.trainers as never,
    m.learner as never,
    m.roles as never,
  );
  return { controller, ...m };
}

describe("BusinessUsersController", () => {
  it.each([
    ["invite", "business-users.manage"],
    ["inviteLearner", "learners.manage"],
    ["list", "business-users.manage"],
    ["listTrainers", "courses.manage"],
    ["listRoles", "business-users.manage"],
    ["resendInvitation", "business-users.manage"],
    ["suspend", "business-users.manage"],
    ["reactivate", "business-users.manage"],
    ["deactivate", "business-users.manage"],
    ["assignRoles", "business-users.manage"],
  ] as const)("la route %s exige %s", (method, permission) => {
    expect(perms(method)).toEqual([permission]);
  });

  it("invite cantonne les roles au tenant puis invite un COMPANY_USER", async () => {
    const { controller, invite, scope } = build();
    invite.execute.mockResolvedValue({ user: { id: "u", status: "INVITED" } });
    const dto = { email: "e", firstName: "f", lastName: "l", phone: "p", locale: "fr", roleIds: ["r"] };
    await expect(controller.invite("t1", dto as never)).resolves.toEqual({ id: "u", status: "INVITED" });
    expect(scope.execute).toHaveBeenCalledWith(["r"], "t1");
    expect(invite.execute).toHaveBeenCalledWith({ tenantId: "t1", type: "COMPANY_USER", ...dto });
  });

  it("inviteLearner utilise la locale fr par defaut", async () => {
    const { controller, learner } = build();
    learner.execute.mockResolvedValue({ user: { id: "u", status: "INVITED" } });
    await controller.inviteLearner("t1", { email: "e", firstName: "f", lastName: "l" } as never);
    expect(learner.execute).toHaveBeenCalledWith(expect.objectContaining({ tenantId: "t1", locale: "fr" }));
    await controller.inviteLearner("t1", { email: "e", firstName: "f", lastName: "l", locale: "en" } as never);
    expect(learner.execute).toHaveBeenLastCalledWith(expect.objectContaining({ locale: "en" }));
  });

  it("list exclut les apprenants", async () => {
    const { controller, list } = build();
    list.execute.mockResolvedValue([
      { id: "1", type: "COMPANY_USER", email: "a", fullName: "A", status: "ACTIVE", roleIds: ["r"] },
      { id: "2", type: "LEARNER", email: "b", fullName: "B", status: "ACTIVE", roleIds: [] },
    ]);
    const res = await controller.list("t1");
    expect(list.execute).toHaveBeenCalledWith("t1");
    expect(res).toEqual([{ id: "1", email: "a", fullName: "A", status: "ACTIVE", roleIds: ["r"] }]);
  });

  it("listTrainers delegue", async () => {
    const { controller, trainers } = build();
    trainers.execute.mockResolvedValue([{ id: "x" }]);
    await expect(controller.listTrainers("t1")).resolves.toEqual([{ id: "x" }]);
    expect(trainers.execute).toHaveBeenCalledWith("t1");
  });

  it("listRoles masque le role Apprenant", async () => {
    const { controller, roles } = build();
    roles.listByTenant.mockResolvedValue([
      { id: "1", name: "Gestionnaire", tenantId: "t1" },
      { id: "2", name: TENANT_LEARNER_ROLE_NAME, tenantId: "t1" },
    ]);
    await expect(controller.listRoles("t1")).resolves.toEqual([{ id: "1", name: "Gestionnaire" }]);
    expect(roles.listByTenant).toHaveBeenCalledWith("t1");
  });

  it("actions de statut transmettent tenant et acteur", async () => {
    const { controller, resend, status } = build();
    const actor = { userId: "a1" } as never;
    await expect(controller.resendInvitation("t1", "u")).resolves.toEqual({ id: "u", invitationResent: true });
    await expect(controller.suspend("t1", actor, "u")).resolves.toEqual({ id: "u", status: "SUSPENDED" });
    await expect(controller.reactivate("t1", "u")).resolves.toEqual({ id: "u", status: "ACTIVE" });
    await expect(controller.deactivate("t1", actor, "u")).resolves.toEqual({ id: "u", status: "DEACTIVATED" });
    expect(resend.execute).toHaveBeenCalledWith("u", "t1");
    expect(status.suspend).toHaveBeenCalledWith("u", "t1", "a1");
    expect(status.reactivate).toHaveBeenCalledWith("u", "t1");
    expect(status.deactivate).toHaveBeenCalledWith("u", "t1", "a1");
  });

  it("assignRoles transmet le tenant et propage l'erreur", async () => {
    const { controller, assign } = build();
    await expect(controller.assignRoles("t1", "u", { roleIds: ["r"] } as never)).resolves.toEqual({ id: "u", roleIds: ["r"] });
    expect(assign.execute).toHaveBeenCalledWith("u", ["r"], "t1");
    assign.execute.mockRejectedValue(new Error("x"));
    await expect(controller.assignRoles("t1", "u", { roleIds: [] } as never)).rejects.toThrow("x");
  });
});
