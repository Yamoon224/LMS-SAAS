import { describe, expect, it } from "vitest";

import { fmt } from "./format";

describe("fmt", () => {
  it("remplace les variables nommées, plusieurs fois si besoin", () => {
    expect(fmt("{a} sur {b} ({a})", { a: 1, b: "x" })).toBe("1 sur x (1)");
  });

  it("laisse intact un nom inconnu", () => {
    expect(fmt("Bonjour {nom}", {})).toBe("Bonjour {nom}");
  });
});
