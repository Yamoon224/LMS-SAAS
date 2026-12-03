import { Inject, Injectable } from "@nestjs/common";

import { AI_CREDITS } from "../domain/ai-billing.ports";
import type { AiCreditsPort } from "../domain/ai-billing.ports";
import { AiCreditsInsufficientError } from "../domain/ai-content.errors";
import { AI_RATE_LIMITER, AiRateLimiter } from "../domain/ai-rate-limiter";
import { AI_KIND_LABELS } from "../domain/ai-settings";
import type { AiGenerationKind } from "../domain/ai-settings";

import { GetAiSettingsUseCase } from "./ai-settings.use-cases";

export interface AiGenerationActor {
  tenantId: string;
  userId: string;
}

/** Autorisation obtenue avant l'appel au fournisseur : limite respectée, solde suffisant, tarif connu. */
export interface AiGenerationTicket {
  cost: number;
  /**
   * À appeler APRÈS génération et validation réussies : débite les crédits et renvoie la restitution, à appeler si
   * l'enregistrement qui suit échoue.
   */
  charge(detail?: string): Promise<() => Promise<void>>;
}

/**
 * Orchestre limitation de débit puis facturation d'une génération : `open` refuse sans rien consommer de payant
 * (429 ou 402) ; `charge` ne débite qu'une fois le contenu produit et validé.
 */
@Injectable()
export class AiGenerationBilling {
  constructor(
    private readonly settings: GetAiSettingsUseCase,
    @Inject(AI_CREDITS) private readonly credits: AiCreditsPort,
    @Inject(AI_RATE_LIMITER) private readonly limiter: AiRateLimiter,
  ) {}

  async open(kind: AiGenerationKind, actor: AiGenerationActor): Promise<AiGenerationTicket> {
    const settings = await this.settings.execute();
    this.limiter.consume(actor.tenantId, actor.userId, settings.limits);

    const cost = settings.costs[kind];
    if (cost > 0) {
      const balance = await this.credits.getBalance(actor.tenantId);
      if (balance < cost) throw new AiCreditsInsufficientError(cost, balance);
    }

    const label = AI_KIND_LABELS[kind];
    return {
      cost,
      charge: async (detail?: string) => {
        if (cost <= 0) return async () => undefined;
        const suffix = detail ? ` (${detail.slice(0, 60)})` : "";
        await this.credits.spend(actor.tenantId, cost, `Génération IA : ${label}${suffix}`);
        return () =>
          this.credits.refund(actor.tenantId, cost, `Génération IA annulée : ${label}${suffix}`);
      },
    };
  }

  /** Estimation affichée avant de lancer : solde, tarif par type et limites en vigueur. */
  async estimate(tenantId: string) {
    const settings = await this.settings.execute();
    const balance = await this.credits.getBalance(tenantId);
    return { balance, costs: settings.costs, limits: settings.limits };
  }
}

/** Enchaîne débit puis enregistrement ; restitue les crédits si l'enregistrement échoue. */
export async function chargeThenSave<T>(
  ticket: AiGenerationTicket,
  detail: string | undefined,
  save: () => Promise<T>,
): Promise<T> {
  const refund = await ticket.charge(detail);
  try {
    return await save();
  } catch (error) {
    await refund().catch(() => undefined);
    throw error;
  }
}
