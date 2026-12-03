import { createHmac } from "node:crypto";

import { PaystackGateway } from "./paystack.gateway";

const ORIGINAL_FETCH = global.fetch;

function mockFetch(body: unknown, ok = true) {
  const fn = jest.fn().mockResolvedValue({ ok, json: async () => body });
  global.fetch = fn as unknown as typeof fetch;
  return fn;
}

afterEach(() => {
  global.fetch = ORIGINAL_FETCH;
});

const order = { reference: "ref1", amount: 1000, currency: "XOF", method: "CARD", metadata: { a: 1 }, callbackUrl: "https://cb" } as never;

describe("PaystackGateway - initiate / verify / refund", () => {
  const gateway = new PaystackGateway("sk_test");

  it("initiate envoie la clé en Bearer et renvoie l'URL de paiement", async () => {
    const fetchMock = mockFetch({ status: true, data: { reference: "ref1", authorization_url: "https://pay", status: "pending", amount: 1, currency: "XOF" } });
    const res = await gateway.initiate(order);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("/transaction/initialize");
    expect(init.headers.Authorization).toBe("Bearer sk_test");
    const sent = JSON.parse(init.body);
    expect(sent).toMatchObject({ reference: "ref1", amount: 1000, email: "no-reply@votredomaine.local", callback_url: "https://cb" });
    expect(res).toEqual({ checkoutUrl: "https://pay", providerReference: "ref1", isAsync: false });
  });

  it("initiate : mobile money => asynchrone, email client transmis", async () => {
    const fetchMock = mockFetch({ status: true, data: { reference: "r", status: "pending", amount: 1, currency: "XOF" } });
    const res = await gateway.initiate({ ...(order as object), method: "MTN_MOMO", customerEmail: "a@b.c" } as never);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).email).toBe("a@b.c");
    expect(res.isAsync).toBe(true);
  });

  it("initiate : erreur HTTP ou status false => exception sans fuite de secret", async () => {
    mockFetch({ status: false }, false);
    await expect(gateway.initiate(order)).rejects.toThrow("ref1");
    mockFetch({ status: false }, true);
    const err = await gateway.initiate(order).catch((e: Error) => e);
    expect((err as Error).message).not.toContain("sk_test");
  });

  it("verify mappe les statuts et ne renvoie pas d'autorisation si échec", async () => {
    const data = (status: string) => ({ status: true, data: { reference: "r", status, amount: 5, currency: "XOF" } });
    mockFetch(data("success"));
    expect(await gateway.verify("r")).toEqual({ providerReference: "r", status: "SUCCEEDED", amount: 5, currency: "XOF", providerFee: 0 });
    mockFetch(data("failed"));
    expect((await gateway.verify("r")).status).toBe("FAILED");
    mockFetch(data("abandoned"));
    expect((await gateway.verify("r")).status).toBe("FAILED");
    mockFetch(data("ongoing"));
    expect((await gateway.verify("r")).status).toBe("PENDING");
  });

  it("verify : frais et erreur HTTP", async () => {
    mockFetch({ status: true, data: { reference: "r", status: "success", amount: 5, currency: "XOF", fees: 7 } });
    expect((await gateway.verify("r")).providerFee).toBe(7);
    mockFetch({ status: false, data: {} }, false);
    await expect(gateway.verify("r")).rejects.toThrow("vérification");
  });

  it("refund : processed => SUCCEEDED, sinon PENDING, erreur => exception", async () => {
    const fetchMock = mockFetch({ status: true, data: { status: "processed", id: 42 } });
    expect(await gateway.refund({ providerReference: "r", amount: 10 } as never)).toEqual({ providerRefundReference: "42", status: "SUCCEEDED" });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ transaction: "r", amount: 10 });
    mockFetch({ status: true, data: { status: "pending", id: 1 } });
    expect((await gateway.refund({ providerReference: "r", amount: 10 } as never)).status).toBe("PENDING");
    mockFetch({ status: false, data: {} }, false);
    await expect(gateway.refund({ providerReference: "r", amount: 10 } as never)).rejects.toThrow("remboursement");
  });

  it("chargeAuthorization : échec fournisseur inclut le message", async () => {
    mockFetch({ status: false, message: "Invalid authorization code" }, false);
    await expect(
      gateway.chargeAuthorization({ reference: "x", amount: 1, currency: "XOF", customerEmail: "a@b.c", authorizationCode: "A", metadata: {} } as never),
    ).rejects.toThrow("Invalid authorization code");
    mockFetch({ status: true, data: { reference: "x", status: "failed", gateway_response: "Insufficient Funds" } });
    const res = await gateway.chargeAuthorization({ reference: "x" } as never);
    expect(res).toEqual({ providerReference: "x", status: "FAILED", failureReason: "Insufficient Funds" });
  });
});

describe("PaystackGateway - webhooks", () => {
  const gateway = new PaystackGateway("sk_test");
  const body = JSON.stringify({ event: "charge.success", data: { reference: "r1" } });
  const sign = (raw: string, key = "sk_test") => createHmac("sha512", key).update(raw).digest("hex");

  it("accepte une signature HMAC valide", () => {
    expect(gateway.verifySignature({ headers: { "x-paystack-signature": sign(body) }, rawBody: body })).toBe(true);
  });

  it("refuse signature absente, mauvaise clé, corps altéré ou de mauvaise longueur", () => {
    expect(gateway.verifySignature({ headers: {}, rawBody: body })).toBe(false);
    expect(gateway.verifySignature({ headers: { "x-paystack-signature": sign(body, "autre") }, rawBody: body })).toBe(false);
    expect(gateway.verifySignature({ headers: { "x-paystack-signature": sign(body) }, rawBody: body + " " })).toBe(false);
    expect(gateway.verifySignature({ headers: { "x-paystack-signature": "abcd" }, rawBody: body })).toBe(false);
  });

  it("parseEvent mappe les types d'événements", () => {
    const parse = (event: string) => gateway.parseEvent({ headers: {}, rawBody: JSON.stringify({ event, data: { reference: "r" } }) });
    expect(parse("charge.success")).toMatchObject({ type: "PAYMENT_SUCCEEDED", providerReference: "r" });
    expect(parse("invoice.payment_failed").type).toBe("SUBSCRIPTION_RENEWAL_FAILED");
    expect(parse("refund.processed").type).toBe("REFUND_PROCESSED");
    expect(parse("autre.chose").type).toBe("UNKNOWN");
  });
});
