import { applySubmissionResult, EINVOICE_MAX_ATTEMPTS, nextEInvoiceDelayMs } from "./einvoice";

const now = new Date("2026-03-01T10:00:00.000Z");

describe("nextEInvoiceDelayMs", () => {
  it("double à chaque tentative, à partir de 5 minutes", () => {
    expect(nextEInvoiceDelayMs(1)).toBe(5 * 60_000);
    expect(nextEInvoiceDelayMs(2)).toBe(10 * 60_000);
    expect(nextEInvoiceDelayMs(3)).toBe(20 * 60_000);
  });

  it("est plafonné à 6 heures", () => {
    expect(nextEInvoiceDelayMs(9)).toBe(6 * 60 * 60_000);
    expect(nextEInvoiceDelayMs(500)).toBe(6 * 60 * 60_000);
  });

  it("traite 0 comme la première tentative", () => {
    expect(nextEInvoiceDelayMs(0)).toBe(5 * 60_000);
  });
});

describe("applySubmissionResult", () => {
  it("passe à ACCEPTED avec la référence de l'administration", () => {
    expect(applySubmissionResult(0, { outcome: "ACCEPTED", reference: "DGI-42" }, now)).toEqual({
      status: "ACCEPTED",
      reference: "DGI-42",
      error: null,
      attempts: 1,
      nextAttemptAt: null,
      submittedAt: now,
    });
  });

  it("passe à REJECTED sans reprise sur un rejet définitif", () => {
    expect(
      applySubmissionResult(2, { outcome: "REJECTED", reason: "NIF invalide" }, now),
    ).toMatchObject({
      status: "REJECTED",
      error: "NIF invalide",
      attempts: 3,
      nextAttemptAt: null,
    });
  });

  it("reste PENDING avec une échéance exponentielle sur une panne temporaire", () => {
    const result = applySubmissionResult(0, { outcome: "RETRY", reason: "délai dépassé" }, now);
    expect(result.status).toBe("PENDING");
    expect(result.attempts).toBe(1);
    expect(result.error).toBe("délai dépassé");
    expect(result.nextAttemptAt).toEqual(new Date(now.getTime() + 5 * 60_000));

    const second = applySubmissionResult(1, { outcome: "RETRY", reason: "délai dépassé" }, now);
    expect(second.nextAttemptAt).toEqual(new Date(now.getTime() + 10 * 60_000));
  });

  it("abandonne (REJECTED) à la dernière tentative autorisée", () => {
    const result = applySubmissionResult(
      EINVOICE_MAX_ATTEMPTS - 1,
      { outcome: "RETRY", reason: "panne" },
      now,
    );
    expect(result.status).toBe("REJECTED");
    expect(result.nextAttemptAt).toBeNull();
    expect(result.error).toContain(`${EINVOICE_MAX_ATTEMPTS} tentatives`);
  });
});
