import { createHmac } from "node:crypto";

import {
  buildJitsiJoinUrl,
  isJitsiJwtEnabled,
  jitsiRoomName,
  readJitsiConfig,
  signHs256Jwt,
} from "./jitsi-jwt";
import { JITSI_EVENT_PREFIX, JitsiVideoConferenceAdapter } from "./jitsi-video-conference.adapter";
import { selectedProvider, VideoConferenceRouterAdapter } from "./video-conference-router.adapter";

const decode = (part: string) => JSON.parse(Buffer.from(part, "base64url").toString("utf8"));

describe("readJitsiConfig", () => {
  it("utilise l'instance publique par défaut, sans JWT", () => {
    const config = readJitsiConfig({} as NodeJS.ProcessEnv);
    expect(config).toEqual({ baseUrl: "https://meet.jit.si", appId: "", appSecret: "", subject: "meet.jit.si" });
    expect(isJitsiJwtEnabled(config)).toBe(false);
  });

  it("retire les barres finales et dérive le sujet de l'hôte", () => {
    const config = readJitsiConfig({
      JITSI_BASE_URL: "https://visio.exemple.com//",
      JITSI_APP_ID: "lms",
      JITSI_APP_SECRET: "s3cret",
    } as unknown as NodeJS.ProcessEnv);
    expect(config.baseUrl).toBe("https://visio.exemple.com");
    expect(config.subject).toBe("visio.exemple.com");
    expect(isJitsiJwtEnabled(config)).toBe(true);
  });

  it("accepte un sujet explicite et tolère une URL invalide", () => {
    const config = readJitsiConfig({ JITSI_BASE_URL: "pas une url", JITSI_SUBJECT: "meet.jitsi" } as unknown as NodeJS.ProcessEnv);
    expect(config.subject).toBe("meet.jitsi");
    expect(readJitsiConfig({ JITSI_BASE_URL: "pas une url" } as unknown as NodeJS.ProcessEnv).subject).toBe("");
  });
});

describe("jitsiRoomName", () => {
  it("normalise accents et ponctuation, puis ajoute le suffixe", () => {
    expect(jitsiRoomName("Séance n°1 : Introduction à l'IA !", "abc")).toBe("seance-n-1-introduction-a-l-ia-abc");
  });
  it("tronque les longs titres et gère un titre vide", () => {
    expect(jitsiRoomName("x".repeat(100), "k")).toBe(`${"x".repeat(40)}-k`);
    expect(jitsiRoomName("!!!", "k")).toBe("k");
  });
});

describe("signHs256Jwt", () => {
  it("produit un JWT HS256 vérifiable", () => {
    const token = signHs256Jwt({ a: 1 }, "secret");
    const [header, body, signature] = token.split(".") as [string, string, string];
    expect(decode(header)).toEqual({ alg: "HS256", typ: "JWT" });
    expect(decode(body)).toEqual({ a: 1 });
    expect(signature).toBe(createHmac("sha256", "secret").update(`${header}.${body}`).digest("base64url"));
  });
});

describe("buildJitsiJoinUrl", () => {
  const participant = { id: "u1", name: "Ada L", email: "ada@x.io", moderator: false };
  const now = new Date("2026-12-03T10:00:00Z");
  const end = new Date("2026-12-03T11:00:00Z");

  it("renvoie le lien nu sans configuration JWT", () => {
    const config = readJitsiConfig({ JITSI_BASE_URL: "https://v.test" } as unknown as NodeJS.ProcessEnv);
    expect(buildJitsiJoinUrl(config, "room-1", participant, end, now)).toBe("https://v.test/room-1");
  });

  it("signe un jeton avec identité, rôle, salle et expiration", () => {
    const config = readJitsiConfig({
      JITSI_BASE_URL: "https://v.test",
      JITSI_APP_ID: "lms",
      JITSI_APP_SECRET: "s3cret",
    } as unknown as NodeJS.ProcessEnv);
    const url = new URL(buildJitsiJoinUrl(config, "room-1", { ...participant, moderator: true }, end, now));
    expect(url.pathname).toBe("/room-1");
    const jwt = url.searchParams.get("jwt") as string;
    const [header, body, signature] = jwt.split(".") as [string, string, string];
    expect(signature).toBe(createHmac("sha256", "s3cret").update(`${header}.${body}`).digest("base64url"));
    const claims = decode(body);
    expect(claims).toMatchObject({ aud: "jitsi", iss: "lms", sub: "v.test", room: "room-1", moderator: true });
    expect(claims.exp).toBe(end.getTime() / 1000);
    expect(claims.nbf).toBe(now.getTime() / 1000 - 60);
    expect(claims.context.user).toEqual({ id: "u1", name: "Ada L", email: "ada@x.io", moderator: "true", affiliation: "owner" });
  });

  it("marque un apprenant comme non modérateur", () => {
    const config = readJitsiConfig({ JITSI_APP_ID: "a", JITSI_APP_SECRET: "b" } as unknown as NodeJS.ProcessEnv);
    const jwt = new URL(buildJitsiJoinUrl(config, "r", participant, end, now)).searchParams.get("jwt") as string;
    expect(decode(jwt.split(".")[1] as string).context.user.moderator).toBe("false");
  });
});

