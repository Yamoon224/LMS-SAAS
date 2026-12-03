import type { BillingProfile } from "./billing-profile";

/** Ce qu'il faut savoir d'une inscription pour chiffrer sa vente (prix figé, devise, état). */
export interface EnrollmentPricing {
  /** Prix figé à l'inscription (HT en régime HT, TTC en régime TTC). */
  amount: number;
  currency: string;
  status: string;
}

export interface SaleQuoteDataPort {
  /** Pays (ISO 3166-1 alpha-2) de l'entreprise vendeuse ; null si l'entreprise est introuvable. */
  tenantCountry(tenantId: string): Promise<string | null>;
  /** Inscription de l'apprenant dans cette entreprise ; null si elle n'existe pas ou n'est pas la sienne. */
  enrollmentPricing(
    enrollmentId: string,
    userId: string,
    tenantId: string,
  ): Promise<EnrollmentPricing | null>;
}

export const SALE_QUOTE_DATA = Symbol("SALE_QUOTE_DATA");

export interface LearnerBillingProfileRepositoryPort {
  find(userId: string): Promise<BillingProfile | null>;
  save(userId: string, profile: BillingProfile): Promise<void>;
}

export const LEARNER_BILLING_PROFILE_REPOSITORY = Symbol("LEARNER_BILLING_PROFILE_REPOSITORY");
