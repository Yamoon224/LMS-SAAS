import { PERMISSIONS_KEY } from "@shared/decorators";

import { PublicRefundsController } from "./public-refunds.controller";

const perms = (m: keyof PublicRefundsController) => Reflect.getMetadata(PERMISSIONS_KEY, PublicRefundsController.prototype[m]);

describe("PublicRefundsController", () => {
  const request = { execute: jest.fn() };
  const list = { forLearner: jest.fn() };
  const controller = new PublicRefundsController(request as never, list as never);
  beforeEach(() => jest.resetAllMocks());

  it("my applique une liste blanche", async () => {
    list.forLearner.mockResolvedValue([
      { id: "r", enrollmentId: "e", courseTitle: "C", amount: 1, currency: "XOF", status: "REQUESTED", reason: "x", decisionNote: null, requestedAt: "a", resolvedAt: null, paymentId: "p", tenantId: "t", learnerEmail: "m" },
    ]);
    const res = await controller.my({ userId: "u1" } as never);
    expect(list.forLearner).toHaveBeenCalledWith("u1");
    expect(Object.keys(res[0]!).sort()).toEqual(
      ["amount", "courseTitle", "currency", "decisionNote", "enrollmentId", "id", "reason", "requestedAt", "resolvedAt", "status"],
    );
  });

  it("request délègue avec l'utilisateur", async () => {
    request.execute.mockResolvedValue({ id: "r", status: "REQUESTED", paymentId: "p" });
    expect(await controller.request({ userId: "u1" } as never, { enrollmentId: "e", reason: "why" } as never)).toEqual({ id: "r", status: "REQUESTED" });
    expect(request.execute).toHaveBeenCalledWith({ userId: "u1", enrollmentId: "e", reason: "why" });
  });

  it("propage les erreurs", async () => {
    request.execute.mockRejectedValue(new Error("ineligible"));
    await expect(controller.request({ userId: "u" } as never, {} as never)).rejects.toThrow("ineligible");
  });

  it("permissions", () => {
    expect(perms("my")).toEqual(["learner.request-refund"]);
    expect(perms("request")).toEqual(["learner.request-refund"]);
  });
});
