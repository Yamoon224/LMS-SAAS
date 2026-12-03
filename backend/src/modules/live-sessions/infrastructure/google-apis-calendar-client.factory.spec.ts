import { GoogleApisCalendarClientFactory } from "./google-apis-calendar-client.factory";

const events = { insert: jest.fn(), delete: jest.fn(), get: jest.fn(), patch: jest.fn() };
const jwtCtor = jest.fn();
const oauthCtor = jest.fn();
const setCredentials = jest.fn();
const calendarFactory = jest.fn();

jest.mock("googleapis", () => ({
  google: {
    auth: {
      JWT: function (opts: unknown) {
        jwtCtor(opts);
        return { kind: "jwt" };
      },
      OAuth2: function (...args: unknown[]) {
        oauthCtor(...args);
        return { kind: "oauth", setCredentials };
      },
    },
    calendar: (opts: unknown) => calendarFactory(opts),
  },
}));
jest.mock("nanoid", () => ({ nanoid: () => "req-id-16" }));

const REQUEST = {
  title: "Cours",
  startAt: new Date("2026-06-01T10:00:00.000Z"),
  durationMinutes: 90,
  timezone: "Africa/Abidjan",
  attendeeEmails: ["a@x.com"],
  tenantId: "t1",
};

describe("GoogleApisCalendarClientFactory", () => {
  const factory = new GoogleApisCalendarClientFactory();

  beforeEach(() => {
    jest.resetAllMocks();
    calendarFactory.mockReturnValue({ events });
  });

  it("forServiceAccount : JWT avec clé PEM dépliée et portée calendar", () => {
    factory.forServiceAccount({ email: "sa@x.iam", privateKey: "l1\\nl2" });
    expect(jwtCtor).toHaveBeenCalledWith({
      email: "sa@x.iam",
      key: "l1\nl2",
      scopes: ["https://www.googleapis.com/auth/calendar"],
    });
    expect(calendarFactory).toHaveBeenCalledWith({ version: "v3", auth: { kind: "jwt" } });
  });

  it("forRefreshToken : OAuth2 avec refresh token uniquement", () => {
    factory.forRefreshToken({ clientId: "cid", clientSecret: "sec", redirectUri: "https://r" }, "rt");
    expect(oauthCtor).toHaveBeenCalledWith("cid", "sec", "https://r");
    expect(setCredentials).toHaveBeenCalledWith({ refresh_token: "rt" });
    expect(calendarFactory).toHaveBeenCalledWith(
      expect.objectContaining({ version: "v3", auth: expect.objectContaining({ kind: "oauth" }) }),
    );
  });

  describe("client", () => {
    const client = () => factory.forServiceAccount({ email: "e", privateKey: "k" });

    it("createEvent insère un événement Meet et renvoie lien + id", async () => {
      events.insert.mockResolvedValue({ data: { id: "ev1", hangoutLink: "https://meet.google.com/x" } });
      const res = await client().createEvent("cal-1", REQUEST);
      expect(res).toEqual({ providerEventId: "ev1", meetLink: "https://meet.google.com/x" });
      const arg = events.insert.mock.calls[0][0];
      expect(arg.calendarId).toBe("cal-1");
      expect(arg.conferenceDataVersion).toBe(1);
      expect(arg.requestBody.end.dateTime).toBe("2026-06-01T11:30:00.000Z");
      expect(arg.requestBody.start).toEqual({
        dateTime: "2026-06-01T10:00:00.000Z",
        timeZone: "Africa/Abidjan",
      });
      expect(arg.requestBody.attendees).toEqual([{ email: "a@x.com" }]);
      expect(arg.requestBody.conferenceData.createRequest).toEqual({
        requestId: "req-id-16",
        conferenceSolutionKey: { type: "hangoutsMeet" },
      });
    });

    it("createEvent échoue sans lien Meet ou sans identifiant", async () => {
      events.insert.mockResolvedValueOnce({ data: { id: "ev1" } });
      await expect(client().createEvent("c", REQUEST)).rejects.toThrow(/Google Meet/);
      events.insert.mockResolvedValueOnce({ data: { hangoutLink: "l" } });
      await expect(client().createEvent("c", REQUEST)).rejects.toThrow(/Google Meet/);
    });

    it("createEvent propage l'erreur de l'API", async () => {
      events.insert.mockRejectedValue(new Error("quota"));
      await expect(client().createEvent("c", REQUEST)).rejects.toThrow("quota");
    });

    it("cancelEvent supprime l'événement", async () => {
      events.delete.mockResolvedValue({});
      await client().cancelEvent("cal-1", "ev1");
      expect(events.delete).toHaveBeenCalledWith({ calendarId: "cal-1", eventId: "ev1" });
    });

    it("addAttendees conserve les invités existants", async () => {
      events.get.mockResolvedValue({ data: { attendees: [{ email: "old@x.com" }] } });
      await client().addAttendees("cal-1", "ev1", ["new@x.com"]);
      expect(events.get).toHaveBeenCalledWith({ calendarId: "cal-1", eventId: "ev1" });
      expect(events.patch).toHaveBeenCalledWith({
        calendarId: "cal-1",
        eventId: "ev1",
        requestBody: { attendees: [{ email: "old@x.com" }, { email: "new@x.com" }] },
      });
    });

    it("addAttendees gère un événement sans invités", async () => {
      events.get.mockResolvedValue({ data: {} });
      await client().addAttendees("cal-1", "ev1", ["n@x.com"]);
      expect(events.patch.mock.calls[0][0].requestBody.attendees).toEqual([{ email: "n@x.com" }]);
    });
  });
});
