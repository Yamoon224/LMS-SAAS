import { createHmac } from "node:crypto";

import { PixelInnovGateway } from "./pixel-innov.gateway";

const ORIGINAL_FETCH = global.fetch;
function mockFetch(body: unknown, ok = true) {
  const fn = jest.fn().mockResolvedValue({ ok, json: async () => body });
  global.fetch = fn as unknown as typeof fetch;
  return fn;
}
afterEach(() => {
  global.fetch = ORIGINAL_FETCH;
});

describe("PixelInnovGateway", () => {
  const gateway = new PixelInnovGateway("key", "secret");
  const order = { reference: "r1", amount: 100, currency: "XOF", method: "WAVE", metadata: {} } as never;

  it("initiate : toujours asynchrone, clé API en en-tête", async () => {
    const fetchMock = mockFetch({ reference: "r1", payment_url: "https://p" });
    expect(await gateway.initiate(order)).toEqual({ checkoutUrl: "https://p", providerReference: "r1", isAsync: true });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("/v1/payments");
    expect(init.headers["X-Api-Key"]).toBe("key");
    expect(JSON.stringify(init)).not.toContain("secret");
  });

  it("initiate : erreur HTTP", async () => {
    mockFetch({}, false);
    await expect(gateway.initiate(order)).rejects.toThrow("Pixel Innov pour la référence r1");
  });

  it("verify mappe les statuts", async () => {
    const res = (status: string, extra = {}) => ({ reference: "r", status, amount: 1, currency: "XOF", ...extra });
    mockFetch(res("completed", { fee: 3 }));
    expect(await gateway.verify("r")).toEqual({ providerReference: "r", status: "SUCCEEDED", amount: 1, currency: "XOF", providerFee: 3 });
    mockFetch(res("success"));
    expect((await gateway.verify("r")).providerFee).toBe(0);
    mockFetch(res("failed"));
    expect((await gateway.verify("r")).status).toBe("FAILED");
    mockFetch(res("cancelled"));
    expect((await gateway.verify("r")).status).toBe("FAILED");
    mockFetch(res("waiting"));
    expect((await gateway.verify("r")).status).toBe("PENDING");
  });

  it("verify : erreur HTTP", async () => {
    mockFetch({}, false);
    await expect(gateway.verify("r")).rejects.toThrow("vérification Pixel Innov");
  });

  it("verifySignature HMAC SHA-256", () => {
    const raw = '{"event":"payment.success","reference":"r"}';
    const sig = createHmac("sha256", "secret").update(raw).digest("hex");
    expect(gateway.verifySignature({ headers: { "x-pixelinnov-signature": sig }, rawBody: raw })).toBe(true);
    expect(gateway.verifySignature({ headers: {}, rawBody: raw })).toBe(false);
    expect(gateway.verifySignature({ headers: { "x-pixelinnov-signature": "ab" }, rawBody: raw })).toBe(false);
    expect(gateway.verifySignature({ headers: { "x-pixelinnov-signature": sig }, rawBody: raw + "x" })).toBe(false);
  });

  it("parseEvent", () => {
    const parse = (event: string) => gateway.parseEvent({ headers: {}, rawBody: JSON.stringify({ event, reference: "r" }) });
    expect(parse("payment.success")).toMatchObject({ type: "PAYMENT_SUCCEEDED", providerReference: "r" });
    expect(parse("payment.failed").type).toBe("PAYMENT_FAILED");
    expect(parse("x").type).toBe("UNKNOWN");
  });
});
