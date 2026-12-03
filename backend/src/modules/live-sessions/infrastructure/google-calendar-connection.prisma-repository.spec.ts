import { GoogleCalendarConnectionPrismaRepository } from "./google-calendar-connection.prisma-repository";

const encryptSecret = jest.fn((v: string) => `enc(${v})`);
const decryptSecret = jest.fn((v: string) => v.replace(/^enc\((.*)\)$/, "$1"));
jest.mock("@shared/crypto/secrets-cipher", () => ({
  encryptSecret: (v: string) => encryptSecret(v),
  decryptSecret: (v: string) => decryptSecret(v),
}));

describe("GoogleCalendarConnectionPrismaRepository", () => {
  const delegate = { findUnique: jest.fn(), upsert: jest.fn(), deleteMany: jest.fn() };
  const repo = new GoogleCalendarConnectionPrismaRepository({
    tenantGoogleCalendarConnection: delegate,
  } as never);
  beforeEach(() => jest.clearAllMocks());

  it("find filtre par tenant et déchiffre le refresh token", async () => {
    delegate.findUnique.mockResolvedValue({
      tenantId: "t1",
      accountEmail: "a@x.com",
      calendarId: "primary",
      encryptedRefreshToken: "enc(rt)",
      connectedById: "u1",
    });
    expect(await repo.find("t1")).toEqual({
      tenantId: "t1",
      accountEmail: "a@x.com",
      calendarId: "primary",
      refreshToken: "rt",
      connectedById: "u1",
    });
    expect(delegate.findUnique).toHaveBeenCalledWith({ where: { tenantId: "t1" } });
  });

  it("find renvoie null sans connexion", async () => {
    delegate.findUnique.mockResolvedValue(null);
    expect(await repo.find("t2")).toBeNull();
    expect(decryptSecret).not.toHaveBeenCalled();
  });

  it("upsert chiffre le token, scope par tenant et défaut calendrier primary", async () => {
    await repo.upsert({
      tenantId: "t1",
      accountEmail: null,
      refreshToken: "rt",
      connectedById: "u1",
    });
    const values = {
      accountEmail: null,
      calendarId: "primary",
      encryptedRefreshToken: "enc(rt)",
      connectedById: "u1",
    };
    expect(delegate.upsert).toHaveBeenCalledWith({
      where: { tenantId: "t1" },
      create: { tenantId: "t1", ...values },
      update: values,
    });
    expect(JSON.stringify(delegate.upsert.mock.calls[0][0])).not.toContain('"rt"');
  });

  it("upsert respecte un calendarId explicite", async () => {
    await repo.upsert({
      tenantId: "t1",
      accountEmail: "a@x.com",
      calendarId: "cal-9",
      refreshToken: "rt",
      connectedById: null,
    });
    expect(delegate.upsert.mock.calls[0][0].update.calendarId).toBe("cal-9");
  });

  it("delete renvoie vrai seulement si une ligne a été supprimée", async () => {
    delegate.deleteMany.mockResolvedValueOnce({ count: 1 });
    expect(await repo.delete("t1")).toBe(true);
    expect(delegate.deleteMany).toHaveBeenCalledWith({ where: { tenantId: "t1" } });
    delegate.deleteMany.mockResolvedValueOnce({ count: 0 });
    expect(await repo.delete("t1")).toBe(false);
  });
});
