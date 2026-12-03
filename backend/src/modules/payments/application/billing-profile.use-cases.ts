import { Inject, Injectable } from "@nestjs/common";
import { DomainError } from "@shared/errors";

import { EMPTY_BILLING_PROFILE, normalizeBillingProfile } from "../domain/billing-profile";
import type { BillingProfile, BillingProfileInput } from "../domain/billing-profile";
import { LEARNER_BILLING_PROFILE_REPOSITORY } from "../domain/sale-quote.ports";
import type { LearnerBillingProfileRepositoryPort } from "../domain/sale-quote.ports";

export class InvalidBillingProfileError extends DomainError {
  readonly code = "PROFIL_FACTURATION_INVALIDE";
}

/** Informations de facturation facultatives de l'apprenant connecté (NIF, raison sociale, adresse). */
@Injectable()
export class LearnerBillingProfileUseCases {
  constructor(
    @Inject(LEARNER_BILLING_PROFILE_REPOSITORY)
    private readonly repository: LearnerBillingProfileRepositoryPort,
  ) {}

  async get(userId: string): Promise<BillingProfile> {
    return (await this.repository.find(userId)) ?? EMPTY_BILLING_PROFILE;
  }

  async save(userId: string, input: BillingProfileInput): Promise<BillingProfile> {
    const result = normalizeBillingProfile(input);
    if (!result.ok) throw new InvalidBillingProfileError(result.message);
    await this.repository.save(userId, result.profile);
    return result.profile;
  }
}
