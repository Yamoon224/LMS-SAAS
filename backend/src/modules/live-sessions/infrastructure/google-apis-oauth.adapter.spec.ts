import {
  GoogleOAuthExchangeError,
  GoogleOAuthNotConfiguredError,
} from "../domain/google-calendar.ports";

import { GoogleApisOAuthAdapter } from "./google-apis-oauth.adapter";

const oauthClient = {
  generateAuthUrl: jest.fn(),
  getToken: jest.fn(),
  setCredentials: jest.fn(),
  revokeToken: jest.fn(),
};
const oauthCtor = jest.fn();
const userinfoGet = jest.fn();

jest.mock("googleapis", () => ({
  google: {
    auth: {
      OAuth2: function (...args: unknown[]) {
        oauthCtor(...args);
        return oauthClient;
      },
    },
    oauth2: () => ({ userinfo: { get: userinfoGet } }),
  },
}));

const CONFIG = { oauthClientId: "cid", oauthClientSecret: "sec", oauthRedirectUri: "https://r/cb" };

describe("GoogleApisOAuthAdapter", () => {
  const integrations = { resolve: jest.fn() };
  const adapter = new GoogleApisOAuthAdapter(integrations as never);

  beforeEach(() => {
    jest.resetAllMocks();
    integrations.resolve.mockResolvedValue(CONFIG);
  });

  it("isConfigured exige les trois identifiants", async () => {
    expect(await adapter.isConfigured()).toBe(true);
    expect(integrations.resolve).toHaveBeenCalledWith("GOOGLE_CALENDAR");
    integrations.resolve.mockResolvedValue({ ...CONFIG, oauthClientSecret: undefined });
    expect(await adapter.isConfigured()).toBe(false);
  });

  it("buildConsentUrl demande l'accès hors ligne avec consentement et state", async () => {
    oauthClient.generateAuthUrl.mockReturnValue("https://accounts.google.com/auth");
    expect(await adapter.buildConsentUrl("st")).toBe("https://accounts.google.com/auth");
    expect(oauthCtor).toHaveBeenCalledWith("cid", "sec", "https://r/cb");
    expect(oauthClient.generateAuthUrl).toHaveBeenCalledWith({
      access_type: "offline",
      prompt: "consent",
      include_granted_scopes: true,
      scope: [
        "https://www.googleapis.com/auth/calendar.events",
        "https://www.googleapis.com/auth/userinfo.email",
      ],
      state: "st",
    });
  });

  it("échoue si la plateforme n'est pas configurée", async () => {
    integrations.resolve.mockResolvedValue({ oauthClientId: "cid" });
    await expect(adapter.buildConsentUrl("s")).rejects.toBeInstanceOf(GoogleOAuthNotConfiguredError);
    await expect(adapter.revoke("rt")).rejects.toBeInstanceOf(GoogleOAuthNotConfiguredError);
  });

  it("exchangeCode renvoie le refresh token et l'e-mail du compte", async () => {
    oauthClient.getToken.mockResolvedValue({ tokens: { refresh_token: "rt", access_token: "at" } });
    userinfoGet.mockResolvedValue({ data: { email: "boss@acme.com" } });
    expect(await adapter.exchangeCode("code")).toEqual({
      refreshToken: "rt",
      accountEmail: "boss@acme.com",
    });
    expect(oauthClient.getToken).toHaveBeenCalledWith("code");
    expect(oauthClient.setCredentials).toHaveBeenCalledWith({ refresh_token: "rt", access_token: "at" });
  });

  it("exchangeCode tolère l'absence d'e-mail ou l'échec de userinfo", async () => {
    oauthClient.getToken.mockResolvedValue({ tokens: { refresh_token: "rt" } });
    userinfoGet.mockResolvedValueOnce({ data: {} });
    expect((await adapter.exchangeCode("c")).accountEmail).toBeNull();
    userinfoGet.mockRejectedValueOnce(new Error("403"));
    expect(await adapter.exchangeCode("c")).toEqual({ refreshToken: "rt", accountEmail: null });
  });

  it("exchangeCode traduit un refus de Google sans fuiter le code", async () => {
    oauthClient.getToken.mockRejectedValue(new Error("invalid_grant"));
    await expect(adapter.exchangeCode("secret-code")).rejects.toBeInstanceOf(GoogleOAuthExchangeError);
    await expect(adapter.exchangeCode("secret-code")).rejects.toThrow(/refusé/);
    await expect(adapter.exchangeCode("secret-code")).rejects.not.toThrow(/secret-code/);
  });

  it("exchangeCode refuse une réponse sans refresh token", async () => {
    oauthClient.getToken.mockResolvedValue({ tokens: { access_token: "at" } });
    await expect(adapter.exchangeCode("c")).rejects.toThrow(/hors ligne/);
    expect(oauthClient.setCredentials).not.toHaveBeenCalled();
  });

  it("revoke révoque le refresh token côté Google", async () => {
    oauthClient.revokeToken.mockResolvedValue({});
    await adapter.revoke("rt");
    expect(oauthClient.revokeToken).toHaveBeenCalledWith("rt");
  });
});
