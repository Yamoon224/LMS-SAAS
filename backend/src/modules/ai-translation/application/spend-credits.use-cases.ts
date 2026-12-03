import { Inject, Injectable } from "@nestjs/common";

import { CreditLedgerType } from "../domain/credit-ledger-type";
import { CREDIT_WALLET_REPOSITORY } from "../domain/credit-wallet.repository.port";
import type { CreditWalletRepositoryPort } from "../domain/credit-wallet.repository.port";

/**
 * Débit de crédits IA pour un service autre que la traduction (p. ex. génération de contenu). Lève
 * `InsufficientCreditsError` si le solde ne couvre pas le montant ; le mouvement est tracé au grand livre avec la
 * note fournie, qui dit explicitement pour quoi les crédits ont été consommés.
 */
@Injectable()
export class SpendCreditsUseCase {
  constructor(
    @Inject(CREDIT_WALLET_REPOSITORY) private readonly walletRepository: CreditWalletRepositoryPort,
  ) {}

  async execute(tenantId: string, amount: number, note: string): Promise<void> {
    if (!Number.isInteger(amount) || amount <= 0) return;
    const wallet =
      (await this.walletRepository.findByTenantId(tenantId)) ??
      (await this.walletRepository.createForTenant(tenantId));
    wallet.debit(amount);
    await this.walletRepository.save(wallet);
    await this.walletRepository.recordLedgerEntry({
      walletId: wallet.id,
      type: CreditLedgerType.DEBIT,
      amount: -amount,
      note,
    });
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
    const wallet =
      (await this.walletRepository.findByTenantId(tenantId)) ??
      (await this.walletRepository.createForTenant(tenantId));
    wallet.credit(amount);
    await this.walletRepository.save(wallet);
    await this.walletRepository.recordLedgerEntry({
      walletId: wallet.id,
      type: CreditLedgerType.REFUND,
      amount,
      note,
    });
  }
}
