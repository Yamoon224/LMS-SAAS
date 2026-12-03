import { NotFoundDomainError } from "@shared/errors";

import type { EInvoicePort, EInvoiceSubmission, EInvoiceTransition } from "../domain/einvoice";
import type { SaleInvoice } from "../domain/sale-invoice";
import type { SaleCreditNote } from "../domain/sale-credit-note";
import type { SaleCreditNoteRepositoryPort } from "../domain/sale-credit-note.ports";
import type { SaleInvoiceRepositoryPort } from "../domain/sale-invoice.ports";

import {
  EInvoiceAdminUseCase,
  toCreditNotePayload,
  toEInvoicePayload,
  TransmitDueEInvoicesUseCase,
} from "./transmit-einvoices.use-case";

const now = new Date("2026-03-01T12:00:00.000Z");

/** Dépôt d'avoirs vide : ces tests portent sur les factures. */
function noCreditNotes(): SaleCreditNoteRepositoryPort {
  return {
    listDueForTransmission: jest.fn().mockResolvedValue([]),
    saveTransmission: jest.fn(),
    countByEInvoiceStatus: jest.fn().mockResolvedValue({}),
    listByEInvoiceStatus: jest.fn().mockResolvedValue([]),
    requeue: jest.fn().mockResolvedValue(false),
  } as unknown as SaleCreditNoteRepositoryPort;
}

const invoice = (id: string, attempts = 0): SaleInvoice =>
  ({
    id,
    number: `FV-2026-00000${id}`,
    issuedAt: now,
    currency: "XOF",
    netAmount: 10_000,
    vatAmount: 1_800,
    vatRateBp: 1800,
    totalAmount: 11_800,
    description: "Formation : X",
    sellerName: "Vendeur",
    sellerTaxId: "NIF-V",
    sellerRccm: "RCCM-V",
    sellerAddress: "Abidjan",
    buyerName: "Acheteur",
    buyerTaxId: null,
    buyerAddress: "Plateau, Abidjan",
    einvoiceAttempts: attempts,
  }) as unknown as SaleInvoice;

function setup(
  due: SaleInvoice[],
  enabled: boolean,
  submit: (payload: unknown) => Promise<EInvoiceSubmission>,
) {
  const saved: Array<{ id: string; transition: EInvoiceTransition }> = [];
  const repository = {
    listDueForTransmission: jest.fn().mockResolvedValue(due),
    saveTransmission: jest.fn(async (id: string, transition: EInvoiceTransition) => {
      saved.push({ id, transition });
    }),
  } as unknown as SaleInvoiceRepositoryPort;
  const port: EInvoicePort = { isEnabled: () => enabled, submit: jest.fn(submit) };
  return {
    useCase: new TransmitDueEInvoicesUseCase(repository, noCreditNotes(), port),
    repository,
    port,
    saved,
  };
}

describe("TransmitDueEInvoicesUseCase", () => {
  it("ne fait rien tant que l'adaptateur est désactivé (aucune lecture, aucune écriture)", async () => {
    const { useCase, repository, port } = setup([invoice("1")], false, async () => ({
      outcome: "ACCEPTED",
      reference: "x",
    }));
    const report = await useCase.execute(now);
    expect(report).toEqual({ enabled: false, attempted: 0, accepted: 0, rejected: 0, retried: 0 });
    expect(repository.listDueForTransmission).not.toHaveBeenCalled();
    expect(port.submit).not.toHaveBeenCalled();
  });

  it("traite chaque facture indépendamment : acceptée, rejetée, à reprendre", async () => {
    const outcomes: Record<string, EInvoiceSubmission> = {
      "FV-2026-000001": { outcome: "ACCEPTED", reference: "DGI-1" },
      "FV-2026-000002": { outcome: "REJECTED", reason: "NIF invalide" },
      "FV-2026-000003": { outcome: "RETRY", reason: "délai dépassé" },
    };
    const { useCase, saved } = setup(
      [invoice("1"), invoice("2"), invoice("3")],
      true,
      async (payload) => {
        return outcomes[(payload as { invoiceNumber: string }).invoiceNumber] as EInvoiceSubmission;
      },
    );
    const report = await useCase.execute(now);
    expect(report).toEqual({ enabled: true, attempted: 3, accepted: 1, rejected: 1, retried: 1 });
    expect(saved.map((entry) => [entry.id, entry.transition.status])).toEqual([
      ["1", "ACCEPTED"],
      ["2", "REJECTED"],
      ["3", "PENDING"],
    ]);
    expect(saved[2]?.transition.nextAttemptAt).toEqual(new Date(now.getTime() + 5 * 60_000));
  });

  it("transforme une exception de l'adaptateur en reprise, sans arrêter les autres factures", async () => {
    const { useCase, saved } = setup([invoice("1"), invoice("2")], true, async (payload) => {
      if ((payload as { invoiceNumber: string }).invoiceNumber.endsWith("1"))
        throw new Error("réseau coupé");
      return { outcome: "ACCEPTED", reference: "DGI-2" };
    });
    const report = await useCase.execute(now);
    expect(report).toMatchObject({ attempted: 2, accepted: 1, retried: 1 });
    expect(saved[0]?.transition).toMatchObject({ status: "PENDING", attempts: 1 });
    expect(saved[0]?.transition.error).toContain("réseau coupé");
  });

  it("abandonne après le nombre maximal de tentatives", async () => {
    const { useCase, saved } = setup([invoice("1", 5)], true, async () => ({
      outcome: "RETRY",
      reason: "panne",
    }));
    await useCase.execute(now);
    expect(saved[0]?.transition.status).toBe("REJECTED");
  });
});

