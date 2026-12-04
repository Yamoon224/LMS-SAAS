import { ForbiddenActionError, NotFoundDomainError } from "@shared/errors";

import {
  DeleteMyReviewUseCase,
  GetMyReviewUseCase,
  GetReviewSummariesUseCase,
  ListPublicReviewsUseCase,
  ModerateReviewsUseCase,
  UpsertMyReviewUseCase,
} from "./review-use-cases";

const rec = (over: Record<string, unknown> = {}) => ({
  id: "r1",
  tenantId: "t1",
  courseId: "c1",
  userId: "u1",
  rating: 5,
  comment: "top",
  createdAt: new Date(0),
  updatedAt: new Date(0),
  ...over,
});

describe("reviews use cases", () => {
  const repo = {
    upsert: jest.fn(),
    findByCourseAndUser: jest.fn(),
    deleteByCourseAndUser: jest.fn(),
    findById: jest.fn(),
    deleteById: jest.fn(),
    listByCourse: jest.fn(),
    countByRating: jest.fn(),
    summaries: jest.fn(),
  };
  const courses = { assertCourseInTenant: jest.fn(), findPublished: jest.fn() };
  const enrollments = { hasContentAccess: jest.fn() };
  const audit = { record: jest.fn() };
  beforeEach(() => {
    jest.resetAllMocks();
    courses.assertCourseInTenant.mockResolvedValue(undefined);
    courses.findPublished.mockResolvedValue({});
  });

  describe("UpsertMyReviewUseCase", () => {
    const uc = new UpsertMyReviewUseCase(repo as never, courses as never, enrollments as never);
    const input = { tenantId: "t1", courseId: "c1", userId: "u1", rating: 5, comment: "<b>top</b>" };

    it("refuse sans accès au contenu", async () => {
      enrollments.hasContentAccess.mockResolvedValue(false);
      await expect(uc.execute(input)).rejects.toBeInstanceOf(ForbiddenActionError);
      expect(repo.upsert).not.toHaveBeenCalled();
    });

    it("404 si la formation est d'un autre tenant", async () => {
      courses.assertCourseInTenant.mockRejectedValue(new NotFoundDomainError("x"));
      await expect(uc.execute(input)).rejects.toBeInstanceOf(NotFoundDomainError);
    });

    it("assainit le commentaire et enregistre", async () => {
      enrollments.hasContentAccess.mockResolvedValue(true);
      repo.upsert.mockResolvedValue(rec());
      const out = await uc.execute(input);
      expect(repo.upsert).toHaveBeenCalledWith({
        tenantId: "t1",
        courseId: "c1",
        userId: "u1",
        rating: 5,
        comment: "top",
      });
      expect(out).toEqual({ rating: 5, comment: "top", createdAt: new Date(0), updatedAt: new Date(0) });
    });
  });

  it("GetMyReviewUseCase : 404 sans avis", async () => {
    const uc = new GetMyReviewUseCase(repo as never, courses as never);
    repo.findByCourseAndUser.mockResolvedValueOnce(null).mockResolvedValueOnce(rec());
    await expect(uc.execute("t1", "c1", "u1")).rejects.toBeInstanceOf(NotFoundDomainError);
    expect((await uc.execute("t1", "c1", "u1")).rating).toBe(5);
  });

  it("DeleteMyReviewUseCase : 404 si rien à supprimer", async () => {
    const uc = new DeleteMyReviewUseCase(repo as never, courses as never);
    repo.deleteByCourseAndUser.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    await expect(uc.execute("t1", "c1", "u1")).rejects.toBeInstanceOf(NotFoundDomainError);
    await expect(uc.execute("t1", "c1", "u1")).resolves.toBeUndefined();
  });

  describe("ListPublicReviewsUseCase", () => {
    const uc = new ListPublicReviewsUseCase(repo as never, courses as never);

    it("résumé, répartition, auteur abrégé, pagination bornée", async () => {
      repo.listByCourse.mockResolvedValue([{ ...rec(), authorFirstName: "Awa", authorLastName: "Diallo" }]);
      repo.countByRating.mockResolvedValue(
        new Map([
          [5, 2],
          [4, 1],
          [9, 4],
        ]),
      );
      const out = await uc.execute("t1", "c1", 2, 500);
      expect(out.summary).toEqual({
        average: 4.7,
        count: 3,
        distribution: { "5": 2, "4": 1, "3": 0, "2": 0, "1": 0 },
      });
      expect(out.items[0]).toEqual({ id: "r1", rating: 5, comment: "top", author: "Awa D.", createdAt: new Date(0) });
      expect(out).toMatchObject({ page: 2, pageSize: 50, total: 3 });
      expect(repo.listByCourse).toHaveBeenCalledWith("t1", "c1", { skip: 50, take: 50 });
    });

    it("sans avis : moyenne 0 ; valeurs invalides ramenées aux défauts", async () => {
      repo.listByCourse.mockResolvedValue([]);
      repo.countByRating.mockResolvedValue(new Map());
      const out = await uc.execute("t1", "c1", Number.NaN, -3);
      expect(out.summary.average).toBe(0);
      expect(out).toMatchObject({ page: 1, pageSize: 1 });
      const def = await uc.execute("t1", "c1");
      expect(def.pageSize).toBe(10);
    });

    it("404 si la formation n'est pas publiée", async () => {
      courses.findPublished.mockRejectedValue(new NotFoundDomainError("x"));
      await expect(uc.execute("t1", "c1")).rejects.toBeInstanceOf(NotFoundDomainError);
    });
  });

  describe("ModerateReviewsUseCase", () => {
    const uc = new ModerateReviewsUseCase(repo as never, courses as never, audit as never);

    it("liste les avis du tenant", async () => {
      repo.listByCourse.mockResolvedValue([{ ...rec(), authorFirstName: "Awa", authorLastName: "Diallo" }]);
      repo.countByRating.mockResolvedValue(new Map([[5, 1]]));
      const out = await uc.list("t1", "c1");
      expect(out.total).toBe(1);
      expect(out.items[0]!.author).toBe("Awa D.");
    });

    it("supprime et trace l'audit", async () => {
      repo.findById.mockResolvedValue(rec());
      await uc.remove({ tenantId: "t1", courseId: "c1", reviewId: "r1", actorId: "a1" });
      expect(repo.deleteById).toHaveBeenCalledWith("r1");
      expect(audit.record).toHaveBeenCalledWith(
        expect.objectContaining({ tenantId: "t1", actorId: "a1", action: "review.deleted", objectId: "r1" }),
      );
    });

    it.each([
      ["inconnu", null],
      ["autre tenant", rec({ tenantId: "t2" })],
      ["autre formation", rec({ courseId: "c2" })],
    ])("404 anti-IDOR : %s", async (_n, found) => {
      repo.findById.mockResolvedValue(found);
      await expect(
        uc.remove({ tenantId: "t1", courseId: "c1", reviewId: "r1", actorId: "a1" }),
      ).rejects.toBeInstanceOf(NotFoundDomainError);
      expect(repo.deleteById).not.toHaveBeenCalled();
    });
  });

  it("GetReviewSummariesUseCase dédoublonne les ids", async () => {
    const uc = new GetReviewSummariesUseCase(repo as never);
    repo.summaries.mockResolvedValue(new Map());
    await uc.execute(["a", "a", "b"]);
    expect(repo.summaries).toHaveBeenCalledWith(["a", "b"]);
  });
});
