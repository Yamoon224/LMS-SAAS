import { NotFoundDomainError } from "@shared/errors";

import type { EInvoicePort, EInvoiceSubmission, EInvoiceTransition } from "../domain/einvoice";
import type { SaleInvoice } from "../domain/sale-invoice";
import type { SaleInvoiceRepositoryPort } from "../domain/sale-invoice.ports";

import {
  EInvoiceAdminUseCase,
  toEInvoicePayload,
  TransmitDueEInvoicesUseCase,
} from "./transmit-einvoices.use-case";

const now = new Date("2026-03-01T12:00:00.000Z");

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
  return { useCase: new TransmitDueEInvoicesUseCase(repository, port), repository, port, saved };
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
    expect(payload.buyer).toEqual({ name: "Acheteur", taxId: null, rccm: null, address: null });
    expect(payload).toMatchObject({ netAmount: 10_000, vatAmount: 1_800, totalAmount: 11_800 });
  });
});

describe("EInvoiceAdminUseCase", () => {
  it("renvoie l'état de l'adaptateur et les compteurs par statut", async () => {
    const repository = {
      countByEInvoiceStatus: jest.fn().mockResolvedValue({ NOT_TRANSMITTED: 4 }),
    } as unknown as SaleInvoiceRepositoryPort;
    const admin = new EInvoiceAdminUseCase(repository, {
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
    const admin = new EInvoiceAdminUseCase({ requeue } as unknown as SaleInvoiceRepositoryPort, {
      isEnabled: () => true,
      submit: jest.fn(),
    });
    await expect(admin.retransmit("1", now)).resolves.toBeUndefined();
    await expect(admin.retransmit("2", now)).rejects.toBeInstanceOf(NotFoundDomainError);
  });
});
