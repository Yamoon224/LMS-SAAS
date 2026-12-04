"use client";

import { Heart } from "lucide-react";
import { useState } from "react";

import { useWishlist } from "../hooks/useWishlist";

import { WishlistGrid } from "./WishlistGrid";

import { EmptyState, ErrorState } from "@/components/feedback/states";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCopy } from "@/lib/i18n/client";

const PAGE_SIZE = 12;

/** Contenu de /wishlist : chargement, erreur, état vide, grille paginée. */
export function WishlistPage() {
  const copy = useCopy();
  const [page, setPage] = useState(1);
  const query = useWishlist(page, PAGE_SIZE);

  if (query.isLoading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-56" />
        ))}
      </div>
    );
  }
  if (query.isError) {
    return <ErrorState title={copy.wishlist.loadFailed} onRetry={() => void query.refetch()} />;
  }
  const data = query.data;
  if (!data || data.total === 0) {
    return (
      <EmptyState
        icon={Heart}
        message={`${copy.wishlist.emptyTitle}. ${copy.wishlist.empty}`}
        action={{ href: "/", label: copy.wishlist.emptyCta }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-subtle" aria-live="polite">
        {copy.wishlist.count(data.total)}
      </p>
      <WishlistGrid courses={data.items} />
      {data.totalPages > 1 && (
        <nav className="flex items-center justify-between gap-3" aria-label={copy.wishlist.title}>
          <Button type="button" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            <span aria-hidden="true" className="rtl:rotate-180">←</span>
            <span className="sr-only">{copy.vitrine.pagination.previous}</span>
          </Button>
          <span className="text-sm text-subtle">{copy.vitrine.pagination.page(page, data.totalPages)}</span>
          <Button type="button" variant="outline" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>
            <span aria-hidden="true" className="rtl:rotate-180">→</span>
            <span className="sr-only">{copy.vitrine.pagination.next}</span>
          </Button>
        </nav>
      )}
    </div>
  );
}
