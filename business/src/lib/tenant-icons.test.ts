import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("./tenant", () => ({
  buildBackendHostHeader: () => "x",
  getResolvedTenantSlug: async () => undefined,
}));

import { iconsForLogo, safeIconUrl } from "./tenant-icons";

describe("icônes d'onglet de l'entreprise", () => {
  it("reprend le logo https ou localhost, rien d'autre", () => {
    expect(safeIconUrl("https://api.x.test/v1/assets/logos/a.png")).toBe(
      "https://api.x.test/v1/assets/logos/a.png",
    );
    expect(safeIconUrl("http://localhost:3001/v1/assets/logos/a.png")).toContain("localhost");
    for (const bad of [
      "http://evil.test/a.png",
      "javascript:alert(1)",
      "data:image/png;base64,AA",
      "",
      null,
      3,
    ]) {
      expect(safeIconUrl(bad)).toBeNull();
    }
  });

  it("logo présent : icône et apple-touch = logo ; absent : favicon statique de l'application", () => {
    expect(iconsForLogo("https://api.x.test/a.png")).toEqual({
      icon: [{ url: "https://api.x.test/a.png" }],
      apple: [{ url: "https://api.x.test/a.png" }],
    });
    expect(JSON.stringify(iconsForLogo(null))).toContain("/favicon.ico");
  });
});
