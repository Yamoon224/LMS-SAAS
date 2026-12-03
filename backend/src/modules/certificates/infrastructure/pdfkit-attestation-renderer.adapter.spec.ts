import { PdfKitAttestationRendererAdapter } from "./pdfkit-attestation-renderer.adapter";

const renderer = new PdfKitAttestationRendererAdapter();
const base = {
  learnerName: "Awa Kone",
  courseTitle: "Excel avancé",
  number: "ATT-202611-ABCD1234",
  issuedAt: new Date("2026-11-17T00:00:00Z"),
  progressPercent: 60,
  qrVerificationUrl: "https://exemple.test/verify/ATT-202611-ABCD1234",
  startedAt: new Date("2026-10-01T00:00:00Z"),
  endedAt: new Date("2026-11-01T00:00:00Z"),
  durationMinutes: 150,
};

describe("PdfKitAttestationRendererAdapter", () => {
  it("renders a landscape A4 PDF", async () => {
    const pdf = await renderer.render({ ...base, locale: "fr" } as never);
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    expect(pdf.toString("latin1")).toMatch(/\/MediaBox \[0 0 841\.89 595\.28\]/);
  });

  it.each(["en", "ar", "zh", "ru", "tr", "fr", "xx", "en-GB", "pt_BR"])("renders with locale %s", async (locale) => {
    const pdf = await renderer.render({ ...base, locale } as never);
    expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
    expect(pdf.length).toBeGreaterThan(1000);
  });

  it("renders without locale, with only an end date, and without period or duration", async () => {
    const full = await renderer.render(base as never);
    const endOnly = await renderer.render({ ...base, startedAt: null } as never);
    const none = await renderer.render({ ...base, startedAt: null, endedAt: null, durationMinutes: 0 } as never);
    for (const pdf of [full, endOnly, none]) expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
    expect(none.length).not.toBe(full.length);
  });

  it.each([30, 60, 150])("renders a %i minute duration", async (durationMinutes) => {
    const pdf = await renderer.render({ ...base, durationMinutes } as never);
    expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
  });
});
