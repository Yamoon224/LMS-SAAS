import { describe, expect, it } from "vitest";

import { BRAND_ICON_PATH, STATIC_ICONS, brandIconSvg, tenantIcons } from "./brand-icon";

describe("brandIconSvg", () => {
  it("utilise la couleur de l'entreprise et un pictogramme blanc sur fond sombre", () => {
    const svg = brandIconSvg("#1D4ED8");
    expect(svg).toContain("rgb(29,78,216)");
    expect(svg).toContain('fill="#ffffff"');
  });

  it("passe en pictogramme sombre sur une couleur très claire", () => {
    expect(brandIconSvg("#FDE68A")).toContain('fill="#0f172a"');
  });

  it("accepte la forme courte et refuse une couleur invalide ou injectée", () => {
    expect(brandIconSvg("#fff")).toContain("rgb(255,255,255)");
    expect(brandIconSvg("rouge")).toBeNull();
    expect(brandIconSvg('"/><script>')).toBeNull();
    expect(brandIconSvg(null)).toBeNull();
  });
});

describe("tenantIcons", () => {
  it("préfère le logo, sinon l'icône générée, sinon le favicon statique", () => {
    expect(
      tenantIcons({ logoUrl: "https://api.x.test/v1/assets/logos/a.png", primaryColor: "#1D4ED8" }),
    ).toEqual({
      icon: [{ url: "https://api.x.test/v1/assets/logos/a.png" }],
      apple: [{ url: "https://api.x.test/v1/assets/logos/a.png" }],
    });
    expect(tenantIcons({ logoUrl: null, primaryColor: "#1D4ED8" })).toEqual({
      icon: [{ url: BRAND_ICON_PATH, type: "image/svg+xml" }],
    });
    expect(tenantIcons({ logoUrl: null, primaryColor: null })).toBe(STATIC_ICONS);
  });
});
