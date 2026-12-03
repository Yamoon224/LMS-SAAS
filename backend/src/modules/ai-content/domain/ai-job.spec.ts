import { ConflictDomainError } from "@shared/errors";

import { AiRateLimitedError } from "./ai-content.errors";
import { describeJobError, retryAfterOf } from "./ai-job";

class DemoConflict extends ConflictDomainError {
  readonly code = "DEMO_CONFLIT";
}

describe("describeJobError", () => {
  it("conserve le code et le message d'une erreur métier", () => {
    expect(describeJobError(new DemoConflict("Conflit visible"))).toEqual({
      code: "DEMO_CONFLIT",
      message: "Conflit visible",
    });
  });

  it("masque le détail d'une erreur inattendue", () => {
    expect(describeJobError(new Error("secret interne: clé sk-xxx"))).toEqual({
      code: "ERREUR_INTERNE",
      message: "La génération a échoué de façon inattendue.",
    });
  });
});

describe("retryAfterOf", () => {
  it("lit le délai d'une limite de débit", () => {
    expect(retryAfterOf(new AiRateLimitedError("user", "minute", 30))).toBe(30);
  });

  it("renvoie null pour une autre erreur ou un délai invalide", () => {
    expect(retryAfterOf(new Error("x"))).toBeNull();
    expect(retryAfterOf({ retryAfterSeconds: 0 })).toBeNull();
    expect(retryAfterOf(null)).toBeNull();
  });
});
