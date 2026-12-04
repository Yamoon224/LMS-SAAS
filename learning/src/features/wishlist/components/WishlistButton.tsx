"use client";

import { Heart } from "lucide-react";
import { useState } from "react";

import { useToggleWishlist, useWishlistIds } from "../hooks/useWishlist";

import { useCopy } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

interface WishlistButtonProps {
  courseId: string;
  /** `icon` : cœur rond superposable à une carte ; `button` : bouton avec libellé (fiche formation). */
  variant?: "icon" | "button";
  className?: string;
}

/**
 * Cœur « liste de souhaits » (aria-pressed, optimiste). Un visiteur non connecté est redirigé vers /login
 * au clic. À placer HORS d'un lien (un bouton dans un lien est invalide) : par ex. en position absolue
 * au-dessus de la carte.
 */
export function WishlistButton({ courseId, variant = "icon", className }: WishlistButtonProps) {
  const copy = useCopy();
  const ids = useWishlistIds();
  const toggle = useToggleWishlist();
  const [message, setMessage] = useState("");
  const wishlisted = ids.data?.includes(courseId) ?? false;
  const label = wishlisted ? copy.wishlist.remove : copy.wishlist.add;

  function onClick() {
    const next = !wishlisted;
    toggle.mutate(
      { courseId, wishlisted: next },
      {
        onSuccess: (result) => {
          if (result && !result.wishlisted) setMessage(copy.wishlist.alreadyEnrolled);
          else setMessage(next ? copy.wishlist.addedLive : copy.wishlist.removedLive);
        },
        onError: () => setMessage(copy.wishlist.actionFailed),
      },
    );
  }

  return (
    <>
      <button
        type="button"
        aria-pressed={wishlisted}
        aria-label={variant === "icon" ? label : undefined}
        onClick={onClick}
        className={cn(
          "inline-flex min-h-[44px] items-center justify-center gap-2 border border-line bg-card font-semibold shadow-card transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
          variant === "icon" ? "min-w-[44px] rounded-full" : "rounded-md px-4 text-sm",
          className,
        )}
      >
        <Heart className={cn("h-5 w-5", wishlisted ? "fill-red-600 text-red-600" : "text-ink")} aria-hidden="true" />
        {variant === "button" && <span>{label}</span>}
      </button>
      <span role="status" className="sr-only">
        {message}
      </span>
    </>
  );
}
