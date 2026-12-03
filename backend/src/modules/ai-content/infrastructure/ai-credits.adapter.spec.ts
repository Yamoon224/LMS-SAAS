import {
  InsufficientCreditsError,
  type AiTranslationFacade,
} from "@modules/ai-translation/ai-translation.facade";

import { AiCreditsInsufficientError } from "../domain/ai-content.errors";

import { AiCreditsAdapter } from "./ai-credits.adapter";

function build() {
  const facade = {
    getWalletBalance: jest.fn().mockResolvedValue(10),
    spendCredits: jest.fn().mockResolvedValue(undefined),
    refundCredits: jest.fn().mockResolvedValue(undefined),
  } as unknown as jest.Mocked<AiTranslationFacade>;
  return { facade, adapter: new AiCreditsAdapter(facade) };
}

describe("AiCreditsAdapter", () => {
  it("délègue solde, débit et restitution à la façade", async () => {
    const { facade, adapter } = build();
    expect(await adapter.getBalance("t1")).toBe(10);
    await adapter.spend("t1", 5, "note");
    await adapter.refund("t1", 5, "note");
    expect(facade.spendCredits).toHaveBeenCalledWith("t1", 5, "note");
    expect(facade.refundCredits).toHaveBeenCalledWith("t1", 5, "note");
  });

  it("traduit l'insuffisance de crédits en CREDITS_INSUFFISANTS (402)", async () => {
    const { facade, adapter } = build();
    facade.spendCredits.mockRejectedValue(new InsufficientCreditsError("manque"));
    const error = await adapter.spend("t1", 50, "note").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AiCreditsInsufficientError);
    expect((error as AiCreditsInsufficientError).required).toBe(50);
    expect((error as AiCreditsInsufficientError).balance).toBe(10);
  });

  it("laisse passer les autres erreurs", async () => {
    const { facade, adapter } = build();
    facade.spendCredits.mockRejectedValue(new Error("base"));
    await expect(adapter.spend("t1", 5, "n")).rejects.toThrow("base");
  });
});
