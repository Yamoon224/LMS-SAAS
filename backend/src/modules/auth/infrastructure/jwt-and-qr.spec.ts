import { JwtStrategy } from "./jwt.strategy";
import { QrCodeGenerator } from "./qr-code.generator";

describe("JwtStrategy", () => {
  it("validate mappe le payload JWT vers l'utilisateur authentifie", () => {
    const strategy = new JwtStrategy();
    const payload = { sub: "u1", tenantId: "t1", type: "COMPANY_USER", roles: ["R"], permissions: ["p"] };
    expect(strategy.validate(payload as never)).toEqual({
      userId: "u1",
      tenantId: "t1",
      type: "COMPANY_USER",
      roles: ["R"],
      permissions: ["p"],
    });
  });

  it("n'expose pas d'autres champs du jeton", () => {
    const strategy = new JwtStrategy();
    const out = strategy.validate({ sub: "u", tenantId: null, type: "LEARNER", roles: [], permissions: [], iat: 1, exp: 2 } as never);
    expect(Object.keys(out).sort()).toEqual(["permissions", "roles", "tenantId", "type", "userId"]);
  });
});

describe("QrCodeGenerator", () => {
  it("produit une data-URL PNG", async () => {
    const url = await new QrCodeGenerator().toDataUrl("otpauth://totp/Test?secret=ABC");
    expect(url.startsWith("data:image/png;base64,")).toBe(true);
    expect(url.length).toBeGreaterThan(100);
  });
});
