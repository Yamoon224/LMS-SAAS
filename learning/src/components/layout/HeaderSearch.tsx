"use client";

import { Search } from "lucide-react";
import { useEffect, useId, useRef } from "react";

import { useCopy } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/** Grande barre de recherche arrondie : envoie vers /courses?q= (paramètre de recherche du catalogue). */
export function HeaderSearch({ className, focusOnMount = false }: { className?: string; focusOnMount?: boolean }) {
  const copy = useCopy();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (focusOnMount) input.current?.focus();
  }, [focusOnMount]);
  return (
    <form action="/courses" method="get" role="search" className={cn("relative w-full", className)}>
      <label htmlFor={id} className="sr-only">
        {copy.shell.searchLabel}
      </label>
      <input
        id={id}
        ref={input}
        type="search"
        name="q"
        maxLength={100}
        placeholder={copy.shell.searchPlaceholder}
        className="min-h-[48px] w-full rounded-full border border-ink/70 bg-card ps-12 pe-4 text-sm placeholder:text-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      />
      <button
        type="submit"
        aria-label={copy.shell.searchLabel}
        className="absolute inset-y-0 start-0 flex w-12 items-center justify-center rounded-full text-ink hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Search className="h-5 w-5" aria-hidden="true" />
      </button>
    </form>
  );
}
