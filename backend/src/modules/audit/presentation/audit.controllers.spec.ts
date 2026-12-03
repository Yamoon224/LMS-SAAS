import { PERMISSIONS_KEY } from "@shared/decorators";

import { AdminAuditController } from "./admin-audit.controller";
import { BusinessAuditController } from "./business-audit.controller";

const entry = {
  id: "e1",
  tenantId: "t1",
  actorId: "a1",
  action: "x.y",
  objectType: "T",
  objectId: "o1",
  createdAt: new Date("2026-01-01"),
  before: { secret: 1 },
  ipAddress: "1.2.3.4",
};

describe("AdminAuditController", () => {
  const useCase = { execute: jest.fn() };
  const controller = new AdminAuditController(useCase as never);
  beforeEach(() => useCase.execute.mockReset());

  it("exige audit.view", () => {
    expect(Reflect.getMetadata(PERMISSIONS_KEY, AdminAuditController.prototype.list)).toEqual(["audit.view"]);
  });

  it("liste sans filtre tenant, pagination par defaut 50/0, et masque les champs sensibles", async () => {
    useCase.execute.mockResolvedValue({ entries: [entry], total: 1 });
    const res = await controller.list({} as never);
    expect(useCase.execute).toHaveBeenCalledWith(
      { actorId: undefined, objectType: undefined, objectId: undefined, action: undefined, from: undefined, to: undefined },
      { take: 50, skip: 0 },
    );
    expect(useCase.execute.mock.calls[0][0]).not.toHaveProperty("tenantId");
    expect(res).toEqual({
      total: 1,
      entries: [{ id: "e1", tenantId: "t1", actorId: "a1", action: "x.y", objectType: "T", objectId: "o1", createdAt: entry.createdAt }],
    });
  });

  it("convertit les dates et applique la pagination fournie", async () => {
    useCase.execute.mockResolvedValue({ entries: [], total: 0 });
    await controller.list({ actorId: "a", objectType: "T", objectId: "o", action: "x", from: "2026-01-01", to: "2026-02-01", take: 10, skip: 20 } as never);
    expect(useCase.execute).toHaveBeenCalledWith(
      { actorId: "a", objectType: "T", objectId: "o", action: "x", from: new Date("2026-01-01"), to: new Date("2026-02-01") },
      { take: 10, skip: 20 },
    );
  });
});

describe("BusinessAuditController", () => {
  const useCase = { execute: jest.fn() };
  const controller = new BusinessAuditController(useCase as never);
  beforeEach(() => useCase.execute.mockReset());

  it("exige audit.view", () => {
    expect(Reflect.getMetadata(PERMISSIONS_KEY, BusinessAuditController.prototype.list)).toEqual(["audit.view"]);
  });

  it("cantonne au tenant du jeton et ne renvoie pas tenantId", async () => {
    useCase.execute.mockResolvedValue({ entries: [entry], total: 1 });
    const res = await controller.list("t1", {} as never);
    expect(useCase.execute).toHaveBeenCalledWith(expect.objectContaining({ tenantId: "t1" }), { take: 50, skip: 0 });
    expect(res.entries[0]).toEqual({ id: "e1", actorId: "a1", action: "x.y", objectType: "T", objectId: "o1", createdAt: entry.createdAt });
    expect(res.entries[0]).not.toHaveProperty("tenantId");
  });

  it("convertit dates et pagination", async () => {
    useCase.execute.mockResolvedValue({ entries: [], total: 0 });
    await controller.list("t1", { from: "2026-01-01", to: "2026-02-01", take: 5, skip: 5 } as never);
    expect(useCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ tenantId: "t1", from: new Date("2026-01-01"), to: new Date("2026-02-01") }),
      { take: 5, skip: 5 },
    );
  });
});
