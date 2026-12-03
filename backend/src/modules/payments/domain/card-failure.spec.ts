import {
  classifyCardFailure,
  FORGET_CARD_AFTER,
  isSavedCardChargeReference,
  removalReason,
  shouldForgetCard,
} from "./card-failure";

describe("classifyCardFailure", () => {
  it.each([
    "Card expired",
    "Expired card",
    "Lost card, pick up",
    "Stolen card",
    "Invalid card number",
    "Restricted card",
    "Authorization has been revoked",
    "Do not retry",
    "Carte expirée",
  ])("%s est définitif", (reason) => {
    expect(classifyCardFailure(reason)).toBe("PERMANENT");
  });

  it.each(["Insufficient Funds", "Not enough balance", "Fonds insuffisants", "low balance"])(
    "%s est une provision insuffisante",
    (reason) => {
      expect(classifyCardFailure(reason)).toBe("INSUFFICIENT_FUNDS");
    },
  );

  it.each(["Declined", "Do not honor", "Timeout", "", "   ", null, undefined])(
    "%p est passager",
    (reason) => {
      expect(classifyCardFailure(reason)).toBe("TEMPORARY");
    },
  );

  it("l'expiration l'emporte sur la provision", () => {
    expect(classifyCardFailure("Card expired, insufficient funds")).toBe("PERMANENT");
  });
});

describe("shouldForgetCard", () => {
  it("oublie tout de suite une carte inutilisable", () => {
    expect(shouldForgetCard("PERMANENT", 1)).toBe(true);
  });

  it("laisse une chance après une première provision insuffisante, puis oublie", () => {
    expect(shouldForgetCard("INSUFFICIENT_FUNDS", 1)).toBe(false);
    expect(shouldForgetCard("INSUFFICIENT_FUNDS", 2)).toBe(true);
  });

  it("n'oublie une carte sur refus passager qu'au bout de trois échecs", () => {
    expect(shouldForgetCard("TEMPORARY", 2)).toBe(false);
    expect(shouldForgetCard("TEMPORARY", FORGET_CARD_AFTER.TEMPORARY)).toBe(true);
  });
});

describe("removalReason", () => {
  it("distingue carte inutilisable et échecs répétés", () => {
    expect(removalReason("PERMANENT")).toBe("PERMANENT");
    expect(removalReason("INSUFFICIENT_FUNDS")).toBe("REPEATED");
    expect(removalReason("TEMPORARY")).toBe("REPEATED");
  });
});

describe("isSavedCardChargeReference", () => {
  it("reconnaît les références de prélèvement automatique seulement", () => {
    expect(isSavedCardChargeReference("autocharge_abc")).toBe(true);
    expect(isSavedCardChargeReference("subscription_abc")).toBe(false);
  });
});
