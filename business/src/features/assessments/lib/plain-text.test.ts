import { describe, expect, it } from "vitest";

import { htmlToPlainText } from "./plain-text";

describe("htmlToPlainText", () => {
  it("retire les balises d'un paragraphe", () => {
    expect(htmlToPlainText("<p>Quelle est la meilleure preuve ?</p>")).toBe(
      "Quelle est la meilleure preuve ?",
    );
  });

  it("conserve les sauts de ligne entre paragraphes et décode les entités", () => {
    expect(htmlToPlainText("<p>A &amp; B</p><p>C &lt; D</p>")).toBe("A & B\nC < D");
  });

  it("laisse intact un texte brut", () => {
    expect(htmlToPlainText("Simple texte")).toBe("Simple texte");
  });
});
