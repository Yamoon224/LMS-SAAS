import { ComplianceSettingsPrismaRepository } from "./compliance-settings.prisma-repository";
import { DisabledEInvoiceAdapter } from "./disabled-einvoice.adapter";

describe("ComplianceSettingsPrismaRepository", () => {
  const platformSetting = { findMany: jest.fn(), createMany: jest.fn() };
  const repo = new ComplianceSettingsPrismaRepository({ platformSetting } as never);
  beforeEach(() => jest.resetAllMocks());

  it("listRows ne lit que les clés de conformité", async () => {
    platformSetting.findMany.mockResolvedValue([{ key: "TAX_X", value: "1", effectiveFrom: new Date() }]);
    expect(await repo.listRows()).toHaveLength(1);
    const arg = platformSetting.findMany.mock.calls[0][0];
    expect(arg.where.key.in).toEqual(expect.arrayContaining([expect.any(String)]));
    expect(arg.select).toEqual({ key: true, value: true, effectiveFrom: true });
  });

  it("append crée une ligne versionnée par changement avec l'auteur", async () => {
    const effectiveFrom = new Date("2026-01-01");
    await repo.append([{ key: "TAX_A", value: "1" }, { key: "TAX_B", value: "2" }] as never, effectiveFrom, "u1");
    expect(platformSetting.createMany).toHaveBeenCalledWith({
      data: [
        { key: "TAX_A", value: "1", effectiveFrom, changedByUserId: "u1" },
        { key: "TAX_B", value: "2", effectiveFrom, changedByUserId: "u1" },
      ],
    });
  });
});

describe("DisabledEInvoiceAdapter", () => {
  it("est désactivé et demande de réessayer", async () => {
    const adapter = new DisabledEInvoiceAdapter();
    expect(adapter.isEnabled()).toBe(false);
    expect(await adapter.submit({} as never)).toEqual({ outcome: "RETRY", reason: "Transmission électronique désactivée." });
  });
});
