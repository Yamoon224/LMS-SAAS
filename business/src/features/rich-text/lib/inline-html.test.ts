import { describe, expect, it } from "vitest";

import { unwrapInlineHtml, wrapInlineHtml } from "./inline-html";

describe("unwrapInlineHtml", () => {
  it("retire l'enveloppe de paragraphe et garde la mise en forme en ligne", () => {
    expect(unwrapInlineHtml("<p>Un <strong>mot</strong></p>")).toBe("Un <strong>mot</strong>");
  });

  it("aplatit plusieurs paragraphes", () => {
    expect(unwrapInlineHtml("<p>a</p><p>b</p>")).toBe("a b");
  });

  it("laisse un texte brut intact", () => {
    expect(unwrapInlineHtml("Paris")).toBe("Paris");
  });
});

describe("wrapInlineHtml", () => {
  it("replace le contenu dans un paragraphe, vide reste vide", () => {
    expect(wrapInlineHtml("<em>a</em>")).toBe("<p><em>a</em></p>");
    expect(wrapInlineHtml("  ")).toBe("");
  });
});
