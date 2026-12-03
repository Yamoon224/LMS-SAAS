import type { CreditLedgerType } from "./credit-ledger-type";
import type { CreditWallet } from "./credit-wallet.entity";

export interface CreateLedgerEntryData {
  walletId: string;
  type: CreditLedgerType;
  amount: number;
  translationJobId?: string;
  creditPackId?: string;
  note?: string;
}

export interface CreditLedgerEntryRecord {
  id: string;
  type: CreditLedgerType;
  amount: number;
  note: string | null;
  createdAt: Date;
}

/** Port (abstraction) que l'infrastructure (Prisma) doit implémenter. */
export interface CreditWalletRepositoryPort {
  findByTenantId(tenantId: string): Promise<CreditWallet | null>;
  /** ADM-18: le portefeuille est créé automatiquement (solde 0) au premier besoin. */
  createForTenant(tenantId: string): Promise<CreditWallet>;
  save(wallet: CreditWallet): Promise<void>;
  /**
   * Débit ATOMIQUE : décrémente le solde seulement s'il couvre le montant (UPDATE conditionnel) et trace la ligne
   * de grand livre dans la même transaction. Renvoie false, sans rien écrire, si le solde est insuffisant : deux
   * débits simultanés ne peuvent jamais rendre le solde négatif ni se perdre l'un l'autre.
   */
  debitIfSufficient(
    walletId: string,
    amount: number,
    ledger: CreateLedgerEntryData,
  ): Promise<boolean>;
  /** Crédit ATOMIQUE (incrément du solde + ligne de grand livre dans la même transaction). */
  creditAtomically(walletId: string, amount: number, ledger: CreateLedgerEntryData): Promise<void>;
  recordLedgerEntry(data: CreateLedgerEntryData): Promise<void>;
  listLedgerForTenant(tenantId: string): Promise<CreditLedgerEntryRecord[]>;
}

export const CREDIT_WALLET_REPOSITORY = Symbol("CREDIT_WALLET_REPOSITORY");
