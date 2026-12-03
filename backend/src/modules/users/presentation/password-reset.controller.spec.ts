import { IS_PUBLIC_KEY } from "@shared/decorators";

import { PasswordResetController } from "./password-reset.controller";

describe("PasswordResetController", () => {
  const request = { execute: jest.fn() };
  const reset = { execute: jest.fn() };
  const controller = new PasswordResetController(request as never, reset as never);

  it.each(["forgotPassword", "resetPassword"] as const)("la route %s est publique", (m) => {
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, PasswordResetController.prototype[m])).toBe(true);
  });

  it("forgotPassword transmet le tenant de la requete et repond toujours pareil", async () => {
    await expect(controller.forgotPassword({ email: "e" } as never, { tenantId: "t" } as never)).resolves.toEqual({ accepted: true });
    expect(request.execute).toHaveBeenCalledWith({ tenantId: "t", email: "e" });
  });

  it("forgotPassword sans tenant -> null", async () => {
    await controller.forgotPassword({ email: "e" } as never, {} as never);
    expect(request.execute).toHaveBeenLastCalledWith({ tenantId: null, email: "e" });
  });

  it("resetPassword delegue token et mot de passe", async () => {
    await expect(controller.resetPassword({ token: "t", password: "p" } as never)).resolves.toEqual({ reset: true });
    expect(reset.execute).toHaveBeenCalledWith({ token: "t", password: "p" });
  });

  it("resetPassword propage l'erreur", async () => {
    reset.execute.mockRejectedValue(new Error("jeton invalide"));
    await expect(controller.resetPassword({ token: "t", password: "p" } as never)).rejects.toThrow("jeton invalide");
  });
});
