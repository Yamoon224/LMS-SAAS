"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";

import { useCopy } from "@/lib/i18n/client";

interface CourseCarouselProps {
  title: string;
  subtitle?: string;
  seeAll?: { href: string; label: string };
  /** Éléments <li> (cartes) rendus côté serveur. */
  children: React.ReactNode;
}

const arrowClass =
  "absolute top-[5.5rem] z-10 hidden h-12 w-12 items-center justify-center rounded-full border border-ink bg-card text-ink shadow-lift hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:hidden md:flex";

/** Rangée horizontale façon Udemy : défilement avec accroche (scroll-snap) et flèches précédent/suivant sur desktop. */
export function CourseCarousel({ title, subtitle, seeAll, children }: CourseCarouselProps) {
  const copy = useCopy();
  const titleId = useId();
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
  }, [update]);

  function scrollByPage(direction: 1 | -1) {
    const el = scroller.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * (rtl ? -1 : 1) * el.clientWidth * 0.9, behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id={titleId} className="font-display text-xl font-bold tracking-tight sm:text-2xl">
            {title}
          </h2>
          {subtitle && <p className="mt-1 text-sm text-subtle">{subtitle}</p>}
        </div>
        {seeAll && (
          <Link href={seeAll.href} className="flex min-h-[44px] items-center text-sm font-semibold text-primary hover:underline">
            {seeAll.label}
            <span aria-hidden="true" className="ms-1 inline-block rtl:rotate-180">
              →
            </span>
          </Link>
        )}
      </div>
      <div className="relative">
        <button
          type="button"
          onClick={() => scrollByPage(-1)}
          disabled={!canPrev}
          aria-label={`${copy.shell.prev} : ${title}`}
          className={`${arrowClass} -start-5`}
        >
          <ChevronLeft className="h-6 w-6 rtl:rotate-180" aria-hidden="true" />
        </button>
        <ul
          ref={scroller}
          onScroll={update}
          className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-2 [scrollbar-width:none] motion-safe:scroll-smooth [&::-webkit-scrollbar]:hidden"
        >
          {children}
        </ul>
        <button
          type="button"
          onClick={() => scrollByPage(1)}
          disabled={!canNext}
          aria-label={`${copy.shell.next} : ${title}`}
          className={`${arrowClass} -end-5`}
        >
          <ChevronRight className="h-6 w-6 rtl:rotate-180" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
