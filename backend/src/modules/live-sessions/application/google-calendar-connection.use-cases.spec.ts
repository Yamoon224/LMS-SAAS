import {
  GoogleOAuthNotConfiguredError,
  InvalidGoogleOAuthStateError,
} from "../domain/google-calendar.ports";
import type {
  GoogleCalendarConnection,
  GoogleCalendarConnectionRepositoryPort,
  GoogleOAuthPort,
  OAuthStateSignerPort,
} from "../domain/google-calendar.ports";
import {
  HmacOAuthStateSigner,
  OAUTH_STATE_TTL_MS,
} from "../infrastructure/hmac-oauth-state-signer";

import {
  CompleteGoogleCalendarConnectionUseCase,
  DisconnectGoogleCalendarUseCase,
  GetGoogleCalendarStatusUseCase,
  StartGoogleCalendarConnectionUseCase,
} from "./google-calendar-connection.use-cases";

const NOW = new Date("2026-12-03T10:00:00Z");

/** Faux fournisseur Google : aucun appel réseau, aucun identifiant requis. */
function fakeOAuth(configured = true) {
  const oauth: jest.Mocked<GoogleOAuthPort> = {
    isConfigured: jest.fn().mockResolvedValue(configured),
    buildConsentUrl: jest.fn(
      async (state: string) => `https://accounts.google.test/auth?state=${state}`,
    ),
    exchangeCode: jest
      .fn()
      .mockResolvedValue({ refreshToken: "refresh-new", accountEmail: "owner@acme.test" }),
    revoke: jest.fn().mockResolvedValue(undefined),
  };
  return oauth;
}

function fakeRepo(initial: GoogleCalendarConnection | null = null) {
  let stored = initial;
  const repo: GoogleCalendarConnectionRepositoryPort = {
    find: jest.fn(async () => stored),
    upsert: jest.fn(async (data) => {
      stored = { calendarId: "primary", ...data } as GoogleCalendarConnection;
    }),
    delete: jest.fn(async () => {
      const had = stored !== null;
      stored = null;
      return had;
    }),
  };
  return repo;
}

function fakeSigner(): OAuthStateSignerPort {
  return {
    sign: jest.fn(({ tenantId, userId }) => `${tenantId}|${userId}`),
    verify: jest.fn((state: string) => {
      const [tenantId, userId] = state.split("|");
      return tenantId && userId ? { tenantId, userId } : null;
    }),
  };
}

describe("StartGoogleCalendarConnectionUseCase", () => {
  it("renvoie l'URL de consentement avec un state lié à l'entreprise et à l'utilisateur", async () => {
    const oauth = fakeOAuth();
    const result = await new StartGoogleCalendarConnectionUseCase(oauth, fakeSigner()).execute(
      "t1",
      "u1",
      NOW,
    );
    expect(result.url).toBe("https://accounts.google.test/auth?state=t1|u1");
  });

  it("refuse (503) quand les identifiants OAuth de la plateforme ne sont pas configurés", async () => {
    const useCase = new StartGoogleCalendarConnectionUseCase(fakeOAuth(false), fakeSigner());
    await expect(useCase.execute("t1", "u1", NOW)).rejects.toBeInstanceOf(
      GoogleOAuthNotConfiguredError,
    );
  });
});

describe("CompleteGoogleCalendarConnectionUseCase", () => {
  it("stocke le refresh token et l'adresse du compte, puis renvoie l'état connecté", async () => {
    const repo = fakeRepo();
    const useCase = new CompleteGoogleCalendarConnectionUseCase(repo, fakeOAuth(), fakeSigner());
    const status = await useCase.execute(
      { tenantId: "t1", userId: "u1", code: "code-1", state: "t1|u1" },
      NOW,
    );

    expect(repo.upsert).toHaveBeenCalledWith({
      tenantId: "t1",
      accountEmail: "owner@acme.test",
      refreshToken: "refresh-new",
      connectedById: "u1",
    });
    expect(status).toEqual({
      oauthConfigured: true,
      connected: true,
      accountEmail: "owner@acme.test",
      calendarId: "primary",
    });
    expect(JSON.stringify(status)).not.toContain("refresh-new");
  });

  it("refuse un state d'une autre entreprise ou d'un autre utilisateur, sans échanger le code", async () => {
    const oauth = fakeOAuth();
    const useCase = new CompleteGoogleCalendarConnectionUseCase(fakeRepo(), oauth, fakeSigner());
    await expect(
      useCase.execute({ tenantId: "t1", userId: "u1", code: "c", state: "t2|u1" }, NOW),
    ).rejects.toBeInstanceOf(InvalidGoogleOAuthStateError);
    await expect(
      useCase.execute({ tenantId: "t1", userId: "u1", code: "c", state: "t1|u2" }, NOW),
    ).rejects.toBeInstanceOf(InvalidGoogleOAuthStateError);
    await expect(
      useCase.execute({ tenantId: "t1", userId: "u1", code: "c", state: "garbage" }, NOW),
    ).rejects.toBeInstanceOf(InvalidGoogleOAuthStateError);
    expect(oauth.exchangeCode).not.toHaveBeenCalled();
  });

  it("révoque l'ancien jeton lors d'une reconnexion, sans échouer si la révocation échoue", async () => {
    const previous: GoogleCalendarConnection = {
      tenantId: "t1",
      accountEmail: "old@acme.test",
      calendarId: "primary",
      refreshToken: "refresh-old",
      connectedById: "u0",
    };
    const oauth = fakeOAuth();
    oauth.revoke.mockRejectedValue(new Error("google down"));
    const useCase = new CompleteGoogleCalendarConnectionUseCase(
      fakeRepo(previous),
      oauth,
      fakeSigner(),
    );

    await expect(
      useCase.execute({ tenantId: "t1", userId: "u1", code: "c", state: "t1|u1" }, NOW),
    ).resolves.toMatchObject({
      connected: true,
    });
    expect(oauth.revoke).toHaveBeenCalledWith("refresh-old");
  });
});

