import { PERMISSIONS_KEY } from "@shared/decorators/permissions.decorator";
import { NotFoundDomainError } from "@shared/errors";

import { BusinessModulesController } from "./business-modules.controller";

describe("BusinessModulesController", () => {
  const create = { execute: jest.fn() };
  const update = { execute: jest.fn() };
  const del = { execute: jest.fn() };
  const reorder = { execute: jest.fn() };
  const list = { execute: jest.fn() };
  const courses = { assertCourseInTenant: jest.fn() };
  const assertContent = { assertModule: jest.fn() };
  const controller = new BusinessModulesController(
    create as never, update as never, del as never, reorder as never, list as never, courses as never, assertContent as never,
  );

  beforeEach(() => jest.resetAllMocks());

  it.each(["create", "list", "reorder", "update", "delete"] as const)("la route %s exige courses.manage", (method) => {
    expect(Reflect.getMetadata(PERMISSIONS_KEY, BusinessModulesController.prototype[method])).toEqual(["courses.manage"]);
  });

  it("create contrôle le tenant puis crée", async () => {
    create.execute.mockResolvedValue({ id: "m1", order: 2, x: 1 });
    const result = await controller.create("t1", "c1", { title: "M" } as never);
    expect(courses.assertCourseInTenant).toHaveBeenCalledWith("c1", "t1");
    expect(create.execute).toHaveBeenCalledWith({ courseId: "c1", title: "M" });
    expect(result).toEqual({ id: "m1", order: 2 });
  });

  it("create ne crée rien si le cours est hors tenant", async () => {
    courses.assertCourseInTenant.mockRejectedValue(new NotFoundDomainError("x"));
    await expect(controller.create("t2", "c1", {} as never)).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(create.execute).not.toHaveBeenCalled();
  });

  it("list réduit les modules", async () => {
    list.execute.mockResolvedValue([{ id: "m1", title: "A", order: 0, description: "d" }]);
    await expect(controller.list("t1", "c1")).resolves.toEqual([{ id: "m1", title: "A", order: 0 }]);
    expect(courses.assertCourseInTenant).toHaveBeenCalledWith("c1", "t1");
    expect(list.execute).toHaveBeenCalledWith("c1");
  });

  it("reorder délègue l'ordre", async () => {
    await expect(controller.reorder("t1", "c1", { orderedIds: ["b", "a"] } as never)).resolves.toEqual({ courseId: "c1", order: ["b", "a"] });
    expect(courses.assertCourseInTenant).toHaveBeenCalledWith("c1", "t1");
    expect(reorder.execute).toHaveBeenCalledWith("c1", ["b", "a"]);
  });

  it("update vérifie module/tenant/cours puis met à jour", async () => {
    const dto = { title: "N" } as never;
    await expect(controller.update("t1", "c1", "m1", dto)).resolves.toEqual({ id: "m1" });
    expect(assertContent.assertModule).toHaveBeenCalledWith("m1", "t1", "c1");
    expect(update.execute).toHaveBeenCalledWith("m1", dto);
  });

  it("update ne modifie pas un module hors tenant", async () => {
    assertContent.assertModule.mockRejectedValue(new NotFoundDomainError("x"));
    await expect(controller.update("t2", "c1", "m1", {} as never)).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(update.execute).not.toHaveBeenCalled();
  });

  it("delete vérifie puis supprime", async () => {
    await expect(controller.delete("t1", "c1", "m1")).resolves.toEqual({ id: "m1", deleted: true });
    expect(assertContent.assertModule).toHaveBeenCalledWith("m1", "t1", "c1");
    expect(del.execute).toHaveBeenCalledWith("m1");
  });

  it("delete ne supprime pas un module hors tenant", async () => {
    assertContent.assertModule.mockRejectedValue(new NotFoundDomainError("x"));
    await expect(controller.delete("t2", "c1", "m1")).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(del.execute).not.toHaveBeenCalled();
  });
});
