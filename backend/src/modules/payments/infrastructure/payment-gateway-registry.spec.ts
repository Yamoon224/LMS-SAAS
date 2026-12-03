import { NotFoundDomainError } from "@shared/errors";

import { PaystackGateway } from "./gateways/paystack.gateway";
import { PixelInnovGateway } from "./gateways/pixel-innov.gateway";
import { PaymentGatewayRegistry } from "./payment-gateway-registry";

jest.mock("@shared/crypto/secrets-cipher", () => ({ decryptSecret: (v: string) => v.replace("enc:", "") }));

describe("PaymentGatewayRegistry", () => {
  const paymentProvider = { findMany: jest.fn(), findUnique: jest.fn() };
  const registry = new PaymentGatewayRegistry({ paymentProvider } as never);
  beforeEach(() => jest.resetAllMocks());

  const paystack = { code: "PAYSTACK", supportedMethods: ["CARD"], encryptedCredentials: { secretKey: "enc:sk" } };
  const pixel = { code: "PIXEL_INNOV", supportedMethods: ["WAVE", "CARD"], encryptedCredentials: { apiKey: "enc:k", apiSecret: "enc:s" } };

  it("resolveForMethod construit l'adaptateur du premier fournisseur actif compatible", async () => {
    paymentProvider.findMany.mockResolvedValue([pixel, paystack]);
    expect(await registry.resolveForMethod("CARD")).toBeInstanceOf(PixelInnovGateway);
    expect(paymentProvider.findMany).toHaveBeenCalledWith({ where: { isActive: true }, orderBy: { priority: "asc" } });
    expect(await registry.resolveForMethod("WAVE")).toBeInstanceOf(PixelInnovGateway);
  });

  it("bascule sur le suivant si les identifiants manquent ou l'adaptateur est inconnu", async () => {
    paymentProvider.findMany.mockResolvedValue([
      { code: "PIXEL_INNOV", supportedMethods: ["CARD"], encryptedCredentials: {} },
      { code: "INCONNU", supportedMethods: ["CARD"], encryptedCredentials: {} },
      paystack,
    ]);
    expect(await registry.resolveForMethod("CARD")).toBeInstanceOf(PaystackGateway);
  });

  it("lève NotFoundDomainError si aucun fournisseur ne couvre le moyen", async () => {
    paymentProvider.findMany.mockResolvedValue([paystack]);
    await expect(registry.resolveForMethod("WAVE")).rejects.toBeInstanceOf(NotFoundDomainError);
  });

  it("findByCode : null si inconnu, adaptateur sinon, erreur si mal configuré", async () => {
    paymentProvider.findUnique.mockResolvedValueOnce(null);
    expect(await registry.findByCode("PAYSTACK")).toBeNull();
    paymentProvider.findUnique.mockResolvedValueOnce(paystack);
    expect(await registry.findByCode("PAYSTACK")).toBeInstanceOf(PaystackGateway);
    paymentProvider.findUnique.mockResolvedValueOnce({ code: "PAYSTACK", encryptedCredentials: {} });
    await expect(registry.findByCode("PAYSTACK")).rejects.toThrow('"secretKey"');
  });
});
