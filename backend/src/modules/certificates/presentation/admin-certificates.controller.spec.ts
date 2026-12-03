import { PERMISSIONS_KEY } from "@shared/decorators";

import { AdminCertificatesController } from "./admin-certificates.controller";

describe("AdminCertificatesController", () => {
  const useCase = { execute: jest.fn() };
  const controller = new AdminCertificatesController(useCase as never);

  it("requires analytics.view", () => {
    expect(Reflect.getMetadata(PERMISSIONS_KEY, AdminCertificatesController.prototype.preview)).toEqual([
      "analytics.view",
    ]);
  });

  it("streams the PDF inline with an encoded filename", async () => {
    useCase.execute.mockResolvedValue(Buffer.from("%PDF-1.4"));
    const file = await controller.preview("CERT 1/2");
    expect(useCase.execute).toHaveBeenCalledWith("CERT 1/2");
    const headers = file.getHeaders();
    expect(headers.type).toBe("application/pdf");
    expect(headers.disposition).toBe('inline; filename="certificat-CERT%201%2F2.pdf"');
  });

  it("propagates errors for unknown numbers", async () => {
    useCase.execute.mockRejectedValue(new Error("not found"));
    await expect(controller.preview("X")).rejects.toThrow("not found");
  });
});
