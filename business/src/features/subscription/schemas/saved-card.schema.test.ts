import { describe, expect, it } from "vitest";

import { googleCalendarStatusSchema } from "../../live-sessions/api/google-calendar.api";

import { savedCardSchema } from "./subscription.schema";

describe("savedCardSchema (ENT-03)", () => {
  it("renvoie la carte mémorisée (derniers chiffres seulement)", () => {
    const card = savedCardSchema.parse({
      card: { providerCode: "PAYSTACK", last4: "4081", brand: "visa" },
    });
    expect(card).toEqual({ providerCode: "PAYSTACK", last4: "4081", brand: "visa" });
  });

  it("renvoie null sans carte", () => {
    expect(savedCardSchema.parse({ card: null })).toBeNull();
  });
});

describe("googleCalendarStatusSchema (ENT-53)", () => {
  it("accepte un état connecté et un état non connecté", () => {
    expect(
      googleCalendarStatusSchema.parse({
        oauthConfigured: true,
        connected: true,
        accountEmail: "owner@acme.test",
        calendarId: "primary",
      }).connected,
    ).toBe(true);
    expect(
      googleCalendarStatusSchema.parse({
        oauthConfigured: false,
        connected: false,
        accountEmail: null,
        calendarId: null,
      }).accountEmail,
    ).toBeNull();
  });
});
