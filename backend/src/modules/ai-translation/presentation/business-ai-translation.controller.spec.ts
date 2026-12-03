import { PERMISSIONS_KEY } from "@shared/decorators";

import { BusinessAiTranslationController } from "./business-ai-translation.controller";

describe("BusinessAiTranslationController", () => {
  const estimate = { execute: jest.fn() };
  const confirm = { execute: jest.fn() };
  const listJobs = { listForCourse: jest.fn() };
  const balance = { execute: jest.fn() };
  const ledger = { execute: jest.fn() };
  const purchase = { execute: jest.fn() };
  const courses = { assertCourseInTenant: jest.fn() };
  const listTranslations = { execute: jest.fn() };
  const publication = { execute: jest.fn() };
  let controller: BusinessAiTranslationController;

  beforeEach(() => {
    jest.resetAllMocks();
    controller = new BusinessAiTranslationController(
      estimate as never,
      confirm as never,
      listJobs as never,
      balance as never,
      ledger as never,
      purchase as never,
      courses as never,
      listTranslations as never,
      publication as never,
    );
  });

  it("requires courses.manage on every route", () => {
    const methods = [
      "estimate",
      "confirm",
      "listForCourse",
      "listTranslations",
      "publishTranslation",
      "unpublishTranslation",
      "wallet",
      "ledger",
      "purchase",
    ] as const;
    for (const m of methods) {
      expect(Reflect.getMetadata(PERMISSIONS_KEY, BusinessAiTranslationController.prototype[m])).toEqual([
        "courses.manage",
      ]);
    }
  });

  it("estimates a translation", async () => {
    estimate.execute.mockResolvedValue({
      id: "j1",
      status: "ESTIMATED",
      estimatedCredits: 12,
      toSnapshot: () => ({ wordCount: 300, targetLocale: "en" }),
    });
    await expect(controller.estimate("t1", "c1", { targetLocale: "en" } as never)).resolves.toEqual({
      id: "j1",
      status: "ESTIMATED",
      estimatedCredits: 12,
      wordCount: 300,
      targetLocale: "en",
    });
    expect(estimate.execute).toHaveBeenCalledWith("c1", "t1", "en");
  });

  it("confirms a job", async () => {
    await expect(controller.confirm("t1", "j1")).resolves.toEqual({ jobId: "j1", status: "CONFIRMED" });
    expect(confirm.execute).toHaveBeenCalledWith("j1", "t1");
  });

  it("checks the course belongs to the tenant before listing jobs", async () => {
    listJobs.listForCourse.mockResolvedValue([
      { id: "j", targetLocale: "en", status: "DONE", estimatedCredits: 3, extra: 1 },
    ]);
    await expect(controller.listForCourse("t1", "c1")).resolves.toEqual([
      { id: "j", targetLocale: "en", status: "DONE", estimatedCredits: 3 },
    ]);
    expect(courses.assertCourseInTenant).toHaveBeenCalledWith("c1", "t1");
    expect(listJobs.listForCourse).toHaveBeenCalledWith("c1", "t1");
  });

  it("does not list jobs when the course is foreign", async () => {
    courses.assertCourseInTenant.mockRejectedValue(new Error("nf"));
    await expect(controller.listForCourse("t1", "c1")).rejects.toThrow("nf");
    expect(listJobs.listForCourse).not.toHaveBeenCalled();
  });

  it("lists translations", async () => {
    listTranslations.execute.mockResolvedValue(["fr"]);
    await expect(controller.listTranslations("t1", "c1")).resolves.toEqual(["fr"]);
    expect(listTranslations.execute).toHaveBeenCalledWith("c1", "t1");
  });

  it("publishes and unpublishes a translation", async () => {
    await expect(controller.publishTranslation("t1", "c1", "en")).resolves.toEqual({
      courseId: "c1",
      locale: "en",
      published: true,
    });
    expect(publication.execute).toHaveBeenLastCalledWith("c1", "t1", "en", true);
    await expect(controller.unpublishTranslation("t1", "c1", "en")).resolves.toEqual({
      courseId: "c1",
      locale: "en",
      published: false,
    });
    expect(publication.execute).toHaveBeenLastCalledWith("c1", "t1", "en", false);
  });

  it("returns wallet balance and ledger", async () => {
    balance.execute.mockResolvedValue(40);
    ledger.execute.mockResolvedValue([{ id: 1 }]);
    await expect(controller.wallet("t1")).resolves.toEqual({ balance: 40 });
    await expect(controller.ledger("t1")).resolves.toEqual([{ id: 1 }]);
    expect(balance.execute).toHaveBeenCalledWith("t1");
    expect(ledger.execute).toHaveBeenCalledWith("t1");
  });

  it("purchases a credit pack with only whitelisted fields", async () => {
    purchase.execute.mockResolvedValue({ paymentUrl: "p" });
    const dto = {
      creditPackId: "p1",
      method: "CARD",
      customerEmail: "a@b.c",
      callbackUrl: "https://cb",
      tenantId: "evil",
    };
    await expect(controller.purchase("t1", dto as never)).resolves.toEqual({ paymentUrl: "p" });
    expect(purchase.execute).toHaveBeenCalledWith({
      tenantId: "t1",
      creditPackId: "p1",
      method: "CARD",
      customerEmail: "a@b.c",
      callbackUrl: "https://cb",
    });
  });
});
