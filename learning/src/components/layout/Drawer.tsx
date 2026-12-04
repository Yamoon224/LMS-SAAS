"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";

import { useCopy } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Côté d'ancrage logique (start = gauche en LTR, droite en RTL). */
  side?: "start" | "end";
  children: React.ReactNode;
}

/** Tiroir modal basé sur <dialog> natif : piège de focus, Échap et restitution du focus assurés par le navigateur. */
export function Drawer({ open, onClose, title, side = "start", children }: DrawerProps) {
  const copy = useCopy();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    // Clic sur le fond (::backdrop) : confort souris ; le clavier ferme via Échap (événement natif `close`).
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className={cn(
        "m-0 h-dvh max-h-none w-[min(22rem,90vw)] max-w-none bg-card p-0 text-ink shadow-lift backdrop:bg-ink/50",
        side === "end" ? "ms-auto" : "me-auto",
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-4 py-2">
          <p className="font-display text-base font-bold">{title}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.common.close}
            className="flex h-[44px] w-[44px] items-center justify-center rounded-full hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </dialog>
  );
}
