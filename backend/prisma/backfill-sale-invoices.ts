/**
 * Rétro-émission des factures de vente de formation : émet la facture des paiements d'inscription DÉJÀ confirmés
 * (statut SUCCEEDED) qui n'en ont pas, par exemple les ventes encaissées avant la mise en service de la facturation.
 *
 * - SIMULATION PAR DÉFAUT : sans `--apply`, rien n'est écrit ; le script liste ce qui serait émis.
 * - Idempotent : une vente qui a déjà une facture est ignorée ; on peut relancer sans doublon ni trou de numérotation
 *   (même transaction compteur + création que l'émission en ligne).
 * - Chaque facture reprend la TVA EN VIGUEUR À LA DATE DU PAIEMENT (paramètres versionnés) et l'identité du vendeur et de
 *   l'acheteur telle qu'elle est aujourd'hui (raison sociale, NIF, RCCM, adresse, profil de facturation).
 * - Les factures sont créées dans l'ordre chronologique des paiements, mais leur numéro suit l'ordre d'émission : si des
 *   factures plus récentes existent déjà dans la même année, les rétro-émises auront un numéro plus élevé que leur date.
 *   À lancer avant les nouvelles ventes, ou à valider avec votre comptable.
 * - Les paiements remboursés (REFUNDED, PARTIALLY_REFUNDED) ne sont PAS facturés ici : le montant d'origine et les
 *   avoirs correspondants ne peuvent pas être reconstitués sans ambiguïté. Ils sont comptés et signalés.
 * - Les factures sont créées NOT_TRANSMITTED (aucune transmission électronique de documents historiques).
 *
 * Usage : ts-node --transpile-only prisma/backfill-sale-invoices.ts [--apply] [--tenant=<id>] [--limit=<n>]
 *   --apply         écrit réellement (sans cette option : simulation).
 *   --tenant=<id>   limite à une entreprise.
 *   --limit=<n>     plafonne le nombre de factures traitées (essai prudent).
 * Variable : DATABASE_URL.
 */
import type { PrismaClient } from "@prisma/client";

import { resolveComplianceSettings } from "../src/modules/payments/domain/compliance-settings";
import type { StoredSettingRow } from "../src/modules/payments/domain/compliance-settings";
import { COMPLIANCE_SETTING_KEYS } from "../src/modules/payments/domain/compliance-settings";
import type { NewSaleInvoice } from "../src/modules/payments/domain/sale-invoice";
import { buildNewSaleInvoice } from "../src/modules/payments/domain/sale-invoice-builder";
import {
  SALE_INVOICE_PAYMENT_SELECT,
  toSaleInvoiceContext,
} from "../src/modules/payments/infrastructure/sale-invoice-context.mapper";
import type {
  BillingProfileRecord,
  SaleInvoicePaymentRecord,
} from "../src/modules/payments/infrastructure/sale-invoice-context.mapper";
import { issueSaleInvoiceRecord } from "../src/modules/payments/infrastructure/sale-invoice-issuer";

const CHUNK_SIZE = 100;
const SAMPLE_LINES = 20;

export interface BackfillDeps {
  /** Identifiants des paiements de formation à examiner, du plus ancien au plus récent. */
  listPaymentIds(tenantId: string | null): Promise<string[]>;
  loadPayments(ids: string[]): Promise<SaleInvoicePaymentRecord[]>;
  /** Parmi ces paiements, ceux qui ont déjà une facture. */
  invoicedPaymentIds(ids: string[]): Promise<Set<string>>;
  billingProfile(userId: string): Promise<BillingProfileRecord | null>;
  settingsRows(): Promise<StoredSettingRow[]>;
  /** Écrit la facture ; renvoie son numéro, ou null si une facture existait déjà (course avec l'émission en ligne). */
  issue(input: NewSaleInvoice): Promise<string | null>;
  apply: boolean;
  limit?: number;
  tenantId?: string | null;
  log?: (message: string) => void;
}

export interface BackfillReport {
  apply: boolean;
  examined: number;
  alreadyInvoiced: number;
  /** Paiements remboursés, non facturés par ce script. */
  skippedRefunded: number;
  /** Ni vente confirmée ni inscription rattachée. */
  skippedOther: number;
  /** Factures émises (apply) ou qui seraient émises (simulation). */
  issued: number;
  failed: Array<{ paymentId: string; reason: string }>;
}

