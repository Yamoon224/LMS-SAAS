import { describe, expect, it } from "vitest";

import { estimateCost, formatCredits } from "./ai-cost";

const costs = { outline: 20, module: 100, quiz: 40, exam: 80, cover: 30 };

describe("estimateCost", () => {
  it("renvoie coût, solde et capacité à payer", () => {
    expect(estimateCost({ available: true, balance: 100, costs }, "quiz")).toEqual({
      cost: 40,
      balance: 100,
      affordable: true,
    });
    expect(estimateCost({ available: true, balance: 10, costs }, "exam")?.affordable).toBe(false);
  });

  it("un tarif nul est toujours abordable", () => {
    expect(
      estimateCost({ available: true, balance: 0, costs: { ...costs, quiz: 0 } }, "quiz")
        ?.affordable,
    ).toBe(true);
  });

  it("renvoie null sans solde ou sans tarif", () => {
    expect(estimateCost(undefined, "quiz")).toBeNull();
    expect(estimateCost({ available: true }, "quiz")).toBeNull();
  });
});

describe("formatCredits", () => {
  it("accorde le pluriel et nomme la gratuité", () => {
    expect(formatCredits(0)).toBe("gratuit");
    expect(formatCredits(1)).toBe("1 crédit");
    expect(formatCredits(40)).toBe("40 crédits");
  });
});
