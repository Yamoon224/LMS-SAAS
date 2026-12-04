"use client";

import { Star } from "lucide-react";

import { useCopy, useLocale } from "@/lib/i18n/client";
import { INTL_TAGS } from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";

const SIZES = { sm: "h-3.5 w-3.5", md: "h-4 w-4", lg: "h-5 w-5" } as const;

interface StarRatingProps {
  /** Note de 0 à 5 (décimales acceptées : 4,5 = quatre étoiles et demie). */
  value: number;
  /** Nombre d'avis, affiché entre parenthèses. */
  count?: number;
  size?: keyof typeof SIZES;
  className?: string;
}

/** Étoiles en lecture seule ; le texte alternatif (« 4,5 sur 5 ») est porté par un seul élément `role="img"`. */
export function StarRating({ value, count, size = "md", className }: StarRatingProps) {
  const copy = useCopy();
  const locale = useLocale();
  const safe = Math.min(5, Math.max(0, Number.isFinite(value) ? value : 0));
  const formatted = new Intl.NumberFormat(INTL_TAGS[locale], { maximumFractionDigits: 1 }).format(safe);
  const label = copy.reviews.ratingAria(formatted);

  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <span role="img" aria-label={label} className="inline-flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((n) => {
          const fill = Math.min(1, Math.max(0, safe - (n - 1)));
          return (
            <span key={n} className={cn("relative inline-block", SIZES[size])} aria-hidden="true">
              <Star className={cn("absolute inset-0 text-amber-400", SIZES[size])} />
              <span
                className="absolute inset-y-0 start-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <Star className={cn("fill-amber-400 text-amber-400", SIZES[size])} />
              </span>
            </span>
          );
        })}
      </span>
      {typeof count === "number" && (
        <span className="text-xs text-subtle" aria-hidden="true">
          ({new Intl.NumberFormat(INTL_TAGS[locale]).format(count)})
        </span>
      )}
    </span>
  );
}
