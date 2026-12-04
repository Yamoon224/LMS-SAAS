import { QUOTA_KEY } from "@shared/decorators/check-quota.decorator";
import { PERMISSIONS_KEY } from "@shared/decorators/permissions.decorator";
import { NotFoundDomainError } from "@shared/errors";

import { BusinessCoursesController } from "./business-courses.controller";

describe("BusinessCoursesController", () => {
  const create = { execute: jest.fn() };
  const update = { execute: jest.fn() };
  const status = { publish: jest.fn(), hide: jest.fn(), archive: jest.fn() };
  const duplicate = { execute: jest.fn() };
  const list = { listForTenant: jest.fn() };
  const get = { executeInTenant: jest.fn() };
  const controller = new BusinessCoursesController(
    create as never,
    update as never,
    status as never,
    duplicate as never,
    list as never,
    get as never,
  );
  const proto = BusinessCoursesController.prototype;

  beforeEach(() => jest.resetAllMocks());

  it.each(["create", "list", "findOne", "update", "publish", "hide", "archive", "duplicate"] as const)(
    "la route %s exige courses.manage",
    (method) => {
      expect(Reflect.getMetadata(PERMISSIONS_KEY, proto[method])).toEqual(["courses.manage"]);
    },
  );

  it.each(["create", "duplicate"] as const)("la route %s consomme le quota maxCourses", (method) => {
    expect(Reflect.getMetadata(QUOTA_KEY, proto[method])).toBe("maxCourses");
  });

  it.each(["list", "findOne", "update", "publish", "hide", "archive"] as const)("la route %s n'a pas de quota", (method) => {
    expect(Reflect.getMetadata(QUOTA_KEY, proto[method])).toBeUndefined();
  });

  it("create injecte le tenant dans la commande", async () => {
    create.execute.mockResolvedValue({ id: "c1", status: "DRAFT", other: 1 });
    const result = await controller.create("t1", { title: "T" } as never);
    expect(create.execute).toHaveBeenCalledWith({ tenantId: "t1", title: "T" });
    expect(result).toEqual({ id: "c1", status: "DRAFT" });
  });

  it("create transmet le tenant du contexte", async () => {
    create.execute.mockResolvedValue({ id: "c1", status: "DRAFT" });
    await controller.create("t1", { title: "T" } as never);
    expect(create.execute.mock.calls[0][0].tenantId).toBe("t1");
  });

  it("list réduit chaque formation", async () => {
    list.listForTenant.mockResolvedValue([
      { id: "c1", title: "A", status: "PUBLISHED", price: 10, currency: "XOF", subtitle: "s", category: "Cat", level: "beginner", estimatedDurationMinutes: 60, coverImageUrl: null, description: "x" },
    ]);
    const result = await controller.list("t1");
    expect(list.listForTenant).toHaveBeenCalledWith({ tenantId: "t1" });
    expect(result).toEqual([
      { id: "c1", title: "A", status: "PUBLISHED", price: 10, currency: "XOF", subtitle: "s", category: "Cat", level: "beginner", estimatedDurationMinutes: 60, coverImageUrl: null },
    ]);
  });

  it("findOne aplatit la fiche", async () => {
    const course = {
      id: "c1", tenantId: "t1", title: "A", subtitle: "s", description: "d", type: "SELF_PACED", status: "DRAFT",
      progressionMode: "FREE", sourceLocale: "fr", price: 5, compareAtPrice: 9, currency: "XOF", accessDurationDays: 30,
      category: "cat", level: "BEGINNER", estimatedDurationMinutes: 60, coverImageUrl: null, instructorIds: ["u1"],
      publishedAt: null, certificateTemplateId: null, learningObjectives: ["o"], requirements: ["r"], props: { hidden: 1 },
    };
    get.executeInTenant.mockResolvedValue(course);
    const result = await controller.findOne("t1", "c1");
    expect(get.executeInTenant).toHaveBeenCalledWith("c1", "t1");
    expect(result).toMatchObject({ id: "c1", tenantId: "t1", instructorIds: ["u1"], currency: "XOF", price: 5, learningObjectives: ["o"], requirements: ["r"] });
    expect(result).not.toHaveProperty("props");
  });

  it("findOne propage l'erreur d'une formation hors tenant", async () => {
    get.executeInTenant.mockRejectedValue(new NotFoundDomainError("x"));
    await expect(controller.findOne("t2", "c1")).rejects.toBeInstanceOf(NotFoundDomainError);
  });

  it("update délègue avec id, tenant, dto", async () => {
    const dto = { title: "N" } as never;
    await expect(controller.update("t1", "c1", dto)).resolves.toEqual({ id: "c1" });
    expect(update.execute).toHaveBeenCalledWith("c1", "t1", dto);
  });

  it.each([
    ["publish", "PUBLISHED"],
    ["hide", "HIDDEN"],
    ["archive", "ARCHIVED"],
  ] as const)("%s change le statut dans le tenant", async (method, expected) => {
    await expect(controller[method]("t1", "c1")).resolves.toEqual({ id: "c1", status: expected });
    expect(status[method]).toHaveBeenCalledWith("c1", "t1");
  });

  it("publish propage l'erreur du use case sans renvoyer de statut", async () => {
    status.publish.mockRejectedValue(new NotFoundDomainError("x"));
    await expect(controller.publish("t1", "c1")).rejects.toBeInstanceOf(NotFoundDomainError);
  });

  it("duplicate renvoie la copie", async () => {
    duplicate.execute.mockResolvedValue({ id: "c2", status: "DRAFT" });
    await expect(controller.duplicate("t1", "c1")).resolves.toEqual({ id: "c2", status: "DRAFT" });
    expect(duplicate.execute).toHaveBeenCalledWith("c1", "t1");
  });
});
