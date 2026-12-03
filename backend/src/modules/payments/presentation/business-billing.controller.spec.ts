import { StreamableFile } from "@nestjs/common";
import { PERMISSIONS_KEY, SKIP_SUBSCRIPTION_CHECK_KEY } from "@shared/decorators";

import { BusinessBillingController } from "./business-billing.controller";

const perms = (m: keyof BusinessBillingController) => Reflect.getMetadata(PERMISSIONS_KEY, BusinessBillingController.prototype[m]);

describe("BusinessBillingController", () => {
  const list = { execute: jest.fn() };
  const pdf = { execute: jest.fn() };
  const controller = new BusinessBillingController(list as never, pdf as never, {} as never, {} as never);
  beforeEach(() => jest.resetAllMocks());

  it("list passe le tenant", async () => {
    list.execute.mockResolvedValue([{ id: 1 }]);
    expect(await controller.list("t1")).toEqual([{ id: 1 }]);
    expect(list.execute).toHaveBeenCalledWith("t1");
  });

  it("download renvoie un PDF en pièce jointe", async () => {
    pdf.execute.mockResolvedValue({ filename: "f.pdf", content: Buffer.from("%PDF-x") });
    const res = await controller.download("t1", "p1");
    expect(pdf.execute).toHaveBeenCalledWith("t1", "p1");
    expect(res).toBeInstanceOf(StreamableFile);
    expect(res.getHeaders()).toMatchObject({ type: "application/pdf", disposition: 'attachment; filename="f.pdf"' });
  });

  it("download propage les erreurs", async () => {
    pdf.execute.mockRejectedValue(new Error("nf"));
    await expect(controller.download("t1", "p1")).rejects.toThrow("nf");
  });

  it("sécurité : permission + skip subscription", () => {
    expect(perms("list")).toEqual(["subscriptions.manage"]);
    expect(perms("download")).toEqual(["subscriptions.manage"]);
    expect(Reflect.getMetadata(SKIP_SUBSCRIPTION_CHECK_KEY, BusinessBillingController)).toBe(true);
  });
});
