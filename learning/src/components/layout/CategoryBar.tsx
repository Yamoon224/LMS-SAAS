"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { useCopy } from "@/lib/i18n/client";
import { CategoryName } from "@/components/CategoryName";

const arrowClass =
  "absolute inset-y-0 z-10 flex w-10 items-center justify-center bg-card text-ink hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

/** Barre de catégories : défilement horizontal (flèches, molette, tactile) avec flèches affichées seulement si utile. */
export function CategoryBar({ categories, label }: { categories: string[]; label: string }) {
  const copy = useCopy();
  const scroller = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const offset = Math.abs(el.scrollLeft);
    setCanPrev(offset > 4);
    setCanNext(offset + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update, categories]);

  function scrollByPage(direction: 1 | -1) {
    const el = scroller.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * (rtl ? -1 : 1) * el.clientWidth * 0.7, behavior: reduced ? "auto" : "smooth" });
  }

  // Molette verticale -> défilement horizontal (souris sans pavé tactile).
  function onWheel(event: React.WheelEvent<HTMLUListElement>) {
    const el = scroller.current;
    if (!el || el.scrollWidth <= el.clientWidth || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    el.scrollLeft += event.deltaY;
  }

  return (
    <nav aria-label={label} className="relative border-t border-line">
      {canPrev && (
        <button type="button" onClick={() => scrollByPage(-1)} aria-label={copy.shell.prev} className={`${arrowClass} start-0`}>
          <ChevronLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
        </button>
      )}
      <ul
        ref={scroller}
        onScroll={update}
        onWheel={onWheel}
        className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 [scrollbar-width:none] motion-safe:scroll-smooth sm:px-6 [&::-webkit-scrollbar]:hidden [&>li:first-child]:ms-auto [&>li:last-child]:me-auto"
      >
        {categories.map((category) => (
          <li key={category} className="shrink-0">
            <Link
              href={`/courses?category=${encodeURIComponent(category)}`}
              className="flex min-h-[44px] items-center whitespace-nowrap rounded-md px-3 text-sm text-ink hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <CategoryName value={category} />
            </Link>
          </li>
        ))}
      </ul>
      {canNext && (
        <button type="button" onClick={() => scrollByPage(1)} aria-label={copy.shell.next} className={`${arrowClass} end-0`}>
          <ChevronRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
        </button>
      )}
    </nav>
  );
}
