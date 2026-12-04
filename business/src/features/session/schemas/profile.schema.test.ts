import { describe, expect, it } from "vitest";

import { BIO_MAX_LENGTH, profileFormSchema } from "./profile.schema";

describe("profileFormSchema", () => {
  it("accepte une bio et une photo https, ou des champs vides", () => {
    expect(profileFormSchema.safeParse({ bio: "Bonjour", avatarUrl: "https://cdn.x.com/a.png" }).success).toBe(true);
    expect(profileFormSchema.safeParse({ bio: "", avatarUrl: "" }).success).toBe(true);
  });
  it("refuse une bio trop longue", () => {
    expect(profileFormSchema.safeParse({ bio: "a".repeat(BIO_MAX_LENGTH + 1), avatarUrl: "" }).success).toBe(false);
  });
  it("refuse une photo non https (hors localhost)", () => {
    for (const avatarUrl of ["http://x.com/a.png", "javascript:alert(1)", "pas une url"]) {
      expect(profileFormSchema.safeParse({ bio: "", avatarUrl }).success).toBe(false);
    }
    expect(profileFormSchema.safeParse({ bio: "", avatarUrl: "http://localhost:3001/a.png" }).success).toBe(true);
  });
});