describe("JitsiVideoConferenceAdapter", () => {
  const adapter = new JitsiVideoConferenceAdapter();
  const request = {
    title: "Cours de maths",
    startAt: new Date(),
    durationMinutes: 60,
    timezone: "UTC",
    attendeeEmails: [],
  };

  afterEach(() => delete process.env.JITSI_BASE_URL);

  it("génère une salle non devinable et son adresse", async () => {
    process.env.JITSI_BASE_URL = "https://v.test";
    const first = await adapter.createEvent(request);
    const second = await adapter.createEvent(request);
    expect(first.providerEventId).toMatch(/^jitsi:cours-de-maths-[0-9a-f]{16}$/);
    expect(first.meetLink).toBe(`https://v.test/${first.providerEventId.slice(JITSI_EVENT_PREFIX.length)}`);
    expect(second.meetLink).not.toBe(first.meetLink);
  });

  it("annulation et invitations sont sans effet", async () => {
    await expect(adapter.cancelEvent()).resolves.toBeUndefined();
    await expect(adapter.addAttendees()).resolves.toBeUndefined();
  });
});

describe("VideoConferenceRouterAdapter", () => {
  const google = { createEvent: jest.fn(), cancelEvent: jest.fn(), addAttendees: jest.fn() };
  const jitsi = { createEvent: jest.fn(), cancelEvent: jest.fn(), addAttendees: jest.fn() };
  const router = new VideoConferenceRouterAdapter(google as never, jitsi as never);
  const request = { title: "T", startAt: new Date(), durationMinutes: 30, timezone: "UTC", attendeeEmails: [] };

  beforeEach(() => jest.resetAllMocks());
  afterEach(() => delete process.env.VIDEO_CONFERENCE_PROVIDER);

  it("sélectionne Google par défaut et Jitsi si configuré", () => {
    expect(selectedProvider({} as NodeJS.ProcessEnv)).toBe("google");
    expect(selectedProvider({ VIDEO_CONFERENCE_PROVIDER: " Jitsi " } as unknown as NodeJS.ProcessEnv)).toBe("jitsi");
    expect(selectedProvider({ VIDEO_CONFERENCE_PROVIDER: "autre" } as unknown as NodeJS.ProcessEnv)).toBe("google");
  });

  it("crée l'événement chez le fournisseur configuré", async () => {
    await router.createEvent(request);
    expect(google.createEvent).toHaveBeenCalledWith(request);
    process.env.VIDEO_CONFERENCE_PROVIDER = "jitsi";
    await router.createEvent(request);
    expect(jitsi.createEvent).toHaveBeenCalledWith(request);
  });

  it("annule et invite selon le fournisseur d'origine de l'événement", async () => {
    await router.cancelEvent("jitsi:abc", "t1");
    expect(jitsi.cancelEvent).toHaveBeenCalled();
    expect(google.cancelEvent).not.toHaveBeenCalled();
    await router.cancelEvent("gevt", "t1");
    expect(google.cancelEvent).toHaveBeenCalledWith("gevt", "t1");

    await router.addAttendees("jitsi:abc", ["a@b"], "t1");
    expect(jitsi.addAttendees).toHaveBeenCalled();
    await router.addAttendees("gevt", ["a@b"], "t1");
    expect(google.addAttendees).toHaveBeenCalledWith("gevt", ["a@b"], "t1");
  });
});
