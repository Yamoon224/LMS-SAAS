import { IS_PUBLIC_KEY } from "@shared/decorators";

import { PaymentWebhooksController } from "./payment-webhooks.controller";

describe("PaymentWebhooksController", () => {
  const uc = { execute: jest.fn() };
  const controller = new PaymentWebhooksController(uc as never);
  beforeEach(() => jest.resetAllMocks());

  it("utilise le rawBody et met le code en majuscules", async () => {
    uc.execute.mockResolvedValue(undefined);
    const headers = { "x-paystack-signature": "sig" };
    const res = await controller.handle("paystack", { rawBody: Buffer.from('{"a": 1}') } as never, headers);
    expect(res).toEqual({ received: true });
    expect(uc.execute).toHaveBeenCalledWith("PAYSTACK", { headers, rawBody: '{"a": 1}' });
  });

  it("retombe sur le body sérialisé sans rawBody", async () => {
    await controller.handle("x", { body: { a: 1 } } as never, {});
    expect(uc.execute).toHaveBeenCalledWith("X", { headers: {}, rawBody: '{"a":1}' });
  });

  it("propage les erreurs (ex. signature invalide)", async () => {
    uc.execute.mockRejectedValue(new Error("bad sig"));
    await expect(controller.handle("x", { rawBody: Buffer.from("") } as never, {})).rejects.toThrow("bad sig");
  });

  it("route publique, 200", () => {
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, PaymentWebhooksController.prototype.handle)).toBe(true);
    expect(Reflect.getMetadata("__httpCode__", PaymentWebhooksController.prototype.handle)).toBe(200);
  });
});
