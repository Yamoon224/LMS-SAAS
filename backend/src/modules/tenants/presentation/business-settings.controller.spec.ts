import { PERMISSIONS_KEY } from "@shared/decorators";

import { BusinessSettingsController } from "./business-settings.controller";

describe("BusinessSettingsController", () => {
  const get = { execute: jest.fn() };
  const update = {
    updateBranding: jest.fn(),
    updateContacts: jest.fn(),
    updateOfflinePayment: jest.fn(),
  };
  const payout = { execute: jest.fn() };
  const controller = new BusinessSettingsController(get as never, update as never, payout as never);
  const user = { userId: "u1" } as never;

  it.each(["get", "putBranding", "putContacts", "putOfflinePayment", "putPayoutAccount"] as const)(
    "la route %s exige settings.manage",
    (m) => {
      expect(Reflect.getMetadata(PERMISSIONS_KEY, BusinessSettingsController.prototype[m])).toEqual(["settings.manage"]);
    },
  );

  it("get utilise le tenant du jeton", async () => {
    get.execute.mockResolvedValue({ name: "N" });
    await expect(controller.get("t1")).resolves.toEqual({ name: "N" });
    expect(get.execute).toHaveBeenCalledWith("t1");
  });

  it("les mises a jour passent tenant du jeton, utilisateur et dto", async () => {
    update.updateBranding.mockResolvedValue("b");
    update.updateContacts.mockResolvedValue("c");
    update.updateOfflinePayment.mockResolvedValue("o");
    payout.execute.mockResolvedValue("p");
    const dto = { x: 1 } as never;
    await expect(controller.putBranding("t1", user, dto)).resolves.toBe("b");
    await expect(controller.putContacts("t1", user, dto)).resolves.toBe("c");
    await expect(controller.putOfflinePayment("t1", user, dto)).resolves.toBe("o");
    await expect(controller.putPayoutAccount("t1", user, dto)).resolves.toBe("p");
    expect(update.updateBranding).toHaveBeenCalledWith("t1", "u1", dto);
    expect(update.updateContacts).toHaveBeenCalledWith("t1", "u1", dto);
    expect(update.updateOfflinePayment).toHaveBeenCalledWith("t1", "u1", dto);
    expect(payout.execute).toHaveBeenCalledWith("t1", "u1", dto);
  });

  it("propage les erreurs de domaine", async () => {
    payout.execute.mockRejectedValue(new Error("mot de passe invalide"));
    await expect(controller.putPayoutAccount("t1", user, {} as never)).rejects.toThrow("mot de passe invalide");
  });
});
