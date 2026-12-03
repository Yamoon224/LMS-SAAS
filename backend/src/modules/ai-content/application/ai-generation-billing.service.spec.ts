import { AiCreditsInsufficientError, AiRateLimitedError } from "../domain/ai-content.errors";

import { buildBilling } from "./ai-billing.fixture";
import { chargeThenSave } from "./ai-generation-billing.service";

const actor = { tenantId: "t1", userId: "u1" };

describe("AiGenerationBilling.open", () => {
  it("refuse avec CREDITS_INSUFFISANTS (402) quand le solde ne couvre pas le tarif, sans débit", async () => {
    const { billing, credits } = buildBilling({ balance: 50 });
    const error = await billing.open("module", actor).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AiCreditsInsufficientError);
    expect((error as AiCreditsInsufficientError).code).toBe("CREDITS_INSUFFISANTS");
    expect((error as AiCreditsInsufficientError).required).toBe(100);
    expect((error as AiCreditsInsufficientError).balance).toBe(50);
    expect(credits.spend).not.toHaveBeenCalled();
  });

  it("autorise sans toucher au solde : le débit n'a lieu qu'au charge()", async () => {
    const { billing, credits } = buildBilling({ balance: 500 });
    const ticket = await billing.open("quiz", actor);
    expect(ticket.cost).toBe(40);
    expect(credits.spend).not.toHaveBeenCalled();
    await ticket.charge("Les bases");
    expect(credits.spend).toHaveBeenCalledWith("t1", 40, "Génération IA : quiz (Les bases)");
  });

  it("utilise le tarif du type demandé", async () => {
    const { billing } = buildBilling({
      settings: { costs: { outline: 7, module: 1, quiz: 2, exam: 3, cover: 4 } },
    });
    expect((await billing.open("outline", actor)).cost).toBe(7);
    expect((await billing.open("exam", actor)).cost).toBe(3);
  });

  it("un tarif nul ne vérifie ni ne débite le solde", async () => {
    const { billing, credits } = buildBilling({
      balance: 0,
      settings: { costs: { outline: 0, module: 0, quiz: 0, exam: 0, cover: 0 } },
    });
    const ticket = await billing.open("outline", actor);
    await ticket.charge();
    expect(credits.getBalance).not.toHaveBeenCalled();
    expect(credits.spend).not.toHaveBeenCalled();
  });

  it("applique la limitation de débit avant de lire le solde", async () => {
    const { billing, credits } = buildBilling({
      settings: {
        limits: { tenantPerMinute: 1, tenantPerDay: 10, userPerMinute: 1, userPerDay: 10 },
      },
    });
    await billing.open("quiz", actor);
    const error = await billing.open("quiz", actor).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AiRateLimitedError);
    expect(credits.getBalance).toHaveBeenCalledTimes(1);
  });

  it("estime : solde, tarifs et limites", async () => {
    const { billing, settings } = buildBilling({ balance: 321 });
    expect(await billing.estimate("t1")).toEqual({
      balance: 321,
      costs: settings.costs,
      limits: settings.limits,
    });
  });
});

describe("chargeThenSave", () => {
  it("débite puis enregistre", async () => {
    const { billing, credits } = buildBilling();
    const ticket = await billing.open("exam", actor);
    const order: string[] = [];
    credits.spend.mockImplementation(async () => void order.push("spend"));
    const result = await chargeThenSave(ticket, "Cours", async () => {
      order.push("save");
      return "ok";
    });
    expect(result).toBe("ok");
    expect(order).toEqual(["spend", "save"]);
    expect(credits.refund).not.toHaveBeenCalled();
  });

  it("restitue les crédits, avec une ligne explicite, si l'enregistrement échoue", async () => {
    const { billing, credits } = buildBilling();
    const ticket = await billing.open("exam", actor);
    await expect(
      chargeThenSave(ticket, "Cours", async () => {
        throw new Error("base indisponible");
      }),
    ).rejects.toThrow("base indisponible");
    expect(credits.refund).toHaveBeenCalledWith("t1", 80, "Génération IA annulée : examen (Cours)");
  });

  it("ne débite pas si le débit échoue faute de solde (course), et n'enregistre rien", async () => {
    const { billing, credits } = buildBilling();
    const ticket = await billing.open("exam", actor);
    credits.spend.mockRejectedValue(new AiCreditsInsufficientError(80, 10));
    const save = jest.fn();
    await expect(chargeThenSave(ticket, undefined, save)).rejects.toBeInstanceOf(
      AiCreditsInsufficientError,
    );
    expect(save).not.toHaveBeenCalled();
    expect(credits.refund).not.toHaveBeenCalled();
  });
});
