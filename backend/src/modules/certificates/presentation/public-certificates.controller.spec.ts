import { IS_PUBLIC_KEY, PERMISSIONS_KEY } from "@shared/decorators";
import { NotFoundDomainError } from "@shared/errors";

import { PublicCertificatesController } from "./public-certificates.controller";

const proto = PublicCertificatesController.prototype;

describe("PublicCertificatesController", () => {
  const getCert = { executeForEnrollment: jest.fn() };
  const download = { execute: jest.fn() };
  const verifyCert = { execute: jest.fn() };
  const verifyAtt = { execute: jest.fn() };
  const enrollments = { findOwnedByUser: jest.fn() };
  let controller: PublicCertificatesController;
  const user = { userId: "u1" } as never;

  beforeEach(() => {
    jest.resetAllMocks();
    controller = new PublicCertificatesController(
      getCert as never,
      download as never,
      verifyCert as never,
      verifyAtt as never,
      enrollments as never,
    );
  });

  it("protects byEnrollment with permission and keeps verify public", () => {
    expect(Reflect.getMetadata(PERMISSIONS_KEY, proto.byEnrollment)).toEqual(["learner.view-own-enrollments"]);
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, proto.byEnrollment)).toBeUndefined();
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, proto.verify)).toBe(true);
  });

  it("checks enrollment ownership before returning the certificate", async () => {
    const issuedAt = new Date();
    enrollments.findOwnedByUser.mockResolvedValue({});
    getCert.executeForEnrollment.mockResolvedValue({ id: "c1", number: "N", status: "ISSUED", issuedAt });
    download.execute.mockResolvedValue("https://d");
    await expect(controller.byEnrollment(user, "t1", "e1")).resolves.toEqual({
      id: "c1",
      number: "N",
      status: "ISSUED",
      issuedAt,
      downloadUrl: "https://d",
    });
    expect(enrollments.findOwnedByUser).toHaveBeenCalledWith("e1", "u1", "t1");
    expect(download.execute).toHaveBeenCalledWith("c1");
  });

  it("does not leak a certificate when ownership check fails", async () => {
    enrollments.findOwnedByUser.mockRejectedValue(new NotFoundDomainError("nope"));
    await expect(controller.byEnrollment(user, "t1", "e1")).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(getCert.executeForEnrollment).not.toHaveBeenCalled();
  });

  it("throws NotFound when no certificate exists", async () => {
    enrollments.findOwnedByUser.mockResolvedValue({});
    getCert.executeForEnrollment.mockResolvedValue(null);
    await expect(controller.byEnrollment(user, "t1", "e1")).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(download.execute).not.toHaveBeenCalled();
  });

  it("verifies a certificate number and tags the type", async () => {
    verifyCert.execute.mockResolvedValue({ valid: true });
    await expect(controller.verify("CERT-2024-1")).resolves.toEqual({ type: "CERTIFICATE", valid: true });
    expect(verifyAtt.execute).not.toHaveBeenCalled();
  });

  it("routes ATT- numbers to attestation verification", async () => {
    verifyAtt.execute.mockResolvedValue({ type: "ATTESTATION", valid: true });
    const result = await controller.verify("ATT-2024-1");
    expect(verifyAtt.execute).toHaveBeenCalledWith("ATT-2024-1");
    expect(result).toEqual({ type: "ATTESTATION", valid: true });
    expect(verifyCert.execute).not.toHaveBeenCalled();
  });
});
