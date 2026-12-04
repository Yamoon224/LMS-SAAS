"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";

import { useOwnProfile, useSaveOwnProfile } from "../hooks/useOwnProfile";
import { BIO_MAX_LENGTH, profileFormSchema } from "../schemas/profile.schema";
import type { ProfileFormValues } from "../schemas/profile.schema";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/form-bar";
import { ImageUrlOrUpload } from "@/components/ui/image-url-or-upload";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { uploadImage } from "@/features/courses/api/upload-image";

/**
 * Fiche formateur : photo (URL ou téléversement, aperçu rond, suppression) et bio (1000 caractères) publiées sur la
 * fiche des formations dont le compte est formateur. Le nom et l'e-mail ne sont jamais modifiés ici.
 */
export function TrainerProfileForm() {
  const { data: profile, isLoading } = useOwnProfile();
  const save = useSaveOwnProfile();
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { bio: "", avatarUrl: "" },
  });

  useEffect(() => {
    if (profile) reset({ bio: profile.bio ?? "", avatarUrl: profile.avatarUrl ?? "" });
  }, [profile, reset]);

  const bioLength = (watch("bio") ?? "").length;

  async function onSubmit(values: ProfileFormValues) {
    try {
      await save.mutateAsync(values);
    } catch {
      // toast d'erreur affiché par le MutationCache
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Fiche formateur</CardTitle>
        <CardDescription>
          Votre photo et votre présentation s’affichent sur la page publique des formations que vous animez.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-40 w-full" />
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
            <Field
              id="avatarUrl"
              label="Photo"
              hint="PNG, JPG ou WebP, 5 Mo maximum. Affichée en rond."
              error={errors.avatarUrl?.message}
            >
              <Controller
                control={control}
                name="avatarUrl"
                render={({ field }) => (
                  <ImageUrlOrUpload
                    id="avatarUrl"
                    value={field.value}
                    onChange={(value) => field.onChange(value)}
                    invalid={Boolean(errors.avatarUrl)}
                    upload={uploadImage}
                    previewClassName="h-16 w-16 rounded-full object-cover"
                  />
                )}
              />
            </Field>
            <Field id="bio" label="Bio" error={errors.bio?.message}>
              <Textarea
                id="bio"
                rows={5}
                maxLength={BIO_MAX_LENGTH}
                placeholder="Présentez votre parcours et votre expertise"
                aria-invalid={Boolean(errors.bio)}
                aria-describedby="bio-count"
                {...register("bio")}
              />
              <p id="bio-count" className="text-muted-foreground text-xs tabular-nums">
                {bioLength} / {BIO_MAX_LENGTH} caractères
              </p>
            </Field>
            <div className="flex justify-end">
              <Button type="submit" disabled={save.isPending || !isDirty}>
                {save.isPending && <Spinner />}
                Enregistrer
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
