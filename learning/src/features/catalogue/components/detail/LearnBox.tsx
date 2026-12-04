import { Check } from "lucide-react";

import { learningPoints } from "./landing";

/** « Ce que vous allez apprendre » : liste à 2 colonnes (objectifs du cours, sinon titres des modules). */
export function LearnBox({
  modules,
  objectives,
  title,
}: {
  modules: ReadonlyArray<{ title: string }>;
  objectives?: ReadonlyArray<string>;
  title: string;
}) {
  const items = learningPoints(objectives, modules);
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="learn-title" className="rounded-lg border border-line p-5 sm:p-6">
      <h2 id="learn-title" className="mb-4 font-display text-xl font-bold sm:text-2xl">
        {title}
      </h2>
      <ul className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
            <span className="min-w-0 break-words">{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
