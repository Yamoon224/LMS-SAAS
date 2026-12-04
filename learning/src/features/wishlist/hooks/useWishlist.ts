"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { addToWishlist, fetchWishlist, fetchWishlistIds, removeFromWishlist } from "../api/wishlist.api";

export const wishlistIdsKey = ["wishlist", "ids"] as const;
export const wishlistListKey = ["wishlist", "list"] as const;

/** Ids des formations souhaitées (vide hors connexion) : partagé par tous les cœurs de la page. */
export function useWishlistIds() {
  return useQuery({ queryKey: wishlistIdsKey, queryFn: fetchWishlistIds, staleTime: 60_000, retry: false });
}

export function useWishlist(page = 1, pageSize = 12) {
  return useQuery({ queryKey: [...wishlistListKey, page, pageSize], queryFn: () => fetchWishlist(page, pageSize) });
}

/**
 * Bascule optimiste : le cœur change tout de suite, puis revient en arrière si l'appel échoue (ou si la
 * formation n'a pas pu être ajoutée car l'apprenant y a déjà accès).
 */
export function useToggleWishlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ courseId, wishlisted }: { courseId: string; wishlisted: boolean }) => {
      if (wishlisted) return addToWishlist(courseId);
      await removeFromWishlist(courseId);
      return null;
    },
    onMutate: async ({ courseId, wishlisted }) => {
      await queryClient.cancelQueries({ queryKey: wishlistIdsKey });
      const previous = queryClient.getQueryData<string[]>(wishlistIdsKey);
      const base = (previous ?? []).filter((id) => id !== courseId);
      queryClient.setQueryData<string[]>(wishlistIdsKey, wishlisted ? [courseId, ...base] : base);
      return { previous };
    },
    onError: (_error, _vars, context) => {
      queryClient.setQueryData(wishlistIdsKey, context?.previous ?? []);
    },
    onSuccess: (result, { courseId }) => {
      if (result && !result.wishlisted) {
        queryClient.setQueryData<string[]>(wishlistIdsKey, (ids) => (ids ?? []).filter((id) => id !== courseId));
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: wishlistIdsKey });
      void queryClient.invalidateQueries({ queryKey: wishlistListKey });
    },
  });
}
