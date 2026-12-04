"use client";

import { useId, useState } from "react";

import { LiveSessionsSection } from "@/features/live-sessions/components/LiveSessionsSection";
import { useLiveSessions } from "@/features/live-sessions/hooks/useLiveSessions";
import { ReviewForm } from "@/features/reviews/components/ReviewForm";
import { ReviewsSection } from "@/features/reviews/components/ReviewsSection";
import { useCopy } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

type TabId = "overview" | "live" | "reviews";

/**
 * Onglets sous le lecteur (modèle WAI-ARIA, flèches et Début/Fin au clavier). N'affiche que les onglets qui ont des
 * données : « Sessions live » n'apparaît que si la formation a des sessions. « Avis » : l'apprenant inscrit note le cours.
 */
export function LessonTabs({ courseId, overview }: { courseId: string | undefined; overview: React.ReactNode }) {
  const copy = useCopy();
  const baseId = useId();
  const sessions = useLiveSessions(courseId ?? "", Boolean(courseId));
  const hasLive = (sessions.data?.length ?? 0) > 0;
  const tabs: { id: TabId; label: string }[] = [{ id: "overview", label: copy.playerUi.overview }];
  if (hasLive && courseId) tabs.push({ id: "live", label: copy.live.title });
  if (courseId) tabs.push({ id: "reviews", label: copy.playerUi.reviewsTab });
  const [selected, setSelected] = useState<TabId>("overview");
  const active = tabs.some((tab) => tab.id === selected) ? selected : "overview";

  function onKeyDown(event: React.KeyboardEvent, index: number) {
    const last = tabs.length - 1;
    const target =
      event.key === "ArrowRight" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : null;
    if (target === null) return;
    event.preventDefault();
    const next = tabs[target];
    if (!next) return;
    setSelected(next.id);
    document.getElementById(`${baseId}-tab-${next.id}`)?.focus();
  }

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label={copy.playerUi.tabsLabel} className="flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            id={`${baseId}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={active === tab.id}
            aria-controls={`${baseId}-panel-${tab.id}`}
            tabIndex={active === tab.id ? 0 : -1}
            onClick={() => setSelected(tab.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "-mb-px min-h-[44px] shrink-0 border-b-2 px-4 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
              active === tab.id ? "border-ink text-ink" : "border-transparent text-subtle hover:text-ink",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          id={`${baseId}-panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${tab.id}`}
          hidden={active !== tab.id}
          className="flex flex-col gap-5"
        >
          {tab.id === "overview" ? (
            overview
          ) : tab.id === "reviews" ? (
            courseId && active === "reviews" ? (
              <>
                <ReviewForm courseId={courseId} />
                <ReviewsSection courseId={courseId} />
              </>
            ) : null
          ) : courseId ? (
            <LiveSessionsSection courseId={courseId} enabled />
          ) : null}
        </div>
      ))}
    </div>
  );
}
