"use client";

import { ChevronDown } from "lucide-react";
import { useId, useRef, useState } from "react";

import { cn } from "@/lib/utils";

interface HoverMenuProps {
  label: string;
  /** Appelé à l'ouverture (ex. charger des données à la demande). */
  onOpenChange?: (open: boolean) => void;
  panelClassName?: string;
  children: React.ReactNode;
}

/**
 * Menu déroulant façon Udemy : s'ouvre au survol (souris) ou au clic / clavier, se ferme avec Échap
 * ou quand le focus / le pointeur le quitte. Le contenu est un simple panneau de liens.
 */
export function HoverMenu({ label, onOpenChange, panelClassName, children }: HoverMenuProps) {
  const [open, setOpenState] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  function setOpen(next: boolean) {
    setOpenState(next);
    onOpenChange?.(next);
  }

  return (
    // Conteneur qui délègue les événements de ses enfants interactifs (bouton + liens).
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      ref={rootRef}
      className="relative"
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") setOpen(false);
      }}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          buttonRef.current?.focus();
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className="flex min-h-[44px] items-center gap-1 rounded-md px-3 text-sm font-medium text-ink hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {label}
        <ChevronDown aria-hidden="true" className={cn("h-4 w-4 transition-transform motion-reduce:transition-none", open && "rotate-180")} />
      </button>
      <div
        id={panelId}
        hidden={!open}
        className={cn("absolute start-0 top-full z-50 pt-1", panelClassName)}
      >
        <div className="rounded-md border border-line bg-card p-2 shadow-lift" onClick={() => setOpen(false)} role="presentation">
          {children}
        </div>
      </div>
    </div>
  );
}
