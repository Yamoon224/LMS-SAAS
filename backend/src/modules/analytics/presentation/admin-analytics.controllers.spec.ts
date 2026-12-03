import { PERMISSIONS_KEY } from "@shared/decorators";

import { AdminAiConsumptionController } from "./admin-ai-consumption.controller";
import { AdminAlertsController } from "./admin-alerts.controller";
import { AdminAnalyticsController } from "./admin-analytics.controller";
import { AdminOfflineSalesController } from "./admin-offline-sales.controller";
import { AdminHealthController } from "./admin-health.controller";
import { AdminSupervisionController } from "./admin-supervision.controller";
import { AdminTenantOverviewController } from "./admin-tenant-overview.controller";
import { BusinessAnalyticsController } from "./business-analytics.controller";

const perm = (proto: object, method: string) => Reflect.getMetadata(PERMISSIONS_KEY, (proto as never)[method]);
const startOfMonth = () => {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), 1);
};

describe("AdminAnalyticsController", () => {
  const uc = { execute: jest.fn().mockResolvedValue({ mrr: 1 }) };
  const trendsUc = { execute: jest.fn().mockResolvedValue({ series: [] }) };
  const ctrl = new AdminAnalyticsController(uc as never, trendsUc as never);
  beforeEach(() => {
    uc.execute.mockClear();
    trendsUc.execute.mockClear();
  });

  it("trends : plage fournie", async () => {
    expect(await ctrl.trends({ from: "2025-01-01", to: "2025-06-01" } as never)).toEqual({ series: [] });
    expect(trendsUc.execute).toHaveBeenCalledWith({ from: new Date("2025-01-01"), to: new Date("2025-06-01") });
  });

  it("trends : défaut = 6 derniers mois, mois courant compris", async () => {
    await ctrl.trends({} as never);
    const { from, to } = trendsUc.execute.mock.calls[0][0];
    expect(from).toEqual(new Date(to.getFullYear(), to.getMonth() - 5, 1));
  });

  it("trends exige analytics.view", () => {
    expect(perm(AdminAnalyticsController.prototype, "trends")).toEqual(["analytics.view"]);
  });

  it("utilise la plage fournie", async () => {
    const res = await ctrl.dashboard({ from: "2025-01-01", to: "2025-02-01" } as never);
    expect(uc.execute).toHaveBeenCalledWith({ from: new Date("2025-01-01"), to: new Date("2025-02-01") });
    expect(res).toEqual({ mrr: 1 });
  });

  it("par défaut : début du mois courant jusqu'à maintenant", async () => {
    await ctrl.dashboard({} as never);
    const arg = uc.execute.mock.calls[0][0];
    expect(arg.from).toEqual(startOfMonth());
    expect(Math.abs(arg.to.getTime() - Date.now())).toBeLessThan(5000);
  });

  it("propage les erreurs", async () => {
    uc.execute.mockRejectedValueOnce(new Error("boom"));
    await expect(ctrl.dashboard({} as never)).rejects.toThrow("boom");
  });

  it("exige analytics.view", () => {
    expect(perm(AdminAnalyticsController.prototype, "dashboard")).toEqual(["analytics.view"]);
  });
});

describe("AdminAiConsumptionController", () => {
  const uc = { execute: jest.fn().mockResolvedValue([]) };
  const ctrl = new AdminAiConsumptionController(uc as never);

  it("délègue avec la plage fournie", async () => {
    await ctrl.aiConsumption({ from: "2025-03-01", to: "2025-03-31" } as never);
    expect(uc.execute).toHaveBeenCalledWith({ from: new Date("2025-03-01"), to: new Date("2025-03-31") });
  });

  it("par défaut : mois courant", async () => {
    uc.execute.mockClear();
    await ctrl.aiConsumption({} as never);
    expect(uc.execute.mock.calls[0][0].from).toEqual(startOfMonth());
  });

  it("exige analytics.view", () => {
    expect(perm(AdminAiConsumptionController.prototype, "aiConsumption")).toEqual(["analytics.view"]);
  });
});

describe("AdminAlertsController / AdminHealthController", () => {
  it("alerts délègue et exige analytics.view", async () => {
    const uc = { execute: jest.fn().mockResolvedValue([{ type: "x" }]) };
    await expect(new AdminAlertsController(uc as never).alerts()).resolves.toEqual([{ type: "x" }]);
    expect(perm(AdminAlertsController.prototype, "alerts")).toEqual(["analytics.view"]);
  });

  it("health délègue et exige analytics.view", async () => {
    const uc = { execute: jest.fn().mockResolvedValue({ ok: true }) };
    await expect(new AdminHealthController(uc as never).health()).resolves.toEqual({ ok: true });
    expect(uc.execute).toHaveBeenCalledWith();
    expect(perm(AdminHealthController.prototype, "health")).toEqual(["analytics.view"]);
  });
});

