import { PERMISSIONS_KEY, SKIP_SUBSCRIPTION_CHECK_KEY } from "@shared/decorators";

import { AdminSubscriptionsController } from "./admin-subscriptions.controller";
import { BusinessSubscriptionsController } from "./business-subscriptions.controller";

const meta = (key: string, proto: object, m: string) => Reflect.getMetadata(key, (proto as never)[m]);
const actor = { userId: "u1" } as never;
const HTTP_CODE = "__httpCode__";

describe("AdminSubscriptionsController", () => {
  const subscribe = { execute: jest.fn() };
  const get = { execute: jest.fn() };
  const extend = { execute: jest.fn() };
  const discount = { execute: jest.fn(), remove: jest.fn() };
  const offer = { execute: jest.fn() };
  const ctrl = new AdminSubscriptionsController(subscribe as never, get as never, extend as never, discount as never, offer as never);

  it("getCurrent", async () => {
    get.execute.mockResolvedValue({ id: "s" });
    expect(await ctrl.getCurrent("t1")).toEqual({ id: "s" });
    expect(get.execute).toHaveBeenCalledWith("t1");
  });

  it("assign : essai par défaut false, pas de selfService", async () => {
    subscribe.execute.mockResolvedValue({ id: "s", status: "ACTIVE", x: 1 });
    expect(await ctrl.assign("t1", { planPriceId: "pp" } as never)).toEqual({ id: "s", status: "ACTIVE" });
    expect(subscribe.execute).toHaveBeenCalledWith({ tenantId: "t1", planPriceId: "pp", startWithTrial: false });
    await ctrl.assign("t1", { planPriceId: "pp", startWithTrial: true } as never);
    expect(subscribe.execute).toHaveBeenLastCalledWith({ tenantId: "t1", planPriceId: "pp", startWithTrial: true });
  });

  it("extend / applyDiscount / offer passent tenant et acteur", async () => {
    extend.execute.mockResolvedValue("e");
    discount.execute.mockResolvedValue("d");
    offer.execute.mockResolvedValue("o");
    expect(await ctrl.extend("t1", { days: 3 } as never, actor)).toBe("e");
    expect(extend.execute).toHaveBeenCalledWith({ tenantId: "t1", actorId: "u1", days: 3 });
    expect(await ctrl.applyDiscount("t1", { percent: 10 } as never, actor)).toBe("d");
    expect(discount.execute).toHaveBeenCalledWith({ tenantId: "t1", actorId: "u1", percent: 10 });
    expect(await ctrl.offer("t1", { reason: "r" } as never, actor)).toBe("o");
    expect(offer.execute).toHaveBeenCalledWith({ tenantId: "t1", actorId: "u1", reason: "r" });
  });

  it("removeDiscount", async () => {
    discount.remove.mockResolvedValue("x");
    expect(await ctrl.removeDiscount("t1", actor)).toBe("x");
    expect(discount.remove).toHaveBeenCalledWith("t1", "u1");
  });

  it("propage les erreurs", async () => {
    extend.execute.mockRejectedValueOnce(new Error("no sub"));
    await expect(ctrl.extend("t1", {} as never, actor)).rejects.toThrow("no sub");
  });

  it("toutes les routes exigent subscriptions.assign ; POST d'action renvoient 200", () => {
    const p = AdminSubscriptionsController.prototype;
    const methods = Object.getOwnPropertyNames(p).filter((m) => m !== "constructor");
    expect(methods).toHaveLength(6);
    for (const m of methods) expect(meta(PERMISSIONS_KEY, p, m)).toEqual(["subscriptions.assign"]);
    for (const m of ["extend", "applyDiscount", "offer"]) expect(meta(HTTP_CODE, p, m)).toBe(200);
  });
});

