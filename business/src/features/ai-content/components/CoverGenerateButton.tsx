"use client";

import { Sparkles } from "lucide-react";

import { useGenerateCover, useTenantAiStatus } from "../hooks/useAiContent";
import { aiErrorMessage } from "../lib/ai-errors";

import { AiCostLine } from "./AiCostLine";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

/**
 * « Générer la couverture » : crée une image à partir du titre (et du sous-titre et de la catégorie s'ils sont
 * saisis) puis la place dans le champ de couverture. Masqué tant qu'aucun fournisseur d'images n'est configuré.
 * Débit en crédits IA uniquement si l'image est produite.
 */
export function CoverGenerateButton({
  title,
  subtitle,
  category,
  onGenerated,
}: {
  title: string;
  subtitle?: string;
  category?: string;
  onGenerated: (url: string) => void;
}) {
  const status = useTenantAiStatus();
  const generate = useGenerateCover();
  if (!status.data?.coverAvailable) return null;

  const trimmed = title.trim();
  function run() {
    generate.mutate(
      {
        title: trimmed,
        ...(subtitle?.trim() ? { subtitle: subtitle.trim() } : {}),
        ...(category?.trim() ? { category: category.trim() } : {}),
      },
      { onSuccess: onGenerated },
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <AiCostLine status={status.data} kind="cover" label="Image de couverture par IA" />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={generate.isPending || trimmed.length < 3}
          onClick={run}
        >
          {generate.isPending ? <Spinner /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
          {generate.isPending ? "Génération en cours (jusqu'à 30 s)…" : "Générer la couverture"}
        </Button>
        {trimmed.length < 3 && (
          <span className="text-muted-foreground text-xs">Saisissez d&apos;abord le titre.</span>
        )}
      </div>
      {generate.isError && (
        <p className="text-danger text-sm" role="alert">
          {aiErrorMessage(generate.error)}
        </p>
      )}
    </div>
  );
}
