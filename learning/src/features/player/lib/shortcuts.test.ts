import { describe, expect, it } from "vitest";

import { isEditableTarget, shortcutFor } from "./shortcuts";

const base = { key: "", altKey: true, shiftKey: true, ctrlKey: false, metaKey: false };

describe("shortcutFor", () => {
  it("mappe Alt+Maj+flèches et M", () => {
    expect(shortcutFor({ ...base, key: "ArrowLeft" })).toBe("previous");
    expect(shortcutFor({ ...base, key: "ArrowRight" })).toBe("next");
    expect(shortcutFor({ ...base, key: "M" })).toBe("toggleOutline");
  });
  it("ignore les touches sans Alt+Maj ou avec Ctrl/Meta", () => {
    expect(shortcutFor({ ...base, key: "ArrowRight", altKey: false })).toBeNull();
    expect(shortcutFor({ ...base, key: "ArrowRight", shiftKey: false })).toBeNull();
    expect(shortcutFor({ ...base, key: "ArrowRight", ctrlKey: true })).toBeNull();
    expect(shortcutFor({ ...base, key: "x" })).toBeNull();
  });
});

describe("isEditableTarget", () => {
  it("détecte les champs de saisie", () => {
    expect(isEditableTarget({ tagName: "INPUT" } as unknown as EventTarget)).toBe(true);
    expect(isEditableTarget({ tagName: "DIV", isContentEditable: true } as unknown as EventTarget)).toBe(true);
    expect(isEditableTarget({ tagName: "BUTTON" } as unknown as EventTarget)).toBe(false);
    expect(isEditableTarget(null)).toBe(false);
  });
});
