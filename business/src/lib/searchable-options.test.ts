import { describe, expect, it } from "vitest";

import { filterOptions, normalizeSearch } from "./searchable-options";

const OPTIONS = [
  { value: "beginner", label: "Débutant" },
  { value: "intermediate", label: "Intermédiaire" },
  { value: "advanced", label: "Avancé" },
  { value: "fr", label: "Français (fr)", keywords: "french" },
];

describe("normalizeSearch", () => {
  it("retire la casse et les accents", () => {
    expect(normalizeSearch("  DÉBUTANT ")).toBe("debutant");
    expect(normalizeSearch("Français")).toBe("francais");
  });
});

describe("filterOptions", () => {
  it("renvoie toutes les options pour une recherche vide", () => {
    expect(filterOptions(OPTIONS, "")).toHaveLength(4);
    expect(filterOptions(OPTIONS, "   ")).toHaveLength(4);
  });

  it("ignore la casse et les accents", () => {
    expect(filterOptions(OPTIONS, "debut").map((o) => o.value)).toEqual(["beginner"]);
    expect(filterOptions(OPTIONS, "AVANCE").map((o) => o.value)).toEqual(["advanced"]);
    expect(filterOptions(OPTIONS, "intermed").map((o) => o.value)).toEqual(["intermediate"]);
  });

  it("cherche aussi dans la valeur et les mots-clés", () => {
    expect(filterOptions(OPTIONS, "beginner").map((o) => o.value)).toEqual(["beginner"]);
    expect(filterOptions(OPTIONS, "french").map((o) => o.value)).toEqual(["fr"]);
  });

  it("renvoie une liste vide quand rien ne correspond", () => {
    expect(filterOptions(OPTIONS, "zzz")).toEqual([]);
  });
});
