"use client";

import { ChevronDown, FileText, Headphones, Image as ImageIcon, Link2, PlayCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useId, useState } from "react";

import type { CourseDetail } from "../../schemas/course.schema";

import { toggleAll, toggleOne } from "./landing";

import { useCopy } from "@/lib/i18n/client";

const LESSON_ICONS: Record<string, LucideIcon> = {
  VIDEO: PlayCircle,
  AUDIO: Headphones,
  IMAGE: ImageIcon,
  LINK: Link2,
};

type Module = CourseDetail["syllabus"][number];

interface ModuleItemProps {
  module: Module;
  index: number;
  open: boolean;
  onToggle: () => void;
  baseId: string;
}

function ModuleItem({ module, index, open, onToggle, baseId }: ModuleItemProps) {
  const copy = useCopy();
  const panelId = `${baseId}-panel-${index}`;
  return (
    <li className="border-b border-line last:border-b-0">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex min-h-[56px] w-full items-center gap-3 bg-canvas px-4 py-3 text-start hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
        >
          <ChevronDown className={`h-4 w-4 shrink-0 motion-safe:transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
          <span className="min-w-0 flex-1 break-words text-sm font-bold">
            {copy.player.moduleLabel(index + 1)} · {module.title}
          </span>
          <span className="shrink-0 text-xs text-subtle">{copy.vitrine.landing.lessons(module.lessons.length)}</span>
        </button>
      </h3>
      <div id={panelId} hidden={!open}>
        <ul className="flex flex-col gap-3 px-4 py-3 text-sm">
          {module.lessons.map((lesson, lessonIndex) => {
            const Icon = LESSON_ICONS[lesson.resourceType] ?? FileText;
            return (
              <li key={`${lessonIndex}-${lesson.title}`} className="flex items-start gap-3">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-subtle" aria-hidden="true" />
                <span className="min-w-0 flex-1 break-words">{lesson.title}</span>
                <span className="shrink-0 text-xs text-subtle">{copy.player.lessonTypes[lesson.resourceType] ?? lesson.resourceType}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}

/** « Contenu du cours » : modules repliables (accordéon), « Tout développer / Tout réduire ». */
export function CourseContent({ course }: { course: CourseDetail }) {
  const copy = useCopy();
  const t = copy.vitrine.detail;
  const baseId = useId();
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const total = course.syllabus.length;
  const allOpen = total > 0 && open.size >= total;

  return (
    <section aria-labelledby="syllabus">
      <h2 id="syllabus" className="mb-3 font-display text-xl font-bold sm:text-2xl">
        {copy.vitrine.landing.contentTitle}
      </h2>
      {total === 0 ? (
        <p className="text-sm text-subtle">{t.syllabusEmpty}</p>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <p className="text-sm text-subtle">
              {t.syllabusSummary(course.modulesCount, course.lessonsCount)} · {t.syllabusHint}
            </p>
            <button
              type="button"
              onClick={() => setOpen((current) => toggleAll(current, total))}
              className="min-h-[44px] rounded-md px-2 text-sm font-bold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {allOpen ? copy.vitrine.landing.collapseAll : copy.vitrine.landing.expandAll}
            </button>
          </div>
          <ol className="overflow-hidden rounded-md border border-line">
            {course.syllabus.map((module, index) => (
              <ModuleItem
                key={`${index}-${module.title}`}
                module={module}
                index={index}
                open={open.has(index)}
                onToggle={() => setOpen((current) => toggleOne(current, index))}
                baseId={baseId}
              />
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