export async function backfillSaleInvoices(deps: BackfillDeps): Promise<BackfillReport> {
  const log = deps.log ?? (() => undefined);
  const report: BackfillReport = {
    apply: deps.apply,
    examined: 0,
    alreadyInvoiced: 0,
    skippedRefunded: 0,
    skippedOther: 0,
    issued: 0,
    failed: [],
  };

  const settingsRows = await deps.settingsRows();
  const ids = await deps.listPaymentIds(deps.tenantId ?? null);
  let sampled = 0;

  for (let index = 0; index < ids.length; index += CHUNK_SIZE) {
    if (deps.limit !== undefined && report.issued >= deps.limit) break;
    const chunkIds = ids.slice(index, index + CHUNK_SIZE);
    const [records, invoiced] = await Promise.all([
      deps.loadPayments(chunkIds),
      deps.invoicedPaymentIds(chunkIds),
    ]);
    // Ordre chronologique conservé : `loadPayments` ne garantit pas l'ordre du lot.
    const byId = new Map(records.map((record) => [record.id, record]));

    for (const id of chunkIds) {
      if (deps.limit !== undefined && report.issued >= deps.limit) break;
      const payment = byId.get(id);
      if (!payment) continue;
      report.examined += 1;

      if (invoiced.has(id)) {
        report.alreadyInvoiced += 1;
        continue;
      }
      if (payment.status === "REFUNDED" || payment.status === "PARTIALLY_REFUNDED") {
        report.skippedRefunded += 1;
        continue;
      }
      const userId = payment.enrollment?.userId ?? null;
      const billing = userId ? await deps.billingProfile(userId) : null;
      const context = toSaleInvoiceContext(payment, billing);
      if (!context) {
        report.skippedOther += 1;
        continue;
      }

      try {
        // TVA en vigueur à la date du paiement, pas celle d'aujourd'hui.
        const { tax } = resolveComplianceSettings(settingsRows, context.paidAt);
        const input = buildNewSaleInvoice(context, tax, false);
        if (!deps.apply) {
          report.issued += 1;
          if (sampled < SAMPLE_LINES) {
            sampled += 1;
            log(
              `  [simulation] paiement ${id} : ${input.sellerName} -> ${input.buyerName}, ` +
                `HT ${input.netAmount} + TVA ${input.vatAmount} = ${input.totalAmount} ${input.currency}`,
            );
          }
          continue;
        }
        const number = await deps.issue(input);
        if (number === null) {
          report.alreadyInvoiced += 1;
        } else {
          report.issued += 1;
          log(`  ${number} émise pour le paiement ${id}`);
        }
      } catch (error) {
        report.failed.push({ paymentId: id, reason: String(error) });
      }
    }
  }
  return report;
}

function parseArgs(argv: string[]): { apply: boolean; tenantId: string | null; limit?: number } {
  const tenant = argv.find((arg) => arg.startsWith("--tenant="))?.slice("--tenant=".length);
  const limitArg = argv.find((arg) => arg.startsWith("--limit="))?.slice("--limit=".length);
  const limit = limitArg ? Number.parseInt(limitArg, 10) : undefined;
  if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
    throw new Error("--limit doit être un entier strictement positif.");
  }
  return { apply: argv.includes("--apply"), tenantId: tenant?.trim() || null, limit };
}

export function prismaDeps(
  prisma: PrismaClient,
  options: {
    apply: boolean;
    limit?: number;
    tenantId: string | null;
    log: (message: string) => void;
  },
): BackfillDeps {
  return {
    listPaymentIds: async (tenantId) => {
      const rows = await prisma.payment.findMany({
        where: {
          type: "COURSE_ENROLLMENT",
          status: { in: ["SUCCEEDED", "REFUNDED", "PARTIALLY_REFUNDED"] },
          enrollmentId: { not: null },
          ...(tenantId ? { tenantId } : {}),
        },
        select: { id: true },
        orderBy: [{ updatedAt: "asc" }, { id: "asc" }],
      });
      return rows.map((row) => row.id);
    },
    loadPayments: async (ids) =>
      (await prisma.payment.findMany({
        where: { id: { in: ids } },
        select: SALE_INVOICE_PAYMENT_SELECT,
      })) as SaleInvoicePaymentRecord[],
    invoicedPaymentIds: async (ids) => {
      const rows = await prisma.saleInvoice.findMany({
        where: { paymentId: { in: ids } },
        select: { paymentId: true },
      });
      return new Set(rows.map((row) => row.paymentId));
    },
    billingProfile: (userId) => prisma.learnerBillingProfile.findUnique({ where: { userId } }),
    settingsRows: () =>
      prisma.platformSetting.findMany({
        where: { key: { in: [...COMPLIANCE_SETTING_KEYS] } },
        select: { key: true, value: true, effectiveFrom: true },
      }),
    issue: async (input) => {
      const { invoice, created } = await issueSaleInvoiceRecord(prisma, input);
      return created ? invoice.number : null;
    },
    apply: options.apply,
    limit: options.limit,
    tenantId: options.tenantId,
    log: options.log,
  };
}

async function main(): Promise<void> {
  const { PrismaClient: Client } = await import("@prisma/client");
  const prisma = new Client();
  try {
    const options = parseArgs(process.argv.slice(2));
    console.log(
      `Rétro-émission des factures de vente (${options.apply ? "ÉCRITURE" : "simulation, rien n'est écrit"})` +
        (options.tenantId ? `, entreprise ${options.tenantId}` : ""),
    );
    const report = await backfillSaleInvoices(prismaDeps(prisma, { ...options, log: console.log }));
    console.log(
      `Terminé : ${report.examined} paiement(s) examiné(s), ${report.issued} facture(s) ` +
        `${report.apply ? "émise(s)" : "à émettre"}, ${report.alreadyInvoiced} déjà facturé(s), ` +
        `${report.skippedRefunded} remboursé(s) non facturé(s), ${report.skippedOther} ignoré(s), ` +
        `${report.failed.length} échec(s).`,
    );
    for (const failure of report.failed)
      console.error(`  échec ${failure.paymentId} : ${failure.reason}`);
    if (!report.apply && report.issued > 0) console.log("Relancez avec --apply pour écrire.");
    if (report.failed.length > 0) process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
