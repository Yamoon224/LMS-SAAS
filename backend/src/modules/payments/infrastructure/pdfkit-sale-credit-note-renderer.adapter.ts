import { Injectable } from "@nestjs/common";
import { enableUnicodeText } from "@shared/pdf/fonts";
import PDFDocument from "pdfkit";

import type { SaleCreditNote } from "../domain/sale-credit-note";
import type { SaleCreditNotePdfRendererPort } from "../domain/sale-credit-note.ports";
import type { SaleInvoice } from "../domain/sale-invoice";
import { describeVat } from "../domain/tax";

import { formatMoney } from "./pdfkit-sale-invoice-renderer.adapter";

/** Avoir (note de crédit) A4, PDFKit : mêmes polices multi-alphabets que les factures de vente. */
@Injectable()
export class PdfKitSaleCreditNoteRendererAdapter implements SaleCreditNotePdfRendererPort {
  async render(note: SaleCreditNote, invoice: SaleInvoice): Promise<Buffer> {
    const doc = enableUnicodeText(
      new PDFDocument({ size: "A4", margin: 50, info: { Title: note.number } }),
    );
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    const finished = new Promise<Buffer>((resolve, reject) => {
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);
    });

    doc.fontSize(24).font("Helvetica-Bold").fillColor("#111827").text("AVOIR", { align: "right" });
    doc.fontSize(11).font("Helvetica").fillColor("#475569").text(note.number, { align: "right" });
    doc.text(`Émis le ${note.issuedAt.toLocaleDateString("fr-FR")}`, { align: "right" });
    doc.text(`Sur la facture ${note.invoiceNumber}`, { align: "right" });

    const partiesTop = 160;
    doc.fillColor("#111827").font("Helvetica-Bold").text("Vendeur", 50, partiesTop);
    doc
      .font("Helvetica")
      .fillColor("#334155")
      .text(invoice.sellerName, 50, partiesTop + 16, { width: 230 });
    if (invoice.sellerTaxId) doc.text(`NIF : ${invoice.sellerTaxId}`, { width: 230 });
    if (invoice.sellerRccm) doc.text(`RCCM : ${invoice.sellerRccm}`, { width: 230 });
    if (invoice.sellerAddress) doc.text(invoice.sellerAddress, { width: 230 });

    doc.fillColor("#111827").font("Helvetica-Bold").text("Crédité à", 315, partiesTop);
    doc
      .font("Helvetica")
      .fillColor("#334155")
      .text(invoice.buyerName, 315, partiesTop + 16, { width: 230 });
    if (invoice.buyerEmail) doc.text(invoice.buyerEmail, { width: 230 });
    if (invoice.buyerTaxId) doc.text(`NIF : ${invoice.buyerTaxId}`, { width: 230 });
    if (invoice.buyerAddress) doc.text(invoice.buyerAddress, { width: 230 });

    const tableTop = 300;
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
    const label = note.reason
      ? `Remboursement : ${invoice.description} (${note.reason})`
      : `Remboursement : ${invoice.description}`;
    doc.text(label, 50, tableTop + 28, { width: 330 });
    doc.text(`- ${formatMoney(note.netAmount, note.currency)}`, 400, tableTop + 28, {
      width: 145,
      align: "right",
    });

    const vatLine = describeVat(
      {
        net: note.netAmount,
        vat: note.vatAmount,
        gross: note.totalAmount,
        rateBp: note.vatRateBp,
        mode: invoice.vatMode,
      },
      "",
    );
    let y = tableTop + 80;
    doc.fillColor("#475569");
    doc
      .text(vatLine, 50, y, { width: 330 })
      .text(`- ${formatMoney(note.vatAmount, note.currency)}`, 400, y, {
        width: 145,
        align: "right",
      });
    y += 30;
    doc.moveTo(300, y).lineTo(545, y).strokeColor("#cbd5e1").stroke();
    doc.font("Helvetica-Bold").fillColor("#111827").fontSize(13);
    doc
      .text("Total crédité TTC", 280, y + 10, { width: 120 })
      .text(`- ${formatMoney(note.totalAmount, note.currency)}`, 400, y + 10, {
        width: 145,
        align: "right",
      });

    doc.fontSize(9).font("Helvetica").fillColor("#475569");
    y += 50;
    if (invoice.vatLegalNote) doc.text(invoice.vatLegalNote, 50, y, { width: 495 });
    if (note.einvoiceReference)
      doc.text(`Référence de facturation électronique : ${note.einvoiceReference}`, 50);
    doc.text("Document généré automatiquement à l'exécution du remboursement.", 50, 770, {
      width: 495,
      align: "center",
    });

    doc.end();
    return finished;
  }
}
