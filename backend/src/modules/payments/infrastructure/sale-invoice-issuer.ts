import type { Prisma, PrismaClient, SaleInvoice as SaleInvoiceRecord } from "@prisma/client";

import { buildSaleInvoiceNumber } from "../domain/sale-invoice";
import type { NewSaleInvoice } from "../domain/sale-invoice";

/**
 * Émet la facture d'un paiement dans UNE transaction avec l'incrément du compteur (aucun trou de numérotation).
 * Idempotent : si le paiement a déjà une facture, elle est renvoyée avec `created: false` et le compteur n'avance pas.
 * Partagé par le dépôt Prisma et par le script de rétro-émission (sans alias de chemins, donc exécutable par ts-node).
 */
export async function issueSaleInvoiceRecord(
  prisma: PrismaClient,
  input: NewSaleInvoice,
): Promise<{ invoice: SaleInvoiceRecord; created: boolean }> {
  const existing = await prisma.saleInvoice.findUnique({ where: { paymentId: input.paymentId } });
  if (existing) return { invoice: existing, created: false };

  const year = input.issuedAt.getUTCFullYear();
  try {
    const record = await prisma.$transaction(async (tx) => {
      // Incrément atomique du compteur (verrou de ligne) dans la MÊME transaction que la création : si la création
      // échoue, l'incrément est annulé avec elle et aucun numéro n'est perdu.
      const rows = await tx.$queryRaw<Array<{ last_number: number }>>`
        INSERT INTO sale_invoice_counters (tenant_id, year, last_number)
        VALUES (${input.tenantId}, ${year}, 1)
        ON CONFLICT (tenant_id, year) DO UPDATE SET last_number = sale_invoice_counters.last_number + 1
        RETURNING last_number`;
      const sequence = Number(rows[0]?.last_number);
      return tx.saleInvoice.create({
        data: {
          ...input,
          year,
          sequence,
          number: buildSaleInvoiceNumber(year, sequence),
        } satisfies Prisma.SaleInvoiceUncheckedCreateInput,
      });
    });
    return { invoice: record, created: true };
  } catch (error) {
    // Deux événements simultanés pour le même paiement : l'un perd sur la contrainte unique, la transaction (et son
    // numéro) est annulée, on renvoie la facture gagnante.
    const winner = await prisma.saleInvoice.findUnique({ where: { paymentId: input.paymentId } });
    if (winner) return { invoice: winner, created: false };
    throw error;
  }
}
