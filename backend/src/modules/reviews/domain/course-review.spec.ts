import { normalizeComment, publicAuthorName, roundAverage } from "./course-review";

describe("course-review", () => {
  it("roundAverage arrondit à 1 décimale", () => {
    expect(roundAverage(4.26)).toBe(4.3);
    expect(roundAverage(4)).toBe(4);
  });

  it("normalizeComment retire les balises, décode les entités, rogne, vide -> null", () => {
    expect(normalizeComment("  <script>alert(1)</script><b>Super</b> & bien  ")).toBe("Super & bien");
    expect(normalizeComment("a < b")).toBe("a < b");
    expect(normalizeComment("   ")).toBeNull();
    expect(normalizeComment(undefined)).toBeNull();
    expect(normalizeComment(null)).toBeNull();
  });

  it("publicAuthorName : prénom + initiale, jamais le nom complet", () => {
    expect(publicAuthorName("Awa", "diallo")).toBe("Awa D.");
    expect(publicAuthorName(" Awa ", "")).toBe("Awa");
  });
});
