import { BusinessAccountController } from "./business-account.controller";

describe("BusinessAccountController", () => {
  const get = { execute: jest.fn() };
  const update = { execute: jest.fn() };
  const controller = new BusinessAccountController(get as never, update as never);
  const user = { userId: "u1" } as never;

  it("me lit le profil du jeton", async () => {
    get.execute.mockResolvedValue({ id: "u1" });
    await expect(controller.me(user)).resolves.toEqual({ id: "u1" });
    expect(get.execute).toHaveBeenCalledWith("u1");
  });

  it("updateMe applique une liste blanche (jamais e-mail, statut, rôles) puis relit le profil", async () => {
    get.execute.mockResolvedValue({ id: "u1", bio: "b" });
    const res = await controller.updateMe(user, { bio: "b", avatarUrl: null, email: "x@y.z", roleIds: ["r"] } as never);
    expect(update.execute).toHaveBeenCalledWith("u1", {
      firstName: undefined,
      lastName: undefined,
      phone: undefined,
      locale: undefined,
      bio: "b",
      avatarUrl: null,
    });
    expect(res).toEqual({ id: "u1", bio: "b" });
  });
});
