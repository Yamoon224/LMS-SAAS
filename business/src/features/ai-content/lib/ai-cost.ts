import type { AiCosts, AiStatus } from "../schemas/ai-content.schema";

export type AiCostKind = keyof AiCosts;

export interface AiCostEstimate {
  cost: number;
  balance: number;
  /** Faux seulement quand le tarif et le solde sont connus et que le solde ne couvre pas le coût. */
  affordable: boolean;
}

/** Coût d'une génération et solde du portefeuille, depuis la réponse de /status. Null si le serveur ne les fournit pas. */
export function estimateCost(
  status: AiStatus | undefined,
  kind: AiCostKind,
): AiCostEstimate | null {
  if (!status || status.balance === undefined || !status.costs) return null;
  const cost = status.costs[kind];
  return { cost, balance: status.balance, affordable: cost <= 0 || status.balance >= cost };
}

/** « 1 crédit », « 40 crédits », « gratuit ». */
export function formatCredits(amount: number): string {
  if (amount <= 0) return "gratuit";
  return `${amount} crédit${amount > 1 ? "s" : ""}`;
}
