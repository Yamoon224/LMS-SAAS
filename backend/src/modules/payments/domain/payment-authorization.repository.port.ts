/** ENT-03 : carte mémorisée d'une entreprise (autorisation réutilisable du fournisseur). */
export interface SavedCardAuthorization {
  tenantId: string;
  providerCode: string;
  /** Code d'autorisation en clair : usage interne uniquement, jamais exposé par l'API. */
  authorizationCode: string;
  customerEmail: string;
  last4: string | null;
  brand: string | null;
}

export interface SaveCardAuthorizationData {
  tenantId: string;
  providerCode: string;
  authorizationCode: string;
  customerEmail: string;
  last4?: string | null;
  brand?: string | null;
}

export interface PaymentAuthorizationRepositoryPort {
  /** Une seule carte par entreprise et par fournisseur : la plus récente remplace la précédente. */
  upsert(data: SaveCardAuthorizationData): Promise<void>;
  findForTenant(tenantId: string): Promise<SavedCardAuthorization | null>;
  /** Oublie la carte (retrait du consentement) ; renvoie false si aucune carte n'était mémorisée. */
  deleteForTenant(tenantId: string): Promise<boolean>;
  /**
   * Enregistre un prélèvement refusé et renvoie le nombre d'échecs consécutifs, celui-ci compris
   * (0 si aucune carte n'est mémorisée). Incrément atomique en base.
   */
  recordFailure(tenantId: string, reason: string, now?: Date): Promise<number>;
  /** Remet le compteur d'échecs à zéro (prélèvement réussi). */
  resetFailures(tenantId: string): Promise<void>;
}

export const PAYMENT_AUTHORIZATION_REPOSITORY = Symbol("PAYMENT_AUTHORIZATION_REPOSITORY");
