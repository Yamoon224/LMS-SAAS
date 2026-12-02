"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import * as React from "react";

import { filterOptions } from "@/lib/searchable-options";
import type { SearchableOption } from "@/lib/searchable-options";
import { cn } from "@/lib/utils";

interface SearchableSelectProps {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly SearchableOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
}

/**
 * Liste déroulante avec recherche (combobox ARIA) : un champ de filtre dans la liste, navigation au clavier
 * (flèches, Entrée, Échap, Début/Fin) et message « Aucun résultat ». Une valeur absente de la liste reste affichée.
 */
export function SearchableSelect({
  id,
  value,
  onValueChange,
  options,
  placeholder = "Choisir…",
  searchPlaceholder = "Rechercher…",
  emptyMessage = "Aucun résultat",
  disabled,
  invalid,
  className,
}: SearchableSelectProps) {
  const reactId = React.useId();
  const listId = `${reactId}-list`;
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);

  const filtered = React.useMemo(() => filterOptions(options, query), [options, query]);
  const selected = options.find((option) => option.value === value);
  const label = selected?.label ?? value;

  const close = React.useCallback((refocus: boolean) => {
    setOpen(false);
    setQuery("");
    if (refocus) triggerRef.current?.focus();
  }, []);

  React.useEffect(() => {
    if (!open) return;
    searchRef.current?.focus();
    const index = options.findIndex((option) => option.value === value);
    setActive(index >= 0 ? index : 0);
    function onPointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) close(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, options, value, close]);

  React.useEffect(() => {
    if (open)
      document.getElementById(`${reactId}-opt-${active}`)?.scrollIntoView?.({ block: "nearest" });
  }, [active, open, reactId]);

  function choose(option: SearchableOption) {
    onValueChange(option.value);
    close(true);
  }

  function onSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActive((index) => Math.min(index + 1, Math.max(filtered.length - 1, 0)));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActive((index) => Math.max(index - 1, 0));
        break;
      case "Home":
        event.preventDefault();
        setActive(0);
        break;
      case "End":
        event.preventDefault();
        setActive(Math.max(filtered.length - 1, 0));
        break;
      case "Enter": {
        event.preventDefault();
        const option = filtered[active];
        if (option) choose(option);
        break;
      }
      case "Escape":
        event.preventDefault();
        close(true);
        break;
      case "Tab":
        close(false);
        break;
    }
  }

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-invalid={invalid}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
            event.preventDefault();
            setOpen(true);
          }
        }}
        className="border-border bg-surface focus-visible:ring-ring/30 aria-[invalid=true]:border-danger flex h-11 w-full items-center justify-between gap-2 rounded-lg border px-3 text-base shadow-sm focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50 sm:h-9 sm:text-sm"
      >
        <span className={cn("truncate", label === "" && "text-muted-foreground")}>
          {label === "" ? placeholder : label}
        </span>
        <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 opacity-60" />
      </button>

      {open && (
        <div className="border-border bg-surface absolute z-50 mt-1 w-full min-w-[12rem] overflow-hidden rounded-lg border shadow-lg">
          <div className="border-border flex items-center gap-2 border-b px-3">
            <Search aria-hidden="true" className="h-4 w-4 shrink-0 opacity-60" />
            <input
              ref={searchRef}
              type="text"
              role="searchbox"
              aria-label={searchPlaceholder}
              aria-controls={listId}
              aria-activedescendant={filtered[active] ? `${reactId}-opt-${active}` : undefined}
              value={query}
              placeholder={searchPlaceholder}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={onSearchKeyDown}
              className="placeholder:text-muted-foreground h-10 w-full bg-transparent text-sm outline-none"
            />
          </div>
          <ul id={listId} role="listbox" className="max-h-60 overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <li role="presentation" className="text-muted-foreground px-3 py-2 text-sm">
                {emptyMessage}
              </li>
            ) : (
              filtered.map((option, index) => (
                // Le clavier passe par le champ de recherche (aria-activedescendant) : l'option n'est pas focalisable.
                // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                <li
                  key={option.value}
                  id={`${reactId}-opt-${index}`}
                  role="option"
                  aria-selected={option.value === value}
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={() => choose(option)}
                  onPointerMove={() => setActive(index)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-2 text-sm",
                    index === active && "bg-muted",
                  )}
                >
                  <span className="truncate">{option.label}</span>
                  {option.value === value && (
                    <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
                  )}
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
