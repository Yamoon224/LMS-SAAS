import { PERMISSIONS_KEY } from "@shared/decorators/permissions.decorator";
import { NotFoundDomainError } from "@shared/errors";

import { BusinessLessonsController } from "./business-lessons.controller";

describe("BusinessLessonsController", () => {
  const create = { execute: jest.fn() };
  const update = { execute: jest.fn() };
  const del = { execute: jest.fn() };
  const reorder = { execute: jest.fn() };
  const list = { execute: jest.fn() };
  const assertContent = { assertModule: jest.fn(), assertLesson: jest.fn() };
  const media = {
    assertValidForCreate: jest.fn(),
    assertValidForUpdate: jest.fn(),
    getDetail: jest.fn(),
    removeMedia: jest.fn(),
    release: jest.fn(),
    findMediaId: jest.fn(),
  };
  const controller = new BusinessLessonsController(
    create as never, update as never, del as never, reorder as never, list as never, assertContent as never, media as never,
  );

  beforeEach(() => jest.resetAllMocks());

  it.each(["create", "list", "findOne", "removeMedia", "reorder", "update", "delete"] as const)("la route %s exige courses.manage", (method) => {
    expect(Reflect.getMetadata(PERMISSIONS_KEY, BusinessLessonsController.prototype[method])).toEqual(["courses.manage"]);
  });

  it("create valide le média puis crée", async () => {
    create.execute.mockResolvedValue({ id: "l1", order: 3, x: 1 });
    const dto = { title: "L", resourceType: "VIDEO", storageUrl: "u" } as never;
    await expect(controller.create("t1", "m1", dto)).resolves.toEqual({ id: "l1", order: 3 });
    expect(assertContent.assertModule).toHaveBeenCalledWith("m1", "t1");
    expect(media.assertValidForCreate).toHaveBeenCalledWith("VIDEO", "u", "t1");
    expect(create.execute).toHaveBeenCalledWith({ moduleId: "m1", ...(dto as object) });
  });

  it("create ne crée rien si le média est invalide", async () => {
    media.assertValidForCreate.mockRejectedValue(new NotFoundDomainError("bad"));
    await expect(controller.create("t1", "m1", {} as never)).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(create.execute).not.toHaveBeenCalled();
  });

  it("list réduit les leçons", async () => {
    list.execute.mockResolvedValue([{ id: "l1", title: "A", order: 0, resourceType: "TEXT", isMandatory: true, contentHtml: "<p>" }]);
    await expect(controller.list("t1", "m1")).resolves.toEqual([{ id: "l1", title: "A", order: 0, resourceType: "TEXT", isMandatory: true }]);
    expect(list.execute).toHaveBeenCalledWith("m1");
  });

  const lesson = (storageUrl: string | null) => ({
    id: "l1", title: "A", order: 0, resourceType: "VIDEO", contentHtml: "<p>", isMandatory: false,
    completionCriteria: { type: "x" }, downloadAllowed: true, storageUrl,
  });

  it("findOne sans ressource: mediaAssetId et externalUrl nuls", async () => {
    media.getDetail.mockResolvedValue({ lesson: lesson(null), media: null });
    const result = await controller.findOne("t1", "m1", "l1");
    expect(assertContent.assertLesson).toHaveBeenCalledWith("l1", "m1", "t1");
    expect(media.getDetail).toHaveBeenCalledWith("l1", "t1");
    expect(result).toMatchObject({ id: "l1", mediaAssetId: null, externalUrl: null, media: null, downloadAllowed: true });
  });

  it("findOne avec URL externe", async () => {
    media.getDetail.mockResolvedValue({ lesson: lesson("https://youtu.be/abc"), media: null });
    const result = await controller.findOne("t1", "m1", "l1");
    expect(result.externalUrl).toBe("https://youtu.be/abc");
    expect(result.mediaAssetId).toBeNull();
  });

  it("findOne avec média hébergé", async () => {
    media.getDetail.mockResolvedValue({ lesson: lesson("ABCDEF12-3456-7890-abcd-ef1234567890"), media: { id: "asset-1" } });
    const result = await controller.findOne("t1", "m1", "l1");
    expect(result.mediaAssetId).toBe("abcdef12-3456-7890-abcd-ef1234567890");
    expect(result.externalUrl).toBeNull();
    expect(result.media).toEqual({ id: "asset-1" });
  });

  it("findOne traite une valeur illisible comme aucune ressource", async () => {
    media.getDetail.mockResolvedValue({ lesson: lesson("javascript:alert(1)"), media: null });
    const result = await controller.findOne("t1", "m1", "l1");
    expect(result.mediaAssetId).toBeNull();
    expect(result.externalUrl).toBeNull();
  });

  it("findOne ne lit rien si la leçon est hors tenant", async () => {
    assertContent.assertLesson.mockRejectedValue(new NotFoundDomainError("x"));
    await expect(controller.findOne("t2", "m1", "l1")).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(media.getDetail).not.toHaveBeenCalled();
  });

  it("removeMedia retire le média", async () => {
    await expect(controller.removeMedia("t1", "m1", "l1")).resolves.toEqual({ id: "l1", mediaRemoved: true });
    expect(media.removeMedia).toHaveBeenCalledWith("l1", "t1");
  });

  it("reorder délègue", async () => {
    await expect(controller.reorder("t1", "m1", { orderedIds: ["b", "a"] } as never)).resolves.toEqual({ moduleId: "m1", order: ["b", "a"] });
    expect(reorder.execute).toHaveBeenCalledWith("m1", ["b", "a"]);
  });

  it("update libère l'ancien média remplacé", async () => {
    media.assertValidForUpdate.mockResolvedValue("old-media");
    await expect(controller.update("t1", "m1", "l1", { title: "N", storageUrl: " u " } as never)).resolves.toEqual({ id: "l1" });
    expect(media.assertValidForUpdate).toHaveBeenCalledWith("l1", " u ", "t1");
    expect(update.execute).toHaveBeenCalledWith("l1", { title: "N", storageUrl: "u" });
    expect(media.release).toHaveBeenCalledWith("old-media", "t1");
  });

  it("update sans storageUrl laisse le champ indéfini et ne libère rien", async () => {
    media.assertValidForUpdate.mockResolvedValue(null);
    await controller.update("t1", "m1", "l1", { title: "N" } as never);
    expect(update.execute).toHaveBeenCalledWith("l1", { title: "N", storageUrl: undefined });
    expect(media.release).not.toHaveBeenCalled();
  });

  it("update avec storageUrl vide le remet à null", async () => {
    media.assertValidForUpdate.mockResolvedValue(null);
    await controller.update("t1", "m1", "l1", { storageUrl: "   " } as never);
    expect(update.execute).toHaveBeenCalledWith("l1", { storageUrl: null });
  });

  it("update n'écrit rien si le média est invalide", async () => {
    media.assertValidForUpdate.mockRejectedValue(new NotFoundDomainError("bad"));
    await expect(controller.update("t1", "m1", "l1", {} as never)).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(update.execute).not.toHaveBeenCalled();
  });

  it("delete supprime la leçon puis libère son média", async () => {
    media.findMediaId.mockResolvedValue("m-9");
    await expect(controller.delete("t1", "m1", "l1")).resolves.toEqual({ id: "l1", deleted: true });
    expect(del.execute).toHaveBeenCalledWith("l1");
    expect(media.release).toHaveBeenCalledWith("m-9", "t1");
  });

  it("delete sans média ne libère rien", async () => {
    media.findMediaId.mockResolvedValue(null);
    await controller.delete("t1", "m1", "l1");
    expect(media.release).not.toHaveBeenCalled();
  });
});
