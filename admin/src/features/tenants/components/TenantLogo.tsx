"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

const SIZES = { sm: "h-8 w-8 text-xs", md: "h-10 w-10 text-sm", lg: "h-14 w-14 text-base" } as const;

function initialsOf(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase())
      .join("") || "?"
  );
}

const UPLOADED_LOGO = /\/assets\/logos\/([0-9a-f-]{36}\.(?:png|jpg|webp))$/i;

/**
 * Adresse d'affichage d'un logo. Un fichier téléversé sur la plateforme est servi par l'API (par exemple `http://localhost:3001/…`),
 * adresse qui n'existe pas pour un autre appareil (téléphone sur le réseau local) : on le charge via l'admin (`/api/logos/…`),
 * qui relaie le fichier. Un logo externe (https) est utilisé tel quel.
 */
export function displayLogoUrl(logoUrl: string): string {
  const uploaded = UPLOADED_LOGO.exec(logoUrl);
  return uploaded?.[1] ? `/api/logos/${uploaded[1]}` : logoUrl;
}

/** Logo d'une entreprise ; à défaut (ou si l'image ne charge pas), ses initiales sur la couleur de marque. */
export function TenantLogo({ name, logoUrl, size = "sm", className }: { name: string; logoUrl?: string | null; size?: keyof typeof SIZES; className?: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (logoUrl && failedUrl !== logoUrl) {
    return (
      // Logo téléversé par l'entreprise : URL libre, donc <img> et non next/image.
      // `alt` vide : le nom de l'entreprise est toujours affiché à côté ; un texte de remplacement ne doit pas casser la mise en page.
      <img
        src={displayLogoUrl(logoUrl)}
        alt=""
        onError={() => setFailedUrl(logoUrl)}
        className={cn("shrink-0 rounded-md border border-border bg-surface object-contain", SIZES[size], className)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn("flex shrink-0 items-center justify-center rounded-md bg-brand/15 font-semibold text-brand", SIZES[size], className)}
    >
      {initialsOf(name)}
    </span>
  );
}
