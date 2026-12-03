import type { IntegrationsFacade } from "@modules/integrations/integrations.facade";

import {
  AiImageNotConfiguredError,
  AiInvalidResponseError,
  AiProviderUnavailableError,
} from "../domain/ai-content.errors";

import {
  decodeDataUrl,
  isImagesApiUrl,
  OpenAiImageGeneratorAdapter,
} from "./openai-image-generator.adapter";
import { PdfKitResourceDocumentRenderer } from "./pdfkit-resource-document.renderer";

function integrations(config: Record<string, string>) {
  return {
    resolve: jest.fn().mockResolvedValue(config),
  } as unknown as jest.Mocked<IntegrationsFacade>;
}

const PNG = Buffer.from("89504e470d0a1a0a0000", "hex");

describe("helpers d'images", () => {
  it("reconnaît l'API d'images compatible OpenAI", () => {
    expect(isImagesApiUrl("https://api.openai.com/v1/images/generations")).toBe(true);
    expect(isImagesApiUrl("https://openrouter.ai/api/v1/chat/completions")).toBe(false);
  });

  it("décode une adresse data:image et refuse le reste", () => {
    expect(decodeDataUrl(`data:image/png;base64,${PNG.toString("base64")}`)).toEqual(PNG);
    expect(decodeDataUrl("data:text/html;base64,PHA+")).toBeNull();
    expect(decodeDataUrl("https://x.test/a.png")).toBeNull();
  });
});

describe("OpenAiImageGeneratorAdapter", () => {
  const originalFetch = global.fetch;
  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("est indisponible sans clé et refuse de générer", async () => {
    const adapter = new OpenAiImageGeneratorAdapter(integrations({ apiKey: " " }));
    expect(await adapter.isAvailable()).toBe(false);
    await expect(adapter.generate("x")).rejects.toBeInstanceOf(AiImageNotConfiguredError);
  });

  it("lit l'image d'une réponse chat/completions (OpenRouter) avec sortie image", async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              images: [{ image_url: { url: `data:image/png;base64,${PNG.toString("base64")}` } }],
            },
          },
        ],
      }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;
    const adapter = new OpenAiImageGeneratorAdapter(
      integrations({
        apiKey: "k",
        apiUrl: "https://openrouter.ai/api/v1/chat/completions",
        model: "m",
      }),
    );
    expect(await adapter.generate("prompt")).toEqual(PNG);
    const body = JSON.parse(
      String((fetchMock.mock.calls[0] as [string, { body: string }])[1].body),
    );
    expect(body).toMatchObject({ model: "m", modalities: ["image", "text"] });
  });

  it("lit b64_json d'une API /images/generations", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [{ b64_json: PNG.toString("base64") }] }),
    }) as unknown as typeof fetch;
    const adapter = new OpenAiImageGeneratorAdapter(
      integrations({ apiKey: "k", apiUrl: "https://api.openai.com/v1/images/generations" }),
    );
    expect(await adapter.generate("prompt")).toEqual(PNG);
  });

  it("signale une réponse sans image et une erreur du fournisseur", async () => {
    const adapter = new OpenAiImageGeneratorAdapter(integrations({ apiKey: "k" }));
    global.fetch = jest
      .fn()
      .mockResolvedValue({
        ok: true,
        json: async () => ({ choices: [] }),
      }) as unknown as typeof fetch;
    await expect(adapter.generate("p")).rejects.toBeInstanceOf(AiInvalidResponseError);
    global.fetch = jest
      .fn()
      .mockResolvedValue({
        ok: false,
        status: 402,
        text: async () => "no",
      }) as unknown as typeof fetch;
    await expect(adapter.generate("p")).rejects.toBeInstanceOf(AiProviderUnavailableError);
  });
});

describe("PdfKitResourceDocumentRenderer", () => {
  const renderer = new PdfKitResourceDocumentRenderer();

  it("produit un vrai PDF avec le contenu", async () => {
    const pdf = await renderer.render({
      title: "Les bases",
      subtitle: "Communication",
      language: "fr",
      blocks: [
        { kind: "heading", text: "Glossaire" },
        { kind: "paragraph", text: "Un paragraphe d'exemple." },
        { kind: "bullet", text: "Point" },
        { kind: "numbered", text: "Étape", index: 1 },
        { kind: "quote", text: "Citation" },
      ],
    });
    expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    expect(pdf.length).toBeGreaterThan(800);
  });

  it("rend aussi un texte arabe sans erreur", async () => {
    const pdf = await renderer.render({
      title: "أساسيات التواصل",
      subtitle: "دورة",
      language: "ar",
      blocks: [{ kind: "paragraph", text: "هذا نص تجريبي للتحقق من العرض." }],
    });
    expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
  });
});