describe("toEInvoicePayload", () => {
  it("transmet les identifiants fiscaux du vendeur et de l'acheteur", () => {
    const payload = toEInvoicePayload(invoice("1"));
    expect(payload.seller).toEqual({
      name: "Vendeur",
      taxId: "NIF-V",
      rccm: "RCCM-V",
      address: "Abidjan",
    });
    expect(payload.buyer).toEqual({
      name: "Acheteur",
      taxId: null,
      rccm: null,
      address: "Plateau, Abidjan",
    });
    expect(payload).toMatchObject({ netAmount: 10_000, vatAmount: 1_800, totalAmount: 11_800 });
  });
});

describe("EInvoiceAdminUseCase", () => {
  it("renvoie l'état de l'adaptateur et les compteurs par statut", async () => {
    const repository = {
      countByEInvoiceStatus: jest.fn().mockResolvedValue({ NOT_TRANSMITTED: 4 }),
    } as unknown as SaleInvoiceRepositoryPort;
    const admin = new EInvoiceAdminUseCase(repository, noCreditNotes(), {
      isEnabled: () => false,
      submit: jest.fn(),
    });
    await expect(admin.overview()).resolves.toEqual({
      enabled: false,
      counts: { NOT_TRANSMITTED: 4 },
    });
  });

  it("remet en file une facture rejetée, et refuse toute autre", async () => {
    const requeue = jest.fn().mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    const admin = new EInvoiceAdminUseCase(
      { requeue } as unknown as SaleInvoiceRepositoryPort,
      noCreditNotes(),
      { isEnabled: () => true, submit: jest.fn() },
    );
    await expect(admin.retransmit("1", now)).resolves.toBeUndefined();
    await expect(admin.retransmit("2", now)).rejects.toBeInstanceOf(NotFoundDomainError);
  });
});

describe("avoirs dans la file de transmission", () => {
  const note = {
    id: "n1",
    paymentId: "p1",
    invoiceNumber: "FV-2026-000001",
    number: "AV-2026-000001",
    issuedAt: now,
    currency: "XOF",
    netAmount: 5_000,
    vatAmount: 900,
    vatRateBp: 1800,
    totalAmount: 5_900,
    einvoiceAttempts: 0,
  } as unknown as SaleCreditNote;

  it("le payload d'un avoir porte le numéro de la facture d'origine et les montants crédités", () => {
    const payload = toCreditNotePayload(note, invoice("1"));
    expect(payload).toMatchObject({
      documentType: "CREDIT_NOTE",
      originalInvoiceNumber: "FV-2026-000001",
      invoiceNumber: "AV-2026-000001",
      netAmount: 5_000,
      vatAmount: 900,
      totalAmount: 5_900,
    });
    expect(payload.seller.taxId).toBe("NIF-V");
  });

  it("transmet les avoirs échus avec la même reprise que les factures", async () => {
    const saved: Array<{ id: string; transition: EInvoiceTransition }> = [];
    const creditNotes = {
      listDueForTransmission: jest.fn().mockResolvedValue([note]),
      saveTransmission: jest.fn(async (id: string, transition: EInvoiceTransition) => {
        saved.push({ id, transition });
      }),
    } as unknown as SaleCreditNoteRepositoryPort;
    const invoices = {
      listDueForTransmission: jest.fn().mockResolvedValue([]),
      findByPaymentId: jest.fn().mockResolvedValue(invoice("1")),
    } as unknown as SaleInvoiceRepositoryPort;
    const port: EInvoicePort = {
      isEnabled: () => true,
      submit: jest.fn().mockResolvedValue({ outcome: "ACCEPTED", reference: "DGI-9" }),
    };
    const report = await new TransmitDueEInvoicesUseCase(invoices, creditNotes, port).execute(now);
    expect(report).toMatchObject({ attempted: 1, accepted: 1 });
    expect(saved[0]).toMatchObject({
      id: "n1",
      transition: { status: "ACCEPTED", reference: "DGI-9" },
    });
  });

  it("l'administrateur reprend un avoir rejeté quand l'identifiant n'est pas celui d'une facture", async () => {
    const requeueNote = jest.fn().mockResolvedValue(true);
    const admin = new EInvoiceAdminUseCase(
      { requeue: jest.fn().mockResolvedValue(false) } as unknown as SaleInvoiceRepositoryPort,
      { requeue: requeueNote } as unknown as SaleCreditNoteRepositoryPort,
      { isEnabled: () => true, submit: jest.fn() },
    );
    await expect(admin.retransmit("n1", now)).resolves.toBeUndefined();
    expect(requeueNote).toHaveBeenCalledWith("n1", now);
  });

  it("les compteurs additionnent factures et avoirs", async () => {
    const admin = new EInvoiceAdminUseCase(
      {
        countByEInvoiceStatus: jest.fn().mockResolvedValue({ REJECTED: 2 }),
      } as unknown as SaleInvoiceRepositoryPort,
      {
        countByEInvoiceStatus: jest.fn().mockResolvedValue({ REJECTED: 1, PENDING: 3 }),
      } as unknown as SaleCreditNoteRepositoryPort,
      { isEnabled: () => true, submit: jest.fn() },
    );
    await expect(admin.overview()).resolves.toEqual({
      enabled: true,
      counts: { REJECTED: 3, PENDING: 3 },
    });
  });
});