describe("DisconnectGoogleCalendarUseCase / GetGoogleCalendarStatusUseCase", () => {
  const connection: GoogleCalendarConnection = {
    tenantId: "t1",
    accountEmail: "owner@acme.test",
    calendarId: "primary",
    refreshToken: "refresh-1",
    connectedById: "u1",
  };

  it("supprime la connexion et révoque le jeton côté Google (échec de révocation sans effet)", async () => {
    const repo = fakeRepo(connection);
    const oauth = fakeOAuth();
    oauth.revoke.mockRejectedValue(new Error("deja revoque"));
    await new DisconnectGoogleCalendarUseCase(repo, oauth).execute("t1");
    expect(repo.delete).toHaveBeenCalledWith("t1");
    expect(oauth.revoke).toHaveBeenCalledWith("refresh-1");
    expect((await new GetGoogleCalendarStatusUseCase(repo, oauth).execute("t1")).connected).toBe(
      false,
    );
  });

  it("la déconnexion sans connexion est sans effet", async () => {
    const repo = fakeRepo();
    const oauth = fakeOAuth();
    await new DisconnectGoogleCalendarUseCase(repo, oauth).execute("t1");
    expect(repo.delete).not.toHaveBeenCalled();
    expect(oauth.revoke).not.toHaveBeenCalled();
  });

  it("le statut indique si la plateforme a configuré OAuth", async () => {
    const status = await new GetGoogleCalendarStatusUseCase(fakeRepo(), fakeOAuth(false)).execute(
      "t1",
    );
    expect(status).toEqual({
      oauthConfigured: false,
      connected: false,
      accountEmail: null,
      calendarId: null,
    });
  });
});

describe("HmacOAuthStateSigner", () => {
  const ORIGINAL = process.env.SECRETS_ENCRYPTION_KEY;
  beforeAll(() => {
    process.env.SECRETS_ENCRYPTION_KEY = "cle-de-test-pour-le-state";
  });
  afterAll(() => {
    process.env.SECRETS_ENCRYPTION_KEY = ORIGINAL;
  });

  const signer = new HmacOAuthStateSigner();

  it("accepte un state valide et restitue l'entreprise et l'utilisateur", () => {
    const state = signer.sign({ tenantId: "t1", userId: "u1" }, NOW);
    expect(signer.verify(state, new Date(NOW.getTime() + 60_000))).toEqual({
      tenantId: "t1",
      userId: "u1",
    });
  });

  it("refuse un state expiré", () => {
    const state = signer.sign({ tenantId: "t1", userId: "u1" }, NOW);
    expect(signer.verify(state, new Date(NOW.getTime() + OAUTH_STATE_TTL_MS + 1))).toBeNull();
  });

  it("refuse un state modifié (charge ou signature) ou mal formé", () => {
    const state = signer.sign({ tenantId: "t1", userId: "u1" }, NOW);
    const [body, signature] = state.split(".") as [string, string];
    const forged = Buffer.from(
      JSON.stringify({ t: "t2", u: "u1", e: NOW.getTime() + 60_000 }),
    ).toString("base64url");
    expect(signer.verify(`${forged}.${signature}`, NOW)).toBeNull();
    expect(signer.verify(`${body}.${signature.slice(0, -2)}xx`, NOW)).toBeNull();
    expect(signer.verify("n-importe-quoi", NOW)).toBeNull();
    expect(signer.verify("", NOW)).toBeNull();
    expect(signer.verify(`${body}.${signature}.extra`, NOW)).toBeNull();
  });

  it("un state signé avec une autre clé est refusé", () => {
    const state = signer.sign({ tenantId: "t1", userId: "u1" }, NOW);
    process.env.SECRETS_ENCRYPTION_KEY = "autre-cle";
    expect(signer.verify(state, NOW)).toBeNull();
    process.env.SECRETS_ENCRYPTION_KEY = "cle-de-test-pour-le-state";
  });
});
