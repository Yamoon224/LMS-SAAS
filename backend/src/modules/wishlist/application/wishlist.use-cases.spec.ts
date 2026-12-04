import { NotFoundDomainError } from "@shared/errors";

import {
  AddToWishlistUseCase,
  ListWishlistIdsUseCase,
  ListWishlistUseCase,
  RemoveFromWishlistUseCase,
} from "./wishlist.use-cases";

const course = (id: string, published = true) => ({
  id,
  title: `T${id}`,
  subtitle: null,
  price: 10,
  compareAtPrice: null,
  currency: "EUR",
  type: "SELF_PACED",
  category: null,
  level: null,
  estimatedDurationMinutes: null,
  coverImageUrl: null,
  sourceLocale: "fr",
  publishedAt: null,
  description: "secret interne",
  isPurchasable: () => published,
});

describe("wishlist use cases", () => {
  const repo = { add: jest.fn(), remove: jest.fn(), listByUser: jest.fn() };
  const courses = { findPublished: jest.fn(), findManyInTenant: jest.fn() };
  const enrollments = { hasContentAccess: jest.fn() };
  const d1 = new Date("2026-01-02");
  const d2 = new Date("2026-01-01");
  beforeEach(() => jest.resetAllMocks());

  describe("add", () => {
    const uc = () => new AddToWishlistUseCase(repo as never, courses as never, enrollments as never);

    it("ajoute une formation publiée", async () => {
      enrollments.hasContentAccess.mockResolvedValue(false);
      await expect(uc().execute("u1", "t1", "c1")).resolves.toEqual({ courseId: "c1", wishlisted: true });
      expect(repo.add).toHaveBeenCalledWith("u1", "c1", "t1");
    });

    it("404 si la formation n'est pas publiée du tenant", async () => {
      courses.findPublished.mockRejectedValue(new NotFoundDomainError("x"));
      await expect(uc().execute("u1", "t1", "c1")).rejects.toBeInstanceOf(NotFoundDomainError);
      expect(repo.add).not.toHaveBeenCalled();
    });

    it("ignore proprement si déjà inscrit avec accès", async () => {
      enrollments.hasContentAccess.mockResolvedValue(true);
      await expect(uc().execute("u1", "t1", "c1")).resolves.toEqual({
        courseId: "c1",
        wishlisted: false,
        reason: "ALREADY_ENROLLED",
      });
      expect(repo.add).not.toHaveBeenCalled();
    });
  });

  it("remove délègue au dépôt", async () => {
    await new RemoveFromWishlistUseCase(repo as never).execute("u1", "t1", "c1");
    expect(repo.remove).toHaveBeenCalledWith("u1", "c1", "t1");
  });

  describe("ids", () => {
    const uc = () => new ListWishlistIdsUseCase(repo as never, courses as never);

    it("vide sans appeler les formations", async () => {
      repo.listByUser.mockResolvedValue([]);
      expect(await uc().execute("u1", "t1")).toEqual([]);
      expect(courses.findManyInTenant).not.toHaveBeenCalled();
    });

    it("exclut les formations non publiées et garde l'ordre", async () => {
      repo.listByUser.mockResolvedValue([
        { courseId: "c2", createdAt: d1 },
        { courseId: "c1", createdAt: d2 },
        { courseId: "c3", createdAt: d2 },
      ]);
      courses.findManyInTenant.mockResolvedValue([course("c1"), course("c2", false), course("c3")]);
      expect(await uc().execute("u1", "t1")).toEqual(["c1", "c3"]);
    });
  });

  describe("list", () => {
    const uc = () => new ListWishlistUseCase(repo as never, courses as never);

    it("liste vide", async () => {
      repo.listByUser.mockResolvedValue([]);
      const page = await uc().execute("u1", "t1", 1, 12);
      expect(page).toMatchObject({ items: [], total: 0, totalPages: 1 });
    });

    it("projette en liste blanche, exclut dépubliées, pagine", async () => {
      repo.listByUser.mockResolvedValue([
        { courseId: "c1", createdAt: d1 },
        { courseId: "c2", createdAt: d2 },
        { courseId: "c3", createdAt: d2 },
      ]);
      courses.findManyInTenant.mockResolvedValue([course("c1"), course("c2", false), course("c3")]);
      const first = await uc().execute("u1", "t1", 1, 1);
      expect(first.total).toBe(2);
      expect(first.totalPages).toBe(2);
      expect(first.items.map((i) => i.id)).toEqual(["c1"]);
      expect(first.items[0]).not.toHaveProperty("description");
      expect(first.items[0]).toMatchObject({ addedAt: d1, language: "fr" });
      const second = await uc().execute("u1", "t1", 2, 1);
      expect(second.items.map((i) => i.id)).toEqual(["c3"]);
    });
  });
});
