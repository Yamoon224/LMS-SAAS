import { PERMISSIONS_KEY } from "@shared/decorators";

import { PublicPrivacyController } from "./public-privacy.controller";

describe("PublicPrivacyController", () => {
  const exporter = { execute: jest.fn() };
  const deleter = { execute: jest.fn() };
  const controller = new PublicPrivacyController(exporter as never, deleter as never);
  const user = { userId: "u1" } as never;

  it.each(["dataExport", "deleteAccount"] as const)("la route %s exige learner.view-own-enrollments", (m) => {
    expect(Reflect.getMetadata(PERMISSIONS_KEY, PublicPrivacyController.prototype[m])).toEqual(["learner.view-own-enrollments"]);
  });

  it("dataExport n'exporte que les donnees du demandeur", async () => {
    exporter.execute.mockResolvedValue({ profile: {} });
    await expect(controller.dataExport(user)).resolves.toEqual({ profile: {} });
    expect(exporter.execute).toHaveBeenCalledWith("u1");
  });

  it("deleteAccount exige le mot de passe et repond deleted", async () => {
    await expect(controller.deleteAccount(user, { password: "pw" } as never)).resolves.toEqual({ deleted: true });
    expect(deleter.execute).toHaveBeenCalledWith("u1", "pw");
  });

  it("deleteAccount propage le refus", async () => {
    deleter.execute.mockRejectedValue(new Error("mot de passe incorrect"));
    await expect(controller.deleteAccount(user, { password: "x" } as never)).rejects.toThrow("mot de passe incorrect");
  });
});
