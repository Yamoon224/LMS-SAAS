"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";

import { useFinanceSettings, useUpdateFinanceSettings } from "../hooks/useFinanceSettings";
import {
  buildSettingsPatch,
  financeSettingsFormSchema,
  toFormValues,
} from "../schemas/finance-settings.schema";
import type {
  FinanceSettings,
  FinanceSettingsFormValues,
} from "../schemas/finance-settings.schema";

import { ErrorBanner } from "@/components/feedback/ErrorBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, StickyFormBar } from "@/components/ui/form-bar";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useCopy } from "@/lib/i18n/client";
import { fmt } from "@/lib/i18n/format";

function SettingsForm({
  settings,
  defaults,
}: {
  settings: FinanceSettings;
  defaults: FinanceSettings;
}) {
  const update = useUpdateFinanceSettings();
  const { finance, common } = useCopy();
  const t = finance.settings;
  const [noticeBefore, noticeAfter] = t.notice.split("{strong}");
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<FinanceSettingsFormValues>({
    resolver: zodResolver(financeSettingsFormSchema),
    defaultValues: toFormValues(settings),
  });

  // Après un enregistrement, le formulaire repart des valeurs en vigueur renvoyées par le serveur.
  useEffect(() => reset(toFormValues(settings)), [settings, reset]);

  async function onSubmit(values: FinanceSettingsFormValues) {
    const patch = buildSettingsPatch(settings, values);
    if (Object.keys(patch).length === 0) return;
    try {
      await update.mutateAsync(patch);
    } catch {
      // toast d'erreur affiché par le MutationCache
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>
      <p className="border-border bg-muted/40 text-muted-foreground rounded-lg border p-3 text-sm">
        {noticeBefore}
        <strong>{t.noticeStrong}</strong>
        {noticeAfter}
      </p>

      <Card>
        <CardHeader>
          <CardTitle>{t.payoutsTitle}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            id="retentionDays"
            label={t.retentionLabel}
            required
            error={errors.retentionDays?.message}
            hint={fmt(t.retentionHint, { value: defaults.retentionDays })}
          >
            <Input
              id="retentionDays"
              placeholder="7"
              inputMode="numeric"
              aria-invalid={Boolean(errors.retentionDays)}
              {...register("retentionDays")}
            />
          </Field>
          <Field
            id="minimumPayoutThreshold"
            label={t.thresholdLabel}
            required
            error={errors.minimumPayoutThreshold?.message}
            hint={fmt(t.thresholdHint, { value: defaults.minimumPayoutThreshold })}
          >
            <Input
              id="minimumPayoutThreshold"
              placeholder="10000"
              inputMode="numeric"
              aria-invalid={Boolean(errors.minimumPayoutThreshold)}
              {...register("minimumPayoutThreshold")}
            />
          </Field>
          <Field
            id="payoutFrequency"
            required
            label={t.frequencyLabel}
            hint={t.frequencyHint}
            className="sm:col-span-2"
          >
            <Controller
              control={control}
              name="payoutFrequency"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="payoutFrequency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(t.frequency).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t.feesTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <Field
            id="transactionFeeBearer"
            required
            label={t.feeBearerLabel}
          >
            <Controller
              control={control}
              name="transactionFeeBearer"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="transactionFeeBearer">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(t.bearer).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
        </CardContent>
      </Card>

      <StickyFormBar>
        <Button
          type="button"
          variant="outline"
          disabled={!isDirty || update.isPending}
          onClick={() => reset(toFormValues(settings))}
        >
          {t.discard}
        </Button>
        <Button type="submit" disabled={!isDirty || update.isPending}>
          {update.isPending && <Spinner />}
          {common.save}
        </Button>
      </StickyFormBar>
    </form>
  );
}

/** ADM-21 / ADM-23 : paramètres financiers de la plateforme. */
export function FinanceSettingsPage() {
  const t = useCopy().finance.settings;
  const { data, isLoading, isError, error, refetch } = useFinanceSettings();

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (isError || !data)
    return (
      <ErrorBanner
        title={t.loadError}
        error={error}
        onRetry={() => void refetch()}
      />
    );
  return <SettingsForm settings={data.settings} defaults={data.defaults} />;
}
