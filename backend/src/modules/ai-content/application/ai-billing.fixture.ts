import type { AiCreditsPort } from "../domain/ai-billing.ports";
import { AiRateLimiter } from "../domain/ai-rate-limiter";
import { DEFAULT_AI_SETTINGS } from "../domain/ai-settings";
import type { AiSettings } from "../domain/ai-settings";

import { AiGenerationBilling } from "./ai-generation-billing.service";
import type { GetAiSettingsUseCase } from "./ai-settings.use-cases";

/** Facturation de test : portefeuille et paramètres simulés, limiteur réel (horloge réglable). */
export function buildBilling(options: { balance?: number; settings?: Partial<AiSettings> } = {}) {
  const settings: AiSettings = {
    costs: { ...DEFAULT_AI_SETTINGS.costs, ...options.settings?.costs },
    limits: { ...DEFAULT_AI_SETTINGS.limits, ...options.settings?.limits },
  };
  const credits: jest.Mocked<AiCreditsPort> = {
    getBalance: jest.fn().mockResolvedValue(options.balance ?? 100_000),
    spend: jest.fn().mockResolvedValue(undefined),
    refund: jest.fn().mockResolvedValue(undefined),
  };
  const settingsUseCase = {
    execute: jest.fn().mockResolvedValue(settings),
  } as unknown as jest.Mocked<GetAiSettingsUseCase>;
  const clock = { now: 1_700_000_000_000 };
  const limiter = new AiRateLimiter(() => clock.now);
  const billing = new AiGenerationBilling(settingsUseCase, credits, limiter);
  return { billing, credits, settings, limiter, clock };
}
