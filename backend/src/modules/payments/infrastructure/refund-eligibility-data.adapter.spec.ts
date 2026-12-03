import { AssessmentsFacade } from "@modules/assessments/assessments.facade";
import { CertificatesFacade } from "@modules/certificates/certificates.facade";
import { EnrollmentsFacade } from "@modules/enrollments/enrollments.facade";

import { RefundEligibilityDataAdapter } from "./refund-eligibility-data.adapter";

describe("RefundEligibilityDataAdapter", () => {
  const facades = {
    enrollments: { getProgressSummary: jest.fn() },
    assessments: { countSubmittedAttempts: jest.fn() },
    certificates: { findByEnrollmentId: jest.fn() },
  };
  const moduleRef = {
    get: jest.fn((token: unknown) => {
      if (token === EnrollmentsFacade) return facades.enrollments;
      if (token === AssessmentsFacade) return facades.assessments;
      if (token === CertificatesFacade) return facades.certificates;
      throw new Error("introuvable");
    }),
  };
  const adapter = new RefundEligibilityDataAdapter(moduleRef as never);
  beforeEach(() => {
    facades.enrollments.getProgressSummary.mockResolvedValue({ completedLessons: 2, totalLessons: 10 });
    facades.assessments.countSubmittedAttempts.mockResolvedValue(1);
  });

  it("agrège progression, tentatives et certificat", async () => {
    facades.certificates.findByEnrollmentId.mockResolvedValue({ id: "c" });
    expect(await adapter.load("e1")).toEqual({ completedLessons: 2, totalLessons: 10, submittedAssessmentAttempts: 1, certificateIssued: true });
    expect(facades.enrollments.getProgressSummary).toHaveBeenCalledWith("e1");
    expect(moduleRef.get).toHaveBeenCalledWith(EnrollmentsFacade, { strict: false });
  });

  it("certificat absent => certificateIssued false", async () => {
    facades.certificates.findByEnrollmentId.mockResolvedValue(null);
    expect((await adapter.load("e1")).certificateIssued).toBe(false);
  });

  it("propage l'échec d'une façade (circuit manuel)", async () => {
    facades.certificates.findByEnrollmentId.mockRejectedValue(new Error("down"));
    await expect(adapter.load("e1")).rejects.toThrow("down");
  });
});
