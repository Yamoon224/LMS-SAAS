import { IS_PUBLIC_KEY } from "@shared/decorators/public.decorator";
import { PERMISSIONS_KEY } from "@shared/decorators/permissions.decorator";
import { TenantNotResolvedError } from "@shared/errors";

import { PublicInstructorsController } from "./public-instructors.controller";

describe("PublicInstructorsController", () => {
  const get = { execute: jest.fn() };
  const controller = new PublicInstructorsController(get as never);

  beforeEach(() => jest.resetAllMocks());

  it("la route est publique et sans permission", () => {
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, PublicInstructorsController.prototype.findOne)).toBe(true);
    expect(Reflect.getMetadata(PERMISSIONS_KEY, PublicInstructorsController.prototype.findOne)).toBeUndefined();
  });

  it("délègue avec id et tenant", async () => {
    get.execute.mockResolvedValue({ id: "u1" });
    await expect(controller.findOne("t1", "u1")).resolves.toEqual({ id: "u1" });
    expect(get.execute).toHaveBeenCalledWith("u1", "t1");
  });

  it("refuse sans tenant résolu", async () => {
    await expect(controller.findOne("" as never, "u1")).rejects.toBeInstanceOf(TenantNotResolvedError);
    expect(get.execute).not.toHaveBeenCalled();
  });
});
