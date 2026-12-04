import { addResultSchema, wishlistIdsSchema, wishlistPageSchema } from "../schemas/wishlist.schema";
import type { AddResult, WishlistPage } from "../schemas/wishlist.schema";

import { ApiError } from "@/lib/api-client";

const enc = encodeURIComponent;

/**
 * Requêtes dédiées : le client générique ne gère pas DELETE et redirige sur 401, or l'état des cœurs est lu
 * aussi par des visiteurs non connectés, pour qui cette lecture ne doit pas provoquer de redirection.
 */
async function call(method: "GET" | "POST" | "DELETE", path: string): Promise<Response> {
  return fetch(`/api/backend/public/wishlist${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });
}

function redirectToLogin(): void {
  if (window.location.pathname === "/login") return;
  const from = window.location.pathname + window.location.search;
  window.location.href = `/login?from=${encodeURIComponent(from)}`;
}

async function ensureOk(response: Response): Promise<void> {
  if (response.status === 401) {
    redirectToLogin();
    throw new ApiError(401, "Unauthorized");
  }
  if (!response.ok) throw new ApiError(response.status, `Erreur ${response.status}`);
}

/** Ids des formations souhaitées ; liste vide si le visiteur n'est pas connecté. */
export async function fetchWishlistIds(): Promise<string[]> {
  const response = await call("GET", "/ids");
  if (response.status === 401) return [];
  await ensureOk(response);
  return wishlistIdsSchema.parse(await response.json()).courseIds;
}

export async function fetchWishlist(page = 1, pageSize = 12): Promise<WishlistPage> {
  const response = await call("GET", `?page=${page}&pageSize=${pageSize}`);
  await ensureOk(response);
  return wishlistPageSchema.parse(await response.json());
}

export async function addToWishlist(courseId: string): Promise<AddResult> {
  const response = await call("POST", `/${enc(courseId)}`);
  await ensureOk(response);
  return addResultSchema.parse(await response.json());
}

export async function removeFromWishlist(courseId: string): Promise<void> {
  await ensureOk(await call("DELETE", `/${enc(courseId)}`));
}
