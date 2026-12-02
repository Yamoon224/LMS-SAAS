import { describe, expect, it } from "vitest";

import { CURRENCY_OPTIONS } from "./currencies";
import { filterOptions } from "./searchable-options";

describe("CURRENCY_OPTIONS", () => {
  it("contient le franc CFA par défaut et des codes ISO uniques", () => {
    expect(CURRENCY_OPTIONS.some((option) => option.value === "XOF")).toBe(true);
    const codes = CURRENCY_OPTIONS.map((option) => option.value);
    expect(new Set(codes).size).toBe(codes.length);
    for (const code of codes) expect(code).toMatch(/^[A-Z]{3}$/);
  });

  it("se recherche par code ou par nom, sans accents ni casse", () => {
    expect(filterOptions(CURRENCY_OPTIONS, "xof").map((o) => o.value)).toContain("XOF");
    expect(filterOptions(CURRENCY_OPTIONS, "algerien").map((o) => o.value)).toEqual(["DZD"]);
    expect(filterOptions(CURRENCY_OPTIONS, "FRANC CFA").map((o) => o.value)).toEqual([
      "XOF",
      "XAF",
    ]);
    expect(filterOptions(CURRENCY_OPTIONS, "euro").map((o) => o.value)).toContain("EUR");
  });
});
