"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";

import { useUpdateComplianceSettings } from "../hooks/useCompliance";
import {
  buildCompliancePatch,
  complianceFormSchema,
  toFormValues,
  VAT_MODE_LABELS,
} from "../schemas/compliance.schema";
import type { ComplianceFormValues, ComplianceResponse } from "../schemas/compliance.schema";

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
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

/** TVA des factures de vente et règles de contrôle automatique des demandes de remboursement. */
export function ComplianceSettingsForm({ data }: { data: ComplianceResponse }) {
  const { settings, defaults } = data;
  const update = useUpdateComplianceSettings();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ComplianceFormValues>({
    resolver: zodResolver(complianceFormSchema),
    defaultValues: toFormValues(settings),
  });

  useEffect(() => reset(toFormValues(settings)), [settings, reset]);

  async function onSubmit(values: ComplianceFormValues) {
    const patch = buildCompliancePatch(settings, values);
    if (!patch.tax && !patch.refund) return;
    try {
      await update.mutateAsync(patch);
    } catch {
      // toast d'erreur affiché par le MutationCache
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>
      <Card>
        <CardHeader>
          <CardTitle>TVA des factures de vente de formations</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <p className="border-border bg-muted/40 text-muted-foreground rounded-lg border p-3 text-sm sm:col-span-2">
            Désactivée par défaut : aucune TVA n&apos;est revendiquée tant que vous ne l&apos;avez
            pas paramétrée avec votre expert-comptable. Le taux est figé sur chaque facture à
            l&apos;émission. Le paiement n&apos;ajoute pas de TVA au prix : utilisez « Prix TTC »
            tant que le parcours de paiement n&apos;a pas été adapté.
          </p>
          <div className="flex items-center gap-3 sm:col-span-2">
            <Controller
              control={control}
              name="taxEnabled"
              render={({ field }) => (
                <Switch
                  id="taxEnabled"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  aria-label="Appliquer la TVA"
                />
              )}
            />
            <label htmlFor="taxEnabled" className="text-sm font-medium">
              Appliquer la TVA sur les factures de vente
            </label>
          </div>
          <Field
            id="taxRate"
            label="Taux par défaut (%)"
            required
            error={errors.taxRate?.message}
            hint="Par exemple 18 ou 5,5. Par défaut : 0."
          >
            <Input
              id="taxRate"
              inputMode="decimal"
              aria-invalid={Boolean(errors.taxRate)}
              {...register("taxRate")}
            />
          </Field>
          <Field
            id="mode"
            label="Régime"
            required
            hint="Comment le prix de la formation est exprimé."
          >
            <Controller
              control={control}
              name="mode"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="mode">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(VAT_MODE_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
          <Field
            id="countryRates"
            label="Taux par pays (optionnel)"
            error={errors.countryRates?.message}
            hint="Un code pays par taux, séparés par « ; » : CI=18; SN=18; GH=15. Prioritaire sur le taux par défaut."
            className="sm:col-span-2"
          >
            <Input
              id="countryRates"
              aria-invalid={Boolean(errors.countryRates)}
              {...register("countryRates")}
            />
          </Field>
          <Field
            id="legalNote"
            label="Mention légale imprimée sur la facture"
            error={errors.legalNote?.message}
            hint="Numéro de TVA, article de franchise en base, etc. 500 caractères maximum."
            className="sm:col-span-2"
          >
            <Textarea
              id="legalNote"
              rows={3}
              aria-invalid={Boolean(errors.legalNote)}
              {...register("legalNote")}
            />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contrôles automatiques des remboursements</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <p className="border-border bg-muted/40 text-muted-foreground rounded-lg border p-3 text-sm sm:col-span-3">
            Ces règles produisent une <strong>recommandation</strong> (approuver, refuser ou revue
            manuelle) affichée sur chaque demande. Elles déterminent aussi l&apos;acceptation
            automatique. Aucun remboursement n&apos;est jamais exécuté automatiquement :
            l&apos;Admin exécute toujours.
          </p>
          <Field
            id="refundMaxDays"
            label="Délai maximal (jours)"
            required
            error={errors.refundMaxDays?.message}
            hint={`Entre l'achat et la demande. Par défaut : ${defaults.refund.maxDays}.`}
          >
            <Input
              id="refundMaxDays"
              inputMode="numeric"
              aria-invalid={Boolean(errors.refundMaxDays)}
              {...register("refundMaxDays")}
            />
          </Field>
          <Field
            id="refundMaxProgress"
            label="Progression maximale (%)"
            required
            error={errors.refundMaxProgress?.message}
            hint={`Strictement inférieure à cette valeur. Par défaut : ${defaults.refund.maxProgressPercent}.`}
          >
            <Input
              id="refundMaxProgress"
              inputMode="numeric"
              aria-invalid={Boolean(errors.refundMaxProgress)}
              {...register("refundMaxProgress")}
            />
          </Field>
          <Field
            id="refundMaxPerLearnerYear"
            label="Remboursements par apprenant et par an"
            required
            error={errors.refundMaxPerLearnerYear?.message}
            hint={`Plafond sur 12 mois glissants. Par défaut : ${defaults.refund.maxPerLearnerYear}.`}
          >
            <Input
              id="refundMaxPerLearnerYear"
              inputMode="numeric"
              aria-invalid={Boolean(errors.refundMaxPerLearnerYear)}
              {...register("refundMaxPerLearnerYear")}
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