describe("AdminSupervisionController", () => {
  const repo = {
    listCourses: jest.fn().mockResolvedValue("c"),
    listLearners: jest.fn().mockResolvedValue("l"),
    listCertificates: jest.fn().mockResolvedValue("ce"),
    listTransactions: jest.fn().mockResolvedValue("t"),
  };
  const ctrl = new AdminSupervisionController(repo as never);

  it("délègue au dépôt avec le filtre tenantId", async () => {
    const q = { tenantId: "t1" } as never;
    expect(await ctrl.courses(q)).toBe("c");
    expect(await ctrl.learners(q)).toBe("l");
    expect(await ctrl.certificates(q)).toBe("ce");
    expect(await ctrl.transactions(q)).toBe("t");
    for (const fn of Object.values(repo)) expect(fn).toHaveBeenCalledWith({ tenantId: "t1" });
  });

  it("permissions : transactions exige wallet.view-all, le reste analytics.view", () => {
    const p = AdminSupervisionController.prototype;
    expect(perm(p, "courses")).toEqual(["analytics.view"]);
    expect(perm(p, "learners")).toEqual(["analytics.view"]);
    expect(perm(p, "certificates")).toEqual(["analytics.view"]);
    expect(perm(p, "transactions")).toEqual(["wallet.view-all"]);
  });
});

describe("AdminTenantOverviewController", () => {
  const uc = {
    overview: jest.fn().mockResolvedValue("o"),
    users: jest.fn().mockResolvedValue("u"),
    invitations: jest.fn(),
    finances: jest.fn().mockResolvedValue("f"),
    audit: jest.fn().mockResolvedValue("a"),
  };
  const ctrl = new AdminTenantOverviewController(uc as never);

  it("délègue chaque onglet avec l'id", async () => {
    expect(await ctrl.overview("t1")).toBe("o");
    expect(await ctrl.users("t1")).toBe("u");
    uc.invitations.mockResolvedValue("i");
    expect(await ctrl.invitations("t1")).toBe("i");
    expect(uc.invitations).toHaveBeenCalledWith("t1");
    expect(await ctrl.finances("t1")).toBe("f");
    expect(await ctrl.audit("t1")).toBe("a");
    for (const fn of Object.values(uc)) expect(fn).toHaveBeenCalledWith("t1");
  });

  it("permissions par onglet", () => {
    const p = AdminTenantOverviewController.prototype;
    expect(perm(p, "overview")).toEqual(["tenants.read"]);
    expect(perm(p, "users")).toEqual(["tenants.read"]);
    expect(perm(p, "invitations")).toEqual(["tenants.read"]);
    expect(perm(p, "finances")).toEqual(["wallet.view-all"]);
    expect(perm(p, "audit")).toEqual(["audit.view"]);
  });
});

describe("BusinessAnalyticsController", () => {
  const dash = { execute: jest.fn().mockResolvedValue("d") };
  const report = { execute: jest.fn().mockResolvedValue("r") };
  const ctrl = new BusinessAnalyticsController(dash as never, report as never);

  it("dashboard : tenant + plage", async () => {
    expect(await ctrl.dashboard("t1", { from: "2025-01-01", to: "2025-01-31" } as never)).toBe("d");
    expect(dash.execute).toHaveBeenCalledWith("t1", { from: new Date("2025-01-01"), to: new Date("2025-01-31") });
  });

  it("dashboard : plage par défaut", async () => {
    dash.execute.mockClear();
    await ctrl.dashboard("t1", {} as never);
    expect(dash.execute.mock.calls[0][1].from).toEqual(startOfMonth());
  });

  it("courseReport : tenant + courseId", async () => {
    expect(await ctrl.courseReport("t1", "c1")).toBe("r");
    expect(report.execute).toHaveBeenCalledWith("t1", "c1");
  });

  it("exige analytics.view", () => {
    expect(perm(BusinessAnalyticsController.prototype, "dashboard")).toEqual(["analytics.view"]);
    expect(perm(BusinessAnalyticsController.prototype, "courseReport")).toEqual(["analytics.view"]);
  });
});

describe("AdminOfflineSalesController", () => {
  const uc = { execute: jest.fn().mockResolvedValue(["row"]) };
  const ctrl = new AdminOfflineSalesController(uc as never);
  const DAY = 24 * 60 * 60 * 1000;

  it("transmet plage, tenant et statut", async () => {
    const res = await ctrl.register({ from: "2025-01-01", to: "2025-02-01", tenantId: "t1", status: "PENDING" } as never);
    expect(res).toEqual(["row"]);
    expect(uc.execute).toHaveBeenCalledWith({
      from: new Date("2025-01-01"), to: new Date("2025-02-01"), tenantId: "t1", status: "PENDING",
    });
  });

  it("défaut : 30 jours avant la date de fin", async () => {
    uc.execute.mockClear();
    await ctrl.register({ to: "2025-03-31" } as never);
    const arg = uc.execute.mock.calls[0][0];
    expect(arg.to).toEqual(new Date("2025-03-31"));
    expect(arg.from.getTime()).toBe(new Date("2025-03-31").getTime() - 30 * DAY);
    expect(arg.tenantId).toBeUndefined();
    await ctrl.register({} as never);
    expect(Math.abs(uc.execute.mock.calls[1][0].to.getTime() - Date.now())).toBeLessThan(5000);
  });

  it("exige wallet.view-all", () => {
    expect(perm(AdminOfflineSalesController.prototype, "register")).toEqual(["wallet.view-all"]);
  });
});
