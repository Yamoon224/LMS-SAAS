import { PERMISSIONS_KEY } from "@shared/decorators";

import { BusinessMediaController } from "./business-media.controller";

describe("BusinessMediaController", () => {
  const requestUpload = { execute: jest.fn() };
  const confirm = { execute: jest.fn() };
  const playback = { execute: jest.fn() };
  const status = { execute: jest.fn() };
  const del = { abandon: jest.fn() };
  let controller: BusinessMediaController;

  beforeEach(() => {
    jest.resetAllMocks();
    controller = new BusinessMediaController(
      requestUpload as never,
      confirm as never,
      playback as never,
      status as never,
      del as never,
    );
  });

  it("requires courses.manage on every route", () => {
    for (const m of ["requestUpload", "confirmUpload", "getStatus", "abandonUpload", "getPlaybackUrl"] as const) {
      expect(Reflect.getMetadata(PERMISSIONS_KEY, BusinessMediaController.prototype[m])).toEqual(["courses.manage"]);
    }
  });

  it("requests an upload with the tenant and projects the response", async () => {
    const expiresAt = new Date();
    requestUpload.execute.mockResolvedValue({
      mediaAssetId: "m1",
      upload: { uploadUrl: "https://s3", requiredHeaders: { a: "b" }, expiresAt, secret: "x" },
    });
    const dto = { fileName: "a.mp4", mimeType: "video/mp4", sizeBytes: 5 };
    const result = await controller.requestUpload("t1", dto as never);
    expect(requestUpload.execute).toHaveBeenCalledWith({ tenantId: "t1", ...dto });
    expect(result).toEqual({ mediaAssetId: "m1", uploadUrl: "https://s3", requiredHeaders: { a: "b" }, expiresAt });
  });

  it("confirms an upload", async () => {
    await expect(controller.confirmUpload("t1", "m1")).resolves.toEqual({ mediaAssetId: "m1" });
    expect(confirm.execute).toHaveBeenCalledWith("m1", "t1");
  });

  it("returns status and playback url from use cases", async () => {
    status.execute.mockResolvedValue({ status: "READY" });
    playback.execute.mockResolvedValue({ url: "u" });
    await expect(controller.getStatus("t1", "m1")).resolves.toEqual({ status: "READY" });
    await expect(controller.getPlaybackUrl("t1", "m1")).resolves.toEqual({ url: "u" });
    expect(status.execute).toHaveBeenCalledWith("m1", "t1");
    expect(playback.execute).toHaveBeenCalledWith("m1", "t1");
  });

  it("abandons an upload", async () => {
    await expect(controller.abandonUpload("t1", "m1")).resolves.toEqual({ mediaAssetId: "m1", deleted: true });
    expect(del.abandon).toHaveBeenCalledWith("m1", "t1");
  });

  it("propagates errors", async () => {
    confirm.execute.mockRejectedValue(new Error("nf"));
    await expect(controller.confirmUpload("t1", "m1")).rejects.toThrow("nf");
  });
});
