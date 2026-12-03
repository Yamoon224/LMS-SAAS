import { NotFoundDomainError } from "@shared/errors";

import { InsufficientCreditsError } from "../domain/insufficient-credits.error";

import type { ConfirmTranslationUseCase } from "./confirm-translation.use-case";
import { CannotTranslateToSourceLocaleError } from "./estimate-translation.use-case";
import type { EstimateTranslationUseCase } from "./estimate-translation.use-case";
import {
  MAX_TRANSLATION_TARGETS,
  RequestCourseTranslationsUseCase,
} from "./request-course-translations.use-case";

function build() {
  let sequence = 0;
  const estimate = {
    execute: jest.fn().mockImplementation(async () => {
      sequence += 1;
      return { id: `job-${sequence}`, estimatedCredits: 12 };
    }),
  } as unknown as jest.Mocked<EstimateTranslationUseCase>;
  const confirm = {
    execute: jest.fn().mockResolvedValue(undefined),
  } as unknown as jest.Mocked<ConfirmTranslationUseCase>;
  return { useCase: new RequestCourseTranslationsUseCase(estimate, confirm), estimate, confirm };
}

describe("RequestCourseTranslationsUseCase", () => {
  it("estime puis confirme chaque langue, dans l'ordre", async () => {
    const { useCase, estimate, confirm } = build();
    const results = await useCase.execute("t1", "c1", ["en", "es"]);
    expect(results).toEqual([
      { locale: "en", status: "STARTED", jobId: "job-1", credits: 12 },
      { locale: "es", status: "STARTED", jobId: "job-2", credits: 12 },
    ]);
    expect(estimate.execute).toHaveBeenNthCalledWith(1, "c1", "t1", "en");
    expect(confirm.execute).toHaveBeenNthCalledWith(2, "job-2", "t1");
  });

  it("dédoublonne, ignore les valeurs vides et limite le nombre de langues", async () => {
    const { useCase, estimate } = build();
    const many = ["en", " en ", "", "es", "pt", "ar", "zh", "ru", "tr"];
    const results = await useCase.execute("t1", "c1", many);
    expect(results).toHaveLength(MAX_TRANSLATION_TARGETS);
    expect(estimate.execute).toHaveBeenCalledTimes(MAX_TRANSLATION_TARGETS);
    expect(results.map((result) => result.locale)).toEqual(["en", "es", "pt", "ar", "zh"]);
  });

  it("rapporte les crédits insuffisants sans lever, et continue avec les autres langues", async () => {
    const { useCase, confirm } = build();
    confirm.execute
      .mockRejectedValueOnce(
        new InsufficientCreditsError("Solde insuffisant: 3 disponible(s), 12 requis."),
      )
      .mockResolvedValueOnce(undefined);
    const results = await useCase.execute("t1", "c1", ["en", "es"]);
    expect(results[0]).toMatchObject({ locale: "en", status: "INSUFFICIENT_CREDITS" });
    expect(results[0]?.message).toContain("insuffisant");
    expect(results[1]).toMatchObject({ locale: "es", status: "STARTED" });
  });

  it("ignore la langue source, rapporte une erreur métier et masque une erreur technique", async () => {
    const { useCase, estimate } = build();
    estimate.execute
      .mockRejectedValueOnce(
        new CannotTranslateToSourceLocaleError("Langue identique à la source."),
      )
      .mockRejectedValueOnce(new NotFoundDomainError("Formation introuvable."))
      .mockRejectedValueOnce(new Error("connexion base perdue : secret interne"));
    const results = await useCase.execute("t1", "c1", ["fr", "en", "es"]);
    expect(results[0]).toMatchObject({ locale: "fr", status: "SKIPPED" });
    expect(results[1]).toMatchObject({
      locale: "en",
      status: "FAILED",
      message: "Formation introuvable.",
    });
    expect(results[2]).toMatchObject({ locale: "es", status: "FAILED" });
    expect(results[2]?.message).not.toContain("secret");
  });

  it("ne fait rien sans langue demandée", async () => {
    const { useCase, estimate } = build();
    expect(await useCase.execute("t1", "c1", [])).toEqual([]);
    expect(estimate.execute).not.toHaveBeenCalled();
  });
});
