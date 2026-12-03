import { PERMISSIONS_KEY } from "@shared/decorators/permissions.decorator";

import { DEFAULT_FINANCE_SETTINGS, MAX_PAYOUT_THRESHOLD, MAX_RETENTION_DAYS } from "../domain/finance-settings";

import { AdminFinanceSettingsController } from "./admin-finance-settings.controller";

describe("AdminFinanceSettingsController — permission", () => {
  it.each(["get", "update", "history"] as const)("la route %s exige finance-settings.manage", (method) => {
    const permissions = Reflect.getMetadata(PERMISSIONS_KEY, AdminFinanceSettingsController.prototype[method]) as string[];
    expect(permissions).toEqual(["finance-settings.manage"]);
  });
});

describe("AdminFinanceSettingsController — delegation", () => {
  const get = { execute: jest.fn() };
  const update = { execute: jest.fn() };
  const history = { execute: jest.fn() };
  const controller = new AdminFinanceSettingsController(get as never, update as never, history as never);

  it("get renvoie reglages, valeurs par defaut et bornes", async () => {
    get.execute.mockResolvedValue({ retentionDays: 7 });
    await expect(controller.get()).resolves.toEqual({
      settings: { retentionDays: 7 },
      defaults: DEFAULT_FINANCE_SETTINGS,
      limits: { maxRetentionDays: MAX_RETENTION_DAYS, maxPayoutThreshold: MAX_PAYOUT_THRESHOLD },
    });
  });

  it("update transmet une copie du DTO et l'identifiant de l'acteur", async () => {
    update.execute.mockResolvedValue({ retentionDays: 10 });
    const dto = { retentionDays: 10 } as never;
    await expect(controller.update(dto, { userId: "u1" } as never)).resolves.toEqual({ settings: { retentionDays: 10 } });
    expect(update.execute).toHaveBeenCalledWith({ retentionDays: 10 }, "u1");
    expect(update.execute.mock.calls[0][0]).not.toBe(dto);
  });

  it("update propage les erreurs de validation du domaine", async () => {
    update.execute.mockRejectedValue(new Error("hors bornes"));
    await expect(controller.update({} as never, { userId: "u1" } as never)).rejects.toThrow("hors bornes");
  });

  it("history delegue", () => {
    history.execute.mockReturnValue([{ key: "k" }]);
    expect(controller.history()).toEqual([{ key: "k" }]);
  });
});
