import { IS_PUBLIC_KEY, PERMISSIONS_KEY } from "@shared/decorators";

import { AdminNotificationTemplatesController } from "./admin-notification-templates.controller";
import { NotificationsController } from "./notifications.controller";

const meta = (key: string, proto: object, m: string) => Reflect.getMetadata(key, (proto as never)[m]);

describe("NotificationsController", () => {
  const list = { execute: jest.fn() };
  const markRead = { execute: jest.fn() };
  const ctrl = new NotificationsController(list as never, markRead as never);
  const user = { userId: "u1" } as never;

  it("list : unreadOnly seulement si 'true', projection sans fuite", async () => {
    const createdAt = new Date();
    list.execute.mockResolvedValue([{ id: "n", templateKey: "k", payload: { a: 1 }, createdAt, readAt: null, userId: "u1" }]);
    expect(await ctrl.list(user, "true")).toEqual([{ id: "n", templateKey: "k", payload: { a: 1 }, createdAt, readAt: null }]);
    expect(list.execute).toHaveBeenCalledWith("u1", true);
    await ctrl.list(user, "false");
    expect(list.execute).toHaveBeenLastCalledWith("u1", false);
    await ctrl.list(user);
    expect(list.execute).toHaveBeenLastCalledWith("u1", false);
  });

  it("markRead passe l'utilisateur (isolation) et propage les erreurs", async () => {
    expect(await ctrl.markRead("n1", user)).toEqual({ notificationId: "n1" });
    expect(markRead.execute).toHaveBeenCalledWith("n1", "u1");
    markRead.execute.mockRejectedValueOnce(new Error("forbidden"));
    await expect(ctrl.markRead("n2", user)).rejects.toThrow("forbidden");
  });

  it("routes authentifiées (non publiques)", () => {
    expect(meta(IS_PUBLIC_KEY, NotificationsController.prototype, "list")).toBeUndefined();
    expect(meta(IS_PUBLIC_KEY, NotificationsController.prototype, "markRead")).toBeUndefined();
  });
});

describe("AdminNotificationTemplatesController", () => {
  const list = { execute: jest.fn() };
  const save = { execute: jest.fn() };
  const reset = { execute: jest.fn() };
  const ctrl = new AdminNotificationTemplatesController(list as never, save as never, reset as never);

  it("list", async () => {
    list.execute.mockResolvedValue(["t"]);
    expect(await ctrl.list()).toEqual(["t"]);
  });

  it("save / reset", async () => {
    expect(await ctrl.save("welcome", "fr", { subject: "S", body: "B" } as never)).toEqual({ templateKey: "welcome", locale: "fr" });
    expect(save.execute).toHaveBeenCalledWith("welcome", "fr", "S", "B");
    expect(await ctrl.reset("welcome", "fr")).toEqual({ templateKey: "welcome", locale: "fr", reset: true });
    expect(reset.execute).toHaveBeenCalledWith("welcome", "fr");
  });

  it("toutes les routes exigent notification-templates.manage", () => {
    const p = AdminNotificationTemplatesController.prototype;
    for (const m of ["list", "save", "reset"]) expect(meta(PERMISSIONS_KEY, p, m)).toEqual(["notification-templates.manage"]);
  });
});
