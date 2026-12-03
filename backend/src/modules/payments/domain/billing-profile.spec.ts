import { BILLING_ADDRESS_MAX, normalizeBillingProfile } from "./billing-profile";

describe("normalizeBillingProfile", () => {
  it("accepte un profil vide : tous les champs sont facultatifs", () => {
    expect(normalizeBillingProfile({})).toEqual({
      ok: true,
      profile: { companyName: null, taxId: null, address: null },
    });
  });

  it("nettoie les espaces et efface les champs vides", () => {
    const result = normalizeBillingProfile({
      companyName: "  Acme   SARL ",
      taxId: "  ",
      address: "12 rue\nde la Paix",
    });
    expect(result).toEqual({
      ok: true,
      profile: { companyName: "Acme SARL", taxId: null, address: "12 rue de la Paix" },
    });
  });

  it("accepte un NIF usuel", () => {
    const result = normalizeBillingProfile({ taxId: "CI-1234567 A/B.2" });
    expect(result.ok).toBe(true);
  });

  it.each(["<script>", "NIF;DROP", "-123"])("refuse le NIF invalide %s", (taxId) => {
    expect(normalizeBillingProfile({ taxId })).toMatchObject({ ok: false, field: "taxId" });
  });

  it("refuse une adresse trop longue", () => {
    expect(normalizeBillingProfile({ address: "a".repeat(BILLING_ADDRESS_MAX + 1) })).toMatchObject(
      {
        ok: false,
        field: "address",
      },
    );
  });
});
