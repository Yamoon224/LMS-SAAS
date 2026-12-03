import { applyDecorators } from "@nestjs/common";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";

export class GenerateOutlineDto {
  @ApiProperty({
    required: false,
    example: "fr",
    description: "Langue de rédaction (défaut : langue source du cours)",
  })
  @IsOptional()
  @IsString()
  @Length(2, 5)
  language?: string;

  @ApiProperty({ required: false, minimum: 2, maximum: 6, default: 3 })
  @IsOptional()
  @IsInt()
  @Min(2)
  @Max(6)
  modulesCount?: number;

  @ApiProperty({ required: false, minimum: 2, maximum: 5, default: 3 })
  @IsOptional()
  @IsInt()
  @Min(2)
  @Max(5)
  lessonsPerModule?: number;

  @ApiProperty({ required: false, maxLength: 300 })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  audience?: string;

  @ApiProperty({ required: false, maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  objectives?: string;
}

export class OutlineLessonDto {
  @ApiProperty({ example: "Le schéma de la communication" })
  @IsString()
  @Length(2, 150)
  title!: string;
}

export class OutlineModuleDto {
  @ApiProperty({ example: "Les fondamentaux" })
  @IsString()
  @Length(2, 150)
  title!: string;

  @ApiProperty({ required: false, maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiProperty({ type: [OutlineLessonDto], minItems: 1, maxItems: 6 })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(6)
  @ValidateNested({ each: true })
  @Type(() => OutlineLessonDto)
  lessons!: OutlineLessonDto[];
}

export class GenerateModuleDto {
  @ApiProperty({ type: OutlineModuleDto })
  @ValidateNested()
  @Type(() => OutlineModuleDto)
  module!: OutlineModuleDto;

  @ApiProperty({ required: false, example: "fr" })
  @IsOptional()
  @IsString()
  @Length(2, 5)
  language?: string;

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean()
  withQuiz?: boolean;

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean()
  withResources?: boolean;
}

export class GenerateExamDto {
  @ApiProperty({ required: false, example: "fr" })
  @IsOptional()
  @IsString()
  @Length(2, 5)
  language?: string;

  @ApiProperty({ required: false, minimum: 6, maximum: 20, default: 9 })
  @IsOptional()
  @IsInt()
  @Min(6)
  @Max(20)
  questionsCount?: number;

  @ApiProperty({
    required: false,
    enum: ["append", "replace"],
    default: "append",
    description:
      "append : ajoute aux questions existantes ; replace : les remplace (refusé si l'examen a des tentatives)",
  })
  @IsOptional()
  @IsIn(["append", "replace"])
  mode?: "append" | "replace";
}

export class GenerateQuizDto {
  @ApiProperty({ required: false, example: "fr", description: "Défaut : langue source du cours" })
  @IsOptional()
  @IsString()
  @Length(2, 5)
  language?: string;

  @ApiProperty({ required: false, minimum: 3, maximum: 10, default: 5 })
  @IsOptional()
  @IsInt()
  @Min(3)
  @Max(10)
  questionsCount?: number;

  @ApiProperty({
    required: false,
    enum: ["append", "replace"],
    default: "append",
    description:
      "append : ajoute aux questions existantes ; replace : les remplace (refusé si le quiz a des tentatives)",
  })
  @IsOptional()
  @IsIn(["append", "replace"])
  mode?: "append" | "replace";
}

/** Langues cibles de la traduction du contenu généré (option des tâches d'arrière-plan). */
export const MAX_TRANSLATE_TO = 5;

function translateToDecorators() {
  return applyDecorators(
    ApiProperty({
      required: false,
      type: [String],
      example: ["en", "es"],
      description:
        "Traduire aussi le contenu généré dans ces langues (5 au plus), facturé en crédits par la traduction IA",
    }),
    IsOptional(),
    IsArray(),
    ArrayMaxSize(MAX_TRANSLATE_TO),
    IsString({ each: true }),
    Length(2, 5, { each: true }),
  );
}

/** Génération d'un module en tâche d'arrière-plan, avec traduction optionnelle. */
export class GenerateModuleJobDto extends GenerateModuleDto {
  @translateToDecorators()
  translateTo?: string[];
}

/** Génération de l'examen final en tâche d'arrière-plan, avec traduction optionnelle. */
export class GenerateExamJobDto extends GenerateExamDto {
  @translateToDecorators()
  translateTo?: string[];
}

/** Génération de tous les modules d'un plan validé, en une tâche d'arrière-plan. */
export class GenerateCourseJobDto {
  @ApiProperty({ type: [OutlineModuleDto], minItems: 1, maxItems: 8 })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(8)
  @ValidateNested({ each: true })
  @Type(() => OutlineModuleDto)
  modules!: OutlineModuleDto[];

  @ApiProperty({ required: false, example: "fr" })
  @IsOptional()
  @IsString()
  @Length(2, 5)
  language?: string;

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean()
  withQuiz?: boolean;

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean()
  withResources?: boolean;

  @translateToDecorators()
  translateTo?: string[];
}

/** Périmètre de « marquer comme relu » : aucun champ = tout le contenu IA de la formation. */
export class MarkReviewedDto {
  @ApiProperty({ required: false, description: "Identifiant du module relu" })
  @IsOptional()
  @IsString()
  @Length(36, 36)
  moduleId?: string;

  @ApiProperty({ required: false, description: "Vrai pour valider l'examen" })
  @IsOptional()
  @IsBoolean()
  exam?: boolean;
}

/** Image de couverture générée pour une formation (existante ou en cours de création). */
export class GenerateCoverDto {
  @ApiProperty({ example: "Leadership et management d'équipe" })
  @IsString()
  @Length(3, 150)
  title!: string;

  @ApiProperty({ required: false, maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  subtitle?: string;

  @ApiProperty({ required: false, maxLength: 60 })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  category?: string;
}
