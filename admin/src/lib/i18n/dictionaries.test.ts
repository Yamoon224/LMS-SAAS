import { describe, expect, it } from "vitest";

import { dictionaries } from "./dictionaries";
import { fr } from "./dictionaries/fr";
import { DEFAULT_LOCALE, isLocale, LOCALES, resolveLocale, textDirection } from "./locales";

function leaves(node: unknown, path = ""): { path: string; value: string }[] {
  if (typeof node === "string") return [{ path, value: node }];
  if (node && typeof node === "object") {
    return Object.entries(node).flatMap(([key, value]) =>
      leaves(value, path ? `${path}.${key}` : key),
    );
  }
  return [];
}

const reference = leaves(fr);
const OTHERS = LOCALES.filter((locale) => locale !== "fr");

describe("dictionnaires de l'interface Admin", () => {
  it("couvre les huit langues du cahier des charges", () => {
    expect([...LOCALES].sort()).toEqual(["ar", "en", "es", "fr", "pt", "ru", "tr", "zh"]);
    expect(Object.keys(dictionaries).sort()).toEqual([...LOCALES].sort());
  });

  it("conserve les clés historiques du gabarit initial", () => {
    const paths = reference.map((leaf) => leaf.path);
    expect(paths).toEqual(
      expect.arrayContaining([
        "common.loading",
        "common.error",
        "dashboard.title",
        "dashboard.tenantsSectionTitle",
      ]),
    );
  });

  it.each(OTHERS)("%s : mêmes clés que le français", (locale) => {
    expect(
      leaves(dictionaries[locale])
        .map((leaf) => leaf.path)
        .sort(),
    ).toEqual(reference.map((leaf) => leaf.path).sort());
  });

  it.each(OTHERS)("%s : textes traduits, non vides, sans espace superflu", (locale) => {
    const frByPath = new Map(reference.map((leaf) => [leaf.path, leaf.value]));
    const entries = leaves(dictionaries[locale]);
    for (const entry of entries) {
      expect(entry.value.trim()).toBe(entry.value);
      expect(entry.value.length).toBeGreaterThan(0);
    }
    const translated = entries.filter((entry) => entry.value !== frByPath.get(entry.path));
    // Quelques libellés restent identiques selon la langue (ex. « Plateforme »/« Platform ») : 80 % au moins diffèrent.
    expect(translated.length / entries.length).toBeGreaterThan(0.8);
  });
});

describe("locales", () => {
  it("l'arabe est écrit de droite à gauche, les autres de gauche à droite", () => {
    expect(textDirection("ar")).toBe("rtl");
    for (const locale of LOCALES.filter((entry) => entry !== "ar"))
      expect(textDirection(locale)).toBe("ltr");
  });

  it("une valeur inconnue retombe sur le français", () => {
    expect(resolveLocale("de")).toBe(DEFAULT_LOCALE);
    expect(resolveLocale(undefined)).toBe(DEFAULT_LOCALE);
    expect(resolveLocale("ar")).toBe("ar");
    expect(isLocale("zh")).toBe(true);
    expect(isLocale("xx")).toBe(false);
  });
});
