import { describe, expect, it } from "vitest";

import { initials, isLongText, learnItems, learningPoints, toggleAll, toggleOne } from "./landing";

describe("learnItems", () => {
  it("dédoublonne, ignore les titres vides et limite", () => {
    const modules = [{ title: " A " }, { title: "a" }, { title: "" }, { title: "B" }, { title: "C" }];
    expect(learnItems(modules, 2)).toEqual(["A", "B"]);
    expect(learnItems(modules)).toEqual(["A", "B", "C"]);
  });
});

describe("toggleAll / toggleOne", () => {
  it("développe tout puis réduit tout", () => {
    const all = toggleAll(new Set([1]), 3);
    expect([...all]).toEqual([0, 1, 2]);
    expect(toggleAll(all, 3).size).toBe(0);
  });
  it("bascule un module sans muter l'original", () => {
    const base = new Set([0]);
    expect([...toggleOne(base, 2)]).toEqual([0, 2]);
    expect(toggleOne(base, 0).size).toBe(0);
    expect(base.size).toBe(1);
  });
});

describe("isLongText / initials", () => {
  it("détecte les textes longs", () => {
    expect(isLongText("court")).toBe(false);
    expect(isLongText("x".repeat(500))).toBe(true);
    expect(isLongText("a\n".repeat(8))).toBe(true);
  });
  it("calcule des initiales", () => {
    expect(initials("Awa Diop")).toBe("AD");
    expect(initials("marie claire dupont")).toBe("MD");
    expect(initials("Platon")).toBe("P");
    expect(initials("  ")).toBe("");
  });
});

describe("learningPoints", () => {
  const modules = [{ title: "Module 1" }, { title: "Module 2" }];
  it("utilise les objectifs quand ils existent (nettoyés, dédoublonnés)", () => {
    expect(learningPoints([" Savoir A ", "savoir a", "", "Savoir B"], modules)).toEqual(["Savoir A", "Savoir B"]);
  });
  it("se replie sur les titres de modules sinon", () => {
    expect(learningPoints(undefined, modules)).toEqual(["Module 1", "Module 2"]);
    expect(learningPoints(["  "], modules)).toEqual(["Module 1", "Module 2"]);
  });
});
