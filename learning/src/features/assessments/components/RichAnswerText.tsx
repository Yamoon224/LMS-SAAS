"use client";

import { useMemo } from "react";

import { SafeHtml } from "@/features/player/components/SafeHtml";
import { sanitizeLessonHtml } from "@/features/player/lib/sanitize-html";

const HAS_TAG = /<\/?[a-z][^>]*>/i;

/** Libellé de réponse : HTML en ligne assaini (gras, italique, code). Un texte brut ancien reste affiché tel quel. */
export function InlineHtml({ html, className }: { html: string; className?: string }) {
  const clean = useMemo(() => {
    // Un libellé reste en ligne : les paragraphes éventuels deviennent de simples espaces.
    const inline = html.replace(/<\/p>\s*<p[^>]*>/gi, " ").replace(/<\/?p[^>]*>/gi, "");
    return sanitizeLessonHtml(inline);
  }, [html]);
  return <span className={className} dangerouslySetInnerHTML={{ __html: clean }} />;
}

/** Explication : HTML assaini ; un texte brut ancien conserve ses retours à la ligne. */
export function ExplanationHtml({ html, className }: { html: string; className?: string }) {
  return (
    <SafeHtml
      html={html}
      className={HAS_TAG.test(html) ? className : `${className ?? ""} whitespace-pre-line`}
    />
  );
}
