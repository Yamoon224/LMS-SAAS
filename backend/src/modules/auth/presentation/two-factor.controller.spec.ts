import { IS_PUBLIC_KEY, PERMISSIONS_KEY, SKIP_SUBSCRIPTION_CHECK_KEY } from "@shared/decorators";

import { TwoFactorController } from "./two-factor.controller";

function build() {
  const m = {
    verifyLogin: { execute: jest.fn() },
    enrollment: { setup: jest.fn(), complete: jest.fn() },
    beginSetup: { execute: jest.fn() },
    enable: { execute: jest.fn() },
    disable: { execute: jest.fn() },
    regenerate: { execute: jest.fn() },
    getStatus: { execute: jest.fn() },
  };
  const controller = new TwoFactorController(
    m.verifyLogin as never,
    m.enrollment as never,
    m.beginSetup as never,
    m.enable as never,
    m.disable as never,
    m.regenerate as never,
    m.getStatus as never,
  );
  return { controller, ...m };
}

const proto = TwoFactorController.prototype;
const user = { userId: "u1" } as never;

describe("TwoFactorController - metadonnees de securite", () => {
  it.each(["verify", "enrollmentSetup", "enrollmentEnable"] as const)("%s est publique", (m) => {
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, proto[m])).toBe(true);
  });

  it.each(["status", "setup", "confirm", "disableTwoFactor", "recoveryCodes"] as const)(
    "%s n'est pas publique, sans permission de role, et ignore la verification d'abonnement",
    (m) => {
      expect(Reflect.getMetadata(IS_PUBLIC_KEY, proto[m])).toBeUndefined();
      expect(Reflect.getMetadata(PERMISSIONS_KEY, proto[m])).toBeUndefined();
      expect(Reflect.getMetadata(SKIP_SUBSCRIPTION_CHECK_KEY, proto[m])).toBe(true);
    },
  );

  it.each(["verify", "enrollmentSetup", "enrollmentEnable"] as const)("%s n'ignore pas l'abonnement", (m) => {
    expect(Reflect.getMetadata(SKIP_SUBSCRIPTION_CHECK_KEY, proto[m])).toBeUndefined();
  });
});

describe("TwoFactorController", () => {
  it("verify delegue defi + code", async () => {
    const { controller, verifyLogin } = build();
    verifyLogin.execute.mockResolvedValue({ accessToken: "a" });
    await expect(controller.verify({ challengeToken: "c", code: "123456" } as never)).resolves.toEqual({ accessToken: "a" });
    expect(verifyLogin.execute).toHaveBeenCalledWith({ challengeToken: "c", code: "123456" });
  });

  it("enrolement: setup et enable", async () => {
    const { controller, enrollment } = build();
    enrollment.setup.mockResolvedValue({ secret: "s" });
    enrollment.complete.mockResolvedValue({ recoveryCodes: [] });
    await expect(controller.enrollmentSetup({ challengeToken: "c" } as never)).resolves.toEqual({ secret: "s" });
    await expect(controller.enrollmentEnable({ challengeToken: "c", code: "1" } as never)).resolves.toEqual({ recoveryCodes: [] });
    expect(enrollment.setup).toHaveBeenCalledWith("c");
    expect(enrollment.complete).toHaveBeenCalledWith({ challengeToken: "c", code: "1" });
  });

  it("status / setup / confirm utilisent l'identite du jeton", async () => {
    const { controller, getStatus, beginSetup, enable } = build();
    getStatus.execute.mockResolvedValue({ enabled: false });
    beginSetup.execute.mockResolvedValue({ secret: "s" });
    enable.execute.mockResolvedValue({ recoveryCodes: ["a"] });
    await expect(controller.status(user)).resolves.toEqual({ enabled: false });
    await expect(controller.setup(user)).resolves.toEqual({ secret: "s" });
    await expect(controller.confirm(user, { code: "9" } as never)).resolves.toEqual({ recoveryCodes: ["a"] });
    expect(getStatus.execute).toHaveBeenCalledWith("u1");
    expect(beginSetup.execute).toHaveBeenCalledWith("u1");
    expect(enable.execute).toHaveBeenCalledWith("u1", "9");
  });

  it("disableTwoFactor exige mot de passe + code et repond disabled", async () => {
    const { controller, disable } = build();
    await expect(controller.disableTwoFactor(user, { password: "p", code: "c" } as never)).resolves.toEqual({ disabled: true });
    expect(disable.execute).toHaveBeenCalledWith({ userId: "u1", password: "p", code: "c" });
  });

  it("disableTwoFactor propage le refus (2FA obligatoire)", async () => {
    const { controller, disable } = build();
    disable.execute.mockRejectedValue(new Error("obligatoire"));
    await expect(controller.disableTwoFactor(user, { password: "p", code: "c" } as never)).rejects.toThrow("obligatoire");
  });

  it("recoveryCodes regenere", async () => {
    const { controller, regenerate } = build();
    regenerate.execute.mockResolvedValue({ recoveryCodes: ["x"] });
    await expect(controller.recoveryCodes(user, { password: "p", code: "c" } as never)).resolves.toEqual({ recoveryCodes: ["x"] });
    expect(regenerate.execute).toHaveBeenCalledWith({ userId: "u1", password: "p", code: "c" });
  });
});
