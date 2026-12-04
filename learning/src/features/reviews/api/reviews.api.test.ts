import { beforeEach, describe, expect, it, vi } from "vitest";

const get = vi.fn();
const put = vi.fn();
const del = vi.fn();

vi.mock("@/lib/api-client", () => {
  class ApiError extends Error {
    constructor(
      readonly status: number,
      message: string,
    ) {
      super(message);
    }
  }
  return { ApiError, apiClient: { get: (...a: unknown[]) => get(...a), put: (...a: unknown[]) => put(...a), delete: (...a: unknown[]) => del(...a) } };
});

import { deleteMyReview, fetchMyReview, fetchReviews, saveMyReview } from "./reviews.api";

import { ApiError } from "@/lib/api-client";

const mine = { rating: 4, comment: null, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" };

describe("reviews.api", () => {
  beforeEach(() => vi.resetAllMocks());

  it("fetchReviews valide la réponse et pagine", async () => {
    get.mockResolvedValue({
      summary: { average: 4.5, count: 2, distribution: { "5": 1, "4": 1, "3": 0, "2": 0, "1": 0 } },
      items: [],
      page: 2,
      pageSize: 10,
      total: 2,
    });
    const page = await fetchReviews("c 1", 2);
    expect(get).toHaveBeenCalledWith("/public/courses/c%201/reviews?page=2&pageSize=10");
    expect(page.summary.average).toBe(4.5);
  });

  it("fetchMyReview : null sur 404, erreur relancée sinon", async () => {
    get.mockRejectedValueOnce(new ApiError(404, "x"));
    expect(await fetchMyReview("c1")).toBeNull();
    get.mockRejectedValueOnce(new ApiError(500, "x"));
    await expect(fetchMyReview("c1")).rejects.toBeInstanceOf(ApiError);
    get.mockResolvedValueOnce(mine);
    expect((await fetchMyReview("c1"))?.rating).toBe(4);
  });

  it("saveMyReview rogne le commentaire et l'omet s'il est vide", async () => {
    put.mockResolvedValue(mine);
    await saveMyReview("c1", { rating: 4, comment: "   " });
    expect(put).toHaveBeenLastCalledWith("/public/courses/c1/reviews/me", { rating: 4 });
    await saveMyReview("c1", { rating: 5, comment: " top " });
    expect(put).toHaveBeenLastCalledWith("/public/courses/c1/reviews/me", { rating: 5, comment: "top" });
  });

  it("deleteMyReview appelle DELETE", async () => {
    await deleteMyReview("c1");
    expect(del).toHaveBeenCalledWith("/public/courses/c1/reviews/me");
  });
});
