import { PERMISSIONS_KEY } from "@shared/decorators";

import { PublicPaymentsController } from "./public-payments.controller";

const perms = (m: keyof PublicPaymentsController) => Reflect.getMetadata(PERMISSIONS_KEY, PublicPaymentsController.prototype[m]);

describe("PublicPaymentsController", () => {
  const methods = { execute: jest.fn() };
  const repo = { listForLearner: jest.fn() };
  const quote = { execute: jest.fn() };
  const billing = { get: jest.fn(), save: jest.fn() };
  const controller = new PublicPaymentsController(methods as never, repo as never, quote as never, billing as never);

  it("quote délègue avec user et tenant", async () => {
    quote.execute.mockResolvedValue({ total: 1 });
    expect(await controller.quote({ userId: "u1" } as never, "t1", "e1")).toEqual({ total: 1 });
    expect(quote.execute).toHaveBeenCalledWith({ enrollmentId: "e1", userId: "u1", tenantId: "t1" });
  });

  it("billing profile get/save", async () => {
    billing.get.mockResolvedValue({ a: 1 });
    billing.save.mockResolvedValue({ a: 2 });
    expect(await controller.getBillingProfile({ userId: "u1" } as never)).toEqual({ a: 1 });
    expect(await controller.saveBillingProfile({ userId: "u1" } as never, { x: 1 } as never)).toEqual({ a: 2 });
    expect(billing.get).toHaveBeenCalledWith("u1");
    expect(billing.save).toHaveBeenCalledWith("u1", { x: 1 });
  });
  beforeEach(() => jest.resetAllMocks());

  it("history liste pour l'apprenant courant", async () => {
    repo.listForLearner.mockResolvedValue([{ id: 1 }]);
    expect(await controller.history({ userId: "u1" } as never)).toEqual([{ id: 1 }]);
    expect(repo.listForLearner).toHaveBeenCalledWith("u1");
  });

  it("methods enveloppe le résultat", async () => {
    methods.execute.mockResolvedValue(["WAVE"]);
    expect(await controller.methods()).toEqual({ methods: ["WAVE"] });
  });

  it("permissions", () => {
    expect(perms("history")).toEqual(["learner.view-own-enrollments"]);
    expect(perms("methods")).toEqual(["learner.enroll"]);
    expect(perms("quote")).toEqual(["learner.enroll"]);
    expect(perms("getBillingProfile")).toEqual(["learner.enroll"]);
    expect(perms("saveBillingProfile")).toEqual(["learner.enroll"]);
  });
});
