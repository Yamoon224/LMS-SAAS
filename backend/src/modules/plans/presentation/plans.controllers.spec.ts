import { IS_PUBLIC_KEY, PERMISSIONS_KEY, SKIP_SUBSCRIPTION_CHECK_KEY } from "@shared/decorators";

import { AdminPlansController } from "./admin-plans.controller";
import { BusinessPlansController } from "./business-plans.controller";

const meta = (key: string, proto: object, m: string) => Reflect.getMetadata(key, (proto as never)[m]);
const actor = { userId: "u1" } as never;

describe("AdminPlansController", () => {
  const create = { execute: jest.fn() };
  const archive = { execute: jest.fn(), restore: jest.fn() };
  const setPrice = { execute: jest.fn() };
  const rule = { execute: jest.fn(), listAll: jest.fn() };
  const packs = { listAll: jest.fn(), create: jest.fn(), archive: jest.fn() };
  const list = { listAll: jest.fn() };
  const update = { execute: jest.fn() };
  const ctrl = new AdminPlansController(
    create as never,
    archive as never,
    setPrice as never,
    rule as never,
    packs as never,
    list as never,
    update as never,
  );

  it("create renvoie id et nom", async () => {
    create.execute.mockResolvedValue({ id: "p1", name: "Pro", secret: 1 });
    const dto = { name: "Pro" } as never;
    expect(await ctrl.create(dto)).toEqual({ id: "p1", name: "Pro" });
    expect(create.execute).toHaveBeenCalledWith(dto);
  });

  it("list projette les champs publics", async () => {
    list.listAll.mockResolvedValue([
      { id: "p", name: "n", description: "d", isPublic: true, isArchived: false, quotas: {}, features: [], commissionRatePercent: 5, prices: [], internal: "x" },
    ]);
    expect(await ctrl.list()).toEqual([
      { id: "p", name: "n", description: "d", isPublic: true, isArchived: false, quotas: {}, features: [], commissionRatePercent: 5, prices: [] },
    ]);
  });

  it("archive / unarchive passent l'acteur", async () => {
    expect(await ctrl.archive("p1", actor)).toEqual({ id: "p1", archived: true });
    expect(archive.execute).toHaveBeenCalledWith("p1", "u1");
    expect(await ctrl.unarchive("p1", actor)).toEqual({ id: "p1", archived: false });
    expect(archive.restore).toHaveBeenCalledWith("p1", "u1");
  });

  it("update fusionne planId, actorId et dto", async () => {
    expect(await ctrl.update("p1", { name: "X" } as never, actor)).toEqual({ id: "p1", updated: true });
    expect(update.execute).toHaveBeenCalledWith({ planId: "p1", actorId: "u1", name: "X" });
  });

  it("setPrice", async () => {
    const res = await ctrl.setPrice("p1", { period: "MONTHLY", amount: 10 } as never);
    expect(setPrice.execute).toHaveBeenCalledWith({ planId: "p1", period: "MONTHLY", amount: 10 });
    expect(res).toEqual({ planId: "p1", period: "MONTHLY", amount: 10 });
  });

  it("règles de commission", async () => {
    rule.listAll.mockResolvedValue(["r"]);
    expect(await ctrl.listCommissionRules()).toEqual(["r"]);
    const dto = { scope: "GLOBAL", type: "PERCENT" } as never;
    expect(await ctrl.setCommissionRule(dto)).toEqual({ scope: "GLOBAL", type: "PERCENT" });
    expect(rule.execute).toHaveBeenCalledWith(dto);
  });

  it("packs de crédits", async () => {
    packs.listAll.mockResolvedValue(["k"]);
    expect(await ctrl.listCreditPacks()).toEqual(["k"]);
    packs.create.mockResolvedValue({ id: "k1", name: "K", x: 1 });
    expect(await ctrl.createCreditPack({ name: "K" } as never)).toEqual({ id: "k1", name: "K" });
    expect(await ctrl.archiveCreditPack("k1")).toEqual({ id: "k1", archived: true });
    expect(packs.archive).toHaveBeenCalledWith("k1");
  });

  it("propage les erreurs de domaine", async () => {
    archive.execute.mockRejectedValueOnce(new Error("not found"));
    await expect(ctrl.archive("x", actor)).rejects.toThrow("not found");
  });

  it("toutes les routes exigent plans.manage", () => {
    const methods = Object.getOwnPropertyNames(AdminPlansController.prototype).filter((m) => m !== "constructor");
    expect(methods).toHaveLength(12);
    for (const m of methods) {
      expect(meta(PERMISSIONS_KEY, AdminPlansController.prototype, m)).toEqual(["plans.manage"]);
      expect(meta(IS_PUBLIC_KEY, AdminPlansController.prototype, m)).toBeUndefined();
    }
  });
});

describe("BusinessPlansController", () => {
  const list = { listPublic: jest.fn() };
  const packs = { listActive: jest.fn() };
  const quota = { execute: jest.fn() };
  const ctrl = new BusinessPlansController(list as never, packs as never, quota as never);

  it("listPublicPlans ne garde que les prix actifs et projette", async () => {
    list.listPublic.mockResolvedValue([
      {
        id: "p",
        name: "n",
        quotas: { a: 1 },
        features: ["f"],
        secret: 1,
        prices: [
          { id: "1", period: "MONTHLY", currency: "XOF", amount: 5, trialDays: 7, isActive: true, hidden: 1 },
          { id: "2", period: "YEARLY", currency: "XOF", amount: 50, trialDays: 0, isActive: false },
        ],
      },
    ]);
    expect(await ctrl.listPublicPlans()).toEqual([
      { id: "p", name: "n", quotas: { a: 1 }, features: ["f"], prices: [{ id: "1", period: "MONTHLY", currency: "XOF", amount: 5, trialDays: 7 }] },
    ]);
  });

  it("getUsage interroge les 5 quotas du tenant", async () => {
    quota.execute.mockImplementation(async (_t: string, name: string) => ({ current: name.length, limit: 100 }));
    const res = await ctrl.getUsage("t1");
    expect(res.map((r) => r.name)).toEqual(["maxCourses", "maxActiveLearners", "maxManagers", "storageGb", "liveSessionsPerMonth"]);
    expect(quota.execute).toHaveBeenCalledTimes(5);
    expect(quota.execute).toHaveBeenCalledWith("t1", "storageGb");
    expect(res[0]).toEqual({ name: "maxCourses", current: 10, limit: 100 });
  });

  it("listCreditPacks délègue", async () => {
    packs.listActive.mockResolvedValue(["k"]);
    expect(await ctrl.listCreditPacks()).toEqual(["k"]);
  });

  it("métadonnées : catalogue public, usage protégé", () => {
    const p = BusinessPlansController.prototype;
    expect(meta(IS_PUBLIC_KEY, p, "listPublicPlans")).toBe(true);
    expect(meta(PERMISSIONS_KEY, p, "getUsage")).toEqual(["subscriptions.manage"]);
    expect(meta(SKIP_SUBSCRIPTION_CHECK_KEY, p, "getUsage")).toBe(true);
    expect(meta(IS_PUBLIC_KEY, p, "getUsage")).toBeUndefined();
    expect(meta(IS_PUBLIC_KEY, p, "listCreditPacks")).toBeUndefined();
  });
});
