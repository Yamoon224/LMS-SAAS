import { StreamableFile } from "@nestjs/common";
import { PERMISSIONS_KEY } from "@shared/decorators";

import { BusinessWalletController } from "./business-wallet.controller";

const perms = (m: keyof BusinessWalletController) => Reflect.getMetadata(PERMISSIONS_KEY, BusinessWalletController.prototype[m]);

describe("BusinessWalletController", () => {
  const balance = { execute: jest.fn() };
  const breakdown = { execute: jest.fn() };
  const request = { execute: jest.fn() };
  const payouts = { listForTenant: jest.fn() };
  const transactions = { execute: jest.fn() };
  const statement = { execute: jest.fn() };
  const controller = new BusinessWalletController(
    balance as never, breakdown as never, request as never, payouts as never, transactions as never, statement as never,
  );
  beforeEach(() => jest.resetAllMocks());

  it("getBalance / getBreakdown / listTransactions délèguent avec le tenant courant", async () => {
    balance.execute.mockResolvedValue({ a: 1 });
    breakdown.execute.mockResolvedValue({ b: 1 });
    transactions.execute.mockResolvedValue([{ c: 1 }]);
    expect(await controller.getBalance("t1")).toEqual({ a: 1 });
    expect(await controller.getBreakdown("t1")).toEqual({ b: 1 });
    expect(await controller.listTransactions("t1")).toEqual([{ c: 1 }]);
    expect(balance.execute).toHaveBeenCalledWith("t1");
    expect(breakdown.execute).toHaveBeenCalledWith("t1");
    expect(transactions.execute).toHaveBeenCalledWith("t1");
  });

  it("listPayouts masque le numéro de compte (4 derniers caractères seulement)", async () => {
    const requestedAt = new Date();
    payouts.listForTenant.mockResolvedValue([
      {
        id: "p1", amount: 100, currency: "XOF", status: "REJECTED", requestedAt,
        destination: { type: "BANK", accountName: "Acme", accountNumber: "CI0012345678" },
        toSnapshot: () => ({ rejectionReason: "motif" }),
      },
    ]);
    const res = await controller.listPayouts("t1");
    expect(payouts.listForTenant).toHaveBeenCalledWith("t1");
    expect(res).toEqual([
      { id: "p1", amount: 100, currency: "XOF", status: "REJECTED", destinationType: "BANK", accountName: "Acme", accountNumberMasked: "••••5678", rejectionReason: "motif", requestedAt },
    ]);
    expect(JSON.stringify(res)).not.toContain("CI0012345678");
  });

  it("downloadStatement renvoie un PDF en pièce jointe pour ce tenant", async () => {
    statement.execute.mockResolvedValue({ filename: "rel.pdf", content: Buffer.from("%PDF-1") });
    const res = await controller.downloadStatement("t1", "p1");
    expect(statement.execute).toHaveBeenCalledWith("t1", "p1");
    expect(res).toBeInstanceOf(StreamableFile);
    expect(res.getHeaders()).toMatchObject({ type: "application/pdf", disposition: 'attachment; filename="rel.pdf"' });
  });

  it("requestPayout utilise le tenant et ignore le corps", async () => {
    request.execute.mockResolvedValue({ id: "p1", amount: 50, status: "REQUESTED", destination: "x" });
    expect(await controller.requestPayout("t1", { amount: 999999 } as never)).toEqual({ id: "p1", amount: 50, status: "REQUESTED" });
    expect(request.execute).toHaveBeenCalledWith("t1");
  });

  it("propage les erreurs de domaine", async () => {
    request.execute.mockRejectedValue(new Error("solde insuffisant"));
    await expect(controller.requestPayout("t1", {} as never)).rejects.toThrow("solde insuffisant");
  });

  it("permissions", () => {
    for (const m of ["getBalance", "getBreakdown", "listTransactions", "listPayouts", "downloadStatement"] as const)
      expect(perms(m)).toEqual(["wallet.view"]);
    expect(perms("requestPayout")).toEqual(["wallet.request-payout"]);
  });
});
