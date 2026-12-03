import { PERMISSIONS_KEY } from "@shared/decorators";

import { AdminIntegrationsController } from "./admin-integrations.controller";

function build() {
  const m = {
    list: { execute: jest.fn() },
    save: { execute: jest.fn() },
    reset: { execute: jest.fn() },
    test: { execute: jest.fn() },
  };
  return { controller: new AdminIntegrationsController(m.list as never, m.save as never, m.reset as never, m.test as never), ...m };
}

describe("AdminIntegrationsController", () => {
  it.each(["list", "testSmtp", "save", "reset"] as const)("la route %s exige integrations.manage", (m) => {
    expect(Reflect.getMetadata(PERMISSIONS_KEY, AdminIntegrationsController.prototype[m])).toEqual(["integrations.manage"]);
  });

  it("list delegue", () => {
    const { controller, list } = build();
    list.execute.mockReturnValue([{ provider: "X" }]);
    expect(controller.list()).toEqual([{ provider: "X" }]);
  });

  it("testSmtp envoie a l'adresse demandee", async () => {
    const { controller, test } = build();
    await expect(controller.testSmtp({ to: "a@b.c" } as never)).resolves.toEqual({ sent: true });
    expect(test.execute).toHaveBeenCalledWith("a@b.c");
  });

  it("testSmtp propage l'echec SMTP", async () => {
    const { controller, test } = build();
    test.execute.mockRejectedValue(new Error("ECONNREFUSED"));
    await expect(controller.testSmtp({ to: "a@b.c" } as never)).rejects.toThrow("ECONNREFUSED");
  });

  it("save transmet fournisseur, valeurs, clearSecrets (defaut []) et acteur", async () => {
    const { controller, save } = build();
    const user = { userId: "u1" } as never;
    await expect(controller.save("PAYSTACK", { values: { a: "1" } } as never, user)).resolves.toEqual({ provider: "PAYSTACK", saved: true });
    expect(save.execute).toHaveBeenCalledWith({ provider: "PAYSTACK", values: { a: "1" }, clearSecrets: [], actorId: "u1" });
    await controller.save("PAYSTACK", { values: {}, clearSecrets: ["k"] } as never, user);
    expect(save.execute).toHaveBeenLastCalledWith({ provider: "PAYSTACK", values: {}, clearSecrets: ["k"], actorId: "u1" });
  });

  it("reset delegue", async () => {
    const { controller, reset } = build();
    await expect(controller.reset("PAYSTACK", { userId: "u1" } as never)).resolves.toEqual({ provider: "PAYSTACK", reset: true });
    expect(reset.execute).toHaveBeenCalledWith("PAYSTACK", "u1");
  });
});
