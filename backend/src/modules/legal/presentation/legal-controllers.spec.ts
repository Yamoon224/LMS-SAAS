import { IS_PUBLIC_KEY, PERMISSIONS_KEY } from "@shared/decorators";

import { AdminLegalController } from "./admin-legal.controller";
import { PublicLegalController } from "./public-legal.controller";

describe("AdminLegalController", () => {
  const list = { execute: jest.fn() };
  const create = { execute: jest.fn() };
  const update = { execute: jest.fn() };
  const publish = { execute: jest.fn() };
  let controller: AdminLegalController;

  beforeEach(() => {
    jest.resetAllMocks();
    controller = new AdminLegalController(list as never, create as never, update as never, publish as never);
  });

  it("requires legal.manage on every route", () => {
    for (const m of ["list", "createDraft", "updateDraft", "publish"] as const) {
      expect(Reflect.getMetadata(PERMISSIONS_KEY, AdminLegalController.prototype[m])).toEqual(["legal.manage"]);
    }
  });

  it("lists documents", () => {
    list.execute.mockReturnValue(["d"]);
    expect(controller.list()).toEqual(["d"]);
  });

  it("creates a draft and projects it", async () => {
    create.execute.mockResolvedValue({ id: "1", type: "TERMS", version: 2, content: "x" });
    const dto = { type: "TERMS" } as never;
    await expect(controller.createDraft(dto)).resolves.toEqual({ id: "1", type: "TERMS", version: 2 });
    expect(create.execute).toHaveBeenCalledWith(dto);
  });

  it("updates a draft", async () => {
    await expect(controller.updateDraft("1", { title: "t" } as never)).resolves.toEqual({ id: "1" });
    expect(update.execute).toHaveBeenCalledWith("1", { title: "t" });
  });

  it("publishes and propagates domain errors", async () => {
    await expect(controller.publish("1")).resolves.toEqual({ id: "1", published: true });
    publish.execute.mockRejectedValue(new Error("already"));
    await expect(controller.publish("1")).rejects.toThrow("already");
  });
});

describe("PublicLegalController", () => {
  const current = { execute: jest.fn() };
  const accept = { execute: jest.fn() };
  const pending = { execute: jest.fn() };
  const proto = PublicLegalController.prototype;
  let controller: PublicLegalController;

  beforeEach(() => {
    jest.resetAllMocks();
    controller = new PublicLegalController(current as never, accept as never, pending as never);
  });

  it("keeps current public and the learner routes protected", () => {
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, proto.current)).toBe(true);
    for (const m of ["pending", "accept"] as const) {
      expect(Reflect.getMetadata(PERMISSIONS_KEY, proto[m])).toEqual(["learner.view-own-enrollments"]);
      expect(Reflect.getMetadata(IS_PUBLIC_KEY, proto[m])).toBeUndefined();
    }
  });

  it("lists pending documents for the user", async () => {
    pending.execute.mockResolvedValue([{ type: "TERMS", version: 3, title: "T", content: "hidden" }]);
    await expect(controller.pending({ userId: "u1" } as never)).resolves.toEqual([
      { type: "TERMS", version: 3, title: "T" },
    ]);
    expect(pending.execute).toHaveBeenCalledWith("u1");
  });

  it("returns the current document", async () => {
    const publishedAt = new Date();
    current.execute.mockResolvedValue({
      type: "TERMS",
      version: 1,
      title: "T",
      content: "C",
      publishedAt,
      id: "hidden",
    });
    await expect(controller.current("TERMS")).resolves.toEqual({
      type: "TERMS",
      version: 1,
      title: "T",
      content: "C",
      publishedAt,
    });
    expect(current.execute).toHaveBeenCalledWith("TERMS");
  });

  it("accepts a document for the connected user", async () => {
    accept.execute.mockResolvedValue({ accepted: true });
    await expect(controller.accept({ userId: "u1" } as never, "TERMS", { version: 4 } as never)).resolves.toEqual({
      accepted: true,
    });
    expect(accept.execute).toHaveBeenCalledWith("u1", "TERMS", 4);
  });
});
