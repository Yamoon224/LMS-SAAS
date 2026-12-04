import { BIO_MAX_LENGTH, InvalidProfileFieldError, normalizeAvatarUrl, normalizeBio } from "./profile-fields";

describe("normalizeBio", () => {
  it("retire les espaces de bord", () => expect(normalizeBio("  Bonjour  ")).toBe("Bonjour"));
  it("une bio vide efface la valeur", () => expect(normalizeBio("   ")).toBeNull());
  it("accepte exactement la longueur maximale", () => expect(normalizeBio("a".repeat(BIO_MAX_LENGTH))).toHaveLength(BIO_MAX_LENGTH));
  it("refuse au-delà de la longueur maximale", () => {
    expect(() => normalizeBio("a".repeat(BIO_MAX_LENGTH + 1))).toThrow(InvalidProfileFieldError);
  });
});

describe("normalizeAvatarUrl", () => {
  it("accepte une URL https", () => expect(normalizeAvatarUrl(" https://cdn.x.com/a.png ")).toBe("https://cdn.x.com/a.png"));
  it("tolère http pour localhost (stockage de développement)", () => {
    expect(normalizeAvatarUrl("http://localhost:3001/v1/assets/logos/a.png")).toContain("localhost");
  });
  it("vide => null", () => expect(normalizeAvatarUrl("")).toBeNull());
  it.each([
    "http://cdn.x.com/a.png",
    "javascript:alert(1)",
    "data:image/png;base64,AAAA",
    "/uploads/a.png",
    "//evil.com/a.png",
    "http://evil.com/a.png",
    String.raw`/\evil.com/a.png`,
    "https://user:pw@cdn.x.com/a.png",
    "pas une url",
    "https://" + "a".repeat(601),
  ])("refuse %s", (value) => {
    expect(() => normalizeAvatarUrl(value)).toThrow(InvalidProfileFieldError);
  });
});
