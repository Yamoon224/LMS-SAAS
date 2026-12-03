import { OAUTH_STATE_TTL_MS, HmacOAuthStateSigner } from "./hmac-oauth-state-signer";

describe("HmacOAuthStateSigner", () => {
  const signer = new HmacOAuthStateSigner();
  const now = new Date("2026-06-01T10:00:00Z");
  const original = process.env.SECRETS_ENCRYPTION_KEY;

  beforeEach(() => {
    process.env.SECRETS_ENCRYPTION_KEY = "test-secret-key";
  });
  afterAll(() => {
    if (original === undefined) delete process.env.SECRETS_ENCRYPTION_KEY;
    else process.env.SECRETS_ENCRYPTION_KEY = original;
  });

  it("signe puis vérifie : retrouve tenant et utilisateur", () => {
    const state = signer.sign({ tenantId: "t1", userId: "u1" }, now);
    expect(state.split(".")).toHaveLength(2);
    expect(signer.verify(state, now)).toEqual({ tenantId: "t1", userId: "u1" });
  });

  it("expire après la durée de validité", () => {
    const state = signer.sign({ tenantId: "t1", userId: "u1" }, now);
    expect(signer.verify(state, new Date(now.getTime() + OAUTH_STATE_TTL_MS))).not.toBeNull();
    expect(signer.verify(state, new Date(now.getTime() + OAUTH_STATE_TTL_MS + 1))).toBeNull();
  });

  it("rejette une charge falsifiée (autre tenant)", () => {
    const state = signer.sign({ tenantId: "t1", userId: "u1" }, now);
    const [, sig] = state.split(".");
    const forged = Buffer.from(
      JSON.stringify({ t: "t2", u: "u1", e: now.getTime() + 1000 }),
    ).toString("base64url");
    expect(signer.verify(`${forged}.${sig}`, now)).toBeNull();
  });

  it("rejette une signature de longueur différente ou erronée", () => {
    const state = signer.sign({ tenantId: "t1", userId: "u1" }, now);
    const [body, sig] = state.split(".");
    expect(signer.verify(`${body}.${sig}x`, now)).toBeNull();
    expect(signer.verify(`${body}.${"A".repeat(sig!.length)}`, now)).toBeNull();
  });

  it("rejette les formats mal formés", () => {
    expect(signer.verify("", now)).toBeNull();
    expect(signer.verify("seulement", now)).toBeNull();
    expect(signer.verify("a.b.c", now)).toBeNull();
    expect(signer.verify(".sig", now)).toBeNull();
  });

  it("rejette une charge correctement signée mais invalide", () => {
    const mac = (body: string) =>
      // réutilise le signer : une charge non conforme est signée via la clé du process
      (signer as unknown as { mac(b: string): string }).mac(body);
    const badShape = Buffer.from(JSON.stringify({ t: 1, u: "u", e: 1 })).toString("base64url");
    expect(signer.verify(`${badShape}.${mac(badShape)}`, now)).toBeNull();
    const notJson = Buffer.from("pas du json").toString("base64url");
    expect(signer.verify(`${notJson}.${mac(notJson)}`, now)).toBeNull();
  });

  it("rejette un state signé avec une autre clé", () => {
    const state = signer.sign({ tenantId: "t1", userId: "u1" }, now);
    process.env.SECRETS_ENCRYPTION_KEY = "autre-cle";
    expect(signer.verify(state, now)).toBeNull();
  });

  it("refuse de signer sans clé secrète", () => {
    delete process.env.SECRETS_ENCRYPTION_KEY;
    expect(() => signer.sign({ tenantId: "t", userId: "u" }, now)).toThrow(/SECRETS_ENCRYPTION_KEY/);
  });
});
