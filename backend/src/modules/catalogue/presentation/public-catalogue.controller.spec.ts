import { IS_PUBLIC_KEY } from "@shared/decorators/public.decorator";
import { PERMISSIONS_KEY } from "@shared/decorators/permissions.decorator";
import { TenantNotResolvedError } from "@shared/errors";

import { PublicCatalogueController } from "./public-catalogue.controller";

describe("PublicCatalogueController", () => {
  const list = { execute: jest.fn() };
  const get = { execute: jest.fn() };
  const controller = new PublicCatalogueController(list as never, get as never);

  beforeEach(() => jest.resetAllMocks());

  it.each(["catalogue", "findOne"] as const)("la route %s est publique et sans permission", (method) => {
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, PublicCatalogueController.prototype[method])).toBe(true);
    expect(Reflect.getMetadata(PERMISSIONS_KEY, PublicCatalogueController.prototype[method])).toBeUndefined();
  });

  it("catalogue parse la requête brute et délègue avec le tenant", async () => {
    list.execute.mockResolvedValue({ items: [] });
    const result = await controller.catalogue("t1", { page: "2", pageSize: "5" });
    expect(result).toEqual({ items: [] });
    const [tenant, query] = list.execute.mock.calls[0];
    expect(tenant).toBe("t1");
    expect(query).toMatchObject({ page: 2, pageSize: 5 });
  });

  it("catalogue refuse sans tenant résolu et n'appelle pas le use case", async () => {
    await expect(controller.catalogue(undefined as never, {})).rejects.toBeInstanceOf(TenantNotResolvedError);
    expect(list.execute).not.toHaveBeenCalled();
  });

  it("findOne délègue avec id et tenant", async () => {
    get.execute.mockResolvedValue({ id: "c1" });
    await expect(controller.findOne("t1", "c1")).resolves.toEqual({ id: "c1" });
    expect(get.execute).toHaveBeenCalledWith("c1", "t1", expect.any(Date), undefined);
  });

  it("findOne transmet la langue demandée (deux lettres) et ignore une valeur invalide", async () => {
    get.execute.mockResolvedValue({ id: "c1" });
    await controller.findOne("t1", "c1", "EN");
    expect(get.execute).toHaveBeenLastCalledWith("c1", "t1", expect.any(Date), "en");
    await controller.findOne("t1", "c1", "english; drop");
    expect(get.execute).toHaveBeenLastCalledWith("c1", "t1", expect.any(Date), undefined);
  });

  it("findOne refuse sans tenant résolu", async () => {
    await expect(controller.findOne("" as never, "c1")).rejects.toBeInstanceOf(TenantNotResolvedError);
    expect(get.execute).not.toHaveBeenCalled();
  });
});
