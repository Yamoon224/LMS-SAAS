import { afterEach, describe, expect, it, vi } from "vitest";

import { addToWishlist, fetchWishlistIds, removeFromWishlist } from "./wishlist.api";

function mockFetch(status: number, body?: unknown) {
  const fn = vi.fn().mockResolvedValue({ status, ok: status < 400, json: async () => body });
  vi.stubGlobal("fetch", fn);
  return fn;
}

describe("wishlist.api", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("fetchWishlistIds renvoie une liste vide hors connexion, sans redirection", async () => {
    mockFetch(401);
    await expect(fetchWishlistIds()).resolves.toEqual([]);
  });

  it("fetchWishlistIds lit les identifiants", async () => {
    mockFetch(200, { courseIds: ["c1"] });
    await expect(fetchWishlistIds()).resolves.toEqual(["c1"]);
  });

  it("addToWishlist poste vers la formation et valide la réponse", async () => {
    const fn = mockFetch(200, { courseId: "c1", wishlisted: true });
    await expect(addToWishlist("c 1")).resolves.toEqual({ courseId: "c1", wishlisted: true });
    expect(fn).toHaveBeenCalledWith("/api/backend/public/wishlist/c%201", expect.objectContaining({ method: "POST" }));
  });

  it("removeFromWishlist utilise DELETE et lève sur erreur", async () => {
    const fn = mockFetch(204);
    await removeFromWishlist("c1");
    expect(fn).toHaveBeenCalledWith("/api/backend/public/wishlist/c1", expect.objectContaining({ method: "DELETE" }));
    mockFetch(500);
    await expect(removeFromWishlist("c1")).rejects.toThrow();
  });
});
