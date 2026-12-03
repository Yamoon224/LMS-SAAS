import { Injectable } from "@nestjs/common";
import { enableUnicodeText } from "@shared/pdf/fonts";
import PDFDocument from "pdfkit";

import type { SaleInvoice } from "../domain/sale-invoice";
import type { SaleInvoicePdfRendererPort } from "../domain/sale-invoice.ports";
import { describeVat } from "../domain/tax";

/** Montant lisible avec espaces ordinaires (les espaces insécables fines ne sont pas dans toutes les polices). */
export function formatMoney(amount: number, currency: string): string {
  return `${amount.toLocaleString("fr-FR").replace(/\s/g, " ")} ${currency}`;
}

/**
 * Facture de vente de formation, A4, PDFKit. `enableUnicodeText` choisit la police par chaîne (arabe, chinois,
 * cyrillique...) : le nom d'un apprenant ou le titre d'une formation dans un autre alphabet s'affichent correctement.
 */
@Injectable()
export class PdfKitSaleInvoiceRendererAdapter implements SaleInvoicePdfRendererPort {
  async render(invoice: SaleInvoice): Promise<Buffer> {
    const doc = enableUnicodeText(
      new PDFDocument({ size: "A4", margin: 50, info: { Title: invoice.number } }),
    );
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    const finished = new Promise<Buffer>((resolve, reject) => {
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);
    });

    doc
      .fontSize(24)
      .font("Helvetica-Bold")
      .fillColor("#111827")
      .text("FACTURE", { align: "right" });
    doc
      .fontSize(11)
      .font("Helvetica")
      .fillColor("#475569")
      .text(invoice.number, { align: "right" });
    doc.text(`Émise le ${invoice.issuedAt.toLocaleDateString("fr-FR")}`, { align: "right" });

    const partiesTop = 150;
    doc.fillColor("#111827").font("Helvetica-Bold").text("Vendeur", 50, partiesTop);
    doc
      .font("Helvetica")
      .fillColor("#334155")
      .text(invoice.sellerName, 50, partiesTop + 16, { width: 230 });
    if (invoice.sellerTaxId) doc.text(`NIF : ${invoice.sellerTaxId}`, { width: 230 });
    if (invoice.sellerRccm) doc.text(`RCCM : ${invoice.sellerRccm}`, { width: 230 });
    if (invoice.sellerAddress) doc.text(invoice.sellerAddress, { width: 230 });

    doc.fillColor("#111827").font("Helvetica-Bold").text("Facturé à", 315, partiesTop);
    doc
      .font("Helvetica")
      .fillColor("#334155")
      .text(invoice.buyerName, 315, partiesTop + 16, { width: 230 });
    if (invoice.buyerEmail) doc.text(invoice.buyerEmail, { width: 230 });
    if (invoice.buyerTaxId) doc.text(`NIF : ${invoice.buyerTaxId}`, { width: 230 });
    if (invoice.buyerAddress) doc.text(invoice.buyerAddress, { width: 230 });

    const tableTop = 290;
    doc.fillColor("#111827").font("Helvetica-Bold");
    doc
      .text("Description", 50, tableTop)
      .text("Montant HT", 400, tableTop, { width: 145, align: "right" });
    doc
      .moveTo(50, tableTop + 18)
      .lineTo(545, tableTop + 18)
      .strokeColor("#cbd5e1")
      .stroke();
    doc.font("Helvetica").fillColor("#111827");
    doc.text(invoice.description, 50, tableTop + 28, { width: 330 });
    doc.text(formatMoney(invoice.netAmount, invoice.currency), 400, tableTop + 28, {
      width: 145,
      align: "right",
    });

    const vatLine = describeVat(
      {
        net: invoice.netAmount,
        vat: invoice.vatAmount,
        gross: invoice.totalAmount,
        rateBp: invoice.vatRateBp,
        mode: invoice.vatMode,
      },
      "",
    );
    let y = tableTop + 80;
    doc.fillColor("#475569");
    doc
      .text(vatLine, 50, y, { width: 330 })
      .text(formatMoney(invoice.vatAmount, invoice.currency), 400, y, {
        width: 145,
        align: "right",
      });
    y += 30;
    doc.moveTo(300, y).lineTo(545, y).strokeColor("#cbd5e1").stroke();
    doc.font("Helvetica-Bold").fillColor("#111827").fontSize(13);
    doc
      .text("Total TTC", 300, y + 10, { width: 100 })
      .text(formatMoney(invoice.totalAmount, invoice.currency), 400, y + 10, {
        width: 145,
        align: "right",
      });

    doc.fontSize(9).font("Helvetica").fillColor("#475569");
    y += 50;
    if (invoice.vatLegalNote) doc.text(invoice.vatLegalNote, 50, y, { width: 495 });
    if (invoice.einvoiceReference)
      doc.text(`Référence de facturation électronique : ${invoice.einvoiceReference}`, 50);
    doc.text("Document généré automatiquement à la confirmation du paiement.", 50, 770, {
      width: 495,
      align: "center",
    });

    doc.end();
    return finished;
  }
}
