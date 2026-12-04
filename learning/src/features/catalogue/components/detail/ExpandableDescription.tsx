"use client";

import { useId, useState } from "react";

import { isLongText } from "./landing";

import { useCopy } from "@/lib/i18n/client";

/** Description repliable (« Voir plus / Voir moins »). Texte brut : aucun HTML injecté. */
export function ExpandableDescription({ text, title }: { text: string; title: string }) {
  const copy = useCopy();
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const long = isLongText(text);

  return (
    <section aria-labelledby="about">
      <h2 id="about" className="mb-3 font-display text-xl font-bold sm:text-2xl">
        {title}
      </h2>
      <p id={id} className={`whitespace-pre-line text-sm leading-relaxed sm:text-base ${long && !expanded ? "line-clamp-6" : ""}`}>
        {text}
      </p>
      {long && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded((value) => !value)}
          className="mt-1 min-h-[44px] rounded-md text-sm font-bold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {expanded ? copy.vitrine.landing.showLess : copy.vitrine.landing.showMore}
        </button>
      )}
    </section>
  );
}
