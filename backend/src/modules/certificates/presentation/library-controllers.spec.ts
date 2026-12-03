import { PERMISSIONS_KEY } from "@shared/decorators";
import { StreamableFile } from "@nestjs/common";

import { AdminCertificateLibraryController } from "./admin-certificate-library.controller";
import { BusinessCertificateLibraryController } from "./business-certificate-library.controller";

const perms = (proto: object, m: string): unknown =>
  Reflect.getMetadata(PERMISSIONS_KEY, (proto as Record<string, object>)[m]!);

describe("AdminCertificateLibraryController", () => {
  const manage = { list: jest.fn(), create: jest.fn(), update: jest.fn(), setPublished: jest.fn(), delete: jest.fn() };
  const preview = { ofDesign: jest.fn(), ofPublishedTemplate: jest.fn() };
  let controller: AdminCertificateLibraryController;

  beforeEach(() => {
    jest.resetAllMocks();
    controller = new AdminCertificateLibraryController(manage as never, preview as never);
  });

  it("requires certificate-library.manage on every route", () => {
    for (const m of ["list", "create", "preview", "update", "publish", "unpublish", "remove"]) {
      expect(perms(AdminCertificateLibraryController.prototype, m)).toEqual(["certificate-library.manage"]);
    }
  });

  it("lists", async () => {
    manage.list.mockReturnValue([{ id: 1 }]);
    expect(controller.list()).toEqual([{ id: 1 }]);
  });

  it("creates and projects the template", async () => {
    manage.create.mockResolvedValue({ id: "i", name: "n", isPublished: false, design: {} });
    const dto = { name: "n" } as never;
    await expect(controller.create(dto)).resolves.toEqual({ id: "i", name: "n", isPublished: false });
    expect(manage.create).toHaveBeenCalledWith(dto);
  });

  it("returns an inline PDF stream for the preview", async () => {
    const pdf = Buffer.from("%PDF-1.4");
    preview.ofDesign.mockResolvedValue(pdf);
    const file = await controller.preview({ design: { x: 1 } } as never);
    expect(preview.ofDesign).toHaveBeenCalledWith({ x: 1 });
    expect(file).toBeInstanceOf(StreamableFile);
    expect(file.getHeaders().type).toBe("application/pdf");
    expect(file.getHeaders().disposition).toContain("inline");
  });

  it("updates", async () => {
    manage.update.mockResolvedValue(undefined);
    await expect(controller.update("i", { name: "n" } as never)).resolves.toEqual({ id: "i" });
    expect(manage.update).toHaveBeenCalledWith("i", { name: "n" });
  });

  it("publishes and unpublishes", async () => {
    await expect(controller.publish("i")).resolves.toEqual({ id: "i", isPublished: true });
    expect(manage.setPublished).toHaveBeenLastCalledWith("i", true);
    await expect(controller.unpublish("i")).resolves.toEqual({ id: "i", isPublished: false });
    expect(manage.setPublished).toHaveBeenLastCalledWith("i", false);
  });

  it("removes and propagates errors", async () => {
    await expect(controller.remove("i")).resolves.toEqual({ id: "i", deleted: true });
    expect(manage.delete).toHaveBeenCalledWith("i");
    manage.delete.mockRejectedValue(new Error("x"));
    await expect(controller.remove("i")).rejects.toThrow("x");
  });
});

describe("BusinessCertificateLibraryController", () => {
  const use = { listPublished: jest.fn(), install: jest.fn() };
  const preview = { ofPublishedTemplate: jest.fn() };
  let controller: BusinessCertificateLibraryController;

  beforeEach(() => {
    jest.resetAllMocks();
    controller = new BusinessCertificateLibraryController(use as never, preview as never);
  });

  it("requires certificates.manage on every route", () => {
    for (const m of ["list", "preview", "install"]) {
      expect(perms(BusinessCertificateLibraryController.prototype, m)).toEqual(["certificates.manage"]);
    }
  });

  it("lists published templates", () => {
    use.listPublished.mockReturnValue(["a"]);
    expect(controller.list()).toEqual(["a"]);
  });

  it("previews a published template as inline PDF", async () => {
    preview.ofPublishedTemplate.mockResolvedValue(Buffer.from("%PDF"));
    const file = await controller.preview("t");
    expect(preview.ofPublishedTemplate).toHaveBeenCalledWith("t");
    expect(file.getHeaders().type).toBe("application/pdf");
  });

  it("installs with makeDefault defaulting to false", async () => {
    use.install.mockResolvedValue({ id: "n", name: "N", isDefault: false, x: 1 });
    await expect(controller.install("t1", "lib", {} as never)).resolves.toEqual({ id: "n", name: "N", isDefault: false });
    expect(use.install).toHaveBeenCalledWith("t1", "lib", false);
    await controller.install("t1", "lib", { makeDefault: true } as never);
    expect(use.install).toHaveBeenLastCalledWith("t1", "lib", true);
  });
});
