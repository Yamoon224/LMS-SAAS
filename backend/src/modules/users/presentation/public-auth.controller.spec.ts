import { IS_PUBLIC_KEY } from "@shared/decorators";
import { TenantNotResolvedError } from "@shared/errors";

import { PublicAuthController } from "./public-auth.controller";

describe("PublicAuthController", () => {
  const useCase = { execute: jest.fn() };
  const controller = new PublicAuthController(useCase as never);
  const dto = { email: "e", firstName: "f", lastName: "l", phone: "p" } as never;
  beforeEach(() => useCase.execute.mockReset());

  it("register est publique", () => {
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, PublicAuthController.prototype.register)).toBe(true);
  });

  it("refuse sans tenant", async () => {
    await expect(controller.register(undefined, { requestSurface: "learning" } as never, dto)).rejects.toBeInstanceOf(
      TenantNotResolvedError,
    );
    expect(useCase.execute).not.toHaveBeenCalled();
  });

  it("refuse hors surface learning", async () => {
    await expect(controller.register("t", { requestSurface: "admin" } as never, dto)).rejects.toBeInstanceOf(
      TenantNotResolvedError,
    );
    expect(useCase.execute).not.toHaveBeenCalled();
  });

  it("inscrit avec la locale par defaut fr", async () => {
    await expect(controller.register("t", { requestSurface: "learning" } as never, dto)).resolves.toEqual({ registered: true });
    expect(useCase.execute).toHaveBeenCalledWith({ tenantId: "t", email: "e", firstName: "f", lastName: "l", phone: "p", locale: "fr" });
  });

  it("conserve la locale fournie", async () => {
    await controller.register("t", { requestSurface: "learning" } as never, { ...(dto as object), locale: "en" } as never);
    expect(useCase.execute).toHaveBeenCalledWith(expect.objectContaining({ locale: "en" }));
  });
});
