import { describe, expect, it } from "vitest";

import { IMAGE_MAX_BYTES, validateImageFile } from "./image-upload";

describe("validateImageFile", () => {
  it("accepte PNG, JPG et WebP dans la limite de taille", () => {
    expect(validateImageFile({ type: "image/png", size: 1024 })).toBeNull();
    expect(validateImageFile({ type: "image/jpeg", size: IMAGE_MAX_BYTES })).toBeNull();
    expect(validateImageFile({ type: "image/webp", size: 10 })).toBeNull();
  });

  it("refuse un format non pris en charge (dont SVG et GIF)", () => {
    expect(validateImageFile({ type: "image/svg+xml", size: 1024 })).toMatch(
      /Format non pris en charge/,
    );
    expect(validateImageFile({ type: "image/gif", size: 1024 })).toMatch(
      /Format non pris en charge/,
    );
    expect(validateImageFile({ type: "application/pdf", size: 1024 })).toMatch(
      /Format non pris en charge/,
    );
  });

  it("refuse un fichier vide ou trop lourd", () => {
    expect(validateImageFile({ type: "image/png", size: 0 })).toMatch(/vide/);
    expect(validateImageFile({ type: "image/png", size: IMAGE_MAX_BYTES + 1 })).toMatch(/5 Mo/);
  });

  it("accepte une limite personnalisée (logo : 2 Mo)", () => {
    const twoMb = 2 * 1024 * 1024;
    expect(validateImageFile({ type: "image/png", size: twoMb }, twoMb)).toBeNull();
    expect(validateImageFile({ type: "image/png", size: twoMb + 1 }, twoMb)).toMatch(/2 Mo/);
  });
});
