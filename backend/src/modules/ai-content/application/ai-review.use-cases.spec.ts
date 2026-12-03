import type { CoursesFacade } from "@modules/courses/courses.facade";
import { NotFoundDomainError } from "@shared/errors";

import type { AiContentRepositoryPort } from "../domain/ai-content.repository.port";

import { GetAiReviewStatusUseCase, MarkAiContentReviewedUseCase } from "./ai-review.use-cases";

function build() {
  const courses = {
    assertCourseInTenant: jest.fn().mockResolvedValue(undefined),
  } as unknown as jest.Mocked<CoursesFacade>;
  const status = { modules: [{ moduleId: "m1", title: "Bases" }], exam: true, pendingCount: 2 };
  const repository = {
    readReviewStatus: jest.fn().mockResolvedValue(status),
    markReviewed: jest.fn().mockResolvedValue(4),
  } as unknown as jest.Mocked<AiContentRepositoryPort>;
  return { courses, repository, status };
}

describe("GetAiReviewStatusUseCase", () => {
  it("renvoie le contenu IA à relire de la formation de l'entreprise", async () => {
    const ctx = build();
    expect(
      await new GetAiReviewStatusUseCase(ctx.courses, ctx.repository).execute("c1", "t1"),
    ).toEqual(ctx.status);
    expect(ctx.courses.assertCourseInTenant).toHaveBeenCalledWith("c1", "t1");
  });

  it("refuse une formation d'une autre entreprise sans rien lire", async () => {
    const ctx = build();
    ctx.courses.assertCourseInTenant.mockRejectedValue(new NotFoundDomainError("introuvable"));
    await expect(
      new GetAiReviewStatusUseCase(ctx.courses, ctx.repository).execute("c1", "t2"),
    ).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(ctx.repository.readReviewStatus).not.toHaveBeenCalled();
  });
});

describe("MarkAiContentReviewedUseCase", () => {
  it("lève le brouillon du périmètre demandé et renvoie l'état à jour", async () => {
    const ctx = build();
    const result = await new MarkAiContentReviewedUseCase(ctx.courses, ctx.repository).execute(
      "c1",
      "t1",
      {
        moduleId: "m1",
      },
    );
    expect(ctx.repository.markReviewed).toHaveBeenCalledWith("c1", { moduleId: "m1" });
    expect(result).toEqual({ updated: 4, status: ctx.status });
  });

  it("ne modifie rien pour une formation d'une autre entreprise", async () => {
    const ctx = build();
    ctx.courses.assertCourseInTenant.mockRejectedValue(new NotFoundDomainError("introuvable"));
    await expect(
      new MarkAiContentReviewedUseCase(ctx.courses, ctx.repository).execute("c1", "t2", {}),
    ).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(ctx.repository.markReviewed).not.toHaveBeenCalled();
  });
});
