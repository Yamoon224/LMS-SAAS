import { Coins } from "lucide-react";

import { estimateCost, formatCredits } from "../lib/ai-cost";
import type { AiCostKind } from "../lib/ai-cost";
import type { AiStatus } from "../schemas/ai-content.schema";

/**
 * Coût en crédits IA d'une génération et solde du portefeuille, affichés avant de lancer. Ne montre rien tant que
 * le serveur n'a pas fourni le tarif. Le débit n'a lieu qu'après une génération réussie.
 */
export function AiCostLine({
  status,
  kind,
  label,
}: {
  status: AiStatus | undefined;
  kind: AiCostKind;
  label: string;
}) {
  const estimate = estimateCost(status, kind);
  if (!estimate) return null;
  return (
    <div
      className={`flex flex-col gap-1 rounded-md border p-3 text-sm ${
        estimate.affordable ? "border-border bg-accent/40" : "border-warning/30 bg-warning/10"
      }`}
      role={estimate.affordable ? undefined : "status"}
    >
      <p className="flex items-center gap-2">
        <Coins className="h-4 w-4" aria-hidden="true" />
        <span>
          {label} : <strong>{formatCredits(estimate.cost)}</strong>. Solde :{" "}
          <strong>{formatCredits(estimate.balance)}</strong>.
        </span>
      </p>
      <p className="text-muted-foreground text-xs">
        Débité uniquement si la génération réussit.
        {!estimate.affordable &&
          " Votre solde est insuffisant : rechargez vos crédits IA pour lancer cette génération."}
      </p>
    </div>
  );
}
