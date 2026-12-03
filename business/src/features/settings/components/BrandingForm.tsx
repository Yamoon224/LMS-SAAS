"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";

import { uploadBanner, uploadLogo } from "../api/settings.api";
import { useSaveBranding } from "../hooks/useSettings";
import { brandingFormSchema } from "../schemas/settings.schema";
import type {
  BrandingFormInput,
  BrandingFormValues,
  TenantSettings,
} from "../schemas/settings.schema";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/form-bar";
import { ImageUrlOrUpload } from "@/components/ui/image-url-or-upload";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

function toDefaults(settings: TenantSettings): BrandingFormInput {
  return {
    displayName: settings.displayName,
    logoUrl: settings.branding.logoUrl ?? "",
    bannerUrl: settings.branding.bannerUrl ?? "",
    primaryColor: settings.branding.primaryColor ?? "",
    secondaryColor: settings.branding.secondaryColor ?? "",
  };
}

const LOGO_MAX_BYTES = 2 * 1024 * 1024;
const COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

function ColorPreview({ primary, secondary }: { primary: string; secondary: string }) {
  const valid = (value: string) => (COLOR_PATTERN.test(value.trim()) ? value.trim() : undefined);
  return (
    <div className="flex items-center gap-3" aria-label="Aperçu des couleurs">
      <span
        className="inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium text-white"
        style={{ backgroundColor: valid(primary) ?? "#94a3b8" }}
      >
        Bouton principal
      </span>
      <span
        className="inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium text-white"
        style={{ backgroundColor: valid(secondary) ?? "#cbd5e1" }}
      >
        Couleur secondaire
      </span>
    </div>
  );
}

/** ENT-08 : nom d'affichage, logo et bannière (URL ou téléversement), couleurs, avec aperçu. */
export function BrandingForm({ settings }: { settings: TenantSettings }) {
  const save = useSaveBranding();
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<BrandingFormInput, unknown, BrandingFormValues>({
    resolver: zodResolver(brandingFormSchema),
    defaultValues: toDefaults(settings),
  });

  useEffect(() => reset(toDefaults(settings)), [settings, reset]);

  const primary = watch("primaryColor") ?? "";
  const secondary = watch("secondaryColor") ?? "";

  async function onSubmit(values: BrandingFormValues) {
    try {
      await save.mutateAsync(values);
    } catch {
      // toast d'erreur affiché par le MutationCache
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Identité visuelle</CardTitle>
        <CardDescription>
          Nom, logo et couleurs repris dans l’espace apprenant de votre entreprise.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <Field
            id="displayName"
            label="Nom d’affichage"
            required
            error={errors.displayName?.message}
          >
            <Input
              id="displayName"
              placeholder="Académie Horizon"
              maxLength={120}
              aria-invalid={Boolean(errors.displayName)}
              {...register("displayName")}
            />
          </Field>
          <Field
            id="logoUrl"
            label="Logo"
            hint="PNG, JPG ou WebP, 2 Mo maximum. Affiché dans l’espace apprenant et comme icône d’onglet."
            error={errors.logoUrl?.message}
          >
            <Controller
              control={control}
              name="logoUrl"
              render={({ field }) => (
                <ImageUrlOrUpload
                  id="logoUrl"
                  value={field.value ?? ""}
                  onChange={(value) => field.onChange(value)}
                  invalid={Boolean(errors.logoUrl)}
                  upload={uploadLogo}
                  maxBytes={LOGO_MAX_BYTES}
                  previewClassName="h-16 w-auto object-contain bg-white p-1"
                />
              )}
            />
          </Field>
          <Field
            id="bannerUrl"
            label="Bannière d’accueil"
            hint="PNG, JPG ou WebP, 5 Mo maximum. Affichée en tête de la page d’accueil apprenant."
            error={errors.bannerUrl?.message}
          >
            <Controller
              control={control}
              name="bannerUrl"
              render={({ field }) => (
                <ImageUrlOrUpload
                  id="bannerUrl"
                  value={field.value ?? ""}
                  onChange={(value) => field.onChange(value)}
                  invalid={Boolean(errors.bannerUrl)}
                  upload={uploadBanner}
                  previewClassName="h-20 w-48 object-cover"
                />
              )}
            />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              id="primaryColor"
              label="Couleur principale"
              hint="Format #RRGGBB"
              error={errors.primaryColor?.message}
            >
              <Input
                id="primaryColor"
                placeholder="#1D4ED8"
                maxLength={7}
                aria-invalid={Boolean(errors.primaryColor)}
                {...register("primaryColor")}
              />
            </Field>
            <Field
              id="secondaryColor"
              label="Couleur secondaire"
              hint="Format #RRGGBB"
              error={errors.secondaryColor?.message}
            >
              <Input
                id="secondaryColor"
                placeholder="#0F172A"
                maxLength={7}
                aria-invalid={Boolean(errors.secondaryColor)}
                {...register("secondaryColor")}
              />
            </Field>
          </div>
          <ColorPreview primary={primary} secondary={secondary} />
          <div className="flex justify-end">
            <Button type="submit" disabled={save.isPending || !isDirty}>
              {save.isPending && <Spinner />}
              Enregistrer
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
