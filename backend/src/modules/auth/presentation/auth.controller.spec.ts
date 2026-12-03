import { IS_PUBLIC_KEY } from "@shared/decorators";

import { InvalidCredentialsError } from "../domain/invalid-credentials.error";

import { AuthController } from "./auth.controller";

describe("AuthController", () => {
  const login = { execute: jest.fn() };
  const tokens = { refresh: jest.fn(), revoke: jest.fn() };
  const controller = new AuthController(login as never, tokens as never);
  beforeEach(() => jest.resetAllMocks());

  it.each(["login", "refresh", "logout"] as const)("la route %s est publique", (m) => {
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, AuthController.prototype[m])).toBe(true);
  });

  it("login transmet le tenant de la requete", async () => {
    login.execute.mockResolvedValue({ accessToken: "a" });
    await expect(controller.login({ email: "e", password: "p" } as never, { tenantId: "t" } as never)).resolves.toEqual({ accessToken: "a" });
    expect(login.execute).toHaveBeenCalledWith({ tenantId: "t", email: "e", password: "p" });
  });

  it("login sans tenant utilise null", async () => {
    await controller.login({ email: "e", password: "p" } as never, {} as never);
    expect(login.execute).toHaveBeenCalledWith({ tenantId: null, email: "e", password: "p" });
  });

  it("login propage les identifiants invalides", async () => {
    login.execute.mockRejectedValue(new InvalidCredentialsError("bad"));
    await expect(controller.login({ email: "e", password: "p" } as never, {} as never)).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it("refresh renvoie la nouvelle paire", async () => {
    tokens.refresh.mockResolvedValue({ accessToken: "n" });
    await expect(controller.refresh({ refreshToken: "r" } as never)).resolves.toEqual({ accessToken: "n" });
    expect(tokens.refresh).toHaveBeenCalledWith("r");
  });

  it("refresh masque toute erreur interne derriere InvalidCredentialsError", async () => {
    tokens.refresh.mockRejectedValue(new Error("db down"));
    await expect(controller.refresh({ refreshToken: "r" } as never)).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it("logout revoque le jeton", async () => {
    await expect(controller.logout({ refreshToken: "r" } as never)).resolves.toEqual({ loggedOut: true });
    expect(tokens.revoke).toHaveBeenCalledWith("r");
  });
});
