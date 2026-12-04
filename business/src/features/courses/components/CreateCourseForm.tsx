"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { useCreateCourse } from "../hooks/useCreateCourse";
import type { CreateCourseValues } from "../schemas/course.schema";
import { createCourseSchema } from "../schemas/course.schema";

import { CourseGeneralFields } from "./CourseGeneralFields";
import { CourseInstructorsField } from "./CourseInstructorsField";
import { CoursePricingFields } from "./CoursePricingFields";
import { CourseTextListField } from "./CourseTextListField";

import { Button } from "@/components/ui/button";
import { StickyFormBar } from "@/components/ui/form-bar";
import { Spinner } from "@/components/ui/spinner";

/** Formulaire de création (ENT-15). Formateurs choisis parmi les utilisateurs du tenant (ENT-10). */
export function CreateCourseForm() {
  const router = useRouter();
  const createCourse = useCreateCourse();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateCourseValues>({
    resolver: zodResolver(createCourseSchema),
    defaultValues: {
      title: "",
      subtitle: "",
      description: "",
      type: "NON_CERTIFYING",
      progressionMode: "SEQUENTIAL",
      sourceLocale: "fr",
      price: 0,
      currency: "XOF",
      category: "",
      level: "",
      coverImageUrl: "",
      instructorIds: [],
      learningObjectives: [],
      requirements: [],
    },
  });

  const type = watch("type");
  const progressionMode = watch("progressionMode");
  const instructorIds = watch("instructorIds");
  const learningObjectives = watch("learningObjectives") ?? [];
  const requirements = watch("requirements") ?? [];
  const level = watch("level") ?? "";
  const coverImageUrl = watch("coverImageUrl") ?? "";
  const coverPrompt = {
    title: watch("title") ?? "",
    subtitle: watch("subtitle") ?? "",
    category: watch("category") ?? "",
  };
  const sourceLocale = watch("sourceLocale");

  async function onSubmit(values: CreateCourseValues) {
    const result = await createCourse.mutateAsync(values);
    router.push(`/courses/${result.id}`);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 sm:gap-6" noValidate>
      <CourseGeneralFields
        register={register}
        errors={errors}
        type={type}
        progressionMode={progressionMode}
        onTypeChange={(value) => setValue("type", value)}
        onProgressionModeChange={(value) => setValue("progressionMode", value)}
        sourceLocale={sourceLocale}
        onSourceLocaleChange={(value) =>
          setValue("sourceLocale", value, { shouldValidate: true, shouldDirty: true })
        }
        level={level}
        onLevelChange={(value) => setValue("level", value, { shouldDirty: true })}
        coverImageUrl={coverImageUrl}
        coverPrompt={coverPrompt}
        onCoverImageUrlChange={(value) =>
          setValue("coverImageUrl", value, { shouldValidate: true, shouldDirty: true })
        }
      />

      <CoursePricingFields
        register={register}
        errors={errors}
        currency={watch("currency")}
        onCurrencyChange={(value) => setValue("currency", value)}
      />

      <CourseInstructorsField
        error={errors.instructorIds?.message}
        value={instructorIds ?? []}
        onChange={(ids) =>
          setValue("instructorIds", ids, { shouldValidate: true, shouldDirty: true })
        }
      />

      <CourseTextListField
        title="Ce que vous allez apprendre"
        hint="Les compétences visées, affichées sur la fiche publique (12 lignes maximum)."
        itemLabel="Objectif"
        placeholder="Ex. : Établir un bilan comptable"
        value={learningObjectives}
        onChange={(items) =>
          setValue("learningObjectives", items, { shouldValidate: true, shouldDirty: true })
        }
        error={errors.learningObjectives?.message ?? errors.learningObjectives?.find?.(Boolean)?.message}
      />

      <CourseTextListField
        title="Prérequis"
        hint="Ce que l'apprenant doit savoir ou posséder avant de commencer (12 lignes maximum)."
        itemLabel="Prérequis"
        placeholder="Ex. : Notions de base en gestion"
        value={requirements}
        onChange={(items) =>
          setValue("requirements", items, { shouldValidate: true, shouldDirty: true })
        }
        error={errors.requirements?.message ?? errors.requirements?.find?.(Boolean)?.message}
      />

      <StickyFormBar>
        <Button type="button" variant="outline" onClick={() => router.push("/courses")}>
          Annuler
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Spinner />}
          Créer la formation
        </Button>
      </StickyFormBar>
    </form>
  );
}
