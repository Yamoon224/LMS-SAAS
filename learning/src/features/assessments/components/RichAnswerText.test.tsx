// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ExplanationHtml, InlineHtml } from "./RichAnswerText";

describe("InlineHtml", () => {
  it("rend le gras, l'italique et le code d'un libellé", () => {
    const { container } = render(
      <InlineHtml html="<strong>Oui</strong> et <em>non</em> <code>x</code>" />,
    );
    expect(container.querySelector("strong")?.textContent).toBe("Oui");
    expect(container.querySelector("em")?.textContent).toBe("non");
    expect(container.querySelector("code")?.textContent).toBe("x");
  });

  it("retire les scripts et gestionnaires d'événements", () => {
    const { container } = render(
      <InlineHtml html={'ok<script>alert(1)</script><img src="x" onerror="alert(1)">'} />,
    );
    expect(container.querySelector("script")).toBeNull();
    expect(container.innerHTML).not.toContain("onerror");
  });

  it("garde un texte brut ancien tel quel et aplatit les paragraphes", () => {
    expect(render(<InlineHtml html="Paris" />).container.textContent).toBe("Paris");
    expect(render(<InlineHtml html="<p>Paris</p>" />).container.querySelector("p")).toBeNull();
  });
});

describe("ExplanationHtml", () => {
  it("rend le HTML assaini", () => {
    const { container } = render(
      <ExplanationHtml html="<p>Voir <strong>le cours</strong></p><script>x</script>" />,
    );
    expect(container.querySelector("strong")?.textContent).toBe("le cours");
    expect(container.querySelector("script")).toBeNull();
  });

  it("conserve les retours à la ligne d'un texte brut ancien", () => {
    const { container } = render(<ExplanationHtml html={"ligne 1\nligne 2"} />);
    expect(container.firstElementChild?.className).toContain("whitespace-pre-line");
  });
});
