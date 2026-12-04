import { PERMISSIONS_KEY } from "@shared/decorators";

import { PublicAccountController } from "./public-account.controller";

describe("PublicAccountController", () => {
  const get = { execute: jest.fn() };
  const update = { execute: jest.fn() };
  const controller = new PublicAccountController(get as never, update as never);
  const user = { userId: "u1" } as never;

  it.each(["me", "updateMe"] as const)("la route %s exige learner.view-own-enrollments", (m) => {
    expect(Reflect.getMetadata(PERMISSIONS_KEY, PublicAccountController.prototype[m])).toEqual(["learner.view-own-enrollments"]);
  });

  it("me lit le profil du jeton", async () => {
    get.execute.mockResolvedValue({ id: "u1" });
    await expect(controller.me(user)).resolves.toEqual({ id: "u1" });
    expect(get.execute).toHaveBeenCalledWith("u1");
  });

  it("updateMe applique une liste blanche de champs puis relit le profil", async () => {
    get.execute.mockResolvedValue({ id: "u1", firstName: "N" });
    const res = await controller.updateMe(user, { firstName: "N", lastName: "L", phone: "p", locale: "fr", bio: "b", avatarUrl: null, status: "ADMIN" } as never);
    expect(update.execute).toHaveBeenCalledWith("u1", { firstName: "N", lastName: "L", phone: "p", locale: "fr", bio: "b", avatarUrl: null });
    expect(res).toEqual({ id: "u1", firstName: "N" });
  });
});
