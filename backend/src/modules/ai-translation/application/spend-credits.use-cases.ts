import { Inject, Injectable } from "@nestjs/common";

import { CreditLedgerType } from "../domain/credit-ledger-type";
import type { CreditWallet } from "../domain/credit-wallet.entity";
import { CREDIT_WALLET_REPOSITORY } from "../domain/credit-wallet.repository.port";
import type { CreditWalletRepositoryPort } from "../domain/credit-wallet.repository.port";
import { InsufficientCreditsError } from "../domain/insufficient-credits.error";

/** Portefeuille de l'entreprise, créé au premier besoin ; une création concurrente est rattrapée par une relecture. */
async function findOrCreateWallet(
  repository: CreditWalletRepositoryPort,
  tenantId: string,
): Promise<CreditWallet> {
  const existing = await repository.findByTenantId(tenantId);
  if (existing) return existing;
  try {
    return await repository.createForTenant(tenantId);
  } catch (error) {
    const concurrent = await repository.findByTenantId(tenantId);
    if (concurrent) return concurrent;
    throw error;
  }
}

/**
 * Débit de crédits IA pour un service autre que la traduction (p. ex. génération de contenu). Lève
 * `InsufficientCreditsError` si le solde ne couvre pas le montant ; le mouvement est tracé au grand livre avec la
 * note fournie, qui dit explicitement pour quoi les crédits ont été consommés. Le débit est atomique (UPDATE
 * conditionnel côté base) : deux générations simultanées ne peuvent pas dépenser deux fois le même solde.
 */
@Injectable()
export class SpendCreditsUseCase {
  constructor(
    @Inject(CREDIT_WALLET_REPOSITORY) private readonly walletRepository: CreditWalletRepositoryPort,
  ) {}

  async execute(tenantId: string, amount: number, note: string): Promise<void> {
    if (!Number.isInteger(amount) || amount <= 0) return;
    const wallet = await findOrCreateWallet(this.walletRepository, tenantId);
    const debited = await this.walletRepository.debitIfSufficient(wallet.id, amount, {
      walletId: wallet.id,
      type: CreditLedgerType.DEBIT,
      amount: -amount,
      note,
    });
    if (!debited) {
      const current = (await this.walletRepository.findByTenantId(tenantId))?.balance ?? 0;
      throw new InsufficientCreditsError(
        `Solde de crédits IA insuffisant: ${current} disponible(s), ${amount} requis.`,
      );
    }
  }
}

/** Restitue des crédits débités par `SpendCreditsUseCase` quand le service payé n'a finalement pas abouti. */
@Injectable()
export class RefundCreditsUseCase {
  constructor(
    @Inject(CREDIT_WALLET_REPOSITORY) private readonly walletRepository: CreditWalletRepositoryPort,
  ) {}

  async execute(tenantId: string, amount: number, note: string): Promise<void> {
    if (!Number.isInteger(amount) || amount <= 0) return;
    const wallet = await findOrCreateWallet(this.walletRepository, tenantId);
    await this.walletRepository.creditAtomically(wallet.id, amount, {
      walletId: wallet.id,
      type: CreditLedgerType.REFUND,
      amount,
      note,
    });
  }
}
