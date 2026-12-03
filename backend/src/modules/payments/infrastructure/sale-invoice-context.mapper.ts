import type { SaleInvoiceContext } from "../domain/sale-invoice.ports";

/** Colonnes lues pour figer l'identité d'une vente sur sa facture (partagées avec la rétro-émission). */
export const SALE_INVOICE_PAYMENT_SELECT = {
  id: true,
  tenantId: true,
  type: true,
  status: true,
  amount: true,
  currency: true,
  updatedAt: true,
  enrollmentId: true,
  tenant: { select: { name: true, country: true, legalInfo: true } },
  enrollment: {
    select: {
      userId: true,
      course: { select: { title: true } },
      user: { select: { firstName: true, lastName: true, email: true } },
    },
  },
} as const;

export interface SaleInvoicePaymentRecord {
  id: string;
  tenantId: string;
  type: string;
  status: string;
  amount: number;
  currency: string;
  updatedAt: Date;
  enrollmentId: string | null;
  tenant: { name: string; country: string; legalInfo: unknown };
  enrollment: {
    userId: string | null;
    course: { title: string };
    user: { firstName: string; lastName: string; email: string } | null;
  } | null;
}

export interface BillingProfileRecord {
  companyName: string | null;
  taxId: string | null;
  address: string | null;
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/** Null si le paiement n'est pas une vente de formation confirmée (rien à facturer). */
export function toSaleInvoiceContext(
  payment: SaleInvoicePaymentRecord,
  billing: BillingProfileRecord | null,
): SaleInvoiceContext | null {
  if (
    payment.type !== "COURSE_ENROLLMENT" ||
    !payment.enrollmentId ||
    !payment.enrollment ||
    payment.status !== "SUCCEEDED"
  )
    return null;

  const legal = (payment.tenant.legalInfo ?? {}) as Record<string, unknown>;
  const buyer = payment.enrollment.user;
  const personName = buyer ? `${buyer.firstName} ${buyer.lastName}`.trim() : "Client";
  return {
    tenantId: payment.tenantId,
    paymentId: payment.id,
    enrollmentId: payment.enrollmentId,
    buyerUserId: payment.enrollment.userId,
    amount: payment.amount,
    currency: payment.currency,
    // Date de confirmation : dernière mise à jour du paiement devenu SUCCEEDED.
    paidAt: payment.updatedAt,
    courseTitle: payment.enrollment.course.title,
    tenantCountry: payment.tenant.country,
    sellerName: text(legal.legalName) ?? payment.tenant.name,
    sellerTaxId: text(legal.taxId),
    sellerRccm: text(legal.registrationNumber),
    sellerAddress: text(legal.address),
    // Une raison sociale saisie au checkout prime sur le nom de la personne.
    buyerName: text(billing?.companyName) ?? personName,
    buyerEmail: buyer?.email ?? null,
    buyerTaxId: text(billing?.taxId),
    buyerAddress: text(billing?.address),
  };
}
