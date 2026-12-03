import { WebhookEventLogPrismaRepository } from "./webhook-event-log.prisma-repository";

describe("WebhookEventLogPrismaRepository", () => {
  const webhookEvent = { create: jest.fn(), findUnique: jest.fn(), findMany: jest.fn(), updateMany: jest.fn() };
  const repo = new WebhookEventLogPrismaRepository({ webhookEvent } as never);
  beforeEach(() => jest.resetAllMocks());

  it("record normalise la référence absente en null", async () => {
    await repo.record("PAYSTACK", "ERROR" as never);
    await repo.record("PAYSTACK", "OK" as never, "ref");
    expect(webhookEvent.create).toHaveBeenNthCalledWith(1, { data: { providerCode: "PAYSTACK", outcome: "ERROR", providerReference: null } });
    expect(webhookEvent.create).toHaveBeenNthCalledWith(2, { data: { providerCode: "PAYSTACK", outcome: "OK", providerReference: "ref" } });
  });

  it("findById", async () => {
    webhookEvent.findUnique.mockResolvedValue({ id: "w" });
    expect(await repo.findById("w")).toEqual({ id: "w" });
    expect(webhookEvent.findUnique).toHaveBeenCalledWith({ where: { id: "w" } });
  });

  it("listUnresolvedFailures ne retient que les échecs non résolus, récents d'abord", async () => {
    webhookEvent.findMany.mockResolvedValue([{ id: "w" }]);
    expect(await repo.listUnresolvedFailures(10)).toEqual([{ id: "w" }]);
    expect(webhookEvent.findMany).toHaveBeenCalledWith({
      where: { outcome: { in: ["ERROR", "UNKNOWN_REFERENCE"] }, resolvedAt: null },
      orderBy: { receivedAt: "desc" },
      take: 10,
    });
  });

  it("markResolved est idempotent (resolvedAt null seulement)", async () => {
    await repo.markResolved("w");
    const arg = webhookEvent.updateMany.mock.calls[0][0];
    expect(arg.where).toEqual({ id: "w", resolvedAt: null });
    expect(arg.data.resolvedAt).toBeInstanceOf(Date);
  });
});
