import { PERMISSIONS_KEY } from "@shared/decorators/permissions.decorator";

import { PublicWishlistController } from "./public-wishlist.controller";

describe("PublicWishlistController", () => {
  const add = { execute: jest.fn() };
  const remove = { execute: jest.fn() };
  const list = { execute: jest.fn() };
  const ids = { execute: jest.fn() };
  const controller = new PublicWishlistController(add as never, remove as never, list as never, ids as never);
  const user = { userId: "u1" } as never;
  beforeEach(() => jest.resetAllMocks());

  it.each(["list", "ids", "add", "remove"] as const)("la route %s exige une permission apprenant", (method) => {
    expect(Reflect.getMetadata(PERMISSIONS_KEY, PublicWishlistController.prototype[method])).toEqual([
      "learner.view-own-enrollments",
    ]);
  });

  it("list applique les valeurs par défaut et plafonne pageSize", async () => {
    await controller.list(user, "t1", {});
    expect(list.execute).toHaveBeenLastCalledWith("u1", "t1", 1, 12);
    await controller.list(user, "t1", { page: "3", pageSize: "500" });
    expect(list.execute).toHaveBeenLastCalledWith("u1", "t1", 3, 50);
    await controller.list(user, "t1", { page: "-2", pageSize: "abc" });
    expect(list.execute).toHaveBeenLastCalledWith("u1", "t1", 1, 12);
  });

  it("ids enveloppe les identifiants", async () => {
    ids.execute.mockResolvedValue(["c1"]);
    await expect(controller.ids(user, "t1")).resolves.toEqual({ courseIds: ["c1"] });
  });

  it("add et remove délèguent avec utilisateur et tenant", async () => {
    add.execute.mockResolvedValue({ courseId: "c1", wishlisted: true });
    await expect(controller.add(user, "t1", "c1")).resolves.toEqual({ courseId: "c1", wishlisted: true });
    expect(add.execute).toHaveBeenCalledWith("u1", "t1", "c1");
    await expect(controller.remove(user, "t1", "c1")).resolves.toBeUndefined();
    expect(remove.execute).toHaveBeenCalledWith("u1", "t1", "c1");
  });
});