describe("BusinessSubscriptionsController", () => {
  const subscribe = { execute: jest.fn() };
  const change = { execute: jest.fn() };
  const usage = { execute: jest.fn() };
  const preview = { execute: jest.fn() };
  const cancel = { execute: jest.fn() };
  const autoRenew = { execute: jest.fn() };
  const ctrl = new BusinessSubscriptionsController(
    subscribe as never,
    change as never,
    usage as never,
    preview as never,
    cancel as never,
    autoRenew as never,
  );

  it("subscribe : selfService true", async () => {
    subscribe.execute.mockResolvedValue({ id: "s", status: "TRIAL" });
    expect(await ctrl.subscribe("t1", { planPriceId: "pp", startWithTrial: true } as never)).toEqual({ id: "s", status: "TRIAL" });
    expect(subscribe.execute).toHaveBeenCalledWith({ tenantId: "t1", planPriceId: "pp", startWithTrial: true, selfService: true });
    await ctrl.subscribe("t1", { planPriceId: "pp" } as never);
    expect(subscribe.execute).toHaveBeenLastCalledWith(expect.objectContaining({ startWithTrial: false }));
  });

  it("changePlan", async () => {
    const scheduledFor = new Date();
    change.execute.mockResolvedValue({ immediate: false, proration: 5, scheduledFor, extra: 1 });
    expect(await ctrl.changePlan("t1", { newPlanPriceId: "n", isUpgrade: false } as never)).toEqual({
      tenantId: "t1",
      newPlanPriceId: "n",
      immediate: false,
      proration: 5,
      scheduledFor,
    });
    expect(change.execute).toHaveBeenCalledWith({ tenantId: "t1", newPlanPriceId: "n", isUpgrade: false, selfService: true });
  });

  it("previewChangePlan / cancelPendingChange / setAutoRenew", async () => {
    preview.execute.mockResolvedValue("pv");
    expect(await ctrl.previewChangePlan("t1", { newPlanPriceId: "n" } as never)).toBe("pv");
    expect(preview.execute).toHaveBeenCalledWith("t1", "n");
    expect(await ctrl.cancelPendingChange("t1")).toBeUndefined();
    expect(cancel.execute).toHaveBeenCalledWith("t1");
    expect(await ctrl.setAutoRenew("t1", { autoRenew: false } as never)).toEqual({ autoRenew: false });
    expect(autoRenew.execute).toHaveBeenCalledWith("t1", false);
  });

  it("getCurrent sans dernier renouvellement", async () => {
    usage.execute.mockResolvedValue({ id: "s", status: "ACTIVE", planPriceId: "pp", autoRenew: true, lastRenewalStatus: null });
    const res = await ctrl.getCurrent("t1");
    expect(res.lastRenewal).toBeNull();
    expect(res).toMatchObject({ id: "s", status: "ACTIVE", planPriceId: "pp", autoRenew: true });
  });

  it("getCurrent avec dernier renouvellement", async () => {
    const at = new Date();
    usage.execute.mockResolvedValue({
      id: "s",
      lastRenewalStatus: "FAILED",
      lastRenewalAt: at,
      lastRenewalAmount: 9,
      lastRenewalCheckoutUrl: "http://pay",
    });
    expect((await ctrl.getCurrent("t1")).lastRenewal).toEqual({ status: "FAILED", at, amount: 9, paymentUrl: "http://pay" });
  });

  it("classe exemptée du guard d'abonnement, routes protégées par subscriptions.manage", () => {
    const p = BusinessSubscriptionsController.prototype;
    expect(Reflect.getMetadata(SKIP_SUBSCRIPTION_CHECK_KEY, BusinessSubscriptionsController)).toBe(true);
    const methods = Object.getOwnPropertyNames(p).filter((m) => m !== "constructor");
    expect(methods).toHaveLength(6);
    for (const m of methods) expect(meta(PERMISSIONS_KEY, p, m)).toEqual(["subscriptions.manage"]);
    expect(meta(HTTP_CODE, p, "cancelPendingChange")).toBe(204);
  });
});
