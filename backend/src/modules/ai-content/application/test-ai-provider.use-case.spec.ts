import { AiNotConfiguredError } from "../domain/ai-content.errors";

import { TestAiProviderUseCase } from "./test-ai-provider.use-case";

function build(available = true) {
  const generator = {
    isAvailable: jest.fn().mockResolvedValue(available),
    generate: jest.fn().mockResolvedValue(" OK "),
  };
  const images = {
    isAvailable: jest.fn().mockResolvedValue(true),
    generate: jest.fn().mockResolvedValue(Buffer.alloc(2048)),
  };
  return { generator, images, useCase: new TestAiProviderUseCase(generator, images) };
}

describe("TestAiProviderUseCase", () => {
  it("teste le fournisseur de texte avec une requête minimale", async () => {
    const ctx = build();
    expect(await ctx.useCase.execute("content")).toEqual({
      ok: true,
      detail: "Réponse reçue : OK",
    });
    expect(ctx.generator.generate).toHaveBeenCalledWith(expect.objectContaining({ maxTokens: 16 }));
  });

  it("refuse l'essai texte sans clé API", async () => {
    await expect(build(false).useCase.execute("content")).rejects.toBeInstanceOf(
      AiNotConfiguredError,
    );
  });

  it("teste le fournisseur d'images et indique la taille reçue", async () => {
    const ctx = build();
    expect(await ctx.useCase.execute("image")).toEqual({ ok: true, detail: "Image reçue (2 Ko)." });
  });
});
