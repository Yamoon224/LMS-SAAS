"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Bot, Coins, Sparkles } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";

import { useAiRevenue, useAiSettings, useUpdateAiSettings } from "../hooks/useAiSettings";
import {
  AI_KIND_LABELS,
  AI_KINDS,
  AI_LIMIT_KEYS,
  AI_LIMIT_LABELS,
  buildAiSettingsFormSchema,
  buildAiSettingsPatch,
  toFormValues,
} from "../schemas/ai-settings.schema";
import type { AiSettingsFormValues, AiSettingsResponse } from "../schemas/ai-settings.schema";

import { ErrorBanner } from "@/components/feedback/ErrorBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, StickyFormBar } from "@/components/ui/form-bar";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { StatCard } from "@/components/ui/stat-card";
import { formatNumber } from "@/lib/format";

function RevenueCard() {
  const { data } = useAiRevenue();
  if (!data) return null;
  const last = data.months[data.months.length - 1];
  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenus en crédits IA (générations de contenu)</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            icon={Coins}
            label="Crédits consommés (12 mois)"
            value={formatNumber(data.totalCredits)}
          />
          <StatCard
            icon={Sparkles}
            label={last ? `Dernier mois (${last.month})` : "Dernier mois"}
            value={formatNumber(last?.credits ?? 0)}
          />
          <StatCard
            icon={Bot}
            label="Générations (dernier mois)"
            value={formatNumber(last?.generations ?? 0)}
          />
        </div>
        {data.months.length > 0 && (
          <ul className="text-muted-foreground grid gap-1 text-sm sm:grid-cols-2">
            {data.months.map((row) => (
              <li key={row.month} className="flex justify-between gap-4">
                <span>{row.month}</span>
                <span>
                  {formatNumber(row.credits)} crédits, {formatNumber(row.generations)} générations
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function SettingsForm({ data }: { data: AiSettingsResponse }) {
  const { settings, defaults, bounds } = data;
  const update = useUpdateAiSettings();
  const schema = useMemo(() => buildAiSettingsFormSchema(bounds), [bounds]);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<AiSettingsFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(settings),
  });

  useEffect(() => reset(toFormValues(settings)), [settings, reset]);

  async function onSubmit(values: AiSettingsFormValues) {
    const patch = buildAiSettingsPatch(settings, values);
    if (!patch.costs && !patch.limits) return;
    try {
      await update.mutateAsync(patch);
    } catch {
      // toast d'erreur affiché par le MutationCache
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>
      <p className="border-border bg-muted/40 text-muted-foreground rounded-lg border p-3 text-sm">
        Les crédits sont débités du portefeuille de l’entreprise <strong>après</strong> une
        génération réussie et validée. Les limites protègent la clé API du fournisseur : une demande
        refusée ne consomme rien. Les compteurs sont tenus en mémoire de chaque instance du serveur.
      </p>

      <Card>
        <CardHeader>
          <CardTitle>Tarif en crédits par génération</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {AI_KINDS.map((kind) => (
            <Field
              key={kind}
              id={`cost-${kind}`}
              label={AI_KIND_LABELS[kind]}
              required
              error={errors[kind]?.message}
              hint={`0 pour gratuit. Par défaut : ${defaults.costs[kind]}.`}
            >
              <Input
                id={`cost-${kind}`}
                inputMode="numeric"
                aria-invalid={Boolean(errors[kind])}
                {...register(kind)}
              />
            </Field>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Limites de générations</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {AI_LIMIT_KEYS.map((key) => (
            <Field
              key={key}
              id={`limit-${key}`}
              label={AI_LIMIT_LABELS[key]}
              required
              error={errors[key]?.message}
              hint={`Au moins 1. Par défaut : ${defaults.limits[key]}.`}
            >
              <Input
                id={`limit-${key}`}
                inputMode="numeric"
                aria-invalid={Boolean(errors[key])}
                {...register(key)}
              />
            </Field>
          ))}
        </CardContent>
      </Card>

      <StickyFormBar>
        <Button
          type="button"
          variant="outline"
          disabled={!isDirty || update.isPending}
          onClick={() => reset(toFormValues(settings))}
        >
          Annuler les modifications
        </Button>
        <Button type="submit" disabled={!isDirty || update.isPending}>
          {update.isPending && <Spinner />}
          Enregistrer
        </Button>
      </StickyFormBar>
    </form>
  );
}

/** Paramètres de la génération IA de contenu : tarif en crédits, limites de débit, revenus en crédits. */
export function AiSettingsPage() {
  const { data, isLoading, isError, error, refetch } = useAiSettings();

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (isError || !data)
    return (
      <ErrorBanner
        title="Impossible de charger les paramètres de génération IA."
        error={error}
        onRetry={() => void refetch()}
      />
    );
  return (
    <div className="flex flex-col gap-6">
      <RevenueCard />
      <SettingsForm data={data} />
    </div>
  );
}
