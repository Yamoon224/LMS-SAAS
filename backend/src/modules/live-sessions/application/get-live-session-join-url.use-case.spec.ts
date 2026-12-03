import { NotFoundDomainError } from "@shared/errors";

import { LiveSessionNotJoinableError } from "../domain/live-session-join-window";

import { GetLiveSessionJoinUrlUseCase } from "./get-live-session-join-url.use-case";

const start = new Date("2026-12-03T10:00:00Z");
const now = new Date("2026-12-03T09:55:00Z");

function session(overrides: Record<string, unknown> = {}) {
  return {
    id: "s1",
    startAt: start,
    durationMinutes: 60,
    status: "SCHEDULED",
    meetLink: "https://v.test/room-1",
    googleEventId: "jitsi:room-1",
    ...overrides,
  };
}

describe("GetLiveSessionJoinUrlUseCase", () => {
  const sessions = { findById: jest.fn() };
  const users = { findById: jest.fn() };
  const useCase = new GetLiveSessionJoinUrlUseCase(sessions as never, users as never);

  beforeEach(() => {
    jest.resetAllMocks();
    process.env.JITSI_BASE_URL = "https://v.test";
    process.env.JITSI_APP_ID = "lms";
    process.env.JITSI_APP_SECRET = "s3cret";
    users.findById.mockResolvedValue({ id: "u1", fullName: "Ada L", email: "ada@x.io" });
  });
  afterEach(() => {
    delete process.env.JITSI_BASE_URL;
    delete process.env.JITSI_APP_ID;
    delete process.env.JITSI_APP_SECRET;
  });

  it("session introuvable → 404", async () => {
    sessions.findById.mockResolvedValue(null);
    await expect(useCase.execute("s1", "u1", { moderator: false, now })).rejects.toBeInstanceOf(NotFoundDomainError);
  });

  it("hors fenêtre de connexion → refus", async () => {
    sessions.findById.mockResolvedValue(session());
    await expect(
      useCase.execute("s1", "u1", { moderator: false, now: new Date("2026-12-03T08:00:00Z") }),
    ).rejects.toBeInstanceOf(LiveSessionNotJoinableError);
  });

  it("Google Meet : renvoie le lien d'origine sans jeton", async () => {
    sessions.findById.mockResolvedValue(session({ googleEventId: "gevt", meetLink: "https://meet.google.com/x" }));
    await expect(useCase.execute("s1", "u1", { moderator: false, now })).resolves.toEqual({
      joinUrl: "https://meet.google.com/x",
    });
    expect(users.findById).not.toHaveBeenCalled();
  });

  it("session sans lien : renvoie null", async () => {
    sessions.findById.mockResolvedValue(session({ meetLink: null }));
    await expect(useCase.execute("s1", "u1", { moderator: false, now })).resolves.toEqual({ joinUrl: null });
  });

  it("Jitsi : URL signée, rôle selon l'appelant, expirant à la fin de la session", async () => {
    sessions.findById.mockResolvedValue(session());
    const { joinUrl } = await useCase.execute("s1", "u1", { moderator: true, now });
    const url = new URL(joinUrl as string);
    expect(url.pathname).toBe("/room-1");
    const claims = JSON.parse(Buffer.from((url.searchParams.get("jwt") as string).split(".")[1] as string, "base64url").toString());
    expect(claims.moderator).toBe(true);
    expect(claims.exp).toBe(new Date("2026-12-03T11:00:00Z").getTime() / 1000);
    expect(claims.context.user.email).toBe("ada@x.io");
  });

  it("Jitsi sans JWT configuré : lien nu", async () => {
    delete process.env.JITSI_APP_SECRET;
    sessions.findById.mockResolvedValue(session());
    await expect(useCase.execute("s1", "u1", { moderator: false, now })).resolves.toEqual({ joinUrl: "https://v.test/room-1" });
  });

  it("Jitsi : utilisateur introuvable → 404", async () => {
    sessions.findById.mockResolvedValue(session());
    users.findById.mockResolvedValue(null);
    await expect(useCase.execute("s1", "u1", { moderator: false, now })).rejects.toBeInstanceOf(NotFoundDomainError);
  });
});
