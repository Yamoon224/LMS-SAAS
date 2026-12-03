import type { FieldValues, Path, UseFormRegister } from "react-hook-form";

import type { CourseType, ProgressionMode } from "../schemas/course.schema";
import { COURSE_TYPE_LABELS, PROGRESSION_MODE_LABELS } from "../schemas/course.schema";

import { ImageUrlOrUpload } from "./ImageUrlOrUpload";
import { SourceLocaleSelect } from "./SourceLocaleSelect";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CoverGenerateButton } from "@/features/ai-content/components/CoverGenerateButton";

/**
 * Champs communs à CreateCourseValues et UpdateCourseValues (texte/nombre).
 * `type` est volontairement exclu : immuable après création (ENT-17), donc
 * jamais présent dans UpdateCourseValues - seul le formulaire de création le
 * rend éditable, via les props `type`/`onTypeChange` dédiées ci-dessous.
 */
export interface CourseGeneralFieldValues extends FieldValues {
  title?: string;
  subtitle?: string;
  description?: string;
  progressionMode?: ProgressionMode;
  category?: string;
  level?: string;
  estimatedDurationMinutes?: number;
  coverImageUrl?: string;
}

interface CourseGeneralFieldsProps<TFieldValues extends CourseGeneralFieldValues> {
  register: UseFormRegister<TFieldValues>;
  errors: {
    title?: { message?: string };
    sourceLocale?: { message?: string };
    coverImageUrl?: { message?: string };
    estimatedDurationMinutes?: { message?: string };
  };
  progressionMode: ProgressionMode;
  onProgressionModeChange: (value: ProgressionMode) => void;
  /**
   * Type de formation (ENT-17) et langue source : immuables après création.
   * Non fournis (ou `sourceLocale` seul en lecture) depuis le formulaire
   * d'édition, qui n'expose pas ces champs (UpdateCourseDto ne les accepte
   * pas).
   */
  type?: CourseType;
  onTypeChange?: (value: CourseType) => void;
  sourceLocale?: string;
  /** Langue source choisie (création uniquement). */
  onSourceLocaleChange?: (value: string) => void;
  level: string;
  onLevelChange: (value: string) => void;
  coverImageUrl: string;
  onCoverImageUrlChange: (value: string) => void;
  /** Texte saisi, pour générer la couverture par IA (titre, sous-titre, catégorie). */
  coverPrompt?: { title: string; subtitle?: string; category?: string };
}

/** Niveaux proposés : mêmes valeurs que la vitrine, la génération IA et le jeu de données initial. */
export const LEVEL_OPTIONS = [
  { value: "beginner", label: "Débutant" },
  { value: "intermediate", label: "Intermédiaire" },
  { value: "advanced", label: "Avancé" },
] as const;

/** Type et mode de progression (le type n'est éditable qu'à la création). */
function TypeAndProgressionFields({
  type,
  onTypeChange,
  progressionMode,
  onProgressionModeChange,
}: Pick<
  CourseGeneralFieldsProps<CourseGeneralFieldValues>,
  "type" | "onTypeChange" | "progressionMode" | "onProgressionModeChange"
>) {
  return (
    <>
      {type && onTypeChange && (
        <div className="flex flex-col gap-1.5">
          <Label required>Type</Label>
          <Select value={type} onValueChange={(value) => onTypeChange(value as CourseType)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(COURSE_TYPE_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-muted-foreground text-xs">
            Immuable après création (examen final et certificat si certifiante).
          </p>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <Label required>Progression</Label>
        <Select
          value={progressionMode}
          onValueChange={(value) => onProgressionModeChange(value as ProgressionMode)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(PROGRESSION_MODE_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  );
}

/** Informations générales d'une formation (ENT-15/ENT-17/ENT-19). */
export function CourseGeneralFields<TFieldValues extends CourseGeneralFieldValues>({
  register,
  errors,
  type,
  progressionMode,
  onTypeChange,
  onProgressionModeChange,
  sourceLocale,
  onSourceLocaleChange,
  level,
  onLevelChange,
  coverImageUrl,
  onCoverImageUrlChange,
  coverPrompt,
}: CourseGeneralFieldsProps<TFieldValues>) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Informations générales</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="title" required>
            Titre
          </Label>
          <Input
            id="title"
            placeholder="Introduction à la comptabilité"
            {...register("title" as Path<TFieldValues>)}
          />
          {errors.title && <p className="text-danger text-xs">{errors.title.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="subtitle">Sous-titre</Label>
          <Input
            id="subtitle"
            placeholder="Maîtrisez les bases en quelques semaines"
            {...register("subtitle" as Path<TFieldValues>)}
          />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            rows={3}
            placeholder="Décrivez les objectifs et le contenu de la formation"
            {...register("description" as Path<TFieldValues>)}
          />
        </div>

        <TypeAndProgressionFields
          type={type}
          onTypeChange={onTypeChange}
          progressionMode={progressionMode}
          onProgressionModeChange={onProgressionModeChange}
        />

        {onTypeChange ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="sourceLocale" required>
              Langue source
            </Label>
            <SourceLocaleSelect
              id="sourceLocale"
              value={sourceLocale ?? "fr"}
              onValueChange={(value) => onSourceLocaleChange?.(value)}
              invalid={Boolean(errors.sourceLocale)}
            />
            {errors.sourceLocale && (
              <p className="text-danger text-xs">{errors.sourceLocale.message}</p>
            )}
            <p className="text-muted-foreground text-xs">Immuable après création.</p>
          </div>
        ) : (
          sourceLocale && (
            <div className="flex flex-col gap-1.5">
              <Label>Langue source</Label>
              <p className="text-sm font-medium">{sourceLocale}</p>
              <p className="text-muted-foreground text-xs">Immuable après création.</p>
            </div>
          )
        )}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="category">Catégorie</Label>
          <Input
            id="category"
            placeholder="Ex. : Gestion"
            {...register("category" as Path<TFieldValues>)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="level">Niveau</Label>
          <SearchableSelect
            id="level"
            value={level}
            onValueChange={onLevelChange}
            options={LEVEL_OPTIONS}
            placeholder="Choisir un niveau"
            searchPlaceholder="Rechercher un niveau…"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="estimatedDurationMinutes">Durée estimée (minutes)</Label>
          <Input
            id="estimatedDurationMinutes"
            placeholder="Ex. : 120"
            type="number"
            min={1}
            {...register("estimatedDurationMinutes" as Path<TFieldValues>)}
          />
          {errors.estimatedDurationMinutes && (
            <p className="text-danger text-xs">{errors.estimatedDurationMinutes.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="coverImageUrl">Image de couverture</Label>
          <ImageUrlOrUpload
            id="coverImageUrl"
            value={coverImageUrl}
            onChange={onCoverImageUrlChange}
            invalid={Boolean(errors.coverImageUrl)}
          />
          {coverPrompt && (
            <CoverGenerateButton
              title={coverPrompt.title}
              subtitle={coverPrompt.subtitle}
              category={coverPrompt.category}
              onGenerated={onCoverImageUrlChange}
            />
          )}
          {errors.coverImageUrl && (
            <p className="text-danger text-xs">{errors.coverImageUrl.message}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
