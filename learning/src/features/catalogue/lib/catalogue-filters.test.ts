import { describe, expect, it } from "vitest";

import {
  catalogueHref,
  toggleValue,
  filtersToApiQuery,
  hasActiveFilters,
  parseCatalogueFilters,
} from "./catalogue-filters";

describe("parseCatalogueFilters", () => {
  it("accepte plusieurs catégories (formulaire sans JavaScript) : la première est retenue", () => {
    const { filters, invalid } = parseCatalogueFilters({ category: ["Tech", "Design"] });
    expect(invalid).toBe(false);
    expect(filters.category).toBe("Tech");
  });

  it("gratuit + payant cochés ensemble = pas de filtre de prix", () => {
    const both = parseCatalogueFilters({ price: ["free", "paid"] });
    expect(both.invalid).toBe(false);
    expect(both.filters.price).toBeUndefined();
    expect(parseCatalogueFilters({ price: ["paid", "paid"] }).filters.price).toBe("paid");
    expect(parseCatalogueFilters({ price: ["free"] }).filters.price).toBe("free");
  });

  it("limite le nombre de valeurs répétées", () => {
    expect(parseCatalogueFilters({ category: Array.from({ length: 11 }, (_, i) => `c${i}`) }).invalid).toBe(true);
    expect(parseCatalogueFilters({ price: Array(11).fill("free") }).invalid).toBe(true);
  });

  it("applique les valeurs par défaut", () => {
    const { filters, invalid } = parseCatalogueFilters({});
    expect(filters).toMatchObject({ sort: "recent", page: 1 });
    expect(invalid).toBe(false);
    expect(hasActiveFilters(filters)).toBe(false);
  });

  it("lit tous les filtres valides", () => {
    const { filters, invalid } = parseCatalogueFilters({
      q: " python ",
      category: "Tech",
      language: "EN",
      level: "beginner",
      price: "paid",
      minPrice: "1000",
      maxPrice: "5000",
      sort: "price_asc",
      page: "3",
    });
    expect(invalid).toBe(false);
    expect(filters).toEqual({
      q: "python",
      category: "Tech",
      language: ["en"],
      level: ["BEGINNER"],
      price: "paid",
      minPrice: 1000,
      maxPrice: 5000,
      sort: "price_asc",
      page: 3,
    });
  });

  it.each([
    [{ sort: "created_at" }],
    [{ price: "cheap" }],
    [{ language: "klingon!" }],
    [{ level: "<b>" }],
    [{ page: "0" }],
    [{ page: "abc" }],
    [{ minPrice: "-5" }],
    [{ category: ["a", "x".repeat(101)] }],
    [{ price: ["free", "cheap"] }],
    [{ q: "x".repeat(101) }],
    [{ minPrice: "10", maxPrice: "5" }],
  ])("écarte une valeur hors liste blanche et le signale : %j", (params) => {
    const { filters, invalid } = parseCatalogueFilters(params);
    expect(invalid).toBe(true);
    expect(filters.sort).toBe("recent");
    expect(filters.page).toBe(1);
  });

  it("lit niveau et langue multi-valeurs (virgules ou paramètre répété)", () => {
    const { filters, invalid } = parseCatalogueFilters({ level: ["beginner", "advanced,beginner"], language: "fr,EN", sort: "popular" });
    expect(invalid).toBe(false);
    expect(filters.level).toEqual(["BEGINNER", "ADVANCED"]);
    expect(filters.language).toEqual(["fr", "en"]);
    expect(filters.sort).toBe("popular");
    expect(filtersToApiQuery(filters)).toBe("language=fr%2Cen&level=BEGINNER%2CADVANCED&sort=popular&pageSize=12");
    expect(hasActiveFilters(filters)).toBe(true);
  });

  it("accepte le tri par note et écarte une liste invalide", () => {
    expect(parseCatalogueFilters({ sort: "rating" }).filters.sort).toBe("rating");
    expect(parseCatalogueFilters({ level: "A,<b>" }).invalid).toBe(true);
  });

  it("n'envoie jamais une valeur invalide au backend", () => {
    const { filters } = parseCatalogueFilters({ sort: "evil; drop", price: "x", page: "-1", q: "ok" });
    expect(filtersToApiQuery(filters)).toBe("q=ok&pageSize=12");
  });
});

describe("catalogueHref", () => {
  const { filters } = parseCatalogueFilters({ category: "Tech", sort: "title", page: "4" });

  it("omet les valeurs par défaut", () => {
    expect(catalogueHref(parseCatalogueFilters({}).filters)).toBe("/courses");
  });

  it("revient à la page 1 quand un filtre change, pas quand seule la page change", () => {
    expect(catalogueHref(filters, { price: "free" })).toBe("/courses?category=Tech&price=free&sort=title");
    expect(catalogueHref(filters, { page: 5 })).toBe("/courses?category=Tech&sort=title&page=5");
  });

  it("encode les valeurs", () => {
    expect(catalogueHref(parseCatalogueFilters({}).filters, { q: "a&b=c d" })).toBe("/courses?q=a%26b%3Dc+d");
  });

  it("bascule une valeur de niveau ou de langue", () => {
    const base = parseCatalogueFilters({ level: "BEGINNER" }).filters;
    expect(catalogueHref(base, { level: toggleValue(base.level, "ADVANCED") })).toBe("/courses?level=BEGINNER%2CADVANCED");
    expect(catalogueHref(base, { level: toggleValue(base.level, "BEGINNER") })).toBe("/courses");
  });

  it("permet de retirer un filtre", () => {
    expect(catalogueHref(filters, { category: undefined })).toBe("/courses?sort=title");
  });
});
