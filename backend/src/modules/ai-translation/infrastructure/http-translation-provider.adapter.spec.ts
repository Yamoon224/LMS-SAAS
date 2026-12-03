import { HttpTranslationProviderAdapter } from "./http-translation-provider.adapter";

describe("HttpTranslationProviderAdapter", () => {
  const integrations = { resolve: jest.fn() };
  const adapter = new HttpTranslationProviderAdapter(integrations as never);
  const fetchMock = jest.fn();
  const originalFetch = global.fetch;
  const request = { content: "<p>Bonjour</p>", sourceLocale: "fr", targetLocale: "en" };

  beforeEach(() => {
    jest.resetAllMocks();
    global.fetch = fetchMock as never;
    integrations.resolve.mockResolvedValue({ apiUrl: "https://api.test/translate", apiKey: "SECRET" });
  });
  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("posts DeepL-style payload with auth header and returns the translation", async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ translations: [{ text: "<p>Hello</p>" }] }) });
    await expect(adapter.translate(request)).resolves.toBe("<p>Hello</p>");
    expect(integrations.resolve).toHaveBeenCalledWith("AI_TRANSLATION");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.test/translate");
    expect(init.method).toBe("POST");
    expect(init.headers.Authorization).toBe("DeepL-Auth-Key SECRET");
    expect(JSON.parse(init.body)).toEqual({
      text: ["<p>Bonjour</p>"],
      source_lang: "FR",
      target_lang: "EN",
      tag_handling: "html",
    });
  });

  it("throws on an HTTP error without leaking the api key", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 456, text: async () => "quota" });
    const error = await adapter.translate(request).catch((e: Error) => e);
    expect((error as Error).message).toContain("456");
    expect((error as Error).message).not.toContain("SECRET");
  });

  it("throws when the response has no translation", async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ translations: [] }) });
    await expect(adapter.translate(request)).rejects.toThrow(/vide ou invalide/);
  });

  it("falls back to empty url and key when the integration is not configured", async () => {
    integrations.resolve.mockResolvedValue({});
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ translations: [{ text: "x" }] }) });
    await adapter.translate(request);
    expect(fetchMock.mock.calls[0][0]).toBe("");
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("DeepL-Auth-Key ");
  });

  it("propagates network errors", async () => {
    fetchMock.mockRejectedValue(new Error("ECONNRESET"));
    await expect(adapter.translate(request)).rejects.toThrow("ECONNRESET");
  });
});
