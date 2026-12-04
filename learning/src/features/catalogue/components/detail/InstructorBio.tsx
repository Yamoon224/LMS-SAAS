"use client";

import { useId, useState } from "react";

import { isLongText } from "./landing";

import { useCopy } from "@/lib/i18n/client";

/** Biographie du formateur, repliable (« Voir plus / Voir moins »). Texte brut : aucun HTML injecté. */
export function InstructorBio({ text }: { text: string }) {
  const copy = useCopy();
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const long = isLongText(text);

  return (
    <div>
      <p id={id} className={`whitespace-pre-line break-words text-sm leading-relaxed ${long && !expanded ? "line-clamp-4" : ""}`}>
        {text}
      </p>
      {long && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded((value) => !value)}
          className="min-h-[44px] rounded-md text-sm font-bold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {expanded ? copy.vitrine.landing.showLess : copy.vitrine.landing.showMore}
        </button>
      )}
    </div>
  );
}
