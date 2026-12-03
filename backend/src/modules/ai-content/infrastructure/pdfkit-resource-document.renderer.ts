import { Injectable } from "@nestjs/common";
import { enableUnicodeText } from "@shared/pdf/fonts";
import PDFDocument from "pdfkit";

import type { DocumentBlock, ResourceDocument } from "../domain/resource-document";
import type { ResourceDocumentRendererPort } from "../domain/resource-document-renderer.port";

const MARGIN = 56;
const ACCENT = "#1e3a8a";
const TEXT = "#111827";
const MUTED = "#6b7280";

type Align = "left" | "right";

function paragraph(
  doc: PDFKit.PDFDocument,
  text: string,
  font: string,
  size: number,
  color: string,
  indent: number,
  align: Align,
): void {
  const width = doc.page.width - MARGIN * 2 - indent;
  doc
    .font(font)
    .fontSize(size)
    .fillColor(color)
    .text(text, align === "right" ? MARGIN : MARGIN + indent, doc.y, { width, align, lineGap: 2 });
}

/** Dessine un bloc ; l'arabe est aligné à droite (le moteur Unicode gère formes et sens de lecture). */
function drawBlock(doc: PDFKit.PDFDocument, block: DocumentBlock, align: Align): void {
  switch (block.kind) {
    case "heading":
      doc.moveDown(0.6);
      paragraph(doc, block.text, "Helvetica-Bold", 14, ACCENT, 0, align);
      doc.moveDown(0.2);
      return;
    case "paragraph":
      paragraph(doc, block.text, "Helvetica", 11, TEXT, 0, align);
      doc.moveDown(0.5);
      return;
    case "quote":
      paragraph(doc, block.text, "Helvetica-Oblique", 11, MUTED, 14, align);
      doc.moveDown(0.5);
      return;
    case "bullet":
      paragraph(doc, `•  ${block.text}`, "Helvetica", 11, TEXT, 8, align);
      doc.moveDown(0.25);
      return;
    case "numbered":
      paragraph(doc, `${block.index}.  ${block.text}`, "Helvetica", 11, TEXT, 8, align);
      doc.moveDown(0.25);
      return;
  }
}

/** Rendu PDF (pdfkit) d'une fiche de ressources : bandeau, titre du module, puis le contenu en blocs. */
@Injectable()
export class PdfKitResourceDocumentRenderer implements ResourceDocumentRendererPort {
  async render(document: ResourceDocument): Promise<Buffer> {
    const doc = enableUnicodeText(
      new PDFDocument({
        size: "A4",
        margins: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN },
        info: { Title: document.title, Subject: document.subtitle },
      }),
    );
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    const finished = new Promise<Buffer>((resolve, reject) => {
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);
    });

    const align: Align = document.language.toLowerCase().startsWith("ar") ? "right" : "left";
    const width = doc.page.width - MARGIN * 2;
    doc.rect(0, 0, doc.page.width, 8).fill(ACCENT);
    doc.y = MARGIN - 8;
    paragraph(doc, document.subtitle, "Helvetica", 10, MUTED, 0, align);
    doc.moveDown(0.6);
    paragraph(doc, document.title, "Helvetica-Bold", 22, ACCENT, 0, align);
    doc.moveDown(0.4);
    doc
      .moveTo(MARGIN, doc.y)
      .lineTo(MARGIN + width, doc.y)
      .lineWidth(1)
      .strokeColor("#d1d5db")
      .stroke();
    doc.moveDown(0.8);
    for (const block of document.blocks) drawBlock(doc, block, align);
    doc.end();
    return finished;
  }
}
