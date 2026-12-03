import type { IntegrationsFacade } from "@modules/integrations/integrations.facade";

import type {
  GoogleCalendarClient,
  GoogleCalendarClientFactoryPort,
  GoogleCalendarConnection,
  GoogleCalendarConnectionRepositoryPort,
} from "../domain/google-calendar.ports";

import {
  GoogleCalendarVideoConferenceAdapter,
  isGoogleAuthRevoked,
} from "./google-calendar-video-conference.adapter";

const REQUEST = {
  title: "Atelier",
  startAt: new Date("2026-12-10T10:00:00Z"),
  durationMinutes: 60,
  timezone: "Africa/Abidjan",
  attendeeEmails: ["a@ex.com"],
  tenantId: "t1",
};

const OAUTH_CONFIG = {
  serviceAccountEmail: "sa@platform.iam",
  privateKey: "PEM",
  calendarId: "platform-cal",
  oauthClientId: "cid",
  oauthClientSecret: "secret",
  oauthRedirectUri: "https://app.example/callback",
};

function fakeClient(label: string): jest.Mocked<GoogleCalendarClient> {
  return {
    createEvent: jest
      .fn()
      .mockResolvedValue({ providerEventId: `ev-${label}`, meetLink: `https://meet/${label}` }),
    cancelEvent: jest.fn().mockResolvedValue(undefined),
    addAttendees: jest.fn().mockResolvedValue(undefined),
  };
}

function setup(
  options: {
    connection?: Partial<GoogleCalendarConnection> | null;
    config?: Record<string, string>;
  } = {},
) {
  const tenantClient = fakeClient("tenant");
  const platformClient = fakeClient("platform");
  const connection =
    options.connection === null
      ? null
      : ({
          tenantId: "t1",
          accountEmail: "owner@acme.test",
          calendarId: "primary",
          refreshToken: "refresh-1",
          connectedById: "u1",
          ...options.connection,
        } as GoogleCalendarConnection);
  const connections: GoogleCalendarConnectionRepositoryPort = {
    find: jest.fn().mockResolvedValue(connection),
    upsert: jest.fn(),
    delete: jest.fn(),
  };
  const factory: jest.Mocked<GoogleCalendarClientFactoryPort> = {
    forServiceAccount: jest.fn().mockReturnValue(platformClient),
    forRefreshToken: jest.fn().mockReturnValue(tenantClient),
  };
  const integrations = {
    resolve: jest.fn().mockResolvedValue(options.config ?? OAUTH_CONFIG),
  } as unknown as IntegrationsFacade;
  const adapter = new GoogleCalendarVideoConferenceAdapter(integrations, connections, factory);
  return { adapter, tenantClient, platformClient, factory, connections };
}

describe("GoogleCalendarVideoConferenceAdapter (ENT-53)", () => {
  it("crée l'événement dans le calendrier de l'entreprise connectée", async () => {
    const { adapter, tenantClient, platformClient, factory } = setup();
    const event = await adapter.createEvent(REQUEST);

    expect(event).toEqual({ providerEventId: "ev-tenant", meetLink: "https://meet/tenant" });
    expect(factory.forRefreshToken).toHaveBeenCalledWith(
      { clientId: "cid", clientSecret: "secret", redirectUri: "https://app.example/callback" },
      "refresh-1",
    );
    expect(tenantClient.createEvent).toHaveBeenCalledWith("primary", REQUEST);
    expect(platformClient.createEvent).not.toHaveBeenCalled();
  });

  it("repli sur le compte de service quand l'entreprise n'a pas connecté son calendrier", async () => {
    const { adapter, platformClient, factory } = setup({ connection: null });
    const event = await adapter.createEvent(REQUEST);

    expect(event.providerEventId).toBe("ev-platform");
    expect(factory.forServiceAccount).toHaveBeenCalledWith({
      email: "sa@platform.iam",
      privateKey: "PEM",
    });
    expect(platformClient.createEvent).toHaveBeenCalledWith("platform-cal", REQUEST);
    expect(factory.forRefreshToken).not.toHaveBeenCalled();
  });

  it("repli sur le compte de service quand la plateforme n'a pas d'identifiants OAuth", async () => {
    const { adapter, platformClient, factory } = setup({
      config: { ...OAUTH_CONFIG, oauthClientId: "", oauthClientSecret: "", oauthRedirectUri: "" },
    });
    await adapter.createEvent(REQUEST);
    expect(factory.forRefreshToken).not.toHaveBeenCalled();
    expect(platformClient.createEvent).toHaveBeenCalled();
  });

  it("sans tenantId (appel historique), utilise le compte de service sans consulter les connexions", async () => {
    const { adapter, connections, platformClient } = setup();
    await adapter.createEvent({ ...REQUEST, tenantId: undefined });
    expect(connections.find).not.toHaveBeenCalled();
    expect(platformClient.createEvent).toHaveBeenCalled();
  });

  it("repli sur le compte de service quand le refresh token de l'entreprise est révoqué (invalid_grant)", async () => {
    const { adapter, tenantClient, platformClient } = setup();
    tenantClient.createEvent.mockRejectedValue(
      Object.assign(new Error("invalid_grant"), { response: { data: { error: "invalid_grant" } } }),
    );

    const event = await adapter.createEvent(REQUEST);

    expect(event.providerEventId).toBe("ev-platform");
    expect(platformClient.createEvent).toHaveBeenCalled();
  });

  it("ne masque pas une autre erreur Google par un repli silencieux", async () => {
    const { adapter, tenantClient, platformClient } = setup();
    tenantClient.createEvent.mockRejectedValue(new Error("quota exceeded"));
    await expect(adapter.createEvent(REQUEST)).rejects.toThrow("quota exceeded");
    expect(platformClient.createEvent).not.toHaveBeenCalled();
  });

  it("supprime l'événement dans le même calendrier et n'échoue jamais", async () => {
    const { adapter, tenantClient } = setup();
    await adapter.cancelEvent("ev-1", "t1");
    expect(tenantClient.cancelEvent).toHaveBeenCalledWith("primary", "ev-1");

    tenantClient.cancelEvent.mockRejectedValue(new Error("not found"));
    await expect(adapter.cancelEvent("ev-1", "t1")).resolves.toBeUndefined();
  });

  it("ajoute les invités tardifs dans le calendrier de l'entreprise", async () => {
    const { adapter, tenantClient } = setup();
    await adapter.addAttendees("ev-1", ["b@ex.com"], "t1");
    expect(tenantClient.addAttendees).toHaveBeenCalledWith("primary", "ev-1", ["b@ex.com"]);
  });
});

describe("isGoogleAuthRevoked", () => {
  it.each([
    [{ response: { data: { error: "invalid_grant" } } }, true],
    [new Error("invalid_grant: Token has been expired or revoked."), true],
    [new Error("rate limit"), false],
    [null, false],
  ])("%j -> %s", (error, expected) => {
    expect(isGoogleAuthRevoked(error)).toBe(expected);
  });
});
