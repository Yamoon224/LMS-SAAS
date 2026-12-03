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

const REQUEST = {
  reference: "mine",
  amount: 25000,
  currency: "XOF",
  authorizationCode: "AUTH_1",
  customerEmail: "o@a.test",
  metadata: { tenantId: "t1", type: "SUBSCRIPTION", objectId: "s1" },
};

describe("PaystackGateway - prélèvement récurrent (ENT-03)", () => {
  const gateway = new PaystackGateway("sk_test");

  it("verify expose l'autorisation d'une carte réutilisable après un paiement réussi", async () => {
    mockFetch({
      status: true,
      data: {
        reference: "r1",
        status: "success",
        amount: 25000,
        currency: "XOF",
        authorization: {
          authorization_code: "AUTH_1",
          reusable: true,
          channel: "card",
          last4: "4081",
          brand: "visa",
        },
        customer: { email: "o@a.test" },
      },
    });
    const result = await gateway.verify("r1");
    expect(result.authorization).toEqual({
      code: "AUTH_1",
      customerEmail: "o@a.test",
      last4: "4081",
      brand: "visa",
    });
  });

  it.each([
    ["non réutilisable", { authorization_code: "A", reusable: false, channel: "card" }],
    ["mobile money", { authorization_code: "A", reusable: true, channel: "mobile_money" }],
  ])("verify n'expose pas d'autorisation pour une carte %s", async (_label, authorization) => {
    mockFetch({
      status: true,
      data: {
        reference: "r1",
        status: "success",
        amount: 1,
        currency: "XOF",
        authorization,
        customer: { email: "o@a.test" },
      },
    });
    expect((await gateway.verify("r1")).authorization).toBeUndefined();
  });

  it("verify n'expose pas d'autorisation si le paiement n'a pas réussi", async () => {
    mockFetch({
      status: true,
      data: {
        reference: "r1",
        status: "failed",
        amount: 1,
        currency: "XOF",
        authorization: { authorization_code: "A", reusable: true, channel: "card" },
        customer: { email: "o@a.test" },
      },
    });
    expect((await gateway.verify("r1")).authorization).toBeUndefined();
  });

  it("chargeAuthorization appelle charge_authorization avec le montant entier et la référence plateforme", async () => {
    const fetchMock = mockFetch({
      status: true,
      data: { reference: "mine", status: "success", amount: 25000, currency: "XOF" },
    });
    const result = await gateway.chargeAuthorization(REQUEST);
    expect(result).toEqual({ providerReference: "mine", status: "SUCCEEDED" });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("/transaction/charge_authorization");
    expect(JSON.parse(init.body)).toMatchObject({
      amount: 25000,
      authorization_code: "AUTH_1",
      email: "o@a.test",
      reference: "mine",
    });
  });

  it("chargeAuthorization expose le motif de refus d'un prélèvement échoué", async () => {
    mockFetch({
      status: true,
      data: {
        reference: "mine",
        status: "failed",
        amount: 25000,
        currency: "XOF",
        gateway_response: "Insufficient Funds",
      },
    });
    await expect(gateway.chargeAuthorization(REQUEST)).resolves.toEqual({
      providerReference: "mine",
      status: "FAILED",
      failureReason: "Insufficient Funds",
    });
  });

  it("chargeAuthorization joint le message du fournisseur à l'erreur levée", async () => {
    mockFetch({ status: false, message: "Invalid authorization code" }, false);
    await expect(gateway.chargeAuthorization(REQUEST)).rejects.toThrow(/Invalid authorization code/);
  });

  it("chargeAuthorization lève une erreur si Paystack refuse la requête", async () => {
    mockFetch({ status: false, message: "x" }, false);
    await expect(gateway.chargeAuthorization(REQUEST)).rejects.toThrow();
  });
});
