"use client";

import { Trophy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { progressPercent } from "../lib/outline";

import { useCopy } from "@/lib/i18n/client";

const RADIUS = 14;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Indicateur circulaire de progression ; le clic ouvre une bulle « X leçons terminées sur Y ». */
export function ProgressRing({ done, total, buttonClass }: { done: number; total: number; buttonClass: string }) {
  const copy = useCopy();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const percent = progressPercent(done, total);
  const label = copy.player.progress(done, total);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button type="button" aria-expanded={open} aria-controls="player-progress" aria-label={label} onClick={() => setOpen((v) => !v)} className={buttonClass}>
        <svg viewBox="0 0 32 32" className="h-8 w-8 -rotate-90" aria-hidden="true">
          <circle cx="16" cy="16" r={RADIUS} fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
          <circle
            cx="16"
            cy="16"
            r={RADIUS}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - percent / 100)}
          />
        </svg>
        <Trophy className="absolute h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <div
        id="player-progress"
        hidden={!open}
        className="absolute end-0 top-full z-10 mt-2 w-60 rounded-md border border-line bg-card p-3 text-sm text-ink shadow-lift"
      >
        <p className="font-semibold">{label}</p>
        <p className="mt-1 text-xs text-subtle">{percent} %</p>
      </div>
    </div>
  );
}
