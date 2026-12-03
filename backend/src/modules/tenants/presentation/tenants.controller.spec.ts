import { PERMISSIONS_KEY } from "@shared/decorators";
import { NotFoundDomainError } from "@shared/errors";

import { TenantsController } from "./tenants.controller";

function build() {
  const m = {
    create: { execute: jest.fn() },
    suspend: { execute: jest.fn() },
    activate: { execute: jest.fn() },
    archive: { execute: jest.fn() },
    update: { execute: jest.fn() },
    logo: { execute: jest.fn() },
    getSettings: { execute: jest.fn() },
    updateSettings: { updateBranding: jest.fn() },
    facade: { listAll: jest.fn(), findById: jest.fn() },
  };
  const controller = new TenantsController(
    m.create as never,
    m.suspend as never,
    m.activate as never,
    m.archive as never,
    m.update as never,
    m.logo as never,
    m.getSettings as never,
    m.updateSettings as never,
    m.facade as never,
  );
  return { controller, ...m };
}

const tenant = {
  id: "t1",
  name: "N",
  slug: "n",
  status: "ACTIVE",
  statusReason: null,
  country: "CI",
  currency: "XOF",
  defaultLocale: "fr",
  createdAt: new Date("2026-01-01"),
  branding: { secret: 1 },
  publicBranding: { logoUrl: "https://cdn/logo.png" },
};
const expected = {
  id: "t1",
  name: "N",
  slug: "n",
  status: "ACTIVE",
  statusReason: null,
  country: "CI",
  currency: "XOF",
  defaultLocale: "fr",
  logoUrl: "https://cdn/logo.png",
  createdAt: new Date("2026-01-01"),
};

describe("TenantsController", () => {
  it.each([
    ["create", "tenants.create"],
    ["uploadLogo", "tenants.update"],
    ["update", "tenants.update"],
    ["branding", "tenants.read"],
    ["updateBranding", "tenants.update"],
    ["suspend", "tenants.suspend"],
    ["activate", "tenants.activate"],
    ["archive", "tenants.suspend"],
    ["list", "tenants.read"],
    ["findOne", "tenants.read"],
  ] as const)("la route %s exige %s", (method, permission) => {
    expect(Reflect.getMetadata(PERMISSIONS_KEY, TenantsController.prototype[method])).toEqual([permission]);
  });

  it("create delegue le DTO et renvoie id/slug/status", async () => {
    const { controller, create } = build();
    create.execute.mockResolvedValue({ id: "t1", slug: "n", status: "DRAFT", other: 1 });
    const dto = { name: "N" } as never;
    await expect(controller.create(dto)).resolves.toEqual({ id: "t1", slug: "n", status: "DRAFT" });
    expect(create.execute).toHaveBeenCalledWith(dto);
  });

  it("uploadLogo delegue le buffer (ou undefined sans fichier)", async () => {
    const { controller, logo } = build();
    logo.execute.mockResolvedValue({ url: "u" });
    const buffer = Buffer.from("x");
    await expect(controller.uploadLogo({ buffer })).resolves.toEqual({ url: "u" });
    expect(logo.execute).toHaveBeenCalledWith(buffer);
    await controller.uploadLogo(undefined);
    expect(logo.execute).toHaveBeenLastCalledWith(undefined);
  });

  it("update delegue et projette", async () => {
    const { controller, update } = build();
    update.execute.mockResolvedValue(tenant);
    await expect(controller.update("t1", { name: "N" } as never)).resolves.toEqual(expected);
    expect(update.execute).toHaveBeenCalledWith("t1", { name: "N" });
  });

  it("branding fusionne nom d'affichage et charte", async () => {
    const { controller, getSettings } = build();
    getSettings.execute.mockResolvedValue({ displayName: "D", branding: { primaryColor: "#000000" } });
    await expect(controller.branding("t1")).resolves.toEqual({ displayName: "D", primaryColor: "#000000" });
    expect(getSettings.execute).toHaveBeenCalledWith("t1");
  });

  it("updateBranding conserve le nom d'affichage en place", async () => {
    const { controller, getSettings, updateSettings } = build();
    getSettings.execute.mockResolvedValue({ displayName: "D" });
    updateSettings.updateBranding.mockResolvedValue({ displayName: "D", branding: { primaryColor: "#111111" } });
    const res = await controller.updateBranding("t1", { userId: "a" } as never, { primaryColor: "#111111" } as never);
    expect(updateSettings.updateBranding).toHaveBeenCalledWith("t1", "a", { displayName: "D", primaryColor: "#111111" });
    expect(res).toEqual({ displayName: "D", primaryColor: "#111111" });
  });

  it("suspend / activate / archive delegent", async () => {
    const { controller, suspend, activate, archive } = build();
    await expect(controller.suspend("t1", { reason: "impaye" } as never)).resolves.toEqual({ id: "t1", status: "SUSPENDED" });
    await expect(controller.activate("t1")).resolves.toEqual({ id: "t1", status: "ACTIVE" });
    await expect(controller.archive("t1", { userId: "a" } as never)).resolves.toEqual({ id: "t1", status: "ARCHIVED" });
    expect(suspend.execute).toHaveBeenCalledWith("t1", "impaye");
    expect(activate.execute).toHaveBeenCalledWith("t1");
    expect(archive.execute).toHaveBeenCalledWith("t1", "a");
  });

  it("list projette sans champs internes", async () => {
    const { controller, facade } = build();
    facade.listAll.mockResolvedValue([tenant]);
    await expect(controller.list()).resolves.toEqual([expected]);
  });

  it("findOne renvoie la fiche ou NotFound", async () => {
    const { controller, facade } = build();
    facade.findById.mockResolvedValueOnce(tenant);
    await expect(controller.findOne("t1")).resolves.toEqual(expected);
    facade.findById.mockResolvedValueOnce(null);
    await expect(controller.findOne("zz")).rejects.toBeInstanceOf(NotFoundDomainError);
  });
});
