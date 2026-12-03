import { IS_PUBLIC_KEY } from "@shared/decorators";
import { NotFoundDomainError, TenantNotResolvedError } from "@shared/errors";

import { PublicTenantController } from "./public-tenant.controller";

describe("PublicTenantController", () => {
  const facade = { getPublicProfile: jest.fn() };
  const controller = new PublicTenantController(facade as never);

  it("est publique", () => {
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, PublicTenantController.prototype.getCurrent)).toBe(true);
  });

  it("refuse sans tenant resolu", async () => {
    await expect(controller.getCurrent(undefined)).rejects.toBeInstanceOf(TenantNotResolvedError);
    expect(facade.getPublicProfile).not.toHaveBeenCalled();
  });

  it("NotFound si profil absent", async () => {
    facade.getPublicProfile.mockResolvedValue(null);
    await expect(controller.getCurrent("t1")).rejects.toBeInstanceOf(NotFoundDomainError);
  });

  it("renvoie le profil public", async () => {
    facade.getPublicProfile.mockResolvedValue({ name: "N", slug: "n" });
    await expect(controller.getCurrent("t1")).resolves.toEqual({ name: "N", slug: "n" });
    expect(facade.getPublicProfile).toHaveBeenCalledWith("t1");
  });
});
