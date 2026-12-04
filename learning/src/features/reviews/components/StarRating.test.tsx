// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StarRating } from "./StarRating";

import { I18nProvider } from "@/lib/i18n/client";

describe("StarRating", () => {
  it("expose un texte alternatif « 4,5 sur 5 » (fr)", () => {
    render(
      <I18nProvider locale="fr">
        <StarRating value={4.5} count={12} />
      </I18nProvider>,
    );
    expect(screen.getByRole("img", { name: "4,5 sur 5" })).toBeTruthy();
  });

  it("borne la note entre 0 et 5 et ignore les valeurs non finies", () => {
    render(
      <I18nProvider locale="en">
        <StarRating value={9} />
        <StarRating value={Number.NaN} />
      </I18nProvider>,
    );
    expect(screen.getByRole("img", { name: "5 out of 5" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "0 out of 5" })).toBeTruthy();
  });
});
