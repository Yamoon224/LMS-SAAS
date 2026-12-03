import { IS_PUBLIC_KEY, PERMISSIONS_KEY } from "@shared/decorators";

import { AdminLanguagesController } from "./admin-languages.controller";
import { BusinessLanguagesController } from "./business-languages.controller";
import {
  BusinessLanguagesController as BusinessLanguagesController2,
  PublicLanguagesController as PublicLanguagesController2,
} from "./enabled-languages.controllers";
import { PublicLanguagesController } from "./public-languages.controller";

describe("AdminLanguagesController", () => {
  const list = { execute: jest.fn() };
  const setEnabled = { execute: jest.fn() };
  let controller: AdminLanguagesController;

  beforeEach(() => {
    jest.resetAllMocks();
    controller = new AdminLanguagesController(list as never, setEnabled as never);
  });

  it("requires languages.manage", () => {
    for (const m of ["list", "setEnabled"] as const) {
      expect(Reflect.getMetadata(PERMISSIONS_KEY, AdminLanguagesController.prototype[m])).toEqual([
        "languages.manage",
      ]);
    }
  });

  it("lists languages", () => {
    list.execute.mockReturnValue(["fr"]);
    expect(controller.list()).toEqual(["fr"]);
  });

  it("toggles a language and echoes the result", async () => {
    await expect(controller.setEnabled("fr", { enabled: false } as never)).resolves.toEqual({
      code: "fr",
      enabled: false,
    });
    expect(setEnabled.execute).toHaveBeenCalledWith("fr", false);
  });

  it("propagates errors", async () => {
    setEnabled.execute.mockRejectedValue(new Error("unknown"));
    await expect(controller.setEnabled("zz", { enabled: true } as never)).rejects.toThrow("unknown");
  });
});

describe.each([
  ["BusinessLanguagesController", BusinessLanguagesController],
  ["BusinessLanguagesController (enabled-languages)", BusinessLanguagesController2],
])("%s", (_name, Ctor) => {
  it("is protected by courses.manage and delegates", () => {
    const uc = { execute: jest.fn().mockReturnValue(["en"]) };
    expect(Reflect.getMetadata(PERMISSIONS_KEY, Ctor.prototype.list)).toEqual(["courses.manage"]);
    expect(new Ctor(uc as never).list()).toEqual(["en"]);
    expect(uc.execute).toHaveBeenCalledTimes(1);
  });
});

describe.each([
  ["PublicLanguagesController", PublicLanguagesController],
  ["PublicLanguagesController (enabled-languages)", PublicLanguagesController2],
])("%s", (_name, Ctor) => {
  it("is public and delegates", () => {
    const uc = { execute: jest.fn().mockReturnValue(["fr"]) };
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, Ctor.prototype.list)).toBe(true);
    expect(new Ctor(uc as never).list()).toEqual(["fr"]);
  });
});
